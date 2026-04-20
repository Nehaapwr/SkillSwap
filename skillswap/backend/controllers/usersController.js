const User = require('../models/User');
const path = require('path');
const fs = require('fs');

// @GET /api/users/profile/:id
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate({
      path: 'reviews',
      populate: { path: 'rater_id', select: 'name avatar' }
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, location, skills_offered, skills_wanted, availability } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (location !== undefined) updateData.location = location;
    if (skills_offered) updateData.skills_offered = typeof skills_offered === 'string' ? JSON.parse(skills_offered) : skills_offered;
    if (skills_wanted) updateData.skills_wanted = typeof skills_wanted === 'string' ? JSON.parse(skills_wanted) : skills_wanted;
    if (availability) updateData.availability = typeof availability === 'string' ? JSON.parse(availability) : availability;
    if (req.file) updateData.avatar = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true }).select('-password');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/users/notifications
exports.getNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notifications');
    res.json({ success: true, notifications: user.notifications.reverse() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/users/notifications/read
exports.markNotificationsRead = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: { 'notifications.$[].read': true }
    });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/users/search
exports.searchUsers = async (req, res) => {
  try {
    const { skill, level } = req.query;
    const query = {};
    if (skill) {
      query['skills_offered.name'] = { $regex: skill, $options: 'i' };
    }
    if (level) query['skills_offered.level'] = level;
    const users = await User.find({ ...query, _id: { $ne: req.user._id } })
      .select('-password -notifications')
      .limit(20);
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
