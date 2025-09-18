const mongoose = require('mongoose');

const crisisResourceSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['hotline', 'text-line', 'chat', 'emergency', 'app', 'website', 'local-service'],
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  contact: {
    phone: String,
    text: String,
    email: String,
    website: String,
    app_download: String,
  },
  availability: {
    type: String,
    enum: ['24/7', 'business-hours', 'limited', 'varies'],
    default: '24/7',
  },
  languages: [{
    type: String,
    default: ['English'],
  }],
  specialties: [{
    type: String,
    enum: [
      'suicide-prevention', 'mental-health', 'substance-abuse', 'domestic-violence',
      'sexual-assault', 'lgbtq', 'veterans', 'youth', 'elderly', 'general-crisis',
      'eating-disorders', 'grief', 'trauma', 'depression', 'anxiety'
    ],
  }],
  location: {
    country: String,
    state: String,
    city: String,
    region: String,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5,
  },
  lastVerified: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    tags: [String],
    notes: String,
    external_id: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes for efficient querying
crisisResourceSchema.index({ type: 1, specialties: 1 });
crisisResourceSchema.index({ 'location.country': 1, 'location.state': 1 });
crisisResourceSchema.index({ priority: -1, isActive: 1 });

// Static method to get resources by criteria
crisisResourceSchema.statics.getResourcesByCriteria = function(criteria) {
  const query = { isActive: true };
  
  if (criteria.type) query.type = criteria.type;
  if (criteria.specialty) query.specialties = { $in: [criteria.specialty] };
  if (criteria.location) {
    if (criteria.location.country) query['location.country'] = criteria.location.country;
    if (criteria.location.state) query['location.state'] = criteria.location.state;
  }
  
  return this.find(query)
    .sort({ priority: -1, name: 1 })
    .select('-metadata -lastVerified');
};

// Method to get formatted contact info
crisisResourceSchema.methods.getFormattedContact = function() {
  const contact = {};
  
  if (this.contact.phone) {
    contact.primary = {
      type: 'phone',
      value: this.contact.phone,
      display: `Call: ${this.contact.phone}`,
    };
  } else if (this.contact.text) {
    contact.primary = {
      type: 'text',
      value: this.contact.text,
      display: `Text: ${this.contact.text}`,
    };
  } else if (this.contact.website) {
    contact.primary = {
      type: 'website',
      value: this.contact.website,
      display: 'Visit Website',
    };
  }
  
  // Additional contact methods
  contact.additional = [];
  if (this.contact.text && this.contact.phone) {
    contact.additional.push({
      type: 'text',
      value: this.contact.text,
      display: `Text: ${this.contact.text}`,
    });
  }
  if (this.contact.email) {
    contact.additional.push({
      type: 'email',
      value: this.contact.email,
      display: 'Email Support',
    });
  }
  if (this.contact.app_download) {
    contact.additional.push({
      type: 'app',
      value: this.contact.app_download,
      display: 'Download App',
    });
  }
  
  return contact;
};

const CrisisResource = mongoose.model('CrisisResource', crisisResourceSchema);

module.exports = CrisisResource;