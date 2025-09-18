const express = require('express');
const {
  submitMoodCheckIn,
  getMoodHistory,
  getMoodAnalytics,
  submitPHQ9Assessment,
  getMoodInsights,
  deleteMoodEntry,
} = require('../controllers/moodController');

const { protect, optionalAuth, authorize, handleAnonymousSession } = require('../middleware/auth');

const router = express.Router();

// Apply anonymous session handling to all routes
router.use(handleAnonymousSession);

/**
 * @swagger
 * components:
 *   schemas:
 *     MoodCheckIn:
 *       type: object
 *       required:
 *         - mood
 *       properties:
 *         mood:
 *           type: string
 *           enum: [very-happy, happy, neutral, sad, very-sad, anxious, stressed, overwhelmed, calm, excited, frustrated, lonely, angry, content, worried]
 *         intensity:
 *           type: number
 *           minimum: 1
 *           maximum: 10
 *           default: 5
 *         contexts:
 *           type: array
 *           items:
 *             type: string
 *             enum: [academic-stress, financial-pressure, relationship-issues, family-problems, health-concerns, social-anxiety, future-uncertainty, time-management, peer-pressure, homesickness, identity-issues, trauma-related, substance-use, eating-concerns, sleep-issues, work-related, other]
 *         notes:
 *           type: string
 *           maxLength: 500
 *         language:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *         location:
 *           type: object
 *           properties:
 *             campus:
 *               type: string
 *             building:
 *               type: string
 *             hasLocationConsent:
 *               type: boolean
 *         assessment:
 *           type: object
 *           properties:
 *             hasAssessment:
 *               type: boolean
 *             responses:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   question:
 *                     type: string
 *                   score:
 *                     type: number
 *                     minimum: 0
 *                     maximum: 3
 */

/**
 * @swagger
 * /api/mood/checkin:
 *   post:
 *     summary: Submit mood check-in (anonymous or authenticated)
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MoodCheckIn'
 *     responses:
 *       201:
 *         description: Mood check-in submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     sessionId:
 *                       type: string
 *                     mood:
 *                       type: string
 *                     intensity:
 *                       type: number
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     recommendations:
 *                       type: array
 *                     assessment:
 *                       type: object
 *                     requiresCrisisSupport:
 *                       type: boolean
 *       400:
 *         description: Invalid input
 */
router.post('/checkin', optionalAuth, submitMoodCheckIn);

/**
 * @swagger
 * /api/mood/history:
 *   get:
 *     summary: Get mood history for current user or session
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of entries to return
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of entries to skip
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for filtering
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for filtering
 *       - in: query
 *         name: mood
 *         schema:
 *           type: string
 *         description: Filter by specific mood
 *       - in: query
 *         name: contexts
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *         description: Filter by contexts
 *     responses:
 *       200:
 *         description: Mood history retrieved successfully
 *       400:
 *         description: Session ID or authentication required
 */
router.get('/history', optionalAuth, getMoodHistory);

/**
 * @swagger
 * /api/mood/analytics:
 *   get:
 *     summary: Get mood analytics and insights
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeframe
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Timeframe in days
 *       - in: query
 *         name: groupBy
 *         schema:
 *           type: string
 *           enum: [day, week, month]
 *           default: day
 *         description: Group analytics by time period
 *       - in: query
 *         name: includeAnonymous
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include anonymous data (counselors/admins only)
 *     responses:
 *       200:
 *         description: Analytics retrieved successfully
 *       403:
 *         description: Insufficient permissions
 */
router.get('/analytics', protect, getMoodAnalytics);

/**
 * @swagger
 * /api/mood/assessment:
 *   post:
 *     summary: Submit PHQ-9 assessment
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *       - {}
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - responses
 *             properties:
 *               responses:
 *                 type: array
 *                 minItems: 9
 *                 maxItems: 9
 *                 items:
 *                   type: object
 *                   properties:
 *                     question:
 *                       type: string
 *                     score:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 3
 *               createMoodEntry:
 *                 type: boolean
 *                 default: true
 *                 description: Whether to create a mood entry from the assessment
 *               language:
 *                 type: string
 *                 enum: [en, hi, ta, te]
 *                 default: en
 *     responses:
 *       201:
 *         description: Assessment completed successfully
 *       400:
 *         description: Invalid assessment data
 */
router.post('/assessment', optionalAuth, submitPHQ9Assessment);

/**
 * @swagger
 * /api/mood/insights:
 *   get:
 *     summary: Get personalized mood insights for authenticated user
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of days to analyze for insights
 *     responses:
 *       200:
 *         description: Insights generated successfully
 *       401:
 *         description: Authentication required
 */
router.get('/insights', protect, getMoodInsights);

/**
 * @swagger
 * /api/mood/{id}:
 *   delete:
 *     summary: Delete a mood entry (own entries only)
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Mood entry ID
 *     responses:
 *       200:
 *         description: Mood entry deleted successfully
 *       404:
 *         description: Mood entry not found or access denied
 *       403:
 *         description: Insufficient permissions
 */
router.delete('/:id', protect, deleteMoodEntry);

/**
 * @swagger
 * /api/mood/crisis/detect:
 *   get:
 *     summary: Detect potential crisis situations (admin/counselor only)
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Crisis detection results
 *       403:
 *         description: Insufficient permissions
 */
router.get('/crisis/detect', protect, authorize('admin', 'counselor'), async (req, res, next) => {
  try {
    const crisisEntries = await require('../models/MoodEntry').detectCrisisEntries();
    
    res.status(200).json({
      success: true,
      message: 'Crisis detection completed',
      data: {
        potentialCrises: crisisEntries.length,
        entries: crisisEntries,
        detectedAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/mood/export:
 *   get:
 *     summary: Export mood data for user (own data only)
 *     tags: [Mood Tracking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [json, csv]
 *           default: json
 *         description: Export format
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for export
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for export
 *     responses:
 *       200:
 *         description: Data exported successfully
 *       401:
 *         description: Authentication required
 */
router.get('/export', protect, async (req, res, next) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    let filter = { user: req.user._id };
    
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }
    
    const moodEntries = await require('../models/MoodEntry').find(filter)
      .sort({ timestamp: -1 })
      .select('-ipHash -userAgent'); // Remove sensitive fields
    
    if (format === 'csv') {
      // Convert to CSV format
      const csvHeader = 'Date,Mood,Intensity,Contexts,AssessmentScore,AssessmentSeverity\n';
      const csvRows = moodEntries.map(entry => {
        const date = entry.timestamp.toISOString().split('T')[0];
        const contexts = entry.contexts.join(';');
        const score = entry.assessment?.totalScore || '';
        const severity = entry.assessment?.severity || '';
        return `${date},${entry.mood},${entry.intensity},"${contexts}",${score},${severity}`;
      }).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="mood-data.csv"');
      res.send(csvHeader + csvRows);
    } else {
      res.status(200).json({
        success: true,
        message: 'Mood data exported successfully',
        data: {
          entries: moodEntries,
          totalEntries: moodEntries.length,
          exportedAt: new Date(),
        },
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;
