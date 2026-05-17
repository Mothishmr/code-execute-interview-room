const express = require('express');
const router = express.Router();
const { createRoom, getRoom, closeRoom } = require('../controllers/roomController');
const { authMiddleware } = require('../middleware/auth');

router.post('/create', authMiddleware, createRoom);
router.get('/:code', authMiddleware, getRoom);
router.delete('/:code', authMiddleware, closeRoom);

module.exports = router;
