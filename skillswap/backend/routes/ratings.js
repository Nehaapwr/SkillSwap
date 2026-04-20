const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { submitRating, getUserRatings } = require('../controllers/ratingsController');

router.post('/', protect, submitRating);
router.get('/:userId', protect, getUserRatings);

module.exports = router;
