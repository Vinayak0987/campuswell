const mongoose = require('mongoose');

const moodEntrySchema = new mongoose.Schema({
  // User Information (optional for anonymous entries)
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    sparse: true, // Allows null for anonymous entries
  },
  
  // Session Information for anonymous tracking
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  
  // Core Mood Information
  mood: {
    type: String,
    required: [true, 'Mood selection is required'],
    enum: [
      'very-happy',
      'happy', 
      'neutral',
      'sad',
      'very-sad',
      'anxious',
      'stressed',
      'overwhelmed',
      'calm',
      'excited',
      'frustrated',
      'lonely',
      'angry',
      'content',
      'worried'
    ],
  },
  
  // Mood intensity (1-10 scale)
  intensity: {
    type: Number,
    min: 1,
    max: 10,
    default: 5,
  },
  
  // PHQ-9 Assessment Data
  assessment: {
    hasAssessment: {
      type: Boolean,
      default: false,
    },
    responses: [{
      question: {
        type: String,
        required: function() { return this.parent().hasAssessment; },
      },
      score: {
        type: Number,
        min: 0,
        max: 3,
        required: function() { return this.parent().hasAssessment; },
      },
    }],
    totalScore: {
      type: Number,
      min: 0,
      max: 27,
    },
    severity: {
      type: String,
      enum: ['minimal', 'mild', 'moderate', 'moderately-severe', 'severe'],
    },
    completedAt: Date,
  },
  
  // Contextual Information
  contexts: [{
    type: String,
    enum: [
      'academic-stress',
      'financial-pressure',
      'relationship-issues',
      'family-problems',
      'health-concerns',
      'social-anxiety',
      'future-uncertainty',
      'time-management',
      'peer-pressure',
      'homesickness',
      'identity-issues',
      'trauma-related',
      'substance-use',
      'eating-concerns',
      'sleep-issues',
      'work-related',
      'other'
    ],
  }],
  
  // Additional Notes (encrypted)
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
  
  // Privacy and Anonymity
  isAnonymous: {
    type: Boolean,
    default: true,
  },
  
  // Geolocation (for campus-wide analytics, optional)
  location: {
    campus: String,
    building: String,
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
    // Store only if user consents
    hasLocationConsent: {
      type: Boolean,
      default: false,
    },
  },
  
  // Follow-up and Recommendations
  recommendations: [{
    type: {
      type: String,
      enum: ['resource', 'activity', 'appointment', 'crisis-support'],
    },
    title: String,
    description: String,
    resourceId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Resource',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
  }],
  
  // Follow-up Actions
  followUp: {
    suggestedActions: [String],
    appointmentBooked: {
      type: Boolean,
      default: false,
    },
    resourcesAccessed: [{
      resourceId: {
        type: mongoose.Schema.ObjectId,
        ref: 'Resource',
      },
      accessedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    crisisSupport: {
      activated: {
        type: Boolean,
        default: false,
      },
      activatedAt: Date,
      supportType: {
        type: String,
        enum: ['hotline', 'emergency-contact', 'campus-security', 'immediate-appointment'],
      },
    },
  },
  
  // System Information
  language: {
    type: String,
    enum: ['en', 'hi', 'ta', 'te'],
    default: 'en',
  },
  
  // IP address (hashed for privacy)
  ipHash: String,
  
  // User agent info for analytics
  userAgent: String,
  
  // Timestamps
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  
  // Data retention (for anonymous entries)
  expiresAt: {
    type: Date,
    expires: 0, // Will be set based on retention policy
  },
});

// Indexes for performance and analytics
moodEntrySchema.index({ timestamp: -1 });
moodEntrySchema.index({ mood: 1, timestamp: -1 });
moodEntrySchema.index({ user: 1, timestamp: -1 });
moodEntrySchema.index({ sessionId: 1 });
moodEntrySchema.index({ isAnonymous: 1 });
moodEntrySchema.index({ 'assessment.severity': 1, timestamp: -1 });
moodEntrySchema.index({ contexts: 1 });
moodEntrySchema.index({ 'location.campus': 1, timestamp: -1 });

// Compound indexes for complex queries
moodEntrySchema.index({ mood: 1, contexts: 1, timestamp: -1 });
moodEntrySchema.index({ 'assessment.totalScore': 1, timestamp: -1 });

// Pre-save middleware to set expiration for anonymous entries
moodEntrySchema.pre('save', function(next) {
  // Update timestamp
  this.updatedAt = Date.now();
  
  // Set expiration for anonymous entries (1 year from creation)
  if (this.isAnonymous && !this.expiresAt) {
    const retentionDays = parseInt(process.env.ANALYTICS_RETENTION_DAYS) || 365;
    this.expiresAt = new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
  }
  
  // Calculate assessment totals if assessment is present
  if (this.assessment && this.assessment.hasAssessment && this.assessment.responses) {
    this.assessment.totalScore = this.assessment.responses.reduce((total, response) => {
      return total + (response.score || 0);
    }, 0);
    
    // Determine severity based on total score
    const score = this.assessment.totalScore;
    if (score >= 0 && score <= 4) this.assessment.severity = 'minimal';
    else if (score >= 5 && score <= 9) this.assessment.severity = 'mild';
    else if (score >= 10 && score <= 14) this.assessment.severity = 'moderate';
    else if (score >= 15 && score <= 19) this.assessment.severity = 'moderately-severe';
    else if (score >= 20) this.assessment.severity = 'severe';
  }
  
  next();
});

// Static method to get mood analytics
moodEntrySchema.statics.getMoodAnalytics = async function(filters = {}) {
  const pipeline = [];
  
  // Add filters
  if (Object.keys(filters).length > 0) {
    pipeline.push({ $match: filters });
  }
  
  // Add mood distribution analysis
  pipeline.push(
    {
      $group: {
        _id: '$mood',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' },
        totalScore: { $avg: '$assessment.totalScore' },
      },
    },
    {
      $sort: { count: -1 },
    }
  );
  
  return this.aggregate(pipeline);
};

// Static method to get trend analysis
moodEntrySchema.statics.getTrendAnalysis = async function(timeframe = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - timeframe);
  
  const pipeline = [
    {
      $match: {
        timestamp: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$timestamp' },
          month: { $month: '$timestamp' },
          day: { $dayOfMonth: '$timestamp' },
        },
        entries: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' },
        moods: { $push: '$mood' },
        assessmentScores: { $avg: '$assessment.totalScore' },
      },
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
        '_id.day': 1,
      },
    },
  ];
  
  return this.aggregate(pipeline);
};

// Static method for crisis detection
moodEntrySchema.statics.detectCrisisEntries = async function() {
  return this.find({
    $or: [
      { 'assessment.severity': { $in: ['moderately-severe', 'severe'] } },
      { mood: { $in: ['very-sad', 'overwhelmed'] }, intensity: { $gte: 8 } },
      { contexts: { $in: ['trauma-related', 'substance-use'] } },
    ],
    'followUp.crisisSupport.activated': false,
    timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
  });
};

// Instance method to generate recommendations
moodEntrySchema.methods.generateRecommendations = async function() {
  const recommendations = [];
  
  // Based on mood
  if (this.mood === 'very-sad' || this.mood === 'overwhelmed') {
    recommendations.push({
      type: 'crisis-support',
      title: 'Immediate Support Available',
      description: 'Consider speaking with a counselor or calling our crisis hotline',
      priority: 'urgent',
    });
  }
  
  // Based on assessment score
  if (this.assessment && this.assessment.totalScore >= 15) {
    recommendations.push({
      type: 'appointment',
      title: 'Professional Support Recommended',
      description: 'Consider booking an appointment with a counselor',
      priority: 'high',
    });
  }
  
  // Based on contexts
  if (this.contexts.includes('academic-stress')) {
    recommendations.push({
      type: 'resource',
      title: 'Academic Support Resources',
      description: 'Check out our study techniques and time management resources',
      priority: 'medium',
    });
  }
  
  this.recommendations = recommendations;
  return recommendations;
};

const MoodEntry = mongoose.model('MoodEntry', moodEntrySchema);

module.exports = MoodEntry;