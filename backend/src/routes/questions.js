const express = require('express');
const router = express.Router();
const {
  getQuestions,
  getQuestion,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionWithTestCases,
} = require('../controllers/questionController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getQuestions);
router.get('/:id', authMiddleware, getQuestion);
router.get('/:id/full', authMiddleware, roleMiddleware('admin'), getQuestionWithTestCases);
router.post('/', authMiddleware, roleMiddleware('admin'), createQuestion);
router.put('/:id', authMiddleware, roleMiddleware('admin'), updateQuestion);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteQuestion);

module.exports = router;
