const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  // Basic Information
  title: {
    type: String,
    required: [true, 'Resource title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
    index: true,
  },
  
  description: {
    type: String,
    required: [true, 'Resource description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  
  // Content
  content: {
    type: {
      type: String,
      enum: ['article', 'video', 'audio', 'interactive', 'worksheet', 'assessment', 'external-link'],
      required: [true, 'Content type is required'],
    },
    body: String, // For articles
    url: String, // For external links, videos
    embedCode: String, // For embedded content
    duration: Number, // Duration in minutes for videos/audio
    fileSize: Number, // File size in bytes
    downloadUrl: String,
    thumbnailUrl: String,
  },
  
  // Categorization
  category: {
    type: String,
    enum: [
      'anxiety-management',
      'depression-support',
      'stress-reduction',
      'academic-success',
      'relationship-skills',
      'self-care',
      'mindfulness',
      'crisis-resources',
      'substance-use',
      'eating-wellness',
      'sleep-hygiene',
      'time-management',
      'financial-wellness',
      'identity-development',
      'trauma-recovery',
      'grief-loss',
      'general-wellness'
    ],
    required: [true, 'Category is required'],
    index: true,
  },
  
  subcategories: [String],
  
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  
  // Target Audience
  targetAudience: {
    academicLevel: [{
      type: String,
      enum: ['undergraduate', 'graduate', 'all'],
    }],
    concerns: [String],
    demographics: [String],
  },
  
  // Multilingual Support
  language: {
    primary: {
      type: String,
      enum: ['en', 'hi', 'ta', 'te'],
      default: 'en',
      required: true,
    },
    available: [{
      language: {
        type: String,
        enum: ['en', 'hi', 'ta', 'te'],
      },
      title: String,
      description: String,
      content: String,
      url: String,
    }],
  },
  
  // Quality and Credibility
  author: {
    name: String,
    credentials: String,
    affiliation: String,
    bio: String,
  },
  
  sourceInfo: {
    originalSource: String,
    publicationDate: Date,
    lastUpdated: Date,
    evidenceBased: {
      type: Boolean,
      default: false,
    },
    peerReviewed: {
      type: Boolean,
      default: false,
    },
    citations: [String],
  },
  
  // Access and Permissions
  accessibility: {
    level: {
      type: String,
      enum: ['public', 'student-only', 'restricted'],
      default: 'student-only',
    },
    requiresLogin: {
      type: Boolean,
      default: true,
    },
    ageRestriction: {
      minimum: Number,
      maximum: Number,
    },
    triggerWarnings: [String],
  },
  
  // Engagement and Analytics
  analytics: {
    views: {
      type: Number,
      default: 0,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 0,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    completionRate: {
      type: Number,
      default: 0,
    },
    avgTimeSpent: Number, // in minutes
  },
  
  // User Feedback
  reviews: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    review: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters'],
    },
    helpful: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  
  // Related Resources
  relatedResources: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Resource',
  }],
  
  prerequisites: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Resource',
  }],
  
  followUpResources: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Resource',
  }],
  
  // Status and Management
  status: {
    type: String,
    enum: ['draft', 'review', 'published', 'archived', 'deleted'],
    default: 'draft',
    index: true,
  },
  
  featured: {
    type: Boolean,
    default: false,
  },
  
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  
  // Content Management
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  
  lastModifiedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
  },
  
  approvedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
  },
  
  approvedAt: Date,
  
  // SEO and Metadata
  seo: {
    slug: {
      type: String,
      unique: true,
      sparse: true,
    },
    metaTitle: String,
    metaDescription: String,
    keywords: [String],
  },
  
  // System Information
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  
  // Version Control
  version: {
    type: Number,
    default: 1,
  },
  
  changelog: [{
    version: Number,
    changes: String,
    changedBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  }],
});

// Indexes for performance
resourceSchema.index({ title: 'text', description: 'text', tags: 'text' });
resourceSchema.index({ category: 1, status: 1 });
resourceSchema.index({ status: 1, featured: 1, priority: -1 });
resourceSchema.index({ 'language.primary': 1, status: 1 });
resourceSchema.index({ createdAt: -1 });
resourceSchema.index({ 'analytics.views': -1 });
resourceSchema.index({ 'analytics.averageRating': -1 });
resourceSchema.index({ tags: 1 });

// Pre-save middleware
resourceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Generate slug if not provided
  if (!this.seo.slug && this.title) {
    this.seo.slug = this.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  
  // Update average rating
  if (this.reviews.length > 0) {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.analytics.averageRating = totalRating / this.reviews.length;
    this.analytics.totalRatings = this.reviews.length;
  }
  
  next();
});

// Static method for search functionality
resourceSchema.statics.search = async function(query, filters = {}) {
  const pipeline = [];
  
  // Text search
  if (query) {
    pipeline.push({
      $match: {
        $text: { $search: query },
        status: 'published',
      },
    });
    
    pipeline.push({
      $addFields: {
        score: { $meta: 'textScore' },
      },
    });
  } else {
    pipeline.push({
      $match: {
        status: 'published',
      },
    });
  }
  
  // Apply filters
  if (filters.category) {
    pipeline.push({
      $match: { category: filters.category },
    });
  }
  
  if (filters.language) {
    pipeline.push({
      $match: { 'language.primary': filters.language },
    });
  }
  
  if (filters.contentType) {
    pipeline.push({
      $match: { 'content.type': filters.contentType },
    });
  }
  
  // Sort by relevance and popularity
  const sortCriteria = query 
    ? { score: { $meta: 'textScore' }, 'analytics.views': -1 }
    : { featured: -1, priority: -1, 'analytics.views': -1 };
    
  pipeline.push({ $sort: sortCriteria });
  
  return this.aggregate(pipeline);
};

// Static method to get featured resources
resourceSchema.statics.getFeatured = async function(limit = 10) {
  return this.find({
    status: 'published',
    featured: true,
  })
  .sort({ priority: -1, 'analytics.views': -1 })
  .limit(limit)
  .populate('createdBy', 'firstName lastName');
};

// Static method to get trending resources
resourceSchema.statics.getTrending = async function(days = 7, limit = 10) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  // This would require additional analytics tracking in practice
  return this.find({
    status: 'published',
    updatedAt: { $gte: startDate },
  })
  .sort({ 'analytics.views': -1, 'analytics.averageRating': -1 })
  .limit(limit);
};

// Static method to get recommendations based on user's mood/context
resourceSchema.statics.getRecommendations = async function(userContext, limit = 5) {
  const { mood, contexts, previousResources = [] } = userContext;
  
  let categoryMapping = {
    'anxious': ['anxiety-management', 'mindfulness', 'stress-reduction'],
    'stressed': ['stress-reduction', 'time-management', 'self-care'],
    'sad': ['depression-support', 'self-care', 'general-wellness'],
    'overwhelmed': ['stress-reduction', 'time-management', 'mindfulness'],
  };
  
  let contextMapping = {
    'academic-stress': ['academic-success', 'time-management', 'stress-reduction'],
    'relationship-issues': ['relationship-skills', 'general-wellness'],
    'financial-pressure': ['financial-wellness', 'stress-reduction'],
  };
  
  const suggestedCategories = [
    ...(categoryMapping[mood] || []),
    ...(contexts?.flatMap(context => contextMapping[context] || []) || []),
  ];
  
  const query = {
    status: 'published',
    _id: { $nin: previousResources },
  };
  
  if (suggestedCategories.length > 0) {
    query.category = { $in: suggestedCategories };
  }
  
  return this.find(query)
    .sort({ 'analytics.averageRating': -1, 'analytics.views': -1 })
    .limit(limit);
};

// Instance method to increment view count
resourceSchema.methods.incrementView = async function() {
  this.analytics.views += 1;
  await this.save();
};

// Instance method to add review
resourceSchema.methods.addReview = async function(userId, rating, reviewText) {
  // Check if user already reviewed
  const existingReview = this.reviews.find(r => r.user.toString() === userId.toString());
  
  if (existingReview) {
    existingReview.rating = rating;
    existingReview.review = reviewText;
  } else {
    this.reviews.push({
      user: userId,
      rating,
      review: reviewText,
    });
  }
  
  await this.save();
  return this;
};

// Instance method to get content in specific language
resourceSchema.methods.getContentInLanguage = function(language) {
  if (this.language.primary === language) {
    return {
      title: this.title,
      description: this.description,
      content: this.content,
    };
  }
  
  const translation = this.language.available.find(l => l.language === language);
  if (translation) {
    return {
      title: translation.title || this.title,
      description: translation.description || this.description,
      content: translation.content || this.content,
    };
  }
  
  return null;
};

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = Resource;