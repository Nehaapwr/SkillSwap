const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');

// @GET /api/matches
// Core matching algorithm: UserA.offered ∈ UserB.wanted AND UserA.wanted ∈ UserB.offered
exports.getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const offeredNames = currentUser.skills_offered.map(s => s.name.toLowerCase());
    const wantedNames  = currentUser.skills_wanted.map(s => s.name.toLowerCase());

    if (offeredNames.length === 0 || wantedNames.length === 0) {
      return res.json({ success: true, matches: [], message: 'Add skills to get matches' });
    }

    // Find users who want what current user offers AND offer what current user wants
    const potentialMatches = await User.find({
      _id: { $ne: currentUser._id },
      'skills_wanted.name':  { $in: offeredNames.map(n => new RegExp(`^${n}$`, 'i')) },
      'skills_offered.name': { $in: wantedNames.map(n => new RegExp(`^${n}$`, 'i')) }
    }).select('-password -notifications').limit(50);

    // Score matches — more overlapping skills = higher score
    const scored = potentialMatches.map(user => {
      const theirOffered = user.skills_offered.map(s => s.name.toLowerCase());
      const theirWanted  = user.skills_wanted.map(s => s.name.toLowerCase());

      const matchedOffered = theirOffered.filter(s => wantedNames.includes(s));
      const matchedWanted  = theirWanted.filter(s => offeredNames.includes(s));
      const score = matchedOffered.length + matchedWanted.length + (user.rating * 0.5);

      return {
        user,
        score,
        matched_skills_offered: matchedOffered,
        matched_skills_wanted:  matchedWanted
      };
    });

    scored.sort((a, b) => b.score - a.score);
    res.json({ success: true, matches: scored });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/matches/suggestions
// Looser matching: find users who offer something you want (one-way partial match)
exports.getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const wantedNames = currentUser.skills_wanted.map(s => s.name.toLowerCase());

    const suggestions = await User.find({
      _id: { $ne: currentUser._id },
      'skills_offered.name': { $in: wantedNames.map(n => new RegExp(`^${n}$`, 'i')) }
    }).select('-password -notifications').limit(20);

    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
