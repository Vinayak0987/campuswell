const mongoose = require('mongoose');

const crisisIncidentSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: [
      'suicide-ideation', 'self-harm', 'mental-health-crisis', 'substance-emergency',
      'domestic-violence', 'sexual-assault', 'severe-depression', 'panic-attack',
      'psychotic-episode', 'eating-disorder-crisis', 'other'
    ],
    required: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000,
  },
  immediateRisk: {
    type: Boolean,
    default: false,
  },
  location: {
    country: String,
    state: String,
    city: String,
    zipCode: String,
    approximate: Boolean,
  },
  demographics: {
    ageRange: {
      type: String,
      enum: ['under-13', '13-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65+', 'prefer-not-to-say'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'other', 'prefer-not-to-say'],
    },
    studentStatus: {
      type: String,
      enum: ['high-school', 'undergraduate', 'graduate', 'not-student', 'prefer-not-to-say'],
    },
  },
  contactPreference: {
    type: String,
    enum: ['phone', 'text', 'chat', 'email', 'none'],
    default: 'none',
  },
  contactInfo: {
    phone: String,
    email: String,
  },
  resourcesProvided: [{
    resourceId: String,
    resourceName: String,
    contactMethod: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  followUpActions: [{
    action: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
    completedBy: String,
  }],
  status: {
    type: String,
    enum: ['reported', 'acknowledged', 'resources-provided', 'referred', 'resolved', 'closed'],
    default: 'reported',
  },
  isAnonymous: {
    type: Boolean,
    default: true,
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    referrer: String,
    timestamp: Date,
  },
  confidential: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes for efficient querying and reporting
crisisIncidentSchema.index({ severity: 1, status: 1, createdAt: -1 });
crisisIncidentSchema.index({ type: 1, createdAt: -1 });
crisisIncidentSchema.index({ immediateRisk: 1, status: 1 });
crisisIncidentSchema.index({ 'location.state': 1, 'location.country': 1 });

// Virtual for getting time since incident
crisisIncidentSchema.virtual('timeSinceReported').get(function() {
  return Date.now() - this.createdAt;
});

// Method to determine if incident needs immediate attention
crisisIncidentSchema.methods.needsImmediateAttention = function() {
  return this.immediateRisk || 
         this.severity === 'critical' || 
         ['suicide-ideation', 'self-harm', 'psychotic-episode'].includes(this.type);
};

// Static method to get dashboard statistics
crisisIncidentSchema.statics.getDashboardStats = function(timeframe = 24) {
  const since = new Date(Date.now() - (timeframe * 60 * 60 * 1000));
  
  return this.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        critical: { $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] } },
        immediateRisk: { $sum: { $cond: ['$immediateRisk', 1, 0] } },
        byType: {
          $push: {
            type: '$type',
            severity: '$severity',
          }
        }
      }
    }
  ]);
};

// Method to get anonymized data for reporting
crisisIncidentSchema.methods.getAnonymizedData = function() {
  return {
    id: this._id,
    type: this.type,
    severity: this.severity,
    immediateRisk: this.immediateRisk,
    location: {
      state: this.location?.state,
      country: this.location?.country,
    },
    demographics: this.demographics,
    status: this.status,
    resourcesProvided: this.resourcesProvided.length,
    createdAt: this.createdAt,
    timeSinceReported: this.timeSinceReported,
  };
};

const CrisisIncident = mongoose.model('CrisisIncident', crisisIncidentSchema);

module.exports = CrisisIncident;