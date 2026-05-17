const express = require('express');
const router = express.Router();
const { getUsers, getStats, updateUserRole } = require('../controllers/adminController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

router.use(authMiddleware, roleMiddleware('admin'));

router.get('/users', getUsers);
router.get('/stats', getStats);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;
