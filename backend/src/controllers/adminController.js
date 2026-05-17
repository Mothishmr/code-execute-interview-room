const User = require('../models/User');
const Question = require('../models/Question');
const Submission = require('../models/Submission');

const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (search) filter.username = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [totalUsers, totalQuestions, totalSubmissions, recentSubmissions] = await Promise.all([
      User.countDocuments({ role: 'candidate' }),
      Question.countDocuments({ isActive: true }),
      Submission.countDocuments(),
      Submission.find()
        .populate('userId', 'username')
        .populate('questionId', 'title difficulty')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('verdict language createdAt'),
    ]);

    const verdictStats = await Submission.aggregate([
      { $group: { _id: '$verdict', count: { $sum: 1 } } },
    ]);

    const difficultyStats = await Question.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } },
    ]);

    res.json({
      totalUsers,
      totalQuestions,
      totalSubmissions,
      recentSubmissions,
      verdictStats,
      difficultyStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['candidate', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-passwordHash');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers, getStats, updateUserRole };
