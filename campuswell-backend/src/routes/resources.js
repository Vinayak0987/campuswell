const express = require('express');
const {
    getCategories,
    createCategory,
    updateCategory,
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    rateResource,
    getResourceRatings,
    toggleBookmark,
    getUserBookmarks,
    getRecommendations,
    getFeaturedContent,
    searchResources
} = require('../controllers/resourceController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     ResourceCategory:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the category
 *         name:
 *           type: string
 *           description: The name of the category
 *         slug:
 *           type: string
 *           description: URL-friendly version of the name
 *         description:
 *           type: string
 *           description: Description of the category
 *         icon:
 *           type: string
 *           default: folder
 *           description: Icon name or URL
 *         color:
 *           type: string
 *           default: "#3B82F6"
 *           description: Hex color code
 *         parentCategory:
 *           type: string
 *           description: Parent category ID for hierarchical structure
 *         isActive:
 *           type: boolean
 *           default: true
 *           description: Whether the category is active
 *         sortOrder:
 *           type: number
 *           default: 0
 *           description: Sort order for display
 *         children:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ResourceCategory'
 *           description: Child categories
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 * 
 *     Resource:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - resourceType
 *         - categories
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the resource
 *         title:
 *           type: string
 *           maxLength: 200
 *           description: The title of the resource
 *         description:
 *           type: string
 *           maxLength: 1000
 *           description: The description of the resource
 *         content:
 *           type: string
 *           description: The full content (for articles, guides)
 *         excerpt:
 *           type: string
 *           maxLength: 300
 *           description: Short excerpt of the content
 *         resourceType:
 *           type: string
 *           enum: [article, video, audio, pdf, guide, worksheet, assessment, meditation, exercise, book-recommendation, external-link, app-recommendation]
 *           description: Type of the resource
 *         categories:
 *           type: array
 *           items:
 *             type: string
 *           description: Array of category IDs
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Tags associated with the resource
 *         targetAudience:
 *           type: array
 *           items:
 *             type: string
 *             enum: [students, counselors, faculty, parents, general]
 *           default: ["students"]
 *           description: Target audience for the resource
 *         difficultyLevel:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *           default: beginner
 *           description: Difficulty level of the resource
 *         estimatedDuration:
 *           type: object
 *           properties:
 *             value:
 *               type: number
 *               description: Duration value
 *             unit:
 *               type: string
 *               enum: [minutes, hours, days, weeks]
 *               default: minutes
 *               description: Duration unit
 *         language:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *           description: Language of the resource
 *         mediaUrl:
 *           type: string
 *           description: URL for video, audio, or PDF files
 *         thumbnailUrl:
 *           type: string
 *           description: Thumbnail image URL
 *         externalUrl:
 *           type: string
 *           description: External resource URL
 *         downloadable:
 *           type: boolean
 *           default: false
 *           description: Whether the resource can be downloaded
 *         author:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             credentials:
 *               type: string
 *             bio:
 *               type: string
 *             profileImage:
 *               type: string
 *         source:
 *           type: object
 *           properties:
 *             name:
 *               type: string
 *             url:
 *               type: string
 *             credibility:
 *               type: string
 *               enum: [high, medium, low]
 *               default: medium
 *         viewCount:
 *           type: number
 *           default: 0
 *           description: Number of views
 *         downloadCount:
 *           type: number
 *           default: 0
 *           description: Number of downloads
 *         bookmarkCount:
 *           type: number
 *           default: 0
 *           description: Number of bookmarks
 *         averageRating:
 *           type: number
 *           minimum: 0
 *           maximum: 5
 *           default: 0
 *           description: Average rating
 *         totalRatings:
 *           type: number
 *           default: 0
 *           description: Total number of ratings
 *         status:
 *           type: string
 *           enum: [draft, published, archived, under-review]
 *           default: draft
 *           description: Publication status
 *         featured:
 *           type: boolean
 *           default: false
 *           description: Whether the resource is featured
 *         premium:
 *           type: boolean
 *           default: false
 *           description: Whether the resource is premium
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         publishedAt:
 *           type: string
 *           format: date-time
 *           description: When the resource was published
 * 
 *     ResourceRating:
 *       type: object
 *       required:
 *         - rating
 *       properties:
 *         _id:
 *           type: string
 *         resource:
 *           type: string
 *           description: Resource ID
 *         user:
 *           type: string
 *           description: User ID
 *         rating:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *           description: Rating value
 *         review:
 *           type: string
 *           maxLength: 1000
 *           description: Optional review text
 *         isAnonymous:
 *           type: boolean
 *           default: false
 *           description: Whether the rating is anonymous
 *         helpfulCount:
 *           type: number
 *           description: Number of users who found this helpful
 *         status:
 *           type: string
 *           enum: [active, hidden, flagged]
 *           default: active
 *         createdAt:
 *           type: string
 *           format: date-time
 */

// =============================================================================
// CATEGORY ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/resources/categories:
 *   get:
 *     summary: Get all resource categories
 *     tags: [Resources]
 *     parameters:
 *       - in: query
 *         name: includeInactive
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include inactive categories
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
 *                         $ref: '#/components/schemas/ResourceCategory'
 *                     totalCategories:
 *                       type: number
 */
router.get('/categories', getCategories);

/**
 * @swagger
 * /api/v1/resources/categories:
 *   post:
 *     summary: Create a new resource category
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *                 default: folder
 *               color:
 *                 type: string
 *                 default: "#3B82F6"
 *               parentCategory:
 *                 type: string
 *               sortOrder:
 *                 type: number
 *                 default: 0
 *     responses:
 *       201:
 *         description: Category created successfully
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
 *                     category:
 *                       $ref: '#/components/schemas/ResourceCategory'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post('/categories', protect, authorize('admin', 'counselor'), createCategory);

/**
 * @swagger
 * /api/v1/resources/categories/{id}:
 *   put:
 *     summary: Update a resource category
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *               color:
 *                 type: string
 *               parentCategory:
 *                 type: string
 *               sortOrder:
 *                 type: number
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Category updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Category not found
 */
router.put('/categories/:id', protect, authorize('admin', 'counselor'), updateCategory);

// =============================================================================
// UTILITY ROUTES (Must come before parameterized routes)
// =============================================================================

/**
 * @swagger
 * /api/v1/resources/featured:
 *   get:
 *     summary: Get featured resources and statistics
 *     tags: [Resources]
 *     responses:
 *       200:
 *         description: Featured content retrieved successfully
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
 *                     featured:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                       description: Featured resources
 *                     popular:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                       description: Most popular resources
 *                     recent:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                       description: Recently added resources
 *                     stats:
 *                       type: object
 *                       properties:
 *                         totalResources:
 *                           type: number
 *                         totalCategories:
 *                           type: number
 *                         totalInteractions:
 *                           type: number
 *                         averageRating:
 *                           type: number
 */
router.get('/featured', getFeaturedContent);

/**
 * @swagger
 * /api/v1/resources/search:
 *   get:
 *     summary: Advanced resource search
 *     tags: [Resources]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query
 *       - in: query
 *         name: categories
 *         schema:
 *           type: string
 *         description: Comma-separated category IDs
 *       - in: query
 *         name: resourceType
 *         schema:
 *           type: string
 *         description: Comma-separated resource types
 *       - in: query
 *         name: targetAudience
 *         schema:
 *           type: string
 *         description: Comma-separated target audiences
 *       - in: query
 *         name: difficultyLevel
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *       - in: query
 *         name: minRating
 *         schema:
 *           type: number
 *           minimum: 1
 *           maximum: 5
 *         description: Minimum rating filter
 *       - in: query
 *         name: maxDuration
 *         schema:
 *           type: number
 *         description: Maximum duration in minutes
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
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
 *                     resources:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                     searchQuery:
 *                       type: string
 *                     pagination:
 *                       type: object
 *       400:
 *         description: Search query is required
 */
router.get('/search', searchResources);

/**
 * @swagger
 * /api/v1/resources/bookmarks:
 *   get:
 *     summary: Get user's bookmarked resources
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Number of bookmarks per page
 *     responses:
 *       200:
 *         description: Bookmarks retrieved successfully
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
 *                     bookmarks:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/bookmarks', protect, getUserBookmarks);

/**
 * @swagger
 * /api/v1/resources/recommendations:
 *   get:
 *     summary: Get personalized resource recommendations
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recommendations
 *     responses:
 *       200:
 *         description: Recommendations retrieved successfully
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
 *                     recommendations:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
 *                     basedOnInteractions:
 *                       type: boolean
 *                       description: Whether recommendations are based on user interactions
 *       401:
 *         description: Unauthorized
 */
router.get('/recommendations', protect, getRecommendations);

// =============================================================================
// MAIN RESOURCE ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/resources:
 *   get:
 *     summary: Get all resources with filtering and pagination
 *     tags: [Resources]
 *     parameters:
 *       - in: query
 *         name: categories
 *         schema:
 *           type: string
 *         description: Comma-separated category IDs
 *       - in: query
 *         name: resourceType
 *         schema:
 *           type: string
 *         description: Comma-separated resource types
 *       - in: query
 *         name: targetAudience
 *         schema:
 *           type: string
 *         description: Comma-separated target audiences
 *       - in: query
 *         name: difficultyLevel
 *         schema:
 *           type: string
 *           enum: [beginner, intermediate, advanced]
 *         description: Difficulty level filter
 *       - in: query
 *         name: language
 *         schema:
 *           type: string
 *           enum: [en, hi, ta, te]
 *           default: en
 *         description: Language filter
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title, description, and content
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Comma-separated tags
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filter featured resources
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [recent, popular, rating, oldest, alphabetical]
 *           default: recent
 *         description: Sort criteria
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
 *         description: Number of resources per page
 *     responses:
 *       200:
 *         description: Resources retrieved successfully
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
 *                     resources:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Resource'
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
router.get('/', getResources);

/**
 * @swagger
 * /api/v1/resources:
 *   post:
 *     summary: Create a new resource
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - resourceType
 *               - categories
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 200
 *               description:
 *                 type: string
 *                 maxLength: 1000
 *               content:
 *                 type: string
 *               resourceType:
 *                 type: string
 *                 enum: [article, video, audio, pdf, guide, worksheet, assessment, meditation, exercise, book-recommendation, external-link, app-recommendation]
 *               categories:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               targetAudience:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [students, counselors, faculty, parents, general]
 *                 default: ["students"]
 *               difficultyLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced]
 *                 default: beginner
 *               estimatedDuration:
 *                 type: object
 *                 properties:
 *                   value:
 *                     type: number
 *                   unit:
 *                     type: string
 *                     enum: [minutes, hours, days, weeks]
 *               language:
 *                 type: string
 *                 enum: [en, hi, ta, te]
 *                 default: en
 *               mediaUrl:
 *                 type: string
 *               thumbnailUrl:
 *                 type: string
 *               externalUrl:
 *                 type: string
 *               downloadable:
 *                 type: boolean
 *                 default: false
 *               author:
 *                 type: object
 *               source:
 *                 type: object
 *               status:
 *                 type: string
 *                 enum: [draft, published, archived, under-review]
 *                 default: draft
 *               featured:
 *                 type: boolean
 *                 default: false
 *               premium:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Resource created successfully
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
 *                     resource:
 *                       $ref: '#/components/schemas/Resource'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post('/', protect, authorize('admin', 'counselor'), createResource);

/**
 * @swagger
 * /api/v1/resources/{id}:
 *   get:
 *     summary: Get a single resource by ID
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Resource retrieved successfully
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
 *                     resource:
 *                       allOf:
 *                         - $ref: '#/components/schemas/Resource'
 *                         - type: object
 *                           properties:
 *                             userRating:
 *                               type: number
 *                               description: Current user's rating (if authenticated)
 *       404:
 *         description: Resource not found
 */
router.get('/:id', optionalAuth, getResource);

/**
 * @swagger
 * /api/v1/resources/{id}:
 *   put:
 *     summary: Update a resource
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               content:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               mediaUrl:
 *                 type: string
 *               thumbnailUrl:
 *                 type: string
 *               # Additional fields based on user role
 *     responses:
 *       200:
 *         description: Resource updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Resource not found
 */
router.put('/:id', protect, updateResource);

/**
 * @swagger
 * /api/v1/resources/{id}:
 *   delete:
 *     summary: Delete a resource (soft delete)
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Resource deleted successfully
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
 *                   example: Resource deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Resource not found
 */
router.delete('/:id', protect, deleteResource);

// =============================================================================
// RATING AND REVIEW ROUTES
// =============================================================================

/**
 * @swagger
 * /api/v1/resources/{id}/rate:
 *   post:
 *     summary: Rate a resource
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Rating value
 *               review:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Optional review text
 *               isAnonymous:
 *                 type: boolean
 *                 default: false
 *                 description: Whether the rating should be anonymous
 *     responses:
 *       200:
 *         description: Rating submitted successfully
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
 *                     rating:
 *                       $ref: '#/components/schemas/ResourceRating'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Resource not found
 */
router.post('/:id/rate', protect, rateResource);

/**
 * @swagger
 * /api/v1/resources/{id}/ratings:
 *   get:
 *     summary: Get resource ratings and reviews
 *     tags: [Resources]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [recent, rating-high, rating-low, helpful]
 *           default: recent
 *         description: Sort criteria for ratings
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
 *           default: 10
 *         description: Number of ratings per page
 *     responses:
 *       200:
 *         description: Ratings retrieved successfully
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
 *                     ratings:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ResourceRating'
 *                     pagination:
 *                       type: object
 *       404:
 *         description: Resource not found
 */
router.get('/:id/ratings', getResourceRatings);

/**
 * @swagger
 * /api/v1/resources/{id}/bookmark:
 *   post:
 *     summary: Bookmark or unbookmark a resource
 *     tags: [Resources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Bookmark status updated successfully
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
 *                     isBookmarked:
 *                       type: boolean
 *                       description: Current bookmark status
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Resource not found
 */
router.post('/:id/bookmark', protect, toggleBookmark);

module.exports = router;