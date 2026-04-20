const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { sendMessage, getConversation, getThreads } = require('../controllers/messagesController');

router.post('/', protect, sendMessage);
router.get('/threads', protect, getThreads);
router.get('/:userId', protect, getConversation);

module.exports = router;
