const Rating = require('../models/Rating');
const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');

// @POST /api/ratings
exports.submitRating = async (req, res) => {
  try {
    const { swap_id, rated_id, rating, review } = req.body;
    const swap = await SwapRequest.findById(swap_id);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    if (swap.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only rate completed swaps' });
    }
    const isParticipant = [swap.sender_id.toString(), swap.receiver_id.toString()]
      .includes(req.user._id.toString());
    if (!isParticipant) return res.status(403).json({ success: false, message: 'Not authorized' });

    // Check already rated
    const existing = await Rating.findOne({ swap_id, rater_id: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Already rated' });

    const skill_name = swap.sender_id.toString() === req.user._id.toString()
      ? swap.skill_requested : swap.skill_offered;

    const ratingDoc = await Rating.create({
      swap_id, rater_id: req.user._id, rated_id, rating, review, skill_name
    });

    // Update user rating
    const ratedUser = await User.findById(rated_id);
    ratedUser.updateRating(rating);
    ratedUser.reviews.push(ratingDoc._id);
    await ratedUser.save();

    // Mark swap as rated
    if (swap.sender_id.toString() === req.user._id.toString()) {
      swap.sender_rated = true;
    } else {
      swap.receiver_rated = true;
    }
    await swap.save();

    await User.findByIdAndUpdate(rated_id, {
      $push: { notifications: {
        message: `${req.user.name} gave you ${rating}⭐ for ${skill_name}`,
        type: 'rating', ref_id: ratingDoc._id
      }}
    });

    res.status(201).json({ success: true, rating: ratingDoc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/ratings/:userId
exports.getUserRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({ rated_id: req.params.userId })
      .populate('rater_id', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, ratings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
