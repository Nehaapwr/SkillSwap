const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  sendSwapRequest, getMySwaps, respondToSwap, completeSwap, cancelSwap
} = require('../controllers/swapsController');

router.post('/', protect, sendSwapRequest);
router.get('/', protect, getMySwaps);
router.put('/:id/respond', protect, respondToSwap);
router.put('/:id/complete', protect, completeSwap);
router.delete('/:id', protect, cancelSwap);

module.exports = router;
