const mongoose = require('mongoose');

const wellnessResourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  content: {
    type: String,
    required: true,
  },
  contentType: {
    type: String,
    enum: ['article', 'video', 'audio', 'infographic', 'worksheet', 'assessment', 'guide', 'toolkit'],
    required: true,
  },
  category: {
    type: String,
    enum: [
      'mental-health', 'stress-management', 'anxiety', 'depression', 'sleep',
      'nutrition', 'exercise', 'relationships', 'academic-success', 'career',
      'finance', 'substance-abuse', 'trauma', 'grief', 'self-care', 'mindfulness'
    ],
    required: true,
  },
  subcategory: {
    type: String,
    trim: true,
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  duration: {
    estimated: Number, // in minutes
    actual: Number,    // user-reported average
  },
  format: {
    type: String,
    enum: ['text', 'video', 'audio', 'interactive', 'downloadable', 'external-link'],
    required: true,
  },
  media: {
    url: String,
    thumbnail: String,
    fileSize: Number,
    duration: Number, // for video/audio content
    downloadUrl: String,
  },
  author: {
    name: String,
    credentials: String,
    bio: String,
    verified: {
      type: Boolean,
      default: false,
    },
  },
  source: {
    organization: String,
    website: String,
    license: String,
    attribution: String,
  },
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'es', 'hi', 'zh', 'fr', 'de'],
  },
  accessibility: {
    closedCaptions: {
      type: Boolean,
      default: false,
    },
    audioDescription: {
      type: Boolean,
      default: false,
    },
    transcript: String,
    alternativeFormats: [String],
  },
  engagement: {
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    bookmarks: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    completions: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
  },
  metadata: {
    featured: {
      type: Boolean,
      default: false,
    },
    trending: {
      type: Boolean,
      default: false,
    },
    seasonal: String, // e.g., 'exam-period', 'holidays', 'new-semester'
    targetAudience: [{
      type: String,
      enum: ['students', 'faculty', 'staff', 'parents', 'general'],
    }],
    prerequisites: [String],
    learningOutcomes: [String],
    relatedResources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'WellnessResource' }],
  },
  status: {
    type: String,
    enum: ['draft', 'review', 'published', 'archived', 'suspended'],
    default: 'draft',
  },
  publishedAt: Date,
  lastReviewed: Date,
  reviewedBy: String,
  expiresAt: Date,
}, {
  timestamps: true,
});

// Indexes for efficient querying
wellnessResourceSchema.index({ category: 1, status: 1 });
wellnessResourceSchema.index({ tags: 1, status: 1 });
wellnessResourceSchema.index({ 'engagement.views': -1, status: 1 });
wellnessResourceSchema.index({ 'engagement.averageRating': -1, status: 1 });
wellnessResourceSchema.index({ 'metadata.featured': 1, status: 1 });
wellnessResourceSchema.index({ publishedAt: -1, status: 1 });

// Text search index
wellnessResourceSchema.index({
  title: 'text',
  description: 'text',
  tags: 'text',
  content: 'text'
});

// Virtual for reading time estimation
wellnessResourceSchema.virtual('estimatedReadingTime').get(function() {
  if (this.contentType === 'article') {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(' ').length;
    return Math.ceil(wordCount / wordsPerMinute);
  }
  return this.duration?.estimated || 0;
});

// Static method to get popular resources
wellnessResourceSchema.statics.getPopular = function(limit = 10) {
  return this.find({ status: 'published' })
    .sort({ 'engagement.views': -1, 'engagement.averageRating': -1 })
    .limit(limit)
    .select('-content');
};

// Static method to get featured resources
wellnessResourceSchema.statics.getFeatured = function(limit = 5) {
  return this.find({ 
    status: 'published', 
    'metadata.featured': true 
  })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .select('-content');
};

// Static method to get resources by category
wellnessResourceSchema.statics.getByCategory = function(category, options = {}) {
  const query = { status: 'published', category };
  const limit = options.limit || 20;
  const skip = options.skip || 0;
  const sort = options.sort || { publishedAt: -1 };
  
  return this.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .select('-content');
};

// Method to increment view count
wellnessResourceSchema.methods.incrementViews = function() {
  this.engagement.views = (this.engagement.views || 0) + 1;
  return this.save();
};

// Method to add rating
wellnessResourceSchema.methods.addRating = function(rating) {
  const currentTotal = this.engagement.totalRatings || 0;
  const currentAverage = this.engagement.averageRating || 0;
  
  this.engagement.totalRatings = currentTotal + 1;
  this.engagement.averageRating = 
    ((currentAverage * currentTotal) + rating) / this.engagement.totalRatings;
  
  return this.save();
};

// Method to get sanitized resource for public API
wellnessResourceSchema.methods.getPublicData = function() {
  return {
    _id: this._id,
    title: this.title,
    description: this.description,
    contentType: this.contentType,
    category: this.category,
    subcategory: this.subcategory,
    tags: this.tags,
    difficulty: this.difficulty,
    duration: this.duration,
    format: this.format,
    media: this.media,
    author: {
      name: this.author?.name,
      credentials: this.author?.credentials,
      verified: this.author?.verified,
    },
    language: this.language,
    engagement: this.engagement,
    metadata: {
      featured: this.metadata?.featured,
      trending: this.metadata?.trending,
      targetAudience: this.metadata?.targetAudience,
      learningOutcomes: this.metadata?.learningOutcomes,
    },
    publishedAt: this.publishedAt,
    estimatedReadingTime: this.estimatedReadingTime,
  };
};

const WellnessResource = mongoose.model('WellnessResource', wellnessResourceSchema);

module.exports = WellnessResource;