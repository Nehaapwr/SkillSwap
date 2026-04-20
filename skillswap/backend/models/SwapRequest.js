const mongoose = require('mongoose');

const SwapRequestSchema = new mongoose.Schema({
  sender_id:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill_offered:  { type: String, required: true },
  skill_requested:{ type: String, required: true },
  message:        { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending','accepted','rejected','completed','cancelled'],
    default: 'pending'
  },
  scheduled_time: { type: Date },
  completed_at:   { type: Date },
  sender_rated:   { type: Boolean, default: false },
  receiver_rated: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('SwapRequest', SwapRequestSchema);
