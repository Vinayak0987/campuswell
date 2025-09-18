const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const ChatMessage = require('../models/ChatMessage');
const crypto = require('crypto');

// Forum categories mapped to chat rooms
const forumCategories = [
  { id: 'general-discussion', name: 'General Discussion', description: 'Open discussion for general wellness topics' },
  { id: 'anxiety-support', name: 'Anxiety & Stress', description: 'Support group for anxiety and stress management' },
  { id: 'depression-support', name: 'Depression Support', description: 'Safe space for depression support and understanding' },
  { id: 'academic-stress', name: 'Academic Stress', description: 'Discussion about academic pressure and study-life balance' },
  { id: 'relationships', name: 'Relationships', description: 'Talk about relationship challenges and support' },
  { id: 'self-care', name: 'Self Care', description: 'Share self-care tips and experiences' },
  { id: 'peer-connection', name: 'Peer Connection', description: 'Connect with fellow students for casual conversation' },
  { id: 'success-stories', name: 'Success Stories', description: 'Share your wellness journey and inspire others' }
];

/**
 * @swagger
 * /api/forum/categories:
 *   get:
 *     summary: Get available discussion forum categories (which become chat rooms)
 *     tags: [Forum]
 *     responses:
 *       200:
 *         description: List of available forum categories as chat rooms
 */
router.get('/categories', (req, res) => {
  res.json({
    success: true,
    data: {
      categories: forumCategories,
      message: 'Click on any category to join an anonymous chat room'
    }
  });
});

/**
 * @swagger
 * /api/forum/join/{categoryId}:
 *   post:
 *     summary: Join a forum discussion (creates/joins anonymous chat room)
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessionId:
 *                 type: string
 *                 description: Optional session ID to maintain same anonymous identity
 *     responses:
 *       200:
 *         description: Successfully joined forum chat room
 */
router.post('/join/:categoryId', [
  param('categoryId').isString().isLength({ min: 1, max: 50 }),
  body('sessionId').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
        errors: errors.array()
      });
    }

    const { categoryId } = req.params;
    const { sessionId } = req.body;

    // Validate category exists
    const category = forumCategories.find(cat => cat.id === categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Forum category not found'
      });
    }

    // Generate anonymous identity
    const anonymousId = generateAnonymousId(sessionId);
    const roomId = `forum-${categoryId}`;

    // Generate anonymous nickname
    const nickname = await generateAnonymousNickname();

    // Get recent messages from this forum chat room
    const recentMessages = await ChatMessage.getRecentMessages(roomId, 50);

    // Send a system message if this is a new room (no messages)
    if (recentMessages.length === 0) {
      const welcomeMessage = new ChatMessage({
        room: roomId,
        sender: 'system',
        senderNickname: 'System',
        message: `Welcome to ${category.name}! This is an anonymous support chat. Share your thoughts and support each other.`,
        messageType: 'system',
        isAnonymous: true,
        metadata: {
          timestamp: new Date(),
          sessionId: 'system'
        }
      });
      await welcomeMessage.save();
    }

    res.json({
      success: true,
      data: {
        roomId,
        category,
        anonymousId,
        nickname,
        sessionId: anonymousId, // Use anonymous ID as session ID
        recentMessages: recentMessages.reverse() // Show oldest first
      },
      message: `Joined ${category.name} chat room anonymously`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to join forum discussion',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/forum/rooms/{roomId}/messages:
 *   get:
 *     summary: Get messages from a forum chat room
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Messages from the forum chat room
 */
router.get('/rooms/:roomId/messages', [
  param('roomId').isString().isLength({ min: 1, max: 50 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid room ID',
        errors: errors.array()
      });
    }

    const { roomId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    // Ensure this is a forum room
    if (!roomId.startsWith('forum-')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid forum room ID'
      });
    }

    const messages = await ChatMessage.getRecentMessages(roomId, limit);

    res.json({
      success: true,
      data: {
        messages: messages.reverse(), // Show oldest first
        roomId
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch forum messages',
      error: error.message
    });
  }
});

// Helper function to generate consistent anonymous ID
function generateAnonymousId(sessionId) {
  if (sessionId) {
    // Use existing session ID if provided
    return sessionId;
  }
  // Generate new anonymous ID
  return `anon_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
}

// Helper function to generate anonymous nickname
async function generateAnonymousNickname() {
  const adjectives = [
    'Brave', 'Kind', 'Gentle', 'Strong', 'Wise', 'Calm', 'Bright', 'Hope',
    'Peace', 'Joy', 'Grace', 'Light', 'Caring', 'Warm', 'Safe', 'Free'
  ];

  const nouns = [
    'Student', 'Scholar', 'Learner', 'Seeker', 'Helper', 'Friend', 'Ally',
    'Supporter', 'Guardian', 'Dreamer', 'Explorer', 'Builder', 'Healer',
    'Guide', 'Spirit', 'Soul', 'Heart', 'Voice', 'Mind', 'Companion'
  ];

  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  const randomNumber = Math.floor(Math.random() * 999) + 1;

  return `${randomAdjective}${randomNoun}${randomNumber}`;
}

module.exports = router;
