const mongoose = require('mongoose');

// Resource Category Schema
const resourceCategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Category name is required'],
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    icon: {
        type: String, // Icon name or URL
        default: 'folder'
    },
    color: {
        type: String, // Hex color code
        default: '#3B82F6'
    },
    parentCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ResourceCategory',
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    sortOrder: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Resource Schema
const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Resource title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Resource description is required'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    content: {
        type: String,
        required: function() {
            return this.resourceType === 'article' || this.resourceType === 'guide';
        }
    },
    excerpt: {
        type: String,
        maxlength: [300, 'Excerpt cannot exceed 300 characters']
    },
    resourceType: {
        type: String,
        enum: [
            'article',
            'video',
            'audio',
            'pdf',
            'guide',
            'worksheet',
            'assessment',
            'meditation',
            'exercise',
            'book-recommendation',
            'external-link',
            'app-recommendation'
        ],
        required: true
    },
    categories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ResourceCategory',
        required: true
    }],
    tags: [{
        type: String,
        lowercase: true,
        trim: true
    }],
    targetAudience: [{
        type: String,
        enum: ['students', 'counselors', 'faculty', 'parents', 'general'],
        default: ['students']
    }],
    difficultyLevel: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },
    estimatedDuration: {
        value: Number, // in minutes
        unit: {
            type: String,
            enum: ['minutes', 'hours', 'days', 'weeks'],
            default: 'minutes'
        }
    },
    language: {
        type: String,
        enum: ['en', 'hi', 'ta', 'te'], // English, Hindi, Tamil, Telugu
        default: 'en'
    },
    // Media and file information
    mediaUrl: String, // For video, audio, PDF files
    thumbnailUrl: String,
    externalUrl: String, // For external resources
    fileSize: Number, // in bytes
    downloadable: {
        type: Boolean,
        default: false
    },
    // Content metadata
    author: {
        name: String,
        credentials: String,
        bio: String,
        profileImage: String
    },
    source: {
        name: String,
        url: String,
        credibility: {
            type: String,
            enum: ['high', 'medium', 'low'],
            default: 'medium'
        }
    },
    // Engagement metrics
    viewCount: {
        type: Number,
        default: 0
    },
    downloadCount: {
        type: Number,
        default: 0
    },
    shareCount: {
        type: Number,
        default: 0
    },
    bookmarkCount: {
        type: Number,
        default: 0
    },
    averageRating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    totalRatings: {
        type: Number,
        default: 0
    },
    // Content status
    status: {
        type: String,
        enum: ['draft', 'published', 'archived', 'under-review'],
        default: 'draft'
    },
    featured: {
        type: Boolean,
        default: false
    },
    premium: {
        type: Boolean,
        default: false
    },
    // SEO and accessibility
    seoTitle: String,
    seoDescription: String,
    keywords: [String],
    accessibility: {
        hasAltText: {
            type: Boolean,
            default: false
        },
        hasTranscript: {
            type: Boolean,
            default: false
        },
        hasSubtitles: {
            type: Boolean,
            default: false
        }
    },
    // Publishing information
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    lastModifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    publishedAt: Date,
    scheduledAt: Date,
    // Related resources
    relatedResources: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource'
    }],
    prerequisites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource'
    }],
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: Date,
    deletedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Resource Rating Schema
const resourceRatingSchema = new mongoose.Schema({
    resource: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    review: {
        type: String,
        maxlength: [1000, 'Review cannot exceed 1000 characters']
    },
    isAnonymous: {
        type: Boolean,
        default: false
    },
    helpful: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    reported: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reason: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    status: {
        type: String,
        enum: ['active', 'hidden', 'flagged'],
        default: 'active'
    }
}, {
    timestamps: true
});

// User Resource Interaction Schema (for personalization)
const resourceInteractionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    resource: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource',
        required: true
    },
    interactionType: {
        type: String,
        enum: ['view', 'bookmark', 'share', 'download', 'complete', 'like', 'comment'],
        required: true
    },
    progress: {
        type: Number, // Percentage completion for guides, courses, etc.
        min: 0,
        max: 100,
        default: 0
    },
    timeSpent: {
        type: Number, // in seconds
        default: 0
    },
    deviceType: {
        type: String,
        enum: ['mobile', 'tablet', 'desktop'],
        default: 'desktop'
    },
    sessionId: String,
    metadata: {
        type: mongoose.Schema.Mixed,
        default: {}
    }
}, {
    timestamps: true
});

// User Learning Path Schema
const learningPathSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ResourceCategory',
        required: true
    },
    resources: [{
        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Resource',
            required: true
        },
        order: {
            type: Number,
            required: true
        },
        isRequired: {
            type: Boolean,
            default: true
        }
    }],
    estimatedDuration: {
        value: Number,
        unit: String
    },
    difficultyLevel: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },
    targetAudience: [{
        type: String,
        enum: ['students', 'counselors', 'faculty', 'parents'],
        default: ['students']
    }],
    completionCriteria: {
        resourcesRequired: Number, // Minimum resources to complete
        assessmentRequired: Boolean,
        minimumScore: Number
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// User Learning Path Progress Schema
const learningPathProgressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    learningPath: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LearningPath',
        required: true
    },
    completedResources: [{
        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Resource'
        },
        completedAt: {
            type: Date,
            default: Date.now
        },
        score: Number // For assessments
    }],
    currentResource: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resource'
    },
    overallProgress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    lastActivityAt: {
        type: Date,
        default: Date.now
    },
    completedAt: Date,
    status: {
        type: String,
        enum: ['not-started', 'in-progress', 'completed', 'paused'],
        default: 'not-started'
    }
}, {
    timestamps: true
});

// Indexes for ResourceCategory
resourceCategorySchema.index({ slug: 1 });
resourceCategorySchema.index({ parentCategory: 1 });
resourceCategorySchema.index({ isActive: 1, sortOrder: 1 });

// Indexes for Resource
resourceSchema.index({ title: 'text', description: 'text', content: 'text' });
resourceSchema.index({ categories: 1, status: 1 });
resourceSchema.index({ resourceType: 1, status: 1 });
resourceSchema.index({ tags: 1 });
resourceSchema.index({ targetAudience: 1 });
resourceSchema.index({ language: 1 });
resourceSchema.index({ featured: 1, status: 1 });
resourceSchema.index({ createdAt: -1 });
resourceSchema.index({ averageRating: -1, totalRatings: -1 });
resourceSchema.index({ viewCount: -1 });

// Indexes for ResourceRating
resourceRatingSchema.index({ resource: 1, user: 1 }, { unique: true });
resourceRatingSchema.index({ resource: 1, rating: -1 });

// Indexes for ResourceInteraction
resourceInteractionSchema.index({ user: 1, resource: 1 });
resourceInteractionSchema.index({ user: 1, interactionType: 1, createdAt: -1 });
resourceInteractionSchema.index({ resource: 1, interactionType: 1 });

// Indexes for LearningPath
learningPathSchema.index({ category: 1, isActive: 1 });
learningPathSchema.index({ targetAudience: 1, isActive: 1 });

// Indexes for LearningPathProgress
learningPathProgressSchema.index({ user: 1, learningPath: 1 }, { unique: true });
learningPathProgressSchema.index({ user: 1, status: 1 });

// Virtuals for Resource
resourceSchema.virtual('slug').get(function() {
    return this.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
});

resourceSchema.virtual('readingTime').get(function() {
    if (this.content && this.resourceType === 'article') {
        const wordsPerMinute = 200;
        const wordCount = this.content.split(/\s+/).length;
        return Math.ceil(wordCount / wordsPerMinute);
    }
    return this.estimatedDuration?.value || 0;
});

// Pre-save middleware for Resource
resourceSchema.pre('save', function(next) {
    if (this.isModified('title') && !this.excerpt && this.description) {
        this.excerpt = this.description.substring(0, 300);
    }
    
    if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
        this.publishedAt = new Date();
    }
    
    next();
});

// Static methods for Resource
resourceSchema.statics.getFeaturedResources = function(limit = 5) {
    return this.find({
        featured: true,
        status: 'published',
        isDeleted: false
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('categories', 'name slug color')
    .lean();
};

resourceSchema.statics.getPopularResources = function(limit = 10) {
    return this.find({
        status: 'published',
        isDeleted: false
    })
    .sort({ viewCount: -1, averageRating: -1 })
    .limit(limit)
    .populate('categories', 'name slug color')
    .lean();
};

resourceSchema.statics.getRecentResources = function(limit = 10) {
    return this.find({
        status: 'published',
        isDeleted: false
    })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .populate('categories', 'name slug color')
    .lean();
};

// Pre-save middleware for ResourceCategory
resourceCategorySchema.pre('save', function(next) {
    if (this.isModified('name') && !this.slug) {
        this.slug = this.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
    }
    next();
});

// Create models
const ResourceCategory = mongoose.model('ResourceCategory', resourceCategorySchema);
const Resource = mongoose.model('Resource', resourceSchema);
const ResourceRating = mongoose.model('ResourceRating', resourceRatingSchema);
const ResourceInteraction = mongoose.model('ResourceInteraction', resourceInteractionSchema);
const LearningPath = mongoose.model('LearningPath', learningPathSchema);
const LearningPathProgress = mongoose.model('LearningPathProgress', learningPathProgressSchema);

module.exports = {
    ResourceCategory,
    Resource,
    ResourceRating,
    ResourceInteraction,
    LearningPath,
    LearningPathProgress
};