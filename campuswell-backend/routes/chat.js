const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, param, validationResult } = require('express-validator');
const ChatMessage = require('../models/ChatMessage');

const router = express.Router();

// Rate limiting for chat endpoints
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // limit each IP to 30 requests per windowMs
  message: {
    error: 'Too many chat requests, please slow down.',
  },
});

const messageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 messages per minute
  message: {
    error: 'Too many messages sent, please wait before sending more.',
  },
});

/**
 * @swagger
 * /api/chat/rooms:
 *   get:
 *     summary: Get available chat rooms
 *     tags: [Chat]
 *     responses:
 *       200:
 *         description: List of available chat rooms
 */
router.get('/rooms', chatLimiter, async (req, res) => {
  try {
    // Include both standalone chat rooms and forum-based rooms
    const rooms = [
      {
        id: 'general-support',
        name: 'General Support',
        description: 'Open discussion for general wellness topics',
        activeUsers: 0, // Will be populated by socket.io
        category: 'support',
        type: 'chat'
      },
      {
        id: 'anxiety-help',
        name: 'Anxiety & Stress',
        description: 'Support group for anxiety and stress management',
        activeUsers: 0,
        category: 'mental-health',
        type: 'chat'
      },
      {
        id: 'study-wellness',
        name: 'Study & Academic Wellness',
        description: 'Discussion about academic pressure and study-life balance',
        activeUsers: 0,
        category: 'academic',
        type: 'chat'
      },
      {
        id: 'peer-connection',
        name: 'Peer Connection',
        description: 'Connect with fellow students for casual conversation',
        activeUsers: 0,
        category: 'social',
        type: 'chat'
      },
      // Forum-based discussion rooms
      {
        id: 'forum-general-discussion',
        name: 'General Discussion Forum',
        description: 'Anonymous discussion for general wellness topics',
        activeUsers: 0,
        category: 'forum',
        type: 'forum'
      },
      {
        id: 'forum-anxiety-support',
        name: 'Anxiety Support Forum',
        description: 'Anonymous support for anxiety and stress management',
        activeUsers: 0,
        category: 'forum',
        type: 'forum'
      },
      {
        id: 'forum-depression-support',
        name: 'Depression Support Forum',
        description: 'Anonymous safe space for depression support',
        activeUsers: 0,
        category: 'forum',
        type: 'forum'
      },
      {
        id: 'forum-academic-stress',
        name: 'Academic Stress Forum',
        description: 'Anonymous discussion about academic pressure',
        activeUsers: 0,
        category: 'forum',
        type: 'forum'
      }
    ];

    res.json({
      success: true,
      rooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat rooms',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/chat/rooms/{roomId}/messages:
 *   get:
 *     summary: Get recent messages from a chat room
 *     tags: [Chat]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recent messages from the room
 */
router.get('/rooms/:roomId/messages', [
  chatLimiter,
  param('roomId').isString().isLength({ min: 1, max: 50 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid room ID',
        errors: errors.array(),
      });
    }

    const { roomId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const messages = await ChatMessage.getRecentMessages(roomId, limit);
    
    res.json({
      success: true,
      messages: messages.reverse(), // Show oldest first
      room: roomId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/chat/messages:
 *   post:
 *     summary: Send a message to a chat room
 *     tags: [Chat]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               room:
 *                 type: string
 *               message:
 *                 type: string
 *               senderNickname:
 *                 type: string
 *               messageType:
 *                 type: string
 *               supportLevel:
 *                 type: string
 *     responses:
 *       201:
 *         description: Message sent successfully
 */
router.post('/messages', [
  messageLimiter,
  body('room').isString().isLength({ min: 1, max: 50 }),
  body('message').isString().isLength({ min: 1, max: 1000 }).trim(),
  body('senderNickname').isString().isLength({ min: 1, max: 30 }).trim(),
  body('messageType').optional().isIn(['text', 'support-request', 'breathing-invite']),
  body('supportLevel').optional().isIn(['low', 'medium', 'high']),
  body('sessionId').optional().isString(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid message data',
        errors: errors.array(),
      });
    }

    const {
      room,
      message,
      senderNickname,
      messageType = 'text',
      supportLevel,
      sessionId,
    } = req.body;

    // Generate or reuse anonymous sender ID based on session
    const sender = sessionId || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // For forum rooms, ensure consistent anonymous identity within the same session
    const isForumRoom = room.startsWith('forum-');
    let finalSender = sender;
    
    if (isForumRoom && sessionId) {
      // Use session ID as sender ID for forum rooms to maintain consistency
      finalSender = sessionId;
    }

    const newMessage = new ChatMessage({
      room,
      sender: finalSender,
      senderNickname,
      message,
      messageType,
      supportLevel,
      isAnonymous: true,
      metadata: {
        userAgent: req.get('User-Agent'),
        timestamp: new Date(),
        sessionId: finalSender, // Use finalSender as sessionId for consistency
        roomType: isForumRoom ? 'forum' : 'chat'
      },
    });

    await newMessage.save();

    // Return sanitized message
    const sanitizedMessage = newMessage.sanitizeForDisplay();

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: sanitizedMessage,
    });

    // Note: In real-time implementation, you'd emit this via socket.io
    // io.to(room).emit('new_message', sanitizedMessage);
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/chat/forum/messages:
 *   post:
 *     summary: Send a message to a forum chat room (with enhanced anonymous session management)
 *     tags: [Chat]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               room:
 *                 type: string
 *                 description: Forum room ID (must start with 'forum-')
 *               message:
 *                 type: string
 *               senderNickname:
 *                 type: string
 *               anonymousId:
 *                 type: string
 *                 description: Consistent anonymous ID for the session
 *               messageType:
 *                 type: string
 *               supportLevel:
 *                 type: string
 *     responses:
 *       201:
 *         description: Message sent successfully to forum room
 */
router.post('/forum/messages', [
  messageLimiter,
  body('room').isString().isLength({ min: 1, max: 50 }).custom(value => {
    if (!value.startsWith('forum-')) {
      throw new Error('Room must be a forum room (start with "forum-")');
    }
    return true;
  }),
  body('message').isString().isLength({ min: 1, max: 1000 }).trim(),
  body('senderNickname').isString().isLength({ min: 1, max: 30 }).trim(),
  body('anonymousId').isString().isLength({ min: 1, max: 100 }),
  body('messageType').optional().isIn(['text', 'support-request', 'breathing-invite']),
  body('supportLevel').optional().isIn(['low', 'medium', 'high']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid message data',
        errors: errors.array(),
      });
    }

    const {
      room,
      message,
      senderNickname,
      anonymousId,
      messageType = 'text',
      supportLevel,
    } = req.body;

    // Create message with consistent anonymous ID
    const newMessage = new ChatMessage({
      room,
      sender: anonymousId, // Use provided anonymous ID for consistency
      senderNickname,
      message,
      messageType,
      supportLevel,
      isAnonymous: true,
      metadata: {
        userAgent: req.get('User-Agent'),
        timestamp: new Date(),
        sessionId: anonymousId,
        roomType: 'forum'
      },
    });

    await newMessage.save();

    // Return sanitized message
    const sanitizedMessage = newMessage.sanitizeForDisplay();

    res.status(201).json({
      success: true,
      message: 'Message sent successfully to forum room',
      data: sanitizedMessage,
    });

    // Note: In real-time implementation, you'd emit this via socket.io
    // io.to(room).emit('new_message', sanitizedMessage);
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send message to forum room',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/chat/messages/{messageId}/report:
 *   post:
 *     summary: Report a message as inappropriate
 *     tags: [Chat]
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *               reporterSessionId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Message reported successfully
 */
router.post('/messages/:messageId/report', [
  chatLimiter,
  param('messageId').isMongoId(),
  body('reason').isString().isIn(['inappropriate', 'spam', 'harassment', 'crisis', 'other']),
  body('reporterSessionId').optional().isString(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid report data',
        errors: errors.array(),
      });
    }

    const { messageId } = req.params;
    const { reason, reporterSessionId } = req.body;

    const message = await ChatMessage.findById(messageId);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Add report
    message.reportedBy.push({
      reporterId: reporterSessionId || `anon_${Date.now()}`,
      reason,
      timestamp: new Date(),
    });

    // Auto-delete if reported multiple times
    if (message.reportedBy.length >= 3) {
      message.isDeleted = true;
    }

    await message.save();

    res.json({
      success: true,
      message: 'Message reported successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to report message',
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/chat/nickname/generate:
 *   get:
 *     summary: Generate a random anonymous nickname
 *     tags: [Chat]
 *     responses:
 *       200:
 *         description: Generated nickname
 */
router.get('/nickname/generate', chatLimiter, (req, res) => {
  const adjectives = [
    'Brave', 'Kind', 'Gentle', 'Strong', 'Wise', 'Calm', 'Bright', 'Hope', 
    'Peace', 'Joy', 'Grace', 'Light', 'Star', 'Moon', 'Sun', 'Ocean',
    'River', 'Mountain', 'Forest', 'Garden', 'Bloom', 'Dawn', 'Zen'
  ];
  
  const nouns = [
    'Student', 'Scholar', 'Learner', 'Seeker', 'Helper', 'Friend', 'Ally',
    'Warrior', 'Guardian', 'Dreamer', 'Explorer', 'Builder', 'Creator',
    'Healer', 'Guide', 'Spirit', 'Soul', 'Heart', 'Mind', 'Voice'
  ];

  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  const randomNumber = Math.floor(Math.random() * 999) + 1;

  const nickname = `${randomAdjective}${randomNoun}${randomNumber}`;

  res.json({
    success: true,
    nickname,
  });
});

module.exports = router;