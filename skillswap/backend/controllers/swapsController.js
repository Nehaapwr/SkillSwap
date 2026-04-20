const SwapRequest = require('../models/SwapRequest');
const User = require('../models/User');

const addNotification = async (userId, message, type, refId) => {
  await User.findByIdAndUpdate(userId, {
    $push: { notifications: { message, type, ref_id: refId } }
  });
};

// @POST /api/swaps
exports.sendSwapRequest = async (req, res) => {
  try {
    const { receiver_id, skill_offered, skill_requested, message, scheduled_time } = req.body;
    if (receiver_id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot send request to yourself' });
    }
    // Prevent duplicate pending requests
    const existing = await SwapRequest.findOne({
      sender_id: req.user._id, receiver_id, status: 'pending'
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Pending request already exists' });
    }
    const swap = await SwapRequest.create({
      sender_id: req.user._id, receiver_id,
      skill_offered, skill_requested, message, scheduled_time
    });
    await addNotification(
      receiver_id,
      `${req.user.name} wants to swap ${skill_offered} ↔ ${skill_requested}`,
      'swap_request', swap._id
    );
    res.status(201).json({ success: true, swap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/swaps
exports.getMySwaps = async (req, res) => {
  try {
    const swaps = await SwapRequest.find({
      $or: [{ sender_id: req.user._id }, { receiver_id: req.user._id }]
    })
    .populate('sender_id', 'name avatar rating')
    .populate('receiver_id', 'name avatar rating')
    .sort({ createdAt: -1 });

    const categorized = {
      pending:   swaps.filter(s => s.status === 'pending'),
      active:    swaps.filter(s => s.status === 'accepted'),
      completed: swaps.filter(s => s.status === 'completed'),
      all: swaps
    };
    res.json({ success: true, ...categorized });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/swaps/:id/respond
exports.respondToSwap = async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    if (swap.receiver_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    swap.status = status;
    await swap.save();

    const msgType = status === 'accepted' ? 'swap_accepted' : 'swap_rejected';
    const msgText = `${req.user.name} ${status} your swap request for ${swap.skill_offered}`;
    await addNotification(swap.sender_id, msgText, msgType, swap._id);

    res.json({ success: true, swap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/swaps/:id/complete
exports.completeSwap = async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    const isParticipant = [swap.sender_id.toString(), swap.receiver_id.toString()].includes(req.user._id.toString());
    if (!isParticipant) return res.status(403).json({ success: false, message: 'Not authorized' });
    swap.status = 'completed';
    swap.completed_at = new Date();
    await swap.save();
    res.json({ success: true, swap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/swaps/:id
exports.cancelSwap = async (req, res) => {
  try {
    const swap = await SwapRequest.findById(req.params.id);
    if (!swap) return res.status(404).json({ success: false, message: 'Swap not found' });
    if (swap.sender_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only sender can cancel' });
    }
    swap.status = 'cancelled';
    await swap.save();
    res.json({ success: true, message: 'Swap cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
