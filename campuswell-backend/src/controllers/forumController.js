const { ForumPost, ForumComment, ForumReport } = require('../models/Forum');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const mongoose = require('mongoose');

// =============================================================================
// FORUM POSTS
// =============================================================================

/**
 * @desc    Get all forum posts with filtering, sorting, and pagination
 * @route   GET /api/v1/forum/posts
 * @access  Public
 */
const getPosts = catchAsync(async (req, res, next) => {
    const {
        category,
        tags,
        search,
        sortBy = 'recent', // recent, popular, mostComments, oldest
        page = 1,
        limit = 20,
        authorId,
        includePending = false
    } = req.query;

    // Build query
    let query = { isDeleted: false };

    // Only include approved posts for non-moderators
    if (!includePending || !req.user || req.user.role !== 'admin') {
        query.moderationStatus = 'approved';
    }

    if (category) {
        query.category = category;
    }

    if (tags) {
        const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase());
        query.tags = { $in: tagArray };
    }

    if (authorId) {
        query.author = authorId;
    }

    if (search) {
        query.$text = { $search: search };
    }

    // Build sort criteria
    let sort = {};
    switch (sortBy) {
        case 'popular':
            sort = { netVotes: -1, createdAt: -1 };
            break;
        case 'mostComments':
            sort = { commentCount: -1, createdAt: -1 };
            break;
        case 'oldest':
            sort = { createdAt: 1 };
            break;
        case 'recent':
        default:
            sort = { isPinned: -1, lastActivity: -1 };
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const posts = await ForumPost.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('author', 'name profilePicture')
        .populate('moderatedBy', 'name')
        .lean();

    // Get total count for pagination
    const total = await ForumPost.countDocuments(query);

    // Add computed fields for each post
    const postsWithDetails = posts.map(post => ({
        ...post,
        upvoteCount: post.votesUp ? post.votesUp.length : 0,
        downvoteCount: post.votesDown ? post.votesDown.length : 0,
        netVotes: (post.votesUp ? post.votesUp.length : 0) - (post.votesDown ? post.votesDown.length : 0),
        authorName: post.isAnonymous ? (post.anonymousName || 'Anonymous') : 
                   (post.author?.name || 'Unknown User'),
        // Don't expose vote details to reduce payload size
        votesUp: undefined,
        votesDown: undefined
    }));

    res.status(200).json({
        success: true,
        data: {
            posts: postsWithDetails,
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

/**
 * @desc    Get a single forum post by ID
 * @route   GET /api/v1/forum/posts/:id
 * @access  Public
 */
const getPost = catchAsync(async (req, res, next) => {
    const post = await ForumPost.findById(req.params.id)
        .populate('author', 'name profilePicture')
        .populate('moderatedBy', 'name');

    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    // Check if post is approved (unless user is moderator)
    if (post.moderationStatus !== 'approved' && 
        (!req.user || req.user.role !== 'admin')) {
        return next(new AppError('Post not found', 404));
    }

    // Increment view count
    await ForumPost.findByIdAndUpdate(req.params.id, {
        $inc: { viewCount: 1 }
    });

    // Check if current user has voted on this post
    let userVote = null;
    if (req.user) {
        const upvote = post.votesUp.find(vote => vote.user.toString() === req.user._id.toString());
        const downvote = post.votesDown.find(vote => vote.user.toString() === req.user._id.toString());
        
        if (upvote) userVote = 'up';
        else if (downvote) userVote = 'down';
    }

    const postData = {
        ...post.toObject(),
        upvoteCount: post.votesUp.length,
        downvoteCount: post.votesDown.length,
        netVotes: post.votesUp.length - post.votesDown.length,
        authorName: post.isAnonymous ? (post.anonymousName || 'Anonymous') : 
                   (post.author?.name || 'Unknown User'),
        userVote,
        // Remove vote details from response
        votesUp: undefined,
        votesDown: undefined
    };

    res.status(200).json({
        success: true,
        data: { post: postData }
    });
});

/**
 * @desc    Create a new forum post
 * @route   POST /api/v1/forum/posts
 * @access  Private/Public (anonymous allowed)
 */
const createPost = catchAsync(async (req, res, next) => {
    const {
        title,
        content,
        category = 'general',
        tags = [],
        isAnonymous = false,
        anonymousName = 'Anonymous'
    } = req.body;

    // Validate required fields
    if (!title || !content) {
        return next(new AppError('Title and content are required', 400));
    }

    // Create post data
    const postData = {
        title: title.trim(),
        content: content.trim(),
        category,
        tags: tags.map(tag => tag.trim().toLowerCase()),
        isAnonymous,
        anonymousName: isAnonymous ? (anonymousName || 'Anonymous') : undefined
    };

    // Add author if user is authenticated
    if (req.user) {
        postData.author = req.user._id;
        // Override anonymous setting if user is authenticated but not explicitly anonymous
        if (!isAnonymous) {
            postData.isAnonymous = false;
        }
    } else {
        // Anonymous post
        postData.isAnonymous = true;
        postData.author = null;
    }

    // Auto-approve posts from counselors and admins
    if (req.user && (req.user.role === 'counselor' || req.user.role === 'admin')) {
        postData.moderationStatus = 'approved';
    }

    const post = await ForumPost.create(postData);
    await post.populate('author', 'name profilePicture');

    res.status(201).json({
        success: true,
        data: { post }
    });
});

/**
 * @desc    Update a forum post
 * @route   PUT /api/v1/forum/posts/:id
 * @access  Private (Author or Admin)
 */
const updatePost = catchAsync(async (req, res, next) => {
    const post = await ForumPost.findById(req.params.id);

    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    // Check permissions
    const isAuthor = post.author && post.author.toString() === req.user._id.toString();
    const isModerator = req.user.role === 'admin';
    
    if (!isAuthor && !isModerator) {
        return next(new AppError('Not authorized to update this post', 403));
    }

    const { title, content, category, tags } = req.body;

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (content) updateData.content = content.trim();
    if (category) updateData.category = category;
    if (tags) updateData.tags = tags.map(tag => tag.trim().toLowerCase());

    // If content is modified, reset moderation status (except for moderators)
    if ((title || content) && !isModerator) {
        updateData.moderationStatus = 'pending';
    }

    const updatedPost = await ForumPost.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
    ).populate('author', 'name profilePicture');

    res.status(200).json({
        success: true,
        data: { post: updatedPost }
    });
});

/**
 * @desc    Delete a forum post
 * @route   DELETE /api/v1/forum/posts/:id
 * @access  Private (Author or Admin)
 */
const deletePost = catchAsync(async (req, res, next) => {
    const post = await ForumPost.findById(req.params.id);

    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    // Check permissions
    const isAuthor = post.author && post.author.toString() === req.user._id.toString();
    const isModerator = req.user.role === 'admin';
    
    if (!isAuthor && !isModerator) {
        return next(new AppError('Not authorized to delete this post', 403));
    }

    // Soft delete
    await ForumPost.findByIdAndUpdate(req.params.id, {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: req.user._id
    });

    res.status(200).json({
        success: true,
        message: 'Post deleted successfully'
    });
});

/**
 * @desc    Vote on a forum post
 * @route   POST /api/v1/forum/posts/:id/vote
 * @access  Private
 */
const voteOnPost = catchAsync(async (req, res, next) => {
    const { voteType } = req.body; // 'up', 'down', or 'remove'
    const postId = req.params.id;
    const userId = req.user._id;

    if (!['up', 'down', 'remove'].includes(voteType)) {
        return next(new AppError('Invalid vote type. Must be up, down, or remove', 400));
    }

    const post = await ForumPost.findById(postId);
    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    // Remove existing votes
    await ForumPost.findByIdAndUpdate(postId, {
        $pull: {
            votesUp: { user: userId },
            votesDown: { user: userId }
        }
    });

    // Add new vote if not removing
    if (voteType === 'up') {
        await ForumPost.findByIdAndUpdate(postId, {
            $push: { votesUp: { user: userId } }
        });
    } else if (voteType === 'down') {
        await ForumPost.findByIdAndUpdate(postId, {
            $push: { votesDown: { user: userId } }
        });
    }

    // Get updated post with vote counts
    const updatedPost = await ForumPost.findById(postId).lean();
    const upvoteCount = updatedPost.votesUp.length;
    const downvoteCount = updatedPost.votesDown.length;

    res.status(200).json({
        success: true,
        data: {
            voteType: voteType === 'remove' ? null : voteType,
            upvoteCount,
            downvoteCount,
            netVotes: upvoteCount - downvoteCount
        }
    });
});

// =============================================================================
// FORUM COMMENTS
// =============================================================================

/**
 * @desc    Get comments for a post
 * @route   GET /api/v1/forum/posts/:postId/comments
 * @access  Public
 */
const getComments = catchAsync(async (req, res, next) => {
    const { postId } = req.params;
    const { page = 1, limit = 50, sortBy = 'oldest' } = req.query;

    // Verify post exists
    const post = await ForumPost.findById(postId);
    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    // Build sort criteria
    let sort = {};
    switch (sortBy) {
        case 'popular':
            sort = { netVotes: -1, createdAt: 1 };
            break;
        case 'newest':
            sort = { createdAt: -1 };
            break;
        case 'oldest':
        default:
            sort = { createdAt: 1 };
    }

    // Get top-level comments
    const skip = (page - 1) * limit;
    const comments = await ForumComment.find({
        post: postId,
        parentComment: null,
        isDeleted: false,
        moderationStatus: 'approved'
    })
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .populate('author', 'name profilePicture')
    .lean();

    // Get replies for each comment
    const commentsWithReplies = await Promise.all(
        comments.map(async (comment) => {
            const replies = await ForumComment.find({
                parentComment: comment._id,
                isDeleted: false,
                moderationStatus: 'approved'
            })
            .sort({ createdAt: 1 })
            .limit(10) // Limit replies shown initially
            .populate('author', 'name profilePicture')
            .lean();

            return {
                ...comment,
                upvoteCount: comment.votesUp.length,
                downvoteCount: comment.votesDown.length,
                netVotes: comment.votesUp.length - comment.votesDown.length,
                authorName: comment.isAnonymous ? (comment.anonymousName || 'Anonymous') : 
                          (comment.author?.name || 'Unknown User'),
                replies: replies.map(reply => ({
                    ...reply,
                    upvoteCount: reply.votesUp.length,
                    downvoteCount: reply.votesDown.length,
                    netVotes: reply.votesUp.length - reply.votesDown.length,
                    authorName: reply.isAnonymous ? (reply.anonymousName || 'Anonymous') : 
                              (reply.author?.name || 'Unknown User'),
                    votesUp: undefined,
                    votesDown: undefined
                })),
                votesUp: undefined,
                votesDown: undefined
            };
        })
    );

    const total = await ForumComment.countDocuments({
        post: postId,
        parentComment: null,
        isDeleted: false,
        moderationStatus: 'approved'
    });

    res.status(200).json({
        success: true,
        data: {
            comments: commentsWithReplies,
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

/**
 * @desc    Create a comment on a post
 * @route   POST /api/v1/forum/posts/:postId/comments
 * @access  Private/Public (anonymous allowed)
 */
const createComment = catchAsync(async (req, res, next) => {
    const { postId } = req.params;
    const {
        content,
        parentCommentId = null,
        isAnonymous = false,
        anonymousName = 'Anonymous'
    } = req.body;

    if (!content || !content.trim()) {
        return next(new AppError('Comment content is required', 400));
    }

    // Verify post exists and is not locked
    const post = await ForumPost.findById(postId);
    if (!post || post.isDeleted) {
        return next(new AppError('Post not found', 404));
    }

    if (post.isLocked) {
        return next(new AppError('This post is locked and cannot accept new comments', 403));
    }

    // Verify parent comment exists if provided
    if (parentCommentId) {
        const parentComment = await ForumComment.findById(parentCommentId);
        if (!parentComment || parentComment.isDeleted) {
            return next(new AppError('Parent comment not found', 404));
        }
        if (parentComment.post.toString() !== postId) {
            return next(new AppError('Parent comment does not belong to this post', 400));
        }
    }

    const commentData = {
        post: postId,
        parentComment: parentCommentId,
        content: content.trim(),
        isAnonymous,
        anonymousName: isAnonymous ? (anonymousName || 'Anonymous') : undefined
    };

    // Add author if user is authenticated
    if (req.user) {
        commentData.author = req.user._id;
        if (!isAnonymous) {
            commentData.isAnonymous = false;
        }
    } else {
        commentData.isAnonymous = true;
        commentData.author = null;
    }

    const comment = await ForumComment.create(commentData);
    await comment.populate('author', 'name profilePicture');

    res.status(201).json({
        success: true,
        data: { comment }
    });
});

/**
 * @desc    Vote on a comment
 * @route   POST /api/v1/forum/comments/:id/vote
 * @access  Private
 */
const voteOnComment = catchAsync(async (req, res, next) => {
    const { voteType } = req.body;
    const commentId = req.params.id;
    const userId = req.user._id;

    if (!['up', 'down', 'remove'].includes(voteType)) {
        return next(new AppError('Invalid vote type. Must be up, down, or remove', 400));
    }

    const comment = await ForumComment.findById(commentId);
    if (!comment || comment.isDeleted) {
        return next(new AppError('Comment not found', 404));
    }

    // Remove existing votes
    await ForumComment.findByIdAndUpdate(commentId, {
        $pull: {
            votesUp: { user: userId },
            votesDown: { user: userId }
        }
    });

    // Add new vote if not removing
    if (voteType === 'up') {
        await ForumComment.findByIdAndUpdate(commentId, {
            $push: { votesUp: { user: userId } }
        });
    } else if (voteType === 'down') {
        await ForumComment.findByIdAndUpdate(commentId, {
            $push: { votesDown: { user: userId } }
        });
    }

    // Get updated comment with vote counts
    const updatedComment = await ForumComment.findById(commentId).lean();
    const upvoteCount = updatedComment.votesUp.length;
    const downvoteCount = updatedComment.votesDown.length;

    res.status(200).json({
        success: true,
        data: {
            voteType: voteType === 'remove' ? null : voteType,
            upvoteCount,
            downvoteCount,
            netVotes: upvoteCount - downvoteCount
        }
    });
});

// =============================================================================
// REPORTING AND MODERATION
// =============================================================================

/**
 * @desc    Report a post or comment
 * @route   POST /api/v1/forum/report
 * @access  Private
 */
const reportContent = catchAsync(async (req, res, next) => {
    const {
        reportType, // 'post' or 'comment'
        targetId,
        reason,
        description
    } = req.body;

    if (!['post', 'comment'].includes(reportType)) {
        return next(new AppError('Invalid report type', 400));
    }

    if (!targetId || !reason) {
        return next(new AppError('Target ID and reason are required', 400));
    }

    // Verify target exists
    let target;
    if (reportType === 'post') {
        target = await ForumPost.findById(targetId);
        if (!target || target.isDeleted) {
            return next(new AppError('Post not found', 404));
        }
    } else {
        target = await ForumComment.findById(targetId);
        if (!target || target.isDeleted) {
            return next(new AppError('Comment not found', 404));
        }
    }

    // Check if user has already reported this content
    const existingReport = await ForumReport.findOne({
        reportType,
        [reportType === 'post' ? 'targetPost' : 'targetComment']: targetId,
        reportedBy: req.user._id
    });

    if (existingReport) {
        return next(new AppError('You have already reported this content', 400));
    }

    const reportData = {
        reportType,
        reason,
        description,
        reportedBy: req.user._id
    };

    if (reportType === 'post') {
        reportData.targetPost = targetId;
    } else {
        reportData.targetComment = targetId;
    }

    const report = await ForumReport.create(reportData);

    // Increment report count on target
    const updateField = reportType === 'post' ? 
        { $inc: { reportCount: 1 } } : 
        { $inc: { reportCount: 1 } };
    
    if (reportType === 'post') {
        await ForumPost.findByIdAndUpdate(targetId, updateField);
    } else {
        await ForumComment.findByIdAndUpdate(targetId, updateField);
    }

    res.status(201).json({
        success: true,
        message: 'Content reported successfully',
        data: { report }
    });
});

/**
 * @desc    Get forum categories and statistics (now returns chat-based forum categories)
 * @route   GET /api/v1/forum/categories
 * @access  Public
 */
const getCategories = catchAsync(async (req, res, next) => {
    const ChatMessage = require('../../models/ChatMessage');
    
    const categories = [
        { id: 'general-discussion', name: 'General Discussion', description: 'Open discussion for general wellness topics', value: 'general' },
        { id: 'anxiety-support', name: 'Anxiety & Stress', description: 'Support group for anxiety and stress management', value: 'anxiety' },
        { id: 'depression-support', name: 'Depression Support', description: 'Safe space for depression support and understanding', value: 'depression' },
        { id: 'academic-stress', name: 'Academic Stress', description: 'Discussion about academic pressure and study-life balance', value: 'academic-stress' },
        { id: 'relationships', name: 'Relationships', description: 'Talk about relationship challenges and support', value: 'relationships' },
        { id: 'self-care', name: 'Self Care', description: 'Share self-care tips and experiences', value: 'self-care' },
        { id: 'success-stories', name: 'Success Stories', description: 'Share your wellness journey and inspire others', value: 'success-stories' },
        { id: 'peer-connection', name: 'Peer Connection', description: 'Connect with fellow students for casual conversation', value: 'peer-connection' }
    ];

    // Get message counts for each forum chat room
    const categoriesWithCounts = await Promise.all(
        categories.map(async (category) => {
            const roomId = `forum-${category.id}`;
            const messageCount = await ChatMessage.countDocuments({
                room: roomId,
                isDeleted: false
            });
            
            // Get recent activity (last message timestamp)
            const lastMessage = await ChatMessage.findOne({
                room: roomId,
                isDeleted: false
            }).sort({ createdAt: -1 }).select('createdAt');
            
            return { 
                ...category, 
                messageCount,
                lastActivity: lastMessage ? lastMessage.createdAt : null,
                roomId,
                type: 'forum-chat' // Indicate this is a forum-based chat room
            };
        })
    );

    res.status(200).json({
        success: true,
        data: { 
            categories: categoriesWithCounts,
            message: 'Forum categories now work as anonymous chat rooms. Click to join!'
        }
    });
});

/**
 * @desc    Get trending posts and forum statistics
 * @route   GET /api/v1/forum/trending
 * @access  Public
 */
const getTrendingContent = catchAsync(async (req, res, next) => {
    // Get trending posts (high activity in last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const trendingPosts = await ForumPost.find({
        moderationStatus: 'approved',
        isDeleted: false,
        lastActivity: { $gte: oneDayAgo }
    })
    .sort({ commentCount: -1, netVotes: -1 })
    .limit(5)
    .populate('author', 'name profilePicture')
    .lean();

    // Get popular posts of all time
    const popularPosts = await ForumPost.getPopularPosts(5);

    // Get recent active posts
    const recentPosts = await ForumPost.getRecentPosts(5);

    // Get forum statistics
    const stats = {
        totalPosts: await ForumPost.countDocuments({
            moderationStatus: 'approved',
            isDeleted: false
        }),
        totalComments: await ForumComment.countDocuments({
            moderationStatus: 'approved',
            isDeleted: false
        }),
        activeUsers: await ForumPost.distinct('author', {
            moderationStatus: 'approved',
            isDeleted: false,
            author: { $ne: null },
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }).then(authors => authors.length)
    };

    res.status(200).json({
        success: true,
        data: {
            trending: trendingPosts,
            popular: popularPosts,
            recent: recentPosts,
            stats
        }
    });
});

/**
 * @desc    Join a forum discussion (creates/joins anonymous chat room)
 * @route   POST /api/v1/forum/join/:categoryId
 * @access  Public
 */
const joinForumDiscussion = catchAsync(async (req, res, next) => {
    const { categoryId } = req.params;
    const { sessionId } = req.body;
    const ChatMessage = require('../../models/ChatMessage');
    const crypto = require('crypto');
    
    const validCategories = [
        'general-discussion', 'anxiety-support', 'depression-support', 'academic-stress',
        'relationships', 'self-care', 'success-stories', 'peer-connection'
    ];
    
    if (!validCategories.includes(categoryId)) {
        return next(new AppError('Invalid forum category', 400));
    }
    
    // Generate anonymous identity
    const anonymousId = sessionId || `anon_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const roomId = `forum-${categoryId}`;
    
    // Generate anonymous nickname
    const nickname = await generateAnonymousNickname();
    
    // Get category info
    const categoryNames = {
        'general-discussion': 'General Discussion',
        'anxiety-support': 'Anxiety & Stress Support',
        'depression-support': 'Depression Support',
        'academic-stress': 'Academic Stress',
        'relationships': 'Relationships',
        'self-care': 'Self Care',
        'success-stories': 'Success Stories',
        'peer-connection': 'Peer Connection'
    };
    
    const category = {
        id: categoryId,
        name: categoryNames[categoryId],
        description: `Anonymous support discussion for ${categoryNames[categoryId]}`
    };
    
    // Get recent messages from this forum chat room
    const recentMessages = await ChatMessage.getRecentMessages(roomId, 50);
    
    // Send a system message if this is a new room (no messages)
    if (recentMessages.length === 0) {
        const welcomeMessage = new ChatMessage({
            room: roomId,
            sender: 'system',
            senderNickname: 'System',
            message: `Welcome to ${category.name}! This is an anonymous support chat. Share your thoughts and support each other. Remember to be kind and respectful.`,
            messageType: 'system',
            isAnonymous: true,
            metadata: {
                timestamp: new Date(),
                sessionId: 'system',
                roomType: 'forum'
            }
        });
        await welcomeMessage.save();
    }
    
    res.status(200).json({
        success: true,
        data: {
            roomId,
            category,
            anonymousId,
            nickname,
            sessionId: anonymousId,
            recentMessages: recentMessages.reverse(), // Show oldest first
            chatType: 'forum'
        },
        message: `Successfully joined ${category.name} anonymous discussion`
    });
});

// Helper function to generate anonymous nickname
async function generateAnonymousNickname() {
    const adjectives = [
        'Brave', 'Kind', 'Gentle', 'Strong', 'Wise', 'Calm', 'Bright', 'Hope',
        'Peace', 'Joy', 'Grace', 'Light', 'Caring', 'Warm', 'Safe', 'Free',
        'Quiet', 'Bold', 'Smart', 'True', 'Pure', 'Swift', 'Clear', 'Loyal'
    ];
    
    const nouns = [
        'Student', 'Scholar', 'Learner', 'Seeker', 'Helper', 'Friend', 'Ally',
        'Supporter', 'Guardian', 'Dreamer', 'Explorer', 'Builder', 'Healer',
        'Guide', 'Spirit', 'Soul', 'Heart', 'Voice', 'Mind', 'Companion',
        'Listener', 'Warrior', 'Phoenix', 'Star', 'River', 'Mountain', 'Ocean'
    ];
    
    const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
    const randomNumber = Math.floor(Math.random() * 999) + 1;
    
    return `${randomAdjective}${randomNoun}${randomNumber}`;
}

module.exports = {
    // Posts
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    voteOnPost,
    // Comments
    getComments,
    createComment,
    voteOnComment,
    // Moderation and reporting
    reportContent,
    // Utility
    getCategories,
    getTrendingContent,
    // Forum-Chat Integration
    joinForumDiscussion
};
