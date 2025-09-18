const express = require('express');
const rateLimit = require('express-rate-limit');
const { query, param, validationResult } = require('express-validator');
const WellnessResource = require('../models/WellnessResource');

const router = express.Router();

// Rate limiting for resource endpoints
const resourceLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per 15 minutes
  message: {
    error: 'Too many resource requests, please try again later.',
  },
});

/**
 * Get all resources with filtering and pagination
 */
router.get('/', [
  resourceLimiter,
  query('category').optional().isIn(['mental-health', 'stress-management', 'anxiety', 'depression', 'sleep', 'nutrition', 'exercise', 'relationships', 'academic-success', 'career', 'finance', 'substance-abuse', 'trauma', 'grief', 'self-care', 'mindfulness']),
  query('contentType').optional().isIn(['article', 'video', 'audio', 'infographic', 'worksheet', 'assessment', 'guide', 'toolkit']),
  query('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']),
  query('language').optional().isIn(['en', 'es', 'hi', 'zh', 'fr', 'de']),
  query('sort').optional().isIn(['newest', 'popular', 'rating', 'title']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('search').optional().isString().isLength({ min: 1, max: 100 }),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array(),
      });
    }

    const {
      category,
      contentType,
      difficulty,
      language = 'en',
      sort = 'newest',
      page = 1,
      limit = 20,
      search
    } = req.query;

    // If no database connection, return mock data
    if (!res.locals.dbConnected) {
      const mockResources = [
        {
          _id: '1',
          title: 'Managing Academic Stress: A Complete Guide',
          description: 'Learn effective strategies to manage stress during your academic journey with practical tips and techniques.',
          contentType: 'article',
          category: 'stress-management',
          tags: ['stress', 'academic', 'coping', 'techniques'],
          difficulty: 'beginner',
          duration: { estimated: 15 },
          format: 'text',
          author: {
            name: 'Dr. Sarah Johnson',
            credentials: 'PhD, Licensed Psychologist',
            verified: true
          },
          engagement: {
            views: 1250,
            likes: 89,
            averageRating: 4.7,
            totalRatings: 23
          },
          metadata: {
            featured: true,
            targetAudience: ['students'],
            learningOutcomes: ['Identify stress triggers', 'Apply coping strategies', 'Develop healthy habits']
          },
          publishedAt: '2024-01-15T00:00:00.000Z'
        },
        {
          _id: '2',
          title: '5-Minute Mindfulness Meditation',
          description: 'A quick guided meditation session perfect for busy students to reduce anxiety and improve focus.',
          contentType: 'audio',
          category: 'mindfulness',
          tags: ['meditation', 'mindfulness', 'anxiety', 'focus'],
          difficulty: 'beginner',
          duration: { estimated: 5 },
          format: 'audio',
          author: {
            name: 'Michael Chen',
            credentials: 'Certified Mindfulness Instructor',
            verified: true
          },
          engagement: {
            views: 2100,
            likes: 156,
            averageRating: 4.9,
            totalRatings: 41
          },
          metadata: {
            featured: false,
            targetAudience: ['students', 'faculty'],
            learningOutcomes: ['Practice mindfulness', 'Reduce anxiety', 'Improve concentration']
          },
          publishedAt: '2024-01-10T00:00:00.000Z'
        },
        {
          _id: '3',
          title: 'Sleep Hygiene for Better Mental Health',
          description: 'Understanding the connection between sleep quality and mental health, with practical tips for better rest.',
          contentType: 'video',
          category: 'sleep',
          tags: ['sleep', 'mental-health', 'hygiene', 'wellbeing'],
          difficulty: 'intermediate',
          duration: { estimated: 20 },
          format: 'video',
          author: {
            name: 'Dr. Emily Rodriguez',
            credentials: 'MD, Sleep Medicine Specialist',
            verified: true
          },
          engagement: {
            views: 890,
            likes: 67,
            averageRating: 4.5,
            totalRatings: 18
          },
          metadata: {
            featured: true,
            targetAudience: ['students', 'general'],
            learningOutcomes: ['Understand sleep importance', 'Create sleep routine', 'Identify sleep disruptors']
          },
          publishedAt: '2024-01-05T00:00:00.000Z'
        }
      ];

      let filteredResources = mockResources;
      
      if (category) filteredResources = filteredResources.filter(r => r.category === category);
      if (contentType) filteredResources = filteredResources.filter(r => r.contentType === contentType);
      if (difficulty) filteredResources = filteredResources.filter(r => r.difficulty === difficulty);
      if (search) {
        const searchLower = search.toLowerCase();
        filteredResources = filteredResources.filter(r => 
          r.title.toLowerCase().includes(searchLower) ||
          r.description.toLowerCase().includes(searchLower) ||
          r.tags.some(tag => tag.includes(searchLower))
        );
      }

      // Apply sorting
      switch (sort) {
        case 'popular':
          filteredResources.sort((a, b) => b.engagement.views - a.engagement.views);
          break;
        case 'rating':
          filteredResources.sort((a, b) => b.engagement.averageRating - a.engagement.averageRating);
          break;
        case 'title':
          filteredResources.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case 'newest':
        default:
          filteredResources.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      }

      // Apply pagination
      const startIndex = (page - 1) * limit;
      const paginatedResources = filteredResources.slice(startIndex, startIndex + limit);

      return res.json({
        success: true,
        resources: paginatedResources,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredResources.length / limit),
          totalItems: filteredResources.length,
          itemsPerPage: parseInt(limit)
        }
      });
    }

    // Database query logic would go here
    const query = { status: 'published', language };
    
    if (category) query.category = category;
    if (contentType) query.contentType = contentType;
    if (difficulty) query.difficulty = difficulty;

    let sortOptions = {};
    switch (sort) {
      case 'popular':
        sortOptions = { 'engagement.views': -1 };
        break;
      case 'rating':
        sortOptions = { 'engagement.averageRating': -1 };
        break;
      case 'title':
        sortOptions = { title: 1 };
        break;
      case 'newest':
      default:
        sortOptions = { publishedAt: -1 };
    }

    const skip = (page - 1) * limit;
    
    let resources;
    if (search) {
      resources = await WellnessResource.find({
        ...query,
        $text: { $search: search }
      })
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-content');
    } else {
      resources = await WellnessResource.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-content');
    }

    const total = await WellnessResource.countDocuments(query);

    res.json({
      success: true,
      resources: resources.map(resource => resource.getPublicData()),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch resources',
      error: error.message,
    });
  }
});

/**
 * Get featured resources
 */
router.get('/featured', resourceLimiter, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 5, 10);

    // Mock data for demo
    if (!res.locals.dbConnected) {
      const mockFeatured = [
        {
          _id: '1',
          title: 'Managing Academic Stress: A Complete Guide',
          description: 'Learn effective strategies to manage stress during your academic journey.',
          contentType: 'article',
          category: 'stress-management',
          difficulty: 'beginner',
          duration: { estimated: 15 },
          engagement: { views: 1250, averageRating: 4.7 },
          metadata: { featured: true }
        },
        {
          _id: '3',
          title: 'Sleep Hygiene for Better Mental Health',
          description: 'Understanding the connection between sleep quality and mental health.',
          contentType: 'video',
          category: 'sleep',
          difficulty: 'intermediate',
          duration: { estimated: 20 },
          engagement: { views: 890, averageRating: 4.5 },
          metadata: { featured: true }
        }
      ];

      return res.json({
        success: true,
        resources: mockFeatured.slice(0, limit)
      });
    }

    const resources = await WellnessResource.getFeatured(limit);
    
    res.json({
      success: true,
      resources: resources.map(resource => resource.getPublicData())
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured resources',
      error: error.message,
    });
  }
});

/**
 * Get popular resources
 */
router.get('/popular', resourceLimiter, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 20);

    // Mock data for demo
    if (!res.locals.dbConnected) {
      const mockPopular = [
        {
          _id: '2',
          title: '5-Minute Mindfulness Meditation',
          description: 'A quick guided meditation session perfect for busy students.',
          contentType: 'audio',
          category: 'mindfulness',
          difficulty: 'beginner',
          duration: { estimated: 5 },
          engagement: { views: 2100, averageRating: 4.9 }
        },
        {
          _id: '1',
          title: 'Managing Academic Stress: A Complete Guide',
          description: 'Learn effective strategies to manage stress during your academic journey.',
          contentType: 'article',
          category: 'stress-management',
          difficulty: 'beginner',
          duration: { estimated: 15 },
          engagement: { views: 1250, averageRating: 4.7 }
        }
      ];

      return res.json({
        success: true,
        resources: mockPopular.slice(0, limit)
      });
    }

    const resources = await WellnessResource.getPopular(limit);
    
    res.json({
      success: true,
      resources: resources.map(resource => resource.getPublicData())
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular resources',
      error: error.message,
    });
  }
});

/**
 * Get resource by ID
 */
router.get('/:id', [
  resourceLimiter,
  param('id').isMongoId(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID',
        errors: errors.array(),
      });
    }

    const { id } = req.params;

    // Mock data for demo
    if (!res.locals.dbConnected) {
      const mockResource = {
        _id: id,
        title: 'Managing Academic Stress: A Complete Guide',
        description: 'Learn effective strategies to manage stress during your academic journey with practical tips and techniques that you can implement immediately.',
        content: `# Managing Academic Stress: A Complete Guide

## Introduction

Academic stress is a common experience for students at all levels. This comprehensive guide will help you understand the sources of academic stress and provide you with practical strategies to manage it effectively.

## Understanding Academic Stress

Academic stress can come from various sources:
- Heavy workload and tight deadlines
- Pressure to achieve high grades
- Competition with peers
- Financial concerns
- Uncertainty about the future

## Effective Strategies

### 1. Time Management
- Create a realistic schedule
- Break large tasks into smaller ones
- Use the Pomodoro Technique
- Prioritize tasks using the Eisenhower Matrix

### 2. Stress Reduction Techniques
- Deep breathing exercises
- Progressive muscle relaxation
- Mindfulness meditation
- Regular physical exercise

### 3. Building Support Systems
- Connect with friends and family
- Join study groups
- Utilize campus counseling services
- Seek help from professors and TAs

## Conclusion

Remember that managing stress is a skill that takes time to develop. Be patient with yourself and don't hesitate to seek help when needed.`,
        contentType: 'article',
        category: 'stress-management',
        tags: ['stress', 'academic', 'coping', 'techniques'],
        difficulty: 'beginner',
        duration: { estimated: 15 },
        format: 'text',
        author: {
          name: 'Dr. Sarah Johnson',
          credentials: 'PhD, Licensed Psychologist',
          verified: true
        },
        engagement: {
          views: 1250,
          likes: 89,
          averageRating: 4.7,
          totalRatings: 23
        },
        metadata: {
          featured: true,
          targetAudience: ['students'],
          learningOutcomes: ['Identify stress triggers', 'Apply coping strategies', 'Develop healthy habits']
        },
        publishedAt: '2024-01-15T00:00:00.000Z'
      };

      return res.json({
        success: true,
        resource: mockResource
      });
    }

    const resource = await WellnessResource.findOne({
      _id: id,
      status: 'published'
    });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Increment view count
    await resource.incrementViews();

    res.json({
      success: true,
      resource: {
        ...resource.getPublicData(),
        content: resource.content
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch resource',
      error: error.message,
    });
  }
});

/**
 * Get resources by category
 */
router.get('/category/:category', [
  resourceLimiter,
  param('category').isIn(['mental-health', 'stress-management', 'anxiety', 'depression', 'sleep', 'nutrition', 'exercise', 'relationships', 'academic-success', 'career', 'finance', 'substance-abuse', 'trauma', 'grief', 'self-care', 'mindfulness']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category',
        errors: errors.array(),
      });
    }

    const { category } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const page = Math.max(parseInt(req.query.page) || 1, 1);

    // Mock data for demo
    if (!res.locals.dbConnected) {
      const categoryResources = {
        'stress-management': [
          {
            _id: '1',
            title: 'Managing Academic Stress: A Complete Guide',
            description: 'Learn effective strategies to manage stress during your academic journey.',
            contentType: 'article',
            category: 'stress-management',
            difficulty: 'beginner',
            engagement: { views: 1250, averageRating: 4.7 }
          }
        ],
        'mindfulness': [
          {
            _id: '2',
            title: '5-Minute Mindfulness Meditation',
            description: 'A quick guided meditation session perfect for busy students.',
            contentType: 'audio',
            category: 'mindfulness',
            difficulty: 'beginner',
            engagement: { views: 2100, averageRating: 4.9 }
          }
        ]
      };

      const resources = categoryResources[category] || [];
      
      return res.json({
        success: true,
        resources,
        category,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(resources.length / limit),
          totalItems: resources.length,
          itemsPerPage: limit
        }
      });
    }

    const resources = await WellnessResource.getByCategory(category, {
      limit,
      skip: (page - 1) * limit
    });

    const total = await WellnessResource.countDocuments({
      status: 'published',
      category
    });

    res.json({
      success: true,
      resources: resources.map(resource => resource.getPublicData()),
      category,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category resources',
      error: error.message,
    });
  }
});

module.exports = router;
