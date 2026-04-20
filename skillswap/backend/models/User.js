const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AvailabilitySchema = new mongoose.Schema({
  day:       { type: String, enum: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  startTime: { type: String },
  endTime:   { type: String }
}, { _id: false });

const SkillSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  level: { type: String, enum: ['Beginner','Intermediate','Advanced','Expert'], default: 'Intermediate' }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  avatar:   { type: String, default: '' },
  bio:      { type: String, default: '', maxlength: 500 },
  location: { type: String, default: '' },

  skills_offered: [SkillSchema],
  skills_wanted:  [SkillSchema],
  availability:   [AvailabilitySchema],

  rating:       { type: Number, default: 0 },
  total_ratings:{ type: Number, default: 0 },
  reviews:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Rating' }],

  is_verified:  { type: Boolean, default: false },
  is_online:    { type: Boolean, default: false },
  last_seen:    { type: Date, default: Date.now },

  notifications: [{
    message:   String,
    type:      { type: String, enum: ['swap_request','swap_accepted','swap_rejected','new_message','rating'] },
    read:      { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    ref_id:    mongoose.Schema.Types.ObjectId
  }]
}, { timestamps: true });

// Hash password before save
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Update average rating
UserSchema.methods.updateRating = function(newRating) {
  this.total_ratings += 1;
  this.rating = ((this.rating * (this.total_ratings - 1)) + newRating) / this.total_ratings;
};

module.exports = mongoose.model('User', UserSchema);
