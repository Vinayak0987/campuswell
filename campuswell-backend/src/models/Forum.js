const mongoose = require('mongoose');

// Forum Post Schema
const forumPostSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Post title is required'],
        trim: true,
        maxlength: [200, 'Title cannot exceed 200 characters']
    },
    content: {
        type: String,
        required: [true, 'Post content is required'],
        maxlength: [5000, 'Content cannot exceed 5000 characters']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // null for anonymous posts
    },
    isAnonymous: {
        type: Boolean,
        default: false
    },
    anonymousName: {
        type: String,
        default: 'Anonymous',
        trim: true
    },
    category: {
        type: String,
        enum: [
            'general',
            'anxiety',
            'depression',
            'relationships',
            'academic-stress',
            'self-care',
            'success-stories',
            'support-groups',
            'other'
        ],
        default: 'general'
    },
    tags: [{
        type: String,
        lowercase: true,
        trim: true
    }],
    isModerated: {
        type: Boolean,
        default: false
    },
    moderationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    moderatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    moderationNotes: String,
    isPinned: {
        type: Boolean,
        default: false
    },
    isLocked: {
        type: Boolean,
        default: false
    },
    votesUp: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    votesDown: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    reportCount: {
        type: Number,
        default: 0
    },
    viewCount: {
        type: Number,
        default: 0
    },
    commentCount: {
        type: Number,
        default: 0
    },
    lastActivity: {
        type: Date,
        default: Date.now
    },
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

// Forum Comment Schema
const forumCommentSchema = new mongoose.Schema({
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ForumPost',
        required: true
    },
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ForumComment',
        default: null // null for top-level comments
    },
    content: {
        type: String,
        required: [true, 'Comment content is required'],
        maxlength: [2000, 'Comment cannot exceed 2000 characters']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null // null for anonymous comments
    },
    isAnonymous: {
        type: Boolean,
        default: false
    },
    anonymousName: {
        type: String,
        default: 'Anonymous',
        trim: true
    },
    isModerated: {
        type: Boolean,
        default: false
    },
    moderationStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved' // Comments auto-approved unless flagged
    },
    moderatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    moderationNotes: String,
    votesUp: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    votesDown: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    reportCount: {
        type: Number,
        default: 0
    },
    replyCount: {
        type: Number,
        default: 0
    },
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

// Forum Report Schema
const forumReportSchema = new mongoose.Schema({
    reportType: {
        type: String,
        enum: ['post', 'comment'],
        required: true
    },
    targetPost: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ForumPost'
    },
    targetComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ForumComment'
    },
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reason: {
        type: String,
        enum: [
            'harassment',
            'hate-speech',
            'spam',
            'inappropriate-content',
            'misinformation',
            'self-harm',
            'violence',
            'other'
        ],
        required: true
    },
    description: {
        type: String,
        maxlength: [500, 'Report description cannot exceed 500 characters']
    },
    status: {
        type: String,
        enum: ['pending', 'investigating', 'resolved', 'dismissed'],
        default: 'pending'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    reviewNotes: String,
    actionTaken: {
        type: String,
        enum: ['none', 'content-removed', 'user-warned', 'user-suspended', 'user-banned'],
        default: 'none'
    },
    resolvedAt: Date
}, {
    timestamps: true
});

// Virtuals for ForumPost
forumPostSchema.virtual('upvoteCount').get(function() {
    return this.votesUp ? this.votesUp.length : 0;
});

forumPostSchema.virtual('downvoteCount').get(function() {
    return this.votesDown ? this.votesDown.length : 0;
});

forumPostSchema.virtual('netVotes').get(function() {
    return this.upvoteCount - this.downvoteCount;
});

forumPostSchema.virtual('authorName').get(function() {
    if (this.isAnonymous) {
        return this.anonymousName || 'Anonymous';
    }
    return this.author && this.author.name ? this.author.name : 'Unknown User';
});

// Virtuals for ForumComment
forumCommentSchema.virtual('upvoteCount').get(function() {
    return this.votesUp ? this.votesUp.length : 0;
});

forumCommentSchema.virtual('downvoteCount').get(function() {
    return this.votesDown ? this.votesDown.length : 0;
});

forumCommentSchema.virtual('netVotes').get(function() {
    return this.upvoteCount - this.downvoteCount;
});

forumCommentSchema.virtual('authorName').get(function() {
    if (this.isAnonymous) {
        return this.anonymousName || 'Anonymous';
    }
    return this.author && this.author.name ? this.author.name : 'Unknown User';
});

// Indexes for ForumPost
forumPostSchema.index({ category: 1, moderationStatus: 1, createdAt: -1 });
forumPostSchema.index({ author: 1, createdAt: -1 });
forumPostSchema.index({ tags: 1 });
forumPostSchema.index({ lastActivity: -1 });
forumPostSchema.index({ netVotes: -1, createdAt: -1 });
forumPostSchema.index({ title: 'text', content: 'text' });

// Indexes for ForumComment
forumCommentSchema.index({ post: 1, createdAt: 1 });
forumCommentSchema.index({ parentComment: 1, createdAt: 1 });
forumCommentSchema.index({ author: 1, createdAt: -1 });

// Indexes for ForumReport
forumReportSchema.index({ status: 1, createdAt: -1 });
forumReportSchema.index({ reportedBy: 1, createdAt: -1 });
forumReportSchema.index({ targetPost: 1 });
forumReportSchema.index({ targetComment: 1 });

// Middleware to update lastActivity on post updates
forumPostSchema.pre('save', function(next) {
    if (this.isModified() && !this.isNew) {
        this.lastActivity = new Date();
    }
    next();
});

// Middleware to update comment count on post when comment is saved
forumCommentSchema.post('save', async function() {
    try {
        await mongoose.model('ForumPost').findByIdAndUpdate(
            this.post,
            {
                $inc: { commentCount: 1 },
                lastActivity: new Date()
            }
        );
    } catch (error) {
        console.error('Error updating post comment count:', error);
    }
});

// Middleware to update reply count on parent comment
forumCommentSchema.post('save', async function() {
    if (this.parentComment) {
        try {
            await mongoose.model('ForumComment').findByIdAndUpdate(
                this.parentComment,
                { $inc: { replyCount: 1 } }
            );
        } catch (error) {
            console.error('Error updating comment reply count:', error);
        }
    }
});

// Static methods for ForumPost
forumPostSchema.statics.getPopularPosts = function(limit = 10) {
    return this.find({
        moderationStatus: 'approved',
        isDeleted: false
    })
    .sort({ netVotes: -1, viewCount: -1, createdAt: -1 })
    .limit(limit)
    .populate('author', 'name profilePicture')
    .lean();
};

forumPostSchema.statics.getRecentPosts = function(limit = 10) {
    return this.find({
        moderationStatus: 'approved',
        isDeleted: false
    })
    .sort({ lastActivity: -1 })
    .limit(limit)
    .populate('author', 'name profilePicture')
    .lean();
};

// Create models
const ForumPost = mongoose.model('ForumPost', forumPostSchema);
const ForumComment = mongoose.model('ForumComment', forumCommentSchema);
const ForumReport = mongoose.model('ForumReport', forumReportSchema);

module.exports = {
    ForumPost,
    ForumComment,
    ForumReport
};