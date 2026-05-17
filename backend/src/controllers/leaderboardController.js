const User = require('../models/User');
const Submission = require('../models/Submission');

const getLeaderboard = async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const users = await User.find({ role: 'candidate' })
      .select('username stats createdAt')
      .sort({ 'stats.score': -1, 'stats.solved': -1 })
      .limit(Number(limit));

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      userId: user._id,
      username: user.username,
      solved: user.stats.solved,
      attempted: user.stats.attempted,
      score: user.stats.score,
      memberSince: user.createdAt,
    }));

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard };
