const Submission = require('../models/Submission');
const Question = require('../models/Question');
const User = require('../models/User');
const { executeCode, runTestCases } = require('../services/judge0Service');

const executeRun = async (req, res) => {
  try {
    const { code, language, stdin } = req.body;

    if (!code || !language) {
      return res.status(400).json({ message: 'Code and language are required' });
    }

    const result = await executeCode(code, language, stdin || '');
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createSubmission = async (req, res) => {
  try {
    const { questionId, language, code } = req.body;

    if (!questionId || !language || !code) {
      return res.status(400).json({ message: 'questionId, language, and code are required' });
    }

    const question = await Question.findById(questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const submission = await Submission.create({
      userId: req.user._id,
      questionId,
      language,
      code,
      verdict: 'Pending',
    });

    res.status(202).json({ submissionId: submission._id, message: 'Submission received, evaluating...' });

    const testCases = question.testCases;
    if (!testCases || testCases.length === 0) {
      submission.verdict = 'Accepted';
      await submission.save();
      return;
    }

    const testResults = await runTestCases(code, language, testCases);
    const allPassed = testResults.every((r) => r.passed);
    const firstFailed = testResults.find((r) => !r.passed);

    let verdict = 'Accepted';
    if (!allPassed) {
      verdict = firstFailed?.verdict || 'Wrong Answer';
    }

    const maxTime = Math.max(...testResults.map((r) => r.executionTime || 0));
    const maxMemory = Math.max(...testResults.map((r) => r.memory || 0));
    const score = allPassed ? 100 : Math.round((testResults.filter((r) => r.passed).length / testResults.length) * 100);

    submission.verdict = verdict;
    submission.executionTime = maxTime;
    submission.memory = maxMemory;
    submission.testResults = testResults;
    submission.score = score;
    await submission.save();

    const attempted = await Submission.distinct('questionId', { userId: req.user._id });

    if (allPassed) {
      const alreadySolved = await Submission.findOne({
        userId: req.user._id,
        questionId,
        verdict: 'Accepted',
        _id: { $ne: submission._id },
      });

      if (!alreadySolved) {
        // Atomic update: increment solved & score, and set attempted count
        await User.findByIdAndUpdate(req.user._id, {
          $inc: { 'stats.solved': 1, 'stats.score': 100 },
          $set: { 'stats.attempted': attempted.length },
        });
      } else {
        await User.findByIdAndUpdate(req.user._id, {
          $set: { 'stats.attempted': attempted.length },
        });
      }
    } else {
      await User.findByIdAndUpdate(req.user._id, {
        $set: { 'stats.attempted': attempted.length },
      });
    }
  } catch (error) {
    console.error('Submission error:', error.message);
  }
};

const getMySubmissions = async (req, res) => {
  try {
    const { page = 1, limit = 20, questionId } = req.query;
    const filter = { userId: req.user._id };
    if (questionId) filter.questionId = questionId;

    const skip = (Number(page) - 1) * Number(limit);
    const [submissions, total] = await Promise.all([
      Submission.find(filter)
        .populate('questionId', 'title slug difficulty')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('-code -testResults'),
      Submission.countDocuments(filter),
    ]);

    res.json({ submissions, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('questionId', 'title slug difficulty');

    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSubmissionStatus = async (req, res) => {
  try {
    const submission = await Submission.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select('verdict executionTime memory score testResults');

    if (!submission) return res.status(404).json({ message: 'Submission not found' });
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { executeRun, createSubmission, getMySubmissions, getSubmissionById, getSubmissionStatus };
