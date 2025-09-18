const express = require('express');
const {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    voteOnPost,
    getComments,
    createComment,
    voteOnComment,
    reportContent,
    getCategories,
    getTrendingContent,
    joinForumDiscussion
} = require('../controllers/forumController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ForumPost:
 *       type: object
 *       required:
 *         - title
 *         - content
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the forum post
 *         title:
 *           type: string
 *           maxLength: 200
 *           description: The title of the post
 *         content:
 *           type: string
 *           maxLength: 5000
 *           description: The content of the post
 *         author:
 *           type: string
 *           description: The author's user ID (null for anonymous posts)
 *         isAnonymous:
 *           type: boolean
 *           default: false
 *           description: Whether the post is anonymous
 *         anonymousName:
 *           type: string
 *           default: Anonymous
 *           description: Display name for anonymous posts
 *         category:
 *           type: string
 *           enum: [general, anxiety, depression, relationships, academic-stress, self-care, success-stories, support-groups, other]
 *           default: general
 *           description: The category of the post
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Tags associated with the post
 *         moderationStatus:
 *           type: string
 *           enum: [pending, approved, rejected]
 *           default: pending
 *           description: Moderation status of the post
 *         isPinned:
 *           type: boolean
 *           default: false
 *           description: Whether the post is pinned
 *         isLocked:
 *           type: boolean
 *           default: false
 *           description: Whether the post is locked for comments
 *         upvoteCount:
 *           type: number
 *           description: Number of upvotes
 *         downvoteCount:
 *           type: number
 *           description: Number of downvotes
 *         netVotes:
 *           type: number
 *           description: Net votes (upvotes - downvotes)
 *         commentCount:
 *           type: number
 *           description: Number of comments
 *         viewCount:
 *           type: number
 *           description: Number of views
 *         reportCount:
 *           type: number
 *           description: Number of reports
 *         lastActivity:
 *           type: string
 *           format: date-time
 *           description: Last activity timestamp
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the post was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the post was last updated
 * 
 *     ForumComment:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the comment
 *         post:
 *           type: string
 *           description: The post ID this comment belongs to
 *         parentComment:
 *           type: string
 *           description: The parent comment ID (null for top-level comments)
 *         content:
 *           type: string
 *           maxLength: 2000
 *           description: The content of the comment
 *         author:
 *           type: string
 *           description: The author's user ID (null for anonymous comments)
 *         isAnonymous:
 *           type: boolean
 *           default: false
 *           description: Whether the comment is anonymous
 *         anonymousName:
 *           type: string
 *           default: Anonymous
 *           description: Display name for anonymous comments
 *         moderationStatus:
 *           type: string
 *           enum: [pending, approved, rejected]
 *           default: approved
 *           description: Moderation status of the comment
 *         upvoteCount:
 *           type: number
 *           description: Number of upvotes
 *         downvoteCount:
 *           type: number
 *           description: Number of downvotes
 *         netVotes:
 *           type: number
 *           description: Net votes (upvotes - downvotes)
 *         replyCount:
 *           type: number
 *           description: Number of replies to this comment
 *         reportCount:
 *           type: number
 *           description: Number of reports
 *         replies:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ForumComment'
 *           description: Replies to this comment (if it's a top-level comment)
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the comment was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: When the comment was last updated
 * 
 *     ForumReport:
 *       type: object
 *       required:
 *         - reportType
 *         - targetId
 *         - reason
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the report
 *         reportType:
 *           type: string
 *           enum: [post, comment]
 *           description: Type of content being reported
 *         targetPost:
 *           type: string
 *           description: The post ID being reported (if reportType is post)
 *         targetComment:
 *           type: string
 *           description: The comment ID being reported (if reportType is comment)
 *         reportedBy:
 *           type: string
 *           description: The user ID who made the report
 *         reason:
 *           type: string
 *           enum: [harassment, hate-speech, spam, inappropriate-content, misinformation, self-harm, violence, other]
 *           description: Reason for reporting
 *         description:
 *           type: string
 *           maxLength: 500
 *           description: Additional description of the report
 *         status:
 *           type: string
 *           enum: [pending, investigating, resolved, dismissed]
 *           default: pending
 *           description: Status of the report
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the report was created
 *
 *     ForumCategory:
 *       type: object
 *       properties:
 *         value:
 *           type: string
 *           description: The category identifier
 *         label:
 *           type: string
 *           description: The display label for the category
 *         postCount:
 *           type: number
 *           description: Number of posts in this category
 *
 *     VoteResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         data:
 *           type: object
 *           properties:
 *             voteType:
 *               type: string
 *               enum: [up, down, null]
 *               description: Current vote type (null if removed)
 *             upvoteCount:
 *               type: number
 *               description: Total upvotes
 *             downvoteCount:
 *               type: number
 *               description: Total downvotes
 *             netVotes:
 *               type: number
 *               description: Net votes (upvotes - downvotes)
 */

// =============================================================================
// FORUM POST ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/forum/posts:
 *   get:
 *     summary: Get forum posts with filtering and pagination
 *     tags: [Forum]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Filter by tags (comma-separated)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title and content
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [recent, popular, mostComments, oldest]
 *           default: recent
 *         description: Sort criteria
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *         description: Filter by author ID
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
 *           default: 20
 *         description: Number of posts per page
 *     responses:
 *       200:
 *         description: Forum posts retrieved successfully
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
 *                     posts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumPost'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                         pages:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         hasNext:
 *                           type: boolean
 *                         hasPrev:
 *                           type: boolean
 */
router.get('/posts', optionalAuth, getPosts);

/**
 * @swagger
 * /api/v1/forum/posts:
 *   post:
 *     summary: Create a new forum post
 *     tags: [Forum]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               content:
 *                 type: string
 *                 maxLength: 5000
 *               category:
 *                 type: string
 *                 enum: [general, anxiety, depression, relationships, academic-stress, self-care, success-stories, support-groups, other]
 *                 default: general
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               isAnonymous:
 *                 type: boolean
 *                 default: false
 *               anonymousName:
 *                 type: string
 *                 default: Anonymous
 *     responses:
 *       201:
 *         description: Forum post created successfully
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
 *                     post:
 *                       $ref: '#/components/schemas/ForumPost'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized (for authenticated posts)
 */
router.post('/posts', optionalAuth, createPost);

/**
 * @swagger
 * /api/v1/forum/posts/{id}:
 *   get:
 *     summary: Get a single forum post by ID
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *     responses:
 *       200:
 *         description: Forum post retrieved successfully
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
 *                     post:
 *                       allOf:
 *                         - $ref: '#/components/schemas/ForumPost'
 *                         - type: object
 *                           properties:
 *                             userVote:
 *                               type: string
 *                               enum: [up, down, null]
 *                               description: Current user's vote on this post
 *       404:
 *         description: Post not found
 */
router.get('/posts/:id', optionalAuth, getPost);

/**
 * @swagger
 * /api/v1/forum/posts/{id}:
 *   put:
 *     summary: Update a forum post
 *     tags: [Forum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               content:
 *                 type: string
 *                 maxLength: 5000
 *               category:
 *                 type: string
 *                 enum: [general, anxiety, depression, relationships, academic-stress, self-care, success-stories, support-groups, other]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Post updated successfully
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
 *                     post:
 *                       $ref: '#/components/schemas/ForumPost'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not the author or admin)
 *       404:
 *         description: Post not found
 */
router.put('/posts/:id', protect, updatePost);

/**
 * @swagger
 * /api/v1/forum/posts/{id}:
 *   delete:
 *     summary: Delete a forum post
 *     tags: [Forum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Post deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not the author or admin)
 *       404:
 *         description: Post not found
 */
router.delete('/posts/:id', protect, deletePost);

/**
 * @swagger
 * /api/v1/forum/posts/{id}/vote:
 *   post:
 *     summary: Vote on a forum post
 *     tags: [Forum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voteType
 *             properties:
 *               voteType:
 *                 type: string
 *                 enum: [up, down, remove]
 *                 description: Type of vote (remove to unvote)
 *     responses:
 *       200:
 *         description: Vote recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VoteResponse'
 *       400:
 *         description: Invalid vote type
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Post not found
 */
router.post('/posts/:id/vote', protect, voteOnPost);

// =============================================================================
// FORUM COMMENT ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/forum/posts/{postId}/comments:
 *   get:
 *     summary: Get comments for a forum post
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [oldest, newest, popular]
 *           default: oldest
 *         description: Sort criteria for comments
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
 *         description: Number of comments per page
 *     responses:
 *       200:
 *         description: Comments retrieved successfully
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
 *                     comments:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumComment'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         current:
 *                           type: integer
 *                         pages:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         hasNext:
 *                           type: boolean
 *                         hasPrev:
 *                           type: boolean
 *       404:
 *         description: Post not found
 */
router.get('/posts/:postId/comments', getComments);

/**
 * @swagger
 * /api/v1/forum/posts/{postId}/comments:
 *   post:
 *     summary: Create a comment on a forum post
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 maxLength: 2000
 *               parentCommentId:
 *                 type: string
 *                 description: Parent comment ID for replies (optional)
 *               isAnonymous:
 *                 type: boolean
 *                 default: false
 *               anonymousName:
 *                 type: string
 *                 default: Anonymous
 *     responses:
 *       201:
 *         description: Comment created successfully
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
 *                     comment:
 *                       $ref: '#/components/schemas/ForumComment'
 *       400:
 *         description: Bad request
 *       403:
 *         description: Post is locked
 *       404:
 *         description: Post or parent comment not found
 */
router.post('/posts/:postId/comments', optionalAuth, createComment);

/**
 * @swagger
 * /api/v1/forum/comments/{id}/vote:
 *   post:
 *     summary: Vote on a forum comment
 *     tags: [Forum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum comment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voteType
 *             properties:
 *               voteType:
 *                 type: string
 *                 enum: [up, down, remove]
 *                 description: Type of vote (remove to unvote)
 *     responses:
 *       200:
 *         description: Vote recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VoteResponse'
 *       400:
 *         description: Invalid vote type
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Comment not found
 */
router.post('/comments/:id/vote', protect, voteOnComment);

// =============================================================================
// REPORTING AND MODERATION ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/forum/report:
 *   post:
 *     summary: Report a forum post or comment
 *     tags: [Forum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reportType
 *               - targetId
 *               - reason
 *             properties:
 *               reportType:
 *                 type: string
 *                 enum: [post, comment]
 *                 description: Type of content being reported
 *               targetId:
 *                 type: string
 *                 description: ID of the post or comment being reported
 *               reason:
 *                 type: string
 *                 enum: [harassment, hate-speech, spam, inappropriate-content, misinformation, self-harm, violence, other]
 *                 description: Reason for reporting
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 description: Additional description
 *     responses:
 *       201:
 *         description: Content reported successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Content reported successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     report:
 *                       $ref: '#/components/schemas/ForumReport'
 *       400:
 *         description: Bad request or already reported
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Target content not found
 */
router.post('/report', protect, reportContent);

// =============================================================================
// UTILITY ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/forum/categories:
 *   get:
 *     summary: Get forum categories with post counts
 *     tags: [Forum]
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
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
 *                     categories:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumCategory'
 */
router.get('/categories', getCategories);

/**
 * @swagger
 * /api/v1/forum/trending:
 *   get:
 *     summary: Get trending posts and forum statistics
 *     tags: [Forum]
 *     responses:
 *       200:
 *         description: Trending content and stats retrieved successfully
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
 *                     trending:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumPost'
 *                       description: Trending posts from last 24 hours
 *                     popular:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumPost'
 *                       description: Most popular posts of all time
 *                     recent:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ForumPost'
 *                       description: Recently active posts
 *                     stats:
 *                       type: object
 *                       properties:
 *                         totalPosts:
 *                           type: number
 *                           description: Total number of approved posts
 *                         totalComments:
 *                           type: number
 *                           description: Total number of approved comments
 *                         activeUsers:
 *                           type: number
 *                           description: Active users in the last 7 days
 */
router.get('/trending', getTrendingContent);

// =============================================================================
// FORUM-CHAT INTEGRATION ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/forum/join/{categoryId}:
 *   post:
 *     summary: Join a forum discussion (creates/joins anonymous chat room)
 *     tags: [Forum]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: Forum category ID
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
 *                     roomId:
 *                       type: string
 *                       description: Chat room ID for this forum category
 *                     category:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         description:
 *                           type: string
 *                     anonymousId:
 *                       type: string
 *                       description: Anonymous user ID for this session
 *                     nickname:
 *                       type: string
 *                       description: Generated anonymous nickname
 *                     sessionId:
 *                       type: string
 *                       description: Session ID for maintaining identity
 *                     recentMessages:
 *                       type: array
 *                       description: Recent messages from the chat room
 *                     chatType:
 *                       type: string
 *                       example: forum
 *                 message:
 *                   type: string
 *                   example: Successfully joined General Discussion anonymous discussion
 *       400:
 *         description: Invalid category ID
 *       404:
 *         description: Forum category not found
 */
router.post('/join/:categoryId', joinForumDiscussion);

module.exports = router;
