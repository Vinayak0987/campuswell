const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  room: {
    type: String,
    required: true,
    index: true,
  },
  sender: {
    type: String,
    required: true,
  },
  senderNickname: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  messageType: {
    type: String,
    enum: ['text', 'system', 'support-request', 'breathing-invite'],
    default: 'text',
  },
  isAnonymous: {
    type: Boolean,
    default: true,
  },
  supportLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'crisis'],
    default: null,
  },
  metadata: {
    userAgent: String,
    timestamp: Date,
    sessionId: String,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  reportedBy: [{
    reporterId: String,
    reason: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
});

// Index for efficient querying
chatMessageSchema.index({ room: 1, createdAt: -1 });
chatMessageSchema.index({ sender: 1, createdAt: -1 });

// Virtual for formatted timestamp
chatMessageSchema.virtual('formattedTime').get(function() {
  return this.createdAt.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
});

// Method to sanitize message for display
chatMessageSchema.methods.sanitizeForDisplay = function() {
  return {
    _id: this._id,
    senderNickname: this.senderNickname,
    message: this.message,
    messageType: this.messageType,
    supportLevel: this.supportLevel,
    createdAt: this.createdAt,
    formattedTime: this.formattedTime,
  };
};

// Static method to get recent messages for a room
chatMessageSchema.statics.getRecentMessages = function(room, limit = 50) {
  return this.find({ 
    room, 
    isDeleted: false 
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .select('-sender -reportedBy -metadata');
};

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

module.exports = ChatMessage;