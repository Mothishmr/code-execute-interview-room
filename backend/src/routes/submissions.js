const express = require('express');
const router = express.Router();
const {
  executeRun,
  createSubmission,
  getMySubmissions,
  getSubmissionById,
  getSubmissionStatus,
} = require('../controllers/submissionController');
const { authMiddleware } = require('../middleware/auth');

router.post('/execute', authMiddleware, executeRun);
router.post('/', authMiddleware, createSubmission);
router.get('/me', authMiddleware, getMySubmissions);
router.get('/:id', authMiddleware, getSubmissionById);
router.get('/:id/status', authMiddleware, getSubmissionStatus);

module.exports = router;
