const mongoose = require('mongoose');

const qrTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true, index: true },
  type: { type: String, enum: ['chat-room', 'mood-check', 'breathing-group', 'resource'], required: true },
  payload: { type: mongoose.Schema.Types.Mixed },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
  createdBy: { type: String },
}, { timestamps: true });

qrTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('QRToken', qrTokenSchema);
