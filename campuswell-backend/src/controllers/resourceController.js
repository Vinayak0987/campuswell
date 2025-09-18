const {
    ResourceCategory,
    Resource,
    ResourceRating,
    ResourceInteraction,
    LearningPath,
    LearningPathProgress
} = require('../models/ResourceLibrary');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');
const mongoose = require('mongoose');

// =============================================================================
// RESOURCE CATEGORIES
// =============================================================================

/**
 * @desc    Get all resource categories
 * @route   GET /api/v1/resources/categories
 * @access  Public
 */
const getCategories = catchAsync(async (req, res, next) => {
    const { includeInactive = false } = req.query;
    
    const query = includeInactive === 'true' ? {} : { isActive: true };
    
    const categories = await ResourceCategory.find(query)
        .populate('parentCategory', 'name slug')
        .sort({ sortOrder: 1, name: 1 })
        .lean();

    // Build hierarchical structure
    const categoryMap = {};
    const rootCategories = [];

    // First pass: create map of all categories
    categories.forEach(category => {
        categoryMap[category._id] = { ...category, children: [] };
    });

    // Second pass: build hierarchy
    categories.forEach(category => {
        if (category.parentCategory) {
            const parent = categoryMap[category.parentCategory._id];
            if (parent) {
                parent.children.push(categoryMap[category._id]);
            }
        } else {
            rootCategories.push(categoryMap[category._id]);
        }
    });

    res.status(200).json({
        success: true,
        data: { 
            categories: rootCategories,
            totalCategories: categories.length
        }
    });
});

/**
 * @desc    Create a new resource category
 * @route   POST /api/v1/resources/categories
 * @access  Private (Admin/Counselor)
 */
const createCategory = catchAsync(async (req, res, next) => {
    const {
        name,
        description,
        icon = 'folder',
        color = '#3B82F6',
        parentCategory,
        sortOrder = 0
    } = req.body;

    if (!name) {
        return next(new AppError('Category name is required', 400));
    }

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');

    // Check if category with this name already exists
    const existingCategory = await ResourceCategory.findOne({ 
        $or: [{ name }, { slug }] 
    });

    if (existingCategory) {
        return next(new AppError('Category with this name already exists', 400));
    }

    const category = await ResourceCategory.create({
        name,
        slug,
        description,
        icon,
        color,
        parentCategory: parentCategory || null,
        sortOrder
    });

    res.status(201).json({
        success: true,
        data: { category }
    });
});

/**
 * @desc    Update a resource category
 * @route   PUT /api/v1/resources/categories/:id
 * @access  Private (Admin/Counselor)
 */
const updateCategory = catchAsync(async (req, res, next) => {
    const category = await ResourceCategory.findById(req.params.id);

    if (!category) {
        return next(new AppError('Category not found', 404));
    }

    const allowedFields = ['name', 'description', 'icon', 'color', 'parentCategory', 'sortOrder', 'isActive'];
    const updateData = {};

    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    });

    // Update slug if name is changed
    if (updateData.name) {
        updateData.slug = updateData.name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
    }

    const updatedCategory = await ResourceCategory.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
    );

    res.status(200).json({
        success: true,
        data: { category: updatedCategory }
    });
});

// =============================================================================
// RESOURCES MANAGEMENT
// =============================================================================

/**
 * @desc    Get all resources with filtering, search, and pagination
 * @route   GET /api/v1/resources
 * @access  Public
 */
const getResources = catchAsync(async (req, res, next) => {
    const {
        categories,
        resourceType,
        targetAudience,
        difficultyLevel,
        language = 'en',
        search,
        tags,
        featured,
        sortBy = 'recent',
        page = 1,
        limit = 20
    } = req.query;

    // Build query
    let query = { 
        status: 'published', 
        isDeleted: false 
    };

    if (categories) {
        const categoryIds = categories.split(',');
        query.categories = { $in: categoryIds };
    }

    if (resourceType) {
        const types = resourceType.split(',');
        query.resourceType = { $in: types };
    }

    if (targetAudience) {
        const audiences = targetAudience.split(',');
        query.targetAudience = { $in: audiences };
    }

    if (difficultyLevel) {
        query.difficultyLevel = difficultyLevel;
    }

    if (language) {
        query.language = language;
    }

    if (featured === 'true') {
        query.featured = true;
    }

    if (tags) {
        const tagArray = tags.split(',').map(tag => tag.trim().toLowerCase());
        query.tags = { $in: tagArray };
    }

    if (search) {
        query.$text = { $search: search };
    }

    // Build sort criteria
    let sort = {};
    switch (sortBy) {
        case 'popular':
            sort = { viewCount: -1, averageRating: -1 };
            break;
        case 'rating':
            sort = { averageRating: -1, totalRatings: -1 };
            break;
        case 'oldest':
            sort = { publishedAt: 1 };
            break;
        case 'alphabetical':
            sort = { title: 1 };
            break;
        case 'recent':
        default:
            sort = { publishedAt: -1 };
    }

    // Execute query with pagination
    const skip = (page - 1) * limit;
    const resources = await Resource.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('categories', 'name slug color icon')
        .populate('createdBy', 'name profilePicture')
        .select('-content') // Exclude full content for list view
        .lean();

    const total = await Resource.countDocuments(query);

    // Add computed fields
    const resourcesWithDetails = resources.map(resource => ({
        ...resource,
        readingTime: resource.resourceType === 'article' && resource.content ? 
            Math.ceil(resource.content.split(/\s+/).length / 200) : 
            resource.estimatedDuration?.value || 0
    }));

    res.status(200).json({
        success: true,
        data: {
            resources: resourcesWithDetails,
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
 * @desc    Get a single resource by ID
 * @route   GET /api/v1/resources/:id
 * @access  Public
 */
const getResource = catchAsync(async (req, res, next) => {
    const resource = await Resource.findById(req.params.id)
        .populate('categories', 'name slug color icon')
        .populate('createdBy', 'name profilePicture credentials')
        .populate('relatedResources', 'title description resourceType thumbnailUrl averageRating')
        .populate('prerequisites', 'title description resourceType');

    if (!resource || resource.isDeleted) {
        return next(new AppError('Resource not found', 404));
    }

    if (resource.status !== 'published' && 
        (!req.user || (req.user.role !== 'admin' && resource.createdBy.toString() !== req.user._id.toString()))) {
        return next(new AppError('Resource not found', 404));
    }

    // Increment view count
    await Resource.findByIdAndUpdate(req.params.id, {
        $inc: { viewCount: 1 }
    });

    // Track user interaction if authenticated
    if (req.user) {
        await ResourceInteraction.findOneAndUpdate(
            {
                user: req.user._id,
                resource: req.params.id,
                interactionType: 'view'
            },
            {
                user: req.user._id,
                resource: req.params.id,
                interactionType: 'view',
                deviceType: req.headers['user-agent']?.includes('Mobile') ? 'mobile' : 'desktop'
            },
            { upsert: true, new: true }
        );
    }

    // Get user's rating if authenticated
    let userRating = null;
    if (req.user) {
        const rating = await ResourceRating.findOne({
            resource: req.params.id,
            user: req.user._id
        });
        userRating = rating ? rating.rating : null;
    }

    res.status(200).json({
        success: true,
        data: { 
            resource: {
                ...resource.toObject(),
                userRating
            }
        }
    });
});

/**
 * @desc    Create a new resource
 * @route   POST /api/v1/resources
 * @access  Private (Admin/Counselor)
 */
const createResource = catchAsync(async (req, res, next) => {
    const {
        title,
        description,
        content,
        resourceType,
        categories,
        tags = [],
        targetAudience = ['students'],
        difficultyLevel = 'beginner',
        estimatedDuration,
        language = 'en',
        mediaUrl,
        thumbnailUrl,
        externalUrl,
        downloadable = false,
        author,
        source,
        status = 'draft',
        featured = false,
        premium = false,
        seoTitle,
        seoDescription,
        keywords = [],
        accessibility,
        scheduledAt,
        relatedResources = [],
        prerequisites = []
    } = req.body;

    if (!title || !description || !resourceType || !categories || categories.length === 0) {
        return next(new AppError('Title, description, resource type, and at least one category are required', 400));
    }

    // Validate categories exist
    const existingCategories = await ResourceCategory.find({ 
        _id: { $in: categories },
        isActive: true 
    });

    if (existingCategories.length !== categories.length) {
        return next(new AppError('One or more categories are invalid', 400));
    }

    const resourceData = {
        title: title.trim(),
        description: description.trim(),
        content,
        resourceType,
        categories,
        tags: tags.map(tag => tag.trim().toLowerCase()),
        targetAudience,
        difficultyLevel,
        estimatedDuration,
        language,
        mediaUrl,
        thumbnailUrl,
        externalUrl,
        downloadable,
        author,
        source,
        status,
        featured,
        premium,
        seoTitle,
        seoDescription,
        keywords,
        accessibility,
        scheduledAt,
        relatedResources,
        prerequisites,
        createdBy: req.user._id
    };

    const resource = await Resource.create(resourceData);
    await resource.populate('categories', 'name slug color icon');

    res.status(201).json({
        success: true,
        data: { resource }
    });
});

/**
 * @desc    Update a resource
 * @route   PUT /api/v1/resources/:id
 * @access  Private (Admin/Counselor/Author)
 */
const updateResource = catchAsync(async (req, res, next) => {
    const resource = await Resource.findById(req.params.id);

    if (!resource || resource.isDeleted) {
        return next(new AppError('Resource not found', 404));
    }

    // Check permissions
    const isAuthor = resource.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isCounselor = req.user.role === 'counselor';

    if (!isAuthor && !isAdmin && !isCounselor) {
        return next(new AppError('Not authorized to update this resource', 403));
    }

    // Define allowed fields based on user role
    let allowedFields = [
        'title', 'description', 'content', 'tags', 'estimatedDuration',
        'mediaUrl', 'thumbnailUrl', 'externalUrl', 'downloadable',
        'author', 'source', 'seoTitle', 'seoDescription', 'keywords',
        'accessibility', 'relatedResources', 'prerequisites'
    ];

    if (isAdmin) {
        allowedFields = allowedFields.concat([
            'resourceType', 'categories', 'targetAudience', 'difficultyLevel',
            'language', 'status', 'featured', 'premium', 'scheduledAt'
        ]);
    }

    const updateData = {};
    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    });

    // Special handling for tags
    if (updateData.tags) {
        updateData.tags = updateData.tags.map(tag => tag.trim().toLowerCase());
    }

    updateData.lastModifiedBy = req.user._id;

    const updatedResource = await Resource.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
    ).populate('categories', 'name slug color icon');

    res.status(200).json({
        success: true,
        data: { resource: updatedResource }
    });
});

/**
 * @desc    Delete a resource (soft delete)
 * @route   DELETE /api/v1/resources/:id
 * @access  Private (Admin/Author)
 */
const deleteResource = catchAsync(async (req, res, next) => {
    const resource = await Resource.findById(req.params.id);

    if (!resource || resource.isDeleted) {
        return next(new AppError('Resource not found', 404));
    }

    // Check permissions
    const isAuthor = resource.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
        return next(new AppError('Not authorized to delete this resource', 403));
    }

    await Resource.findByIdAndUpdate(req.params.id, {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: req.user._id
    });

    res.status(200).json({
        success: true,
        message: 'Resource deleted successfully'
    });
});

// =============================================================================
// RESOURCE RATINGS AND REVIEWS
// =============================================================================

/**
 * @desc    Rate a resource
 * @route   POST /api/v1/resources/:id/rate
 * @access  Private
 */
const rateResource = catchAsync(async (req, res, next) => {
    const { rating, review, isAnonymous = false } = req.body;
    const resourceId = req.params.id;
    const userId = req.user._id;

    if (!rating || rating < 1 || rating > 5) {
        return next(new AppError('Rating must be between 1 and 5', 400));
    }

    // Check if resource exists
    const resource = await Resource.findById(resourceId);
    if (!resource || resource.isDeleted || resource.status !== 'published') {
        return next(new AppError('Resource not found', 404));
    }

    // Update or create rating
    const existingRating = await ResourceRating.findOne({
        resource: resourceId,
        user: userId
    });

    let resourceRating;
    if (existingRating) {
        resourceRating = await ResourceRating.findOneAndUpdate(
            { resource: resourceId, user: userId },
            { rating, review, isAnonymous },
            { new: true }
        );
    } else {
        resourceRating = await ResourceRating.create({
            resource: resourceId,
            user: userId,
            rating,
            review,
            isAnonymous
        });
    }

    // Recalculate resource average rating
    const ratings = await ResourceRating.find({ resource: resourceId, status: 'active' });
    const totalRatings = ratings.length;
    const averageRating = totalRatings > 0 ? 
        ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings : 0;

    await Resource.findByIdAndUpdate(resourceId, {
        averageRating: Math.round(averageRating * 10) / 10,
        totalRatings
    });

    res.status(200).json({
        success: true,
        data: { rating: resourceRating }
    });
});

/**
 * @desc    Get resource ratings and reviews
 * @route   GET /api/v1/resources/:id/ratings
 * @access  Public
 */
const getResourceRatings = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 10, sortBy = 'recent' } = req.query;
    const resourceId = req.params.id;

    // Verify resource exists
    const resource = await Resource.findById(resourceId);
    if (!resource || resource.isDeleted) {
        return next(new AppError('Resource not found', 404));
    }

    let sort = {};
    switch (sortBy) {
        case 'rating-high':
            sort = { rating: -1, createdAt: -1 };
            break;
        case 'rating-low':
            sort = { rating: 1, createdAt: -1 };
            break;
        case 'helpful':
            sort = { 'helpful.length': -1, createdAt: -1 };
            break;
        case 'recent':
        default:
            sort = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;
    const ratings = await ResourceRating.find({
        resource: resourceId,
        status: 'active'
    })
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit))
    .populate('user', 'name profilePicture')
    .lean();

    const total = await ResourceRating.countDocuments({
        resource: resourceId,
        status: 'active'
    });

    // Format ratings
    const formattedRatings = ratings.map(rating => ({
        ...rating,
        userName: rating.isAnonymous ? 'Anonymous' : (rating.user?.name || 'Unknown User'),
        userProfile: rating.isAnonymous ? null : rating.user?.profilePicture,
        helpfulCount: rating.helpful?.length || 0,
        user: undefined // Remove full user object
    }));

    res.status(200).json({
        success: true,
        data: {
            ratings: formattedRatings,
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
// USER INTERACTIONS AND BOOKMARKS
// =============================================================================

/**
 * @desc    Bookmark or unbookmark a resource
 * @route   POST /api/v1/resources/:id/bookmark
 * @access  Private
 */
const toggleBookmark = catchAsync(async (req, res, next) => {
    const resourceId = req.params.id;
    const userId = req.user._id;

    // Check if resource exists
    const resource = await Resource.findById(resourceId);
    if (!resource || resource.isDeleted || resource.status !== 'published') {
        return next(new AppError('Resource not found', 404));
    }

    // Check if already bookmarked
    const existingBookmark = await ResourceInteraction.findOne({
        user: userId,
        resource: resourceId,
        interactionType: 'bookmark'
    });

    let isBookmarked;
    if (existingBookmark) {
        // Remove bookmark
        await ResourceInteraction.findByIdAndDelete(existingBookmark._id);
        isBookmarked = false;
        
        // Decrement bookmark count
        await Resource.findByIdAndUpdate(resourceId, {
            $inc: { bookmarkCount: -1 }
        });
    } else {
        // Add bookmark
        await ResourceInteraction.create({
            user: userId,
            resource: resourceId,
            interactionType: 'bookmark'
        });
        isBookmarked = true;
        
        // Increment bookmark count
        await Resource.findByIdAndUpdate(resourceId, {
            $inc: { bookmarkCount: 1 }
        });
    }

    res.status(200).json({
        success: true,
        data: { isBookmarked }
    });
});

/**
 * @desc    Get user's bookmarked resources
 * @route   GET /api/v1/resources/bookmarks
 * @access  Private
 */
const getUserBookmarks = catchAsync(async (req, res, next) => {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user._id;

    const skip = (page - 1) * limit;

    // Get bookmarked resource IDs
    const bookmarkInteractions = await ResourceInteraction.find({
        user: userId,
        interactionType: 'bookmark'
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

    const resourceIds = bookmarkInteractions.map(interaction => interaction.resource);

    // Get the actual resources
    const resources = await Resource.find({
        _id: { $in: resourceIds },
        status: 'published',
        isDeleted: false
    })
    .populate('categories', 'name slug color icon')
    .select('-content')
    .lean();

    const total = await ResourceInteraction.countDocuments({
        user: userId,
        interactionType: 'bookmark'
    });

    res.status(200).json({
        success: true,
        data: {
            bookmarks: resources,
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
// RECOMMENDATIONS AND PERSONALIZATION
// =============================================================================

/**
 * @desc    Get personalized resource recommendations
 * @route   GET /api/v1/resources/recommendations
 * @access  Private
 */
const getRecommendations = catchAsync(async (req, res, next) => {
    const userId = req.user._id;
    const { limit = 10 } = req.query;

    // Get user's interaction history
    const userInteractions = await ResourceInteraction.find({
        user: userId
    })
    .populate('resource', 'categories tags resourceType')
    .lean();

    // Extract categories and tags from user's interactions
    const interactedCategories = [];
    const interactedTags = [];
    const interactedTypes = [];

    userInteractions.forEach(interaction => {
        if (interaction.resource) {
            if (interaction.resource.categories) {
                interactedCategories.push(...interaction.resource.categories);
            }
            if (interaction.resource.tags) {
                interactedTags.push(...interaction.resource.tags);
            }
            if (interaction.resource.resourceType) {
                interactedTypes.push(interaction.resource.resourceType);
            }
        }
    });

    // Get resources the user has already interacted with
    const viewedResourceIds = userInteractions.map(interaction => interaction.resource?._id).filter(Boolean);

    // Build recommendation query
    const recommendationQuery = {
        status: 'published',
        isDeleted: false,
        _id: { $nin: viewedResourceIds } // Exclude already viewed resources
    };

    // Add category/tag/type preferences if available
    if (interactedCategories.length > 0 || interactedTags.length > 0 || interactedTypes.length > 0) {
        recommendationQuery.$or = [];
        
        if (interactedCategories.length > 0) {
            recommendationQuery.$or.push({ categories: { $in: interactedCategories } });
        }
        if (interactedTags.length > 0) {
            recommendationQuery.$or.push({ tags: { $in: interactedTags } });
        }
        if (interactedTypes.length > 0) {
            recommendationQuery.$or.push({ resourceType: { $in: interactedTypes } });
        }
    }

    // Get recommended resources
    let recommendations = await Resource.find(recommendationQuery)
        .sort({ averageRating: -1, viewCount: -1 })
        .limit(parseInt(limit))
        .populate('categories', 'name slug color icon')
        .select('-content')
        .lean();

    // If not enough recommendations, fill with popular resources
    if (recommendations.length < limit) {
        const additionalResources = await Resource.find({
            status: 'published',
            isDeleted: false,
            _id: { $nin: [...viewedResourceIds, ...recommendations.map(r => r._id)] }
        })
        .sort({ viewCount: -1, averageRating: -1 })
        .limit(limit - recommendations.length)
        .populate('categories', 'name slug color icon')
        .select('-content')
        .lean();

        recommendations = recommendations.concat(additionalResources);
    }

    res.status(200).json({
        success: true,
        data: { 
            recommendations,
            basedOnInteractions: userInteractions.length > 0
        }
    });
});

// =============================================================================
// UTILITY ROUTES
// =============================================================================

/**
 * @desc    Get featured resources and statistics
 * @route   GET /api/v1/resources/featured
 * @access  Public
 */
const getFeaturedContent = catchAsync(async (req, res, next) => {
    // Get featured resources
    const featuredResources = await Resource.getFeaturedResources();
    
    // Get popular resources
    const popularResources = await Resource.getPopularResources(5);
    
    // Get recent resources
    const recentResources = await Resource.getRecentResources(5);

    // Get resource statistics
    const stats = {
        totalResources: await Resource.countDocuments({
            status: 'published',
            isDeleted: false
        }),
        totalCategories: await ResourceCategory.countDocuments({ isActive: true }),
        totalInteractions: await ResourceInteraction.countDocuments(),
        averageRating: await Resource.aggregate([
            { $match: { status: 'published', isDeleted: false, totalRatings: { $gt: 0 } } },
            { $group: { _id: null, avgRating: { $avg: '$averageRating' } } }
        ]).then(result => result.length > 0 ? Math.round(result[0].avgRating * 10) / 10 : 0)
    };

    res.status(200).json({
        success: true,
        data: {
            featured: featuredResources,
            popular: popularResources,
            recent: recentResources,
            stats
        }
    });
});

/**
 * @desc    Search resources with advanced filters
 * @route   GET /api/v1/resources/search
 * @access  Public
 */
const searchResources = catchAsync(async (req, res, next) => {
    const {
        q, // search query
        categories,
        resourceType,
        targetAudience,
        difficultyLevel,
        language = 'en',
        minRating,
        maxDuration,
        page = 1,
        limit = 20
    } = req.query;

    if (!q) {
        return next(new AppError('Search query is required', 400));
    }

    // Build advanced search query
    let query = {
        $text: { $search: q },
        status: 'published',
        isDeleted: false,
        language
    };

    if (categories) {
        query.categories = { $in: categories.split(',') };
    }

    if (resourceType) {
        query.resourceType = { $in: resourceType.split(',') };
    }

    if (targetAudience) {
        query.targetAudience = { $in: targetAudience.split(',') };
    }

    if (difficultyLevel) {
        query.difficultyLevel = difficultyLevel;
    }

    if (minRating) {
        query.averageRating = { $gte: parseFloat(minRating) };
    }

    if (maxDuration) {
        query['estimatedDuration.value'] = { $lte: parseInt(maxDuration) };
    }

    const skip = (page - 1) * limit;
    
    const resources = await Resource.find(query, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' }, averageRating: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('categories', 'name slug color icon')
        .select('-content')
        .lean();

    const total = await Resource.countDocuments(query);

    res.status(200).json({
        success: true,
        data: {
            resources,
            searchQuery: q,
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

module.exports = {
    // Categories
    getCategories,
    createCategory,
    updateCategory,
    // Resources
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    // Ratings and Reviews
    rateResource,
    getResourceRatings,
    // User Interactions
    toggleBookmark,
    getUserBookmarks,
    // Personalization
    getRecommendations,
    // Utility
    getFeaturedContent,
    searchResources
};