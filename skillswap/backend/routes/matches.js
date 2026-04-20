// routes/matches.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getMatches, getSuggestions } = require('../controllers/matchesController');

router.get('/', protect, getMatches);
router.get('/suggestions', protect, getSuggestions);

module.exports = router;
