const express = require('express');
const {
    trackActivity,
    getUserActivity,
    getDashboardOverview,
    getWellnessTrends,
    getFeatureUsage,
    getEngagementMetrics,
    exportAnalytics
} = require('../controllers/analyticsController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const { languageMiddleware, getSupportedLanguages } = require('../utils/i18n');

const router = express.Router();

// Apply language middleware to all routes
router.use(languageMiddleware);

/**
 * @swagger
 * components:
 *   schemas:
 *     UserActivity:
 *       type: object
 *       required:
 *         - action
 *         - category
 *       properties:
 *         _id:
 *           type: string
 *           description: Activity ID
 *         user:
 *           type: string
 *           description: User ID (null for anonymous)
 *         sessionId:
 *           type: string
 *           description: Session identifier
 *         action:
 *           type: string
 *           enum: [login, logout, register, mood-checkin, appointment-book, resource-view, forum-post-create, etc.]
 *           description: Action performed
 *         category:
 *           type: string
 *           enum: [auth, mood, appointment, resource, forum, crisis, navigation, engagement]
 *           description: Action category
 *         targetType:
 *           type: string
 *           enum: [user, mood-entry, appointment, resource, forum-post, forum-comment, counselor]
 *           description: Target object type
 *         targetId:
 *           type: string
 *           description: Target object ID
 *         metadata:
 *           type: object
 *           description: Additional action metadata
 *         deviceInfo:
 *           type: object
 *           properties:
 *             type:
 *               type: string
 *               enum: [mobile, tablet, desktop]
 *             browser:
 *               type: string
 *             os:
 *               type: string
 *         duration:
 *           type: number
 *           description: Activity duration in seconds
 *         createdAt:
 *           type: string
 *           format: date-time
 * 
 *     DashboardOverview:
 *       type: object
 *       properties:
 *         period:
 *           type: string
 *           description: Analysis period
 *         dateRange:
 *           type: object
 *           properties:
 *             startDate:
 *               type: string
 *               format: date-time
 *             endDate:
 *               type: string
 *               format: date-time
 *         overview:
 *           type: object
 *           properties:
 *             totalUsers:
 *               type: number
 *             activeUsers:
 *               type: number
 *             newUsers:
 *               type: number
 *             totalMoodEntries:
 *               type: number
 *             averageMoodScore:
 *               type: number
 *             resourceViews:
 *               type: number
 *             forumPosts:
 *               type: number
 *             forumComments:
 *               type: number
 *         appointments:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               _id:
 *                 type: string
 *               count:
 *                 type: number
 *         topActions:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *               count:
 *                 type: number
 *               uniqueUsers:
 *                 type: number
 *         deviceBreakdown:
 *           type: array
 *           items:
 *             type: object
 *         languageUsage:
 *           type: array
 *           items:
 *             type: object
 * 
 *     WellnessTrends:
 *       type: object
 *       properties:
 *         period:
 *           type: string
 *         granularity:
 *           type: string
 *           enum: [hourly, daily, weekly, monthly]
 *         dateRange:
 *           type: object
 *         trends:
 *           type: object
 *           properties:
 *             mood:
 *               type: array
 *               description: Mood trends over time
 *             phq9:
 *               type: array
 *               description: PHQ-9 assessment trends
 *             supportSeeking:
 *               type: array
 *               description: Support-seeking behavior trends
 *         insights:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [positive, alert, info]
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 */

// =============================================================================
// ACTIVITY TRACKING ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/analytics/track:
 *   post:
 *     summary: Track user activity
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *               - category
 *             properties:
 *               action:
 *                 type: string
 *                 description: Action performed
 *               category:
 *                 type: string
 *                 enum: [auth, mood, appointment, resource, forum, crisis, navigation, engagement]
 *                 description: Action category
 *               targetType:
 *                 type: string
 *                 description: Type of target object
 *               targetId:
 *                 type: string
 *                 description: ID of target object
 *               metadata:
 *                 type: object
 *                 description: Additional metadata
 *               duration:
 *                 type: number
 *                 description: Activity duration in seconds
 *     responses:
 *       201:
 *         description: Activity tracked successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     activityId:
 *                       type: string
 *       400:
 *         description: Bad request - missing required fields
 */
router.post('/track', optionalAuth, trackActivity);

/**
 * @swagger
 * /api/v1/analytics/user-activity:
 *   get:
 *     summary: Get user's activity history
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for activity range
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for activity range
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [auth, mood, appointment, resource, forum, crisis, navigation, engagement]
 *         description: Filter by activity category
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of activities per page
 *     responses:
 *       200:
 *         description: User activity retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     activities:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/UserActivity'
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/user-activity', protect, getUserActivity);

// =============================================================================
// DASHBOARD ANALYTICS ROUTES (Admin/Counselor only)
// =============================================================================

/**
 * @swagger
 * /api/v1/analytics/dashboard:
 *   get:
 *     summary: Get dashboard overview analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d, 1y]
 *           default: 30d
 *         description: Analysis period
 *       - in: query
 *         name: demographic
 *         schema:
 *           type: string
 *         description: Demographic filter (JSON string)
 *     responses:
 *       200:
 *         description: Dashboard analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/DashboardOverview'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin/Counselor access required
 */
router.get('/dashboard', protect, authorize('admin', 'counselor'), getDashboardOverview);

/**
 * @swagger
 * /api/v1/analytics/wellness-trends:
 *   get:
 *     summary: Get wellness trends and mental health insights
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d, 1y]
 *           default: 30d
 *         description: Analysis period
 *       - in: query
 *         name: granularity
 *         schema:
 *           type: string
 *           enum: [hourly, daily, weekly, monthly]
 *           default: daily
 *         description: Data granularity
 *       - in: query
 *         name: demographic
 *         schema:
 *           type: string
 *         description: Demographic filters (JSON string)
 *     responses:
 *       200:
 *         description: Wellness trends retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/WellnessTrends'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin/Counselor access required
 */
router.get('/wellness-trends', protect, authorize('admin', 'counselor'), getWellnessTrends);

/**
 * @swagger
 * /api/v1/analytics/feature-usage:
 *   get:
 *     summary: Get feature usage analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d]
 *           default: 30d
 *         description: Analysis period
 *       - in: query
 *         name: feature
 *         schema:
 *           type: string
 *           enum: [mood-tracking, phq9-assessment, appointment-booking, resource-library, peer-forum, crisis-support]
 *         description: Specific feature to analyze
 *     responses:
 *       200:
 *         description: Feature usage analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     period:
 *                       type: string
 *                     dateRange:
 *                       type: object
 *                     featureStats:
 *                       type: array
 *                       description: Feature usage statistics
 *                     usageTrends:
 *                       type: array
 *                       description: Usage trends over time
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin/Counselor access required
 */
router.get('/feature-usage', protect, authorize('admin', 'counselor'), getFeatureUsage);

/**
 * @swagger
 * /api/v1/analytics/engagement:
 *   get:
 *     summary: Get user engagement metrics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d]
 *           default: 30d
 *         description: Analysis period
 *     responses:
 *       200:
 *         description: Engagement metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     period:
 *                       type: string
 *                     dateRange:
 *                       type: object
 *                     overview:
 *                       type: object
 *                       properties:
 *                         totalSessions:
 *                           type: number
 *                         uniqueUsers:
 *                           type: number
 *                         avgActionsPerSession:
 *                           type: number
 *                         avgSessionDuration:
 *                           type: number
 *                     retentionRates:
 *                       type: object
 *                       properties:
 *                         1day:
 *                           type: number
 *                         7day:
 *                           type: number
 *                         30day:
 *                           type: number
 *                     topUsers:
 *                       type: array
 *                       description: Most active users
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin/Counselor access required
 */
router.get('/engagement', protect, authorize('admin', 'counselor'), getEngagementMetrics);

/**
 * @swagger
 * /api/v1/analytics/export:
 *   get:
 *     summary: Export analytics data
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [overview, wellness, users, activity]
 *           default: overview
 *         description: Type of data to export
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [json, csv]
 *           default: json
 *         description: Export format
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d]
 *           default: 30d
 *         description: Data period
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Custom start date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Custom end date
 *     responses:
 *       200:
 *         description: Analytics data exported successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 exportedAt:
 *                   type: string
 *                   format: date-time
 *                 dateRange:
 *                   type: object
 *                 type:
 *                   type: string
 *                 data:
 *                   type: object
 *           text/csv:
 *             schema:
 *               type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/export', protect, authorize('admin'), exportAnalytics);

// =============================================================================
// LANGUAGE SUPPORT ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/analytics/languages:
 *   get:
 *     summary: Get supported languages for the platform
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Supported languages retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     languages:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           code:
 *                             type: string
 *                             description: Language code (ISO 639-1)
 *                           name:
 *                             type: string
 *                             description: Language name in native script
 *                           isDefault:
 *                             type: boolean
 *                             description: Whether this is the default language
 *                     currentLanguage:
 *                       type: string
 *                       description: Currently detected language
 */
router.get('/languages', (req, res) => {
    const supportedLanguages = getSupportedLanguages();
    
    res.status(200).json({
        success: true,
        data: {
            languages: supportedLanguages,
            currentLanguage: req.lang,
            translationSample: {
                welcome: req.t('notifications.welcomeMessage'),
                dashboard: req.t('dashboard.dashboard'),
                mood: req.t('mentalHealth.mood'),
                support: req.t('mentalHealth.support')
            }
        }
    });
});

/**
 * @swagger
 * /api/v1/analytics/translate:
 *   post:
 *     summary: Translate a message key to current language
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *             properties:
 *               key:
 *                 type: string
 *                 description: Translation key
 *               params:
 *                 type: object
 *                 description: Parameters for translation
 *               language:
 *                 type: string
 *                 description: Target language (overrides auto-detection)
 *     responses:
 *       200:
 *         description: Translation retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     key:
 *                       type: string
 *                     translation:
 *                       type: string
 *                     language:
 *                       type: string
 *       400:
 *         description: Translation key is required
 */
router.post('/translate', (req, res, next) => {
    const { key, params = {}, language } = req.body;
    
    if (!key) {
        return next(new AppError(req.t('error.validationError'), 400));
    }
    
    // Use provided language or fall back to detected language
    const targetLang = language || req.lang;
    const translation = req.t(key, params);
    
    res.status(200).json({
        success: true,
        data: {
            key,
            translation,
            language: targetLang,
            params
        }
    });
});

module.exports = router;