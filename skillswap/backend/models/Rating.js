const mongoose = require('mongoose');

const RatingSchema = new mongoose.Schema({
  swap_id:    { type: mongoose.Schema.Types.ObjectId, ref: 'SwapRequest', required: true },
  rater_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rated_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating:     { type: Number, required: true, min: 1, max: 5 },
  review:     { type: String, default: '', maxlength: 500 },
  skill_name: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Rating', RatingSchema);
