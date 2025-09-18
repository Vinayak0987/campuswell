const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - require valid JWT token
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user by ID and check if still active
    const user = await User.findById(decoded.id).select('+refreshTokens');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Account has been deactivated',
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        error: 'Account is temporarily locked',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route',
    });
  }
};

// Optional authentication - sets req.user if token is valid but doesn't require it
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (user && user.isActive && !user.isLocked) {
        req.user = user;
      }
    } catch (error) {
      // Token invalid, but continue without user
      req.user = null;
    }
  }

  next();
};

// Authorize specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this route',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `User role '${req.user.role}' is not authorized to access this route`,
      });
    }
    next();
  };
};

// Check if user is verified (email verification)
const requireVerification = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Not authorized to access this route',
    });
  }

  if (!req.user.isVerified) {
    return res.status(403).json({
      success: false,
      error: 'Please verify your email to access this feature',
    });
  }

  next();
};

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Generate refresh token
const generateRefreshToken = (id) => {
  return jwt.sign({ id, type: 'refresh' }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });
};

// Verify refresh token
const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    return decoded.type === 'refresh' ? decoded : null;
  } catch (error) {
    return null;
  }
};

// Send token response
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  // Create token
  const token = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  const options = {
    expires: new Date(
      Date.now() + (process.env.JWT_COOKIE_EXPIRE || 30) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  // Add refresh token to user's refresh tokens array
  if (!user.refreshTokens.includes(refreshToken)) {
    user.refreshTokens.push(refreshToken);
    // Keep only last 5 refresh tokens
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }
    user.save();
  }

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    message,
    token,
    refreshToken,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      preferredLanguage: user.personalInfo?.preferredLanguage || 'en',
    },
  });
};

// Handle anonymous sessions for mood tracking
const handleAnonymousSession = (req, res, next) => {
  // Generate or use existing anonymous session ID
  let sessionId = req.headers['x-session-id'] || req.body.sessionId;
  
  if (!sessionId) {
    sessionId = `anonymous-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
  
  req.sessionId = sessionId;
  res.header('X-Session-ID', sessionId);
  
  next();
};

// Rate limiting middleware for sensitive operations
const sensitiveRateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();
  
  return (req, res, next) => {
    const key = req.ip + (req.user ? req.user._id : '');
    const now = Date.now();
    
    // Clean old entries
    attempts.forEach((value, k) => {
      if (now - value.firstAttempt > windowMs) {
        attempts.delete(k);
      }
    });
    
    const userAttempts = attempts.get(key);
    
    if (userAttempts) {
      if (userAttempts.count >= maxAttempts) {
        return res.status(429).json({
          success: false,
          error: 'Too many attempts. Please try again later.',
          retryAfter: Math.ceil((windowMs - (now - userAttempts.firstAttempt)) / 1000),
        });
      }
      
      userAttempts.count++;
      userAttempts.lastAttempt = now;
    } else {
      attempts.set(key, {
        count: 1,
        firstAttempt: now,
        lastAttempt: now,
      });
    }
    
    next();
  };
};

module.exports = {
  protect,
  optionalAuth,
  authorize,
  requireVerification,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  sendTokenResponse,
  handleAnonymousSession,
  sensitiveRateLimit,
};