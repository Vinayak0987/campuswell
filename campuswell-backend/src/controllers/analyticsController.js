const {
    UserActivity,
    SystemMetrics,
    WellnessTrends,
    FeatureUsage,
    PerformanceMetrics
} = require('../models/Analytics');
const { MoodEntry } = require('../models/Mood');
const { Appointment } = require('../models/Appointment');
const { Resource, ResourceInteraction } = require('../models/ResourceLibrary');
const { ForumPost, ForumComment } = require('../models/Forum');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const { translate } = require('../utils/i18n');
const mongoose = require('mongoose');

// =============================================================================
// ACTIVITY TRACKING
// =============================================================================

/**
 * @desc    Track user activity
 * @route   POST /api/v1/analytics/track
 * @access  Public (includes anonymous tracking)
 */
const trackActivity = catchAsync(async (req, res, next) => {
    const {
        action,
        category,
        targetType,
        targetId,
        metadata = {},
        duration = 0
    } = req.body;

    if (!action || !category) {
        return next(new AppError('Action and category are required', 400));
    }

    // Generate or get session ID
    let sessionId = req.sessionID || req.headers['session-id'] || req.query.sessionId;
    if (!sessionId) {
        sessionId = `anonymous_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Extract device info from user agent
    const userAgent = req.headers['user-agent'] || '';
    const deviceInfo = {
        type: userAgent.includes('Mobile') ? 'mobile' : 
              userAgent.includes('Tablet') ? 'tablet' : 'desktop',
        browser: extractBrowser(userAgent),
        os: extractOS(userAgent)
    };

    // Create activity record
    const activity = await UserActivity.create({
        user: req.user?._id || null,
        sessionId,
        action,
        category,
        targetType,
        targetId,
        metadata,
        deviceInfo,
        duration,
        ipAddress: req.ip,
        userAgent
    });

    res.status(201).json({
        success: true,
        data: { activityId: activity._id }
    });
});

/**
 * @desc    Get user activity history
 * @route   GET /api/v1/analytics/user-activity
 * @access  Private
 */
const getUserActivity = catchAsync(async (req, res, next) => {
    const {
        startDate,
        endDate,
        category,
        limit = 50,
        page = 1
    } = req.query;

    let query = { user: req.user._id };

    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    if (category) {
        query.category = category;
    }

    const skip = (page - 1) * limit;
    const activities = await UserActivity.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-ipAddress -userAgent')
        .lean();

    const total = await UserActivity.countDocuments(query);

    res.status(200).json({
        success: true,
        data: {
            activities,
            pagination: {
                current: parseInt(page),
                pages: Math.ceil(total / limit),
                total,
                hasNext: page * limit < total,
                hasPrev: page > 1
            }
        }
    });
});

// =============================================================================
// DASHBOARD ANALYTICS
// =============================================================================

/**
 * @desc    Get dashboard overview analytics
 * @route   GET /api/v1/analytics/dashboard
 * @access  Private (Admin/Counselor)
 */
const getDashboardOverview = catchAsync(async (req, res, next) => {
    const { period = '30d', demographic } = req.query;
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
        case '7d':
            startDate.setDate(endDate.getDate() - 7);
            break;
        case '30d':
            startDate.setDate(endDate.getDate() - 30);
            break;
        case '90d':
            startDate.setDate(endDate.getDate() - 90);
            break;
        case '1y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
        default:
            startDate.setDate(endDate.getDate() - 30);
    }

    // Get user statistics
    const totalUsers = await User.countDocuments();
    const newUsers = await User.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate }
    });
    const activeUsers = await UserActivity.distinct('user', {
        user: { $ne: null },
        createdAt: { $gte: startDate, $lte: endDate }
    });

    // Get mood statistics
    const totalMoodEntries = await MoodEntry.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate }
    });
    const avgMoodScore = await MoodEntry.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: null,
                avgMood: { $avg: '$mood' }
            }
        }
    ]);

    // Get appointment statistics
    const appointmentStats = await Appointment.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);

    // Get resource usage
    const resourceViews = await ResourceInteraction.countDocuments({
        interactionType: 'view',
        createdAt: { $gte: startDate, $lte: endDate }
    });

    // Get forum activity
    const forumPosts = await ForumPost.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate },
        moderationStatus: 'approved'
    });
    const forumComments = await ForumComment.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate },
        moderationStatus: 'approved'
    });

    // Get top actions
    const topActions = await UserActivity.getTopActions(startDate, endDate, 5);

    // Get device breakdown
    const deviceBreakdown = await UserActivity.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$deviceInfo.type',
                count: { $sum: 1 },
                uniqueUsers: { $addToSet: '$user' }
            }
        },
        {
            $project: {
                device: '$_id',
                sessions: '$count',
                users: { $size: '$uniqueUsers' }
            }
        }
    ]);

    // Get language usage
    const languageUsage = await UserActivity.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                action: 'language-change'
            }
        },
        {
            $group: {
                _id: '$metadata.language',
                count: { $sum: 1 }
            }
        },
        {
            $sort: { count: -1 }
        }
    ]);

    res.status(200).json({
        success: true,
        data: {
            period,
            dateRange: { startDate, endDate },
            overview: {
                totalUsers,
                activeUsers: activeUsers.length,
                newUsers,
                totalMoodEntries,
                averageMoodScore: avgMoodScore[0]?.avgMood || 0,
                resourceViews,
                forumPosts,
                forumComments
            },
            appointments: appointmentStats,
            topActions,
            deviceBreakdown,
            languageUsage
        }
    });
});

/**
 * @desc    Get wellness trends and insights
 * @route   GET /api/v1/analytics/wellness-trends
 * @access  Private (Admin/Counselor)
 */
const getWellnessTrends = catchAsync(async (req, res, next) => {
    const { 
        period = '30d',
        demographic = {},
        granularity = 'daily'
    } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
        case '7d':
            startDate.setDate(endDate.getDate() - 7);
            break;
        case '30d':
            startDate.setDate(endDate.getDate() - 30);
            break;
        case '90d':
            startDate.setDate(endDate.getDate() - 90);
            break;
        case '1y':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
    }

    // Get mood trends over time
    let groupBy;
    switch (granularity) {
        case 'hourly':
            groupBy = {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
                day: { $dayOfMonth: '$createdAt' },
                hour: { $hour: '$createdAt' }
            };
            break;
        case 'weekly':
            groupBy = {
                year: { $year: '$createdAt' },
                week: { $week: '$createdAt' }
            };
            break;
        case 'monthly':
            groupBy = {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
            };
            break;
        case 'daily':
        default:
            groupBy = {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
                day: { $dayOfMonth: '$createdAt' }
            };
    }

    const moodTrends = await MoodEntry.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: groupBy,
                averageMood: { $avg: '$mood' },
                totalEntries: { $sum: 1 },
                moodDistribution: {
                    $push: '$mood'
                }
            }
        },
        {
            $addFields: {
                date: {
                    $dateFromParts: {
                        year: '$_id.year',
                        month: '$_id.month',
                        day: '$_id.day',
                        hour: '$_id.hour'
                    }
                }
            }
        },
        {
            $sort: { date: 1 }
        }
    ]);

    // Get PHQ-9 trends
    const phq9Trends = await MoodEntry.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                phq9Score: { $exists: true, $ne: null }
            }
        },
        {
            $group: {
                _id: groupBy,
                averageScore: { $avg: '$phq9Score' },
                totalAssessments: { $sum: 1 },
                riskLevels: {
                    $push: {
                        $switch: {
                            branches: [
                                { case: { $lt: ['$phq9Score', 5] }, then: 'minimal' },
                                { case: { $lt: ['$phq9Score', 10] }, then: 'mild' },
                                { case: { $lt: ['$phq9Score', 15] }, then: 'moderate' },
                                { case: { $lt: ['$phq9Score', 20] }, then: 'moderatelySevere' }
                            ],
                            default: 'severe'
                        }
                    }
                }
            }
        },
        {
            $addFields: {
                date: {
                    $dateFromParts: {
                        year: '$_id.year',
                        month: '$_id.month',
                        day: '$_id.day',
                        hour: '$_id.hour'
                    }
                }
            }
        },
        {
            $sort: { date: 1 }
        }
    ]);

    // Get support-seeking behavior trends
    const supportTrends = await UserActivity.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                category: { $in: ['appointment', 'crisis', 'resource'] }
            }
        },
        {
            $group: {
                _id: {
                    ...groupBy,
                    category: '$category'
                },
                count: { $sum: 1 },
                uniqueUsers: { $addToSet: '$user' }
            }
        },
        {
            $group: {
                _id: {
                    year: '$_id.year',
                    month: '$_id.month',
                    day: '$_id.day',
                    hour: '$_id.hour'
                },
                appointmentSeeking: {
                    $sum: {
                        $cond: [{ $eq: ['$_id.category', 'appointment'] }, '$count', 0]
                    }
                },
                crisisSupport: {
                    $sum: {
                        $cond: [{ $eq: ['$_id.category', 'crisis'] }, '$count', 0]
                    }
                },
                resourceAccess: {
                    $sum: {
                        $cond: [{ $eq: ['$_id.category', 'resource'] }, '$count', 0]
                    }
                }
            }
        },
        {
            $addFields: {
                date: {
                    $dateFromParts: {
                        year: '$_id.year',
                        month: '$_id.month',
                        day: '$_id.day',
                        hour: '$_id.hour'
                    }
                }
            }
        },
        {
            $sort: { date: 1 }
        }
    ]);

    // Calculate insights and alerts
    const insights = await generateWellnessInsights(moodTrends, phq9Trends, supportTrends);

    res.status(200).json({
        success: true,
        data: {
            period,
            granularity,
            dateRange: { startDate, endDate },
            trends: {
                mood: moodTrends,
                phq9: phq9Trends,
                supportSeeking: supportTrends
            },
            insights
        }
    });
});

/**
 * @desc    Get feature usage analytics
 * @route   GET /api/v1/analytics/feature-usage
 * @access  Private (Admin/Counselor)
 */
const getFeatureUsage = catchAsync(async (req, res, next) => {
    const { period = '30d', feature } = req.query;
    
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
        case '7d':
            startDate.setDate(endDate.getDate() - 7);
            break;
        case '30d':
            startDate.setDate(endDate.getDate() - 30);
            break;
        case '90d':
            startDate.setDate(endDate.getDate() - 90);
            break;
    }

    // Feature usage mapping
    const featureActionMap = {
        'mood-tracking': ['mood-checkin', 'mood-view-history', 'mood-view-insights'],
        'phq9-assessment': ['phq9-assessment'],
        'appointment-booking': ['appointment-book', 'appointment-cancel', 'appointment-reschedule'],
        'resource-library': ['resource-view', 'resource-bookmark', 'resource-search'],
        'peer-forum': ['forum-post-create', 'forum-post-view', 'forum-comment-create'],
        'crisis-support': ['crisis-contact-view', 'crisis-report', 'crisis-resource-access']
    };

    let matchQuery = {
        createdAt: { $gte: startDate, $lte: endDate }
    };

    if (feature && featureActionMap[feature]) {
        matchQuery.action = { $in: featureActionMap[feature] };
    }

    const featureStats = await UserActivity.aggregate([
        { $match: matchQuery },
        {
            $group: {
                _id: '$action',
                totalActions: { $sum: 1 },
                uniqueUsers: { $addToSet: '$user' },
                sessions: { $addToSet: '$sessionId' },
                totalDuration: { $sum: '$duration' }
            }
        },
        {
            $project: {
                action: '$_id',
                totalActions: 1,
                uniqueUsers: { $size: '$uniqueUsers' },
                uniqueSessions: { $size: '$sessions' },
                avgDuration: {
                    $cond: {
                        if: { $gt: ['$totalActions', 0] },
                        then: { $divide: ['$totalDuration', '$totalActions'] },
                        else: 0
                    }
                }
            }
        },
        { $sort: { totalActions: -1 } }
    ]);

    // Get usage trends over time
    const usageTrends = await UserActivity.aggregate([
        { $match: matchQuery },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' },
                    action: '$action'
                },
                count: { $sum: 1 },
                uniqueUsers: { $addToSet: '$user' }
            }
        },
        {
            $group: {
                _id: {
                    year: '$_id.year',
                    month: '$_id.month',
                    day: '$_id.day'
                },
                actions: {
                    $push: {
                        action: '$_id.action',
                        count: '$count',
                        users: { $size: '$uniqueUsers' }
                    }
                },
                totalActions: { $sum: '$count' }
            }
        },
        {
            $addFields: {
                date: {
                    $dateFromParts: {
                        year: '$_id.year',
                        month: '$_id.month',
                        day: '$_id.day'
                    }
                }
            }
        },
        { $sort: { date: 1 } }
    ]);

    res.status(200).json({
        success: true,
        data: {
            period,
            dateRange: { startDate, endDate },
            featureStats,
            usageTrends
        }
    });
});

/**
 * @desc    Get user engagement metrics
 * @route   GET /api/v1/analytics/engagement
 * @access  Private (Admin/Counselor)
 */
const getEngagementMetrics = catchAsync(async (req, res, next) => {
    const { period = '30d' } = req.query;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (period === '7d' ? 7 : period === '90d' ? 90 : 30));

    // Get session statistics
    const sessionStats = await UserActivity.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$sessionId',
                user: { $first: '$user' },
                actions: { $sum: 1 },
                duration: { $sum: '$duration' },
                startTime: { $min: '$createdAt' },
                endTime: { $max: '$createdAt' }
            }
        },
        {
            $addFields: {
                sessionDuration: {
                    $divide: [
                        { $subtract: ['$endTime', '$startTime'] },
                        1000 // Convert to seconds
                    ]
                }
            }
        },
        {
            $group: {
                _id: null,
                totalSessions: { $sum: 1 },
                avgActionsPerSession: { $avg: '$actions' },
                avgSessionDuration: { $avg: '$sessionDuration' },
                uniqueUsers: { $addToSet: '$user' },
                sessions: { $push: '$$ROOT' }
            }
        }
    ]);

    const stats = sessionStats[0] || {};

    // Calculate retention rates
    const retentionRates = await calculateRetentionRates(startDate, endDate);

    // Get most active users
    const activeUsers = await UserActivity.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
                user: { $ne: null }
            }
        },
        {
            $group: {
                _id: '$user',
                totalActions: { $sum: 1 },
                uniqueSessions: { $addToSet: '$sessionId' },
                lastActivity: { $max: '$createdAt' }
            }
        },
        {
            $project: {
                user: '$_id',
                totalActions: 1,
                sessionCount: { $size: '$uniqueSessions' },
                lastActivity: 1
            }
        },
        {
            $sort: { totalActions: -1 }
        },
        {
            $limit: 10
        }
    ]);

    res.status(200).json({
        success: true,
        data: {
            period,
            dateRange: { startDate, endDate },
            overview: {
                totalSessions: stats.totalSessions || 0,
                uniqueUsers: stats.uniqueUsers?.length || 0,
                avgActionsPerSession: stats.avgActionsPerSession || 0,
                avgSessionDuration: stats.avgSessionDuration || 0
            },
            retentionRates,
            topUsers: activeUsers
        }
    });
});

/**
 * @desc    Export analytics data
 * @route   GET /api/v1/analytics/export
 * @access  Private (Admin only)
 */
const exportAnalytics = catchAsync(async (req, res, next) => {
    const {
        type = 'overview',
        format = 'json',
        period = '30d',
        startDate,
        endDate
    } = req.query;

    // Determine date range
    let start, end;
    if (startDate && endDate) {
        start = new Date(startDate);
        end = new Date(endDate);
    } else {
        end = new Date();
        start = new Date();
        start.setDate(end.getDate() - (period === '7d' ? 7 : period === '90d' ? 90 : 30));
    }

    let data = {};

    switch (type) {
        case 'overview':
            data = await getDashboardData(start, end);
            break;
        case 'wellness':
            data = await getWellnessData(start, end);
            break;
        case 'users':
            data = await getUsersData(start, end);
            break;
        case 'activity':
            data = await getActivityData(start, end);
            break;
        default:
            data = await getDashboardData(start, end);
    }

    // Set response headers based on format
    if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="analytics_${type}_${Date.now()}.csv"`);
        
        // Convert data to CSV (simplified)
        const csv = convertToCSV(data);
        res.send(csv);
    } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="analytics_${type}_${Date.now()}.json"`);
        res.json({
            success: true,
            exportedAt: new Date(),
            dateRange: { startDate: start, endDate: end },
            type,
            data
        });
    }
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

const extractBrowser = (userAgent) => {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Other';
};

const extractOS = (userAgent) => {
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Other';
};

const generateWellnessInsights = async (moodTrends, phq9Trends, supportTrends) => {
    const insights = [];

    // Analyze mood trends
    if (moodTrends.length > 1) {
        const recentMood = moodTrends[moodTrends.length - 1].averageMood;
        const previousMood = moodTrends[moodTrends.length - 2].averageMood;
        const change = ((recentMood - previousMood) / previousMood) * 100;

        if (change > 5) {
            insights.push({
                type: 'positive',
                title: 'Mood Improvement Detected',
                description: `Average mood has improved by ${change.toFixed(1)}% recently`,
                priority: 'medium'
            });
        } else if (change < -5) {
            insights.push({
                type: 'alert',
                title: 'Mood Decline Alert',
                description: `Average mood has decreased by ${Math.abs(change).toFixed(1)}% recently`,
                priority: 'high'
            });
        }
    }

    // Analyze PHQ-9 trends
    if (phq9Trends.length > 0) {
        const latestPhq9 = phq9Trends[phq9Trends.length - 1];
        if (latestPhq9.averageScore > 15) {
            insights.push({
                type: 'alert',
                title: 'High Depression Risk Detected',
                description: `Recent PHQ-9 average score is ${latestPhq9.averageScore.toFixed(1)}, indicating moderate to severe depression risk`,
                priority: 'high'
            });
        }
    }

    return insights;
};

const calculateRetentionRates = async (startDate, endDate) => {
    // Calculate 1-day, 7-day, and 30-day retention
    const oneDayAgo = new Date(endDate);
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    
    const sevenDaysAgo = new Date(endDate);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const thirtyDaysAgo = new Date(endDate);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get users who were active in different periods
    const usersToday = await UserActivity.distinct('user', {
        user: { $ne: null },
        createdAt: { $gte: oneDayAgo, $lte: endDate }
    });

    const usersWeekAgo = await UserActivity.distinct('user', {
        user: { $ne: null },
        createdAt: { $gte: sevenDaysAgo, $lte: oneDayAgo }
    });

    const usersMonthAgo = await UserActivity.distinct('user', {
        user: { $ne: null },
        createdAt: { $gte: thirtyDaysAgo, $lte: sevenDaysAgo }
    });

    // Calculate retention
    const dayRetention = usersToday.length > 0 ? 
        (usersToday.filter(u => usersWeekAgo.includes(u)).length / usersWeekAgo.length) * 100 : 0;
    
    const weekRetention = usersWeekAgo.length > 0 ? 
        (usersWeekAgo.filter(u => usersMonthAgo.includes(u)).length / usersMonthAgo.length) * 100 : 0;

    return {
        '1day': dayRetention,
        '7day': weekRetention,
        '30day': 0 // Would need longer historical data
    };
};

const getDashboardData = async (startDate, endDate) => {
    // Implementation for dashboard data export
    return {
        period: { startDate, endDate },
        summary: {
            totalUsers: await User.countDocuments(),
            activeUsers: (await UserActivity.distinct('user', {
                user: { $ne: null },
                createdAt: { $gte: startDate, $lte: endDate }
            })).length,
            totalActivities: await UserActivity.countDocuments({
                createdAt: { $gte: startDate, $lte: endDate }
            })
        }
    };
};

const getWellnessData = async (startDate, endDate) => {
    // Implementation for wellness data export
    return {
        moodEntries: await MoodEntry.countDocuments({
            createdAt: { $gte: startDate, $lte: endDate }
        }),
        avgMoodScore: (await MoodEntry.aggregate([
            { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
            { $group: { _id: null, avg: { $avg: '$mood' } } }
        ]))[0]?.avg || 0
    };
};

const getUsersData = async (startDate, endDate) => {
    return {
        totalUsers: await User.countDocuments(),
        newUsers: await User.countDocuments({
            createdAt: { $gte: startDate, $lte: endDate }
        })
    };
};

const getActivityData = async (startDate, endDate) => {
    return {
        totalActivities: await UserActivity.countDocuments({
            createdAt: { $gte: startDate, $lte: endDate }
        })
    };
};

const convertToCSV = (data) => {
    // Simple CSV conversion - in real implementation, use a proper CSV library
    return JSON.stringify(data);
};

module.exports = {
    trackActivity,
    getUserActivity,
    getDashboardOverview,
    getWellnessTrends,
    getFeatureUsage,
    getEngagementMetrics,
    exportAnalytics
};