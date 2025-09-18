const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, param, validationResult } = require('express-validator');
const QRToken = require('../models/QRToken');

const router = express.Router();

const qrLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // limit each IP to 10 QR generation requests per 5 minutes
  message: { error: 'Too many QR code requests, please try again later.' },
});

/**
 * Generate QR token for various access types
 */
router.post('/generate', [
  qrLimiter,
  body('type').isIn(['chat-room', 'mood-check', 'breathing-group', 'resource']),
  body('payload').optional().isObject(),
  body('expiresIn').optional().isInt({ min: 300, max: 86400 }), // 5 minutes to 24 hours
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request data',
        errors: errors.array(),
      });
    }

    const { type, payload, expiresIn = 3600 } = req.body; // Default 1 hour expiry
    
    // Generate unique token
    const token = `qr_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
    
    const qrToken = new QRToken({
      token,
      type,
      payload,
      expiresAt: new Date(Date.now() + expiresIn * 1000),
      createdBy: req.ip,
    });

    await qrToken.save();

    // Generate QR URL
    const qrUrl = `${req.protocol}://${req.get('host')}/qr/${token}`;
    
    res.status(201).json({
      success: true,
      token,
      qrUrl,
      expiresAt: qrToken.expiresAt,
      type,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR token',
      error: error.message,
    });
  }
});

/**
 * Validate and consume QR token
 */
router.get('/validate/:token', [
  param('token').isString().isLength({ min: 10, max: 100 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid token format',
        errors: errors.array(),
      });
    }

    const { token } = req.params;
    
    const qrToken = await QRToken.findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!qrToken) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired QR token',
      });
    }

    // Mark as used for single-use tokens
    if (qrToken.type !== 'resource') {
      qrToken.used = true;
      await qrToken.save();
    }

    res.json({
      success: true,
      type: qrToken.type,
      payload: qrToken.payload,
      token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to validate QR token',
      error: error.message,
    });
  }
});

/**
 * QR redirect endpoint - redirects to appropriate frontend route
 */
router.get('/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const qrToken = await QRToken.findOne({
      token,
      expiresAt: { $gt: new Date() },
    });

    if (!qrToken) {
      return res.redirect('/404?error=invalid-qr');
    }

    let redirectUrl = '/';
    
    switch (qrToken.type) {
      case 'chat-room':
        redirectUrl = `/anonymous-chat?qr=true&token=${token}&room=${qrToken.payload?.roomId || ''}`;
        break;
      case 'mood-check':
        redirectUrl = `/anonymous-mood-check-in?qr=true&token=${token}`;
        break;
      case 'breathing-group':
        redirectUrl = `/breathing-exercise?qr=true&token=${token}&group=${qrToken.payload?.groupId || ''}`;
        break;
      case 'resource':
        redirectUrl = `/self-help-library?qr=true&token=${token}&resource=${qrToken.payload?.resourceId || ''}`;
        break;
      default:
        redirectUrl = '/?qr=true&token=' + token;
    }

    res.redirect(redirectUrl);
  } catch (error) {
    console.error('QR redirect error:', error);
    res.redirect('/404?error=qr-system');
  }
});

module.exports = router;