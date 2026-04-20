const Message = require('../models/Message');
const User = require('../models/User');

// @POST /api/messages
exports.sendMessage = async (req, res) => {
  try {
    const { receiver_id, message, swap_id } = req.body;
    const msg = await Message.create({
      sender_id: req.user._id, receiver_id, message, swap_id
    });
    await User.findByIdAndUpdate(receiver_id, {
      $push: { notifications: {
        message: `New message from ${req.user.name}`,
        type: 'new_message', ref_id: msg._id
      }}
    });
    res.status(201).json({ success: true, message: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/messages/:userId  (conversation between 2 users)
exports.getConversation = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender_id: req.user._id, receiver_id: req.params.userId },
        { sender_id: req.params.userId, receiver_id: req.user._id }
      ]
    }).sort({ timestamp: 1 });

    // Mark as read
    await Message.updateMany(
      { sender_id: req.params.userId, receiver_id: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/messages/threads  (all conversations)
exports.getThreads = async (req, res) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender_id: userId }, { receiver_id: userId }]
    }).sort({ timestamp: -1 }).populate('sender_id receiver_id', 'name avatar');

    // Get unique conversations
    const threads = {};
    messages.forEach(msg => {
      const otherId = msg.sender_id._id.toString() === userId.toString()
        ? msg.receiver_id._id.toString()
        : msg.sender_id._id.toString();
      if (!threads[otherId]) {
        threads[otherId] = {
          user: msg.sender_id._id.toString() === userId.toString() ? msg.receiver_id : msg.sender_id,
          lastMessage: msg,
          unread: 0
        };
      }
      if (msg.receiver_id._id.toString() === userId.toString() && !msg.read) {
        threads[otherId].unread++;
      }
    });
    res.json({ success: true, threads: Object.values(threads) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
