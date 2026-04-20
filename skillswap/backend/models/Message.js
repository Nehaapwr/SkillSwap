const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  swap_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'SwapRequest' },
  message:     { type: String, required: true },
  read:        { type: Boolean, default: false },
  timestamp:   { type: Date, default: Date.now }
}, { timestamps: true });

// Index for fast conversation lookup
MessageSchema.index({ sender_id: 1, receiver_id: 1 });

module.exports = mongoose.model('Message', MessageSchema);
