const mongoose = require('mongoose');

// User Activity Schema - for tracking user actions
const userActivitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // null for anonymous users
    },
    sessionId: {
        type: String,
        required: true,
        index: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            // Authentication actions
            'login', 'logout', 'register', 'password-reset',
            
            // Mood tracking actions
            'mood-checkin', 'mood-view-history', 'mood-view-insights', 'phq9-assessment',
            
            // Appointment actions
            'appointment-book', 'appointment-cancel', 'appointment-reschedule', 'appointment-complete',
            'counselor-view', 'availability-check',
            
            // Resource actions
            'resource-view', 'resource-bookmark', 'resource-unbookmark', 'resource-rate',
            'resource-download', 'resource-share', 'resource-search', 'category-browse',
            
            // Forum actions
            'forum-post-create', 'forum-post-view', 'forum-comment-create', 'forum-vote-up',
            'forum-vote-down', 'forum-report', 'forum-search',
            
            // Crisis support actions
            'crisis-contact-view', 'crisis-report', 'crisis-resource-access', 'emergency-call',
            
            // General navigation
            'page-view', 'feature-use', 'search', 'filter-apply', 'language-change'
        ]
    },
    category: {
        type: String,
        required: true,
        enum: ['auth', 'mood', 'appointment', 'resource', 'forum', 'crisis', 'navigation', 'engagement']
    },
    targetType: {
        type: String,
        enum: ['user', 'mood-entry', 'appointment', 'resource', 'forum-post', 'forum-comment', 'counselor']
    },
    targetId: {
        type: String // Can be ObjectId string or other identifier
    },
    metadata: {
        type: mongoose.Schema.Mixed,
        default: {}
    },
    deviceInfo: {
        type: {
            type: String,
            enum: ['mobile', 'tablet', 'desktop'],
            default: 'desktop'
        },
        browser: String,
        os: String,
        screen: {
            width: Number,
            height: Number
        }
    },
    location: {
        country: String,
        state: String,
        city: String,
        timezone: String
    },
    duration: {
        type: Number, // Duration in seconds
        default: 0
    },
    ipAddress: String,
    userAgent: String
}, {
    timestamps: true
});

// System Metrics Schema - for tracking system-wide metrics
const systemMetricsSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        index: true
    },
    type: {
        type: String,
        required: true,
        enum: ['daily', 'weekly', 'monthly']
    },
    metrics: {
        // User metrics
        totalUsers: { type: Number, default: 0 },
        activeUsers: { type: Number, default: 0 },
        newUsers: { type: Number, default: 0 },
        usersByRole: {
            students: { type: Number, default: 0 },
            counselors: { type: Number, default: 0 },
            admins: { type: Number, default: 0 }
        },
        
        // Engagement metrics
        totalSessions: { type: Number, default: 0 },
        avgSessionDuration: { type: Number, default: 0 },
        pageViews: { type: Number, default: 0 },
        bounceRate: { type: Number, default: 0 },
        
        // Feature usage
        moodCheckIns: { type: Number, default: 0 },
        phq9Assessments: { type: Number, default: 0 },
        appointmentsBooked: { type: Number, default: 0 },
        appointmentsCompleted: { type: Number, default: 0 },
        resourcesViewed: { type: Number, default: 0 },
        resourcesBookmarked: { type: Number, default: 0 },
        forumPosts: { type: Number, default: 0 },
        forumComments: { type: Number, default: 0 },
        crisisReports: { type: Number, default: 0 },
        
        // Content metrics
        totalResources: { type: Number, default: 0 },
        totalForumPosts: { type: Number, default: 0 },
        totalForumComments: { type: Number, default: 0 },
        
        // Device breakdown
        deviceBreakdown: {
            mobile: { type: Number, default: 0 },
            tablet: { type: Number, default: 0 },
            desktop: { type: Number, default: 0 }
        },
        
        // Language usage
        languageUsage: {
            en: { type: Number, default: 0 },
            hi: { type: Number, default: 0 },
            ta: { type: Number, default: 0 },
            te: { type: Number, default: 0 }
        }
    }
}, {
    timestamps: true
});

// Wellness Trends Schema - for tracking mental health trends
const wellnessTrendsSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        index: true
    },
    period: {
        type: String,
        required: true,
        enum: ['daily', 'weekly', 'monthly']
    },
    demographics: {
        ageGroup: {
            type: String,
            enum: ['18-20', '21-23', '24-26', '27-29', '30+']
        },
        gender: {
            type: String,
            enum: ['male', 'female', 'other', 'prefer-not-to-say']
        },
        academicYear: {
            type: String,
            enum: ['first-year', 'second-year', 'third-year', 'fourth-year', 'graduate', 'phd']
        },
        department: String
    },
    moodTrends: {
        averageMood: { type: Number, default: 0 },
        moodDistribution: {
            excellent: { type: Number, default: 0 },
            good: { type: Number, default: 0 },
            okay: { type: Number, default: 0 },
            poor: { type: Number, default: 0 },
            terrible: { type: Number, default: 0 }
        },
        moodVariability: { type: Number, default: 0 }, // Standard deviation
        trendDirection: {
            type: String,
            enum: ['improving', 'stable', 'declining'],
            default: 'stable'
        }
    },
    assessmentResults: {
        phq9: {
            averageScore: { type: Number, default: 0 },
            riskLevels: {
                minimal: { type: Number, default: 0 },
                mild: { type: Number, default: 0 },
                moderate: { type: Number, default: 0 },
                moderatelySevere: { type: Number, default: 0 },
                severe: { type: Number, default: 0 }
            }
        }
    },
    supportSeeking: {
        appointmentsRequested: { type: Number, default: 0 },
        crisisSupport: { type: Number, default: 0 },
        resourceAccess: { type: Number, default: 0 },
        forumParticipation: { type: Number, default: 0 }
    },
    timePatterns: {
        peakUsageHours: [Number], // Hours of day (0-23)
        weekdayVsWeekend: {
            weekday: { type: Number, default: 0 },
            weekend: { type: Number, default: 0 }
        },
        seasonalPatterns: {
            spring: { type: Number, default: 0 },
            summer: { type: Number, default: 0 },
            fall: { type: Number, default: 0 },
            winter: { type: Number, default: 0 }
        }
    }
}, {
    timestamps: true
});

// Feature Usage Schema - for tracking specific feature adoption
const featureUsageSchema = new mongoose.Schema({
    feature: {
        type: String,
        required: true,
        enum: [
            'mood-tracking', 'phq9-assessment', 'appointment-booking', 'resource-library',
            'peer-forum', 'crisis-support', 'counselor-chat', 'self-help-tools',
            'meditation-exercises', 'mood-insights', 'progress-tracking', 'goal-setting'
        ]
    },
    date: {
        type: Date,
        required: true,
        index: true
    },
    period: {
        type: String,
        required: true,
        enum: ['daily', 'weekly', 'monthly']
    },
    usage: {
        totalUsers: { type: Number, default: 0 },
        newUsers: { type: Number, default: 0 },
        returningUsers: { type: Number, default: 0 },
        totalSessions: { type: Number, default: 0 },
        avgSessionsPerUser: { type: Number, default: 0 },
        totalActions: { type: Number, default: 0 },
        avgActionsPerSession: { type: Number, default: 0 },
        conversionRate: { type: Number, default: 0 }, // From view to action
        retentionRate: { type: Number, default: 0 }, // 7-day retention
        satisfactionScore: { type: Number, default: 0 } // Based on ratings/feedback
    },
    demographics: {
        byRole: {
            students: { type: Number, default: 0 },
            counselors: { type: Number, default: 0 },
            admins: { type: Number, default: 0 }
        },
        byDevice: {
            mobile: { type: Number, default: 0 },
            tablet: { type: Number, default: 0 },
            desktop: { type: Number, default: 0 }
        },
        byLanguage: {
            en: { type: Number, default: 0 },
            hi: { type: Number, default: 0 },
            ta: { type: Number, default: 0 },
            te: { type: Number, default: 0 }
        }
    }
}, {
    timestamps: true
});

// Performance Metrics Schema - for API and system performance
const performanceMetricsSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        index: true
    },
    period: {
        type: String,
        required: true,
        enum: ['hourly', 'daily']
    },
    api: {
        totalRequests: { type: Number, default: 0 },
        successfulRequests: { type: Number, default: 0 },
        errorRequests: { type: Number, default: 0 },
        averageResponseTime: { type: Number, default: 0 },
        p95ResponseTime: { type: Number, default: 0 },
        p99ResponseTime: { type: Number, default: 0 },
        endpointBreakdown: {
            auth: { requests: Number, avgTime: Number, errorRate: Number },
            mood: { requests: Number, avgTime: Number, errorRate: Number },
            appointments: { requests: Number, avgTime: Number, errorRate: Number },
            resources: { requests: Number, avgTime: Number, errorRate: Number },
            forum: { requests: Number, avgTime: Number, errorRate: Number },
            crisis: { requests: Number, avgTime: Number, errorRate: Number }
        }
    },
    database: {
        connectionCount: { type: Number, default: 0 },
        averageQueryTime: { type: Number, default: 0 },
        slowQueries: { type: Number, default: 0 },
        failedQueries: { type: Number, default: 0 }
    },
    system: {
        cpuUsage: { type: Number, default: 0 },
        memoryUsage: { type: Number, default: 0 },
        diskUsage: { type: Number, default: 0 },
        uptime: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});

// Indexes for UserActivity
userActivitySchema.index({ user: 1, createdAt: -1 });
userActivitySchema.index({ sessionId: 1, createdAt: -1 });
userActivitySchema.index({ action: 1, createdAt: -1 });
userActivitySchema.index({ category: 1, createdAt: -1 });
userActivitySchema.index({ targetType: 1, targetId: 1 });
userActivitySchema.index({ createdAt: -1 });

// Indexes for SystemMetrics
systemMetricsSchema.index({ date: -1, type: 1 });

// Indexes for WellnessTrends
wellnessTrendsSchema.index({ date: -1, period: 1 });
wellnessTrendsSchema.index({ 'demographics.ageGroup': 1, date: -1 });
wellnessTrendsSchema.index({ 'demographics.department': 1, date: -1 });

// Indexes for FeatureUsage
featureUsageSchema.index({ feature: 1, date: -1 });
featureUsageSchema.index({ date: -1, period: 1 });

// Indexes for PerformanceMetrics
performanceMetricsSchema.index({ date: -1, period: 1 });

// Static methods for UserActivity
userActivitySchema.statics.getActiveUsers = function(startDate, endDate) {
    return this.distinct('user', {
        user: { $ne: null },
        createdAt: { $gte: startDate, $lte: endDate }
    });
};

userActivitySchema.statics.getTopActions = function(startDate, endDate, limit = 10) {
    return this.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$action',
                count: { $sum: 1 },
                uniqueUsers: { $addToSet: '$user' }
            }
        },
        {
            $project: {
                action: '$_id',
                count: 1,
                uniqueUsers: { $size: '$uniqueUsers' }
            }
        },
        {
            $sort: { count: -1 }
        },
        {
            $limit: limit
        }
    ]);
};

// Static methods for SystemMetrics
systemMetricsSchema.statics.getLatestMetrics = function(type = 'daily', limit = 30) {
    return this.find({ type })
        .sort({ date: -1 })
        .limit(limit);
};

// Static methods for WellnessTrends
wellnessTrendsSchema.statics.getMoodTrends = function(startDate, endDate, demographics = {}) {
    const matchQuery = {
        date: { $gte: startDate, $lte: endDate }
    };

    // Add demographic filters
    Object.keys(demographics).forEach(key => {
        if (demographics[key]) {
            matchQuery[`demographics.${key}`] = demographics[key];
        }
    });

    return this.find(matchQuery)
        .sort({ date: 1 })
        .select('date moodTrends assessmentResults');
};

// Create models
const UserActivity = mongoose.model('UserActivity', userActivitySchema);
const SystemMetrics = mongoose.model('SystemMetrics', systemMetricsSchema);
const WellnessTrends = mongoose.model('WellnessTrends', wellnessTrendsSchema);
const FeatureUsage = mongoose.model('FeatureUsage', featureUsageSchema);
const PerformanceMetrics = mongoose.model('PerformanceMetrics', performanceMetricsSchema);

module.exports = {
    UserActivity,
    SystemMetrics,
    WellnessTrends,
    FeatureUsage,
    PerformanceMetrics
};