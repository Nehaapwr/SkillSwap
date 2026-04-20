const Message = require('../models/Message');
const User = require('../models/User');

module.exports = (io) => {
  const onlineUsers = new Map(); // userId -> socketId

  io.on('connection', (socket) => {
    console.log('🔌 Socket connected:', socket.id);

    // User comes online
    socket.on('user_online', async (userId) => {
      onlineUsers.set(userId, socket.id);
      socket.userId = userId;
      await User.findByIdAndUpdate(userId, { is_online: true, last_seen: new Date() });
      io.emit('user_status', { userId, status: 'online' });
    });

    // Join a conversation room
    socket.on('join_conversation', ({ userId, otherId }) => {
      const roomId = [userId, otherId].sort().join('_');
      socket.join(roomId);
    });

    // Send real-time message
    socket.on('send_message', async (data) => {
      const { sender_id, receiver_id, message, swap_id } = data;
      try {
        const msg = await Message.create({ sender_id, receiver_id, message, swap_id });
        const populated = await msg.populate('sender_id', 'name avatar');
        const roomId = [sender_id, receiver_id].sort().join('_');
        io.to(roomId).emit('new_message', populated);

        // Send notification if receiver is not in room
        const receiverSocket = onlineUsers.get(receiver_id);
        if (receiverSocket) {
          io.to(receiverSocket).emit('message_notification', {
            from: sender_id, message: message.substring(0, 50)
          });
        }
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Typing indicator
    socket.on('typing', ({ sender_id, receiver_id }) => {
      const roomId = [sender_id, receiver_id].sort().join('_');
      socket.to(roomId).emit('user_typing', { userId: sender_id });
    });

    socket.on('stop_typing', ({ sender_id, receiver_id }) => {
      const roomId = [sender_id, receiver_id].sort().join('_');
      socket.to(roomId).emit('user_stop_typing', { userId: sender_id });
    });

    // Swap request notification
    socket.on('swap_notification', ({ receiver_id, notification }) => {
      const receiverSocket = onlineUsers.get(receiver_id);
      if (receiverSocket) {
        io.to(receiverSocket).emit('new_notification', notification);
      }
    });

    // Disconnect
    socket.on('disconnect', async () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        await User.findByIdAndUpdate(socket.userId, { is_online: false, last_seen: new Date() });
        io.emit('user_status', { userId: socket.userId, status: 'offline' });
      }
      console.log('🔌 Socket disconnected:', socket.id);
    });
  });
};
