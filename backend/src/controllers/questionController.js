const Question = require('../models/Question');
const { slugify } = require('../utils/helpers');

const getQuestions = async (req, res) => {
  try {
    const { difficulty, tag, search, page = 1, limit = 20 } = req.query;
    const filter = { isActive: true };

    if (difficulty) filter.difficulty = difficulty;
    if (tag) filter.tags = { $in: [tag] };
    if (search) filter.title = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [questions, total] = await Promise.all([
      Question.find(filter)
        .select('-testCases -defaultCode')
        .populate('createdBy', 'username')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Question.countDocuments(filter),
    ]);

    res.json({ questions, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuestion = async (req, res) => {
  try {
    const question = await Question.findOne({
      $or: [{ slug: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }],
      isActive: true,
    })
      .select('-testCases')
      .populate('createdBy', 'username');

    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createQuestion = async (req, res) => {
  try {
    const { title, description, difficulty, tags, constraints, examples, testCases, defaultCode } = req.body;

    if (!title || !description || !difficulty) {
      return res.status(400).json({ message: 'Title, description, and difficulty are required' });
    }

    let slug = slugify(title);
    const existing = await Question.findOne({ slug });
    if (existing) slug = `${slug}-${Date.now()}`;

    const question = await Question.create({
      title,
      slug,
      description,
      difficulty,
      tags: tags || [],
      constraints,
      examples: examples || [],
      testCases: testCases || [],
      defaultCode,
      createdBy: req.user._id,
    });

    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    const { title, description, difficulty, tags, constraints, examples, testCases, defaultCode, isActive } = req.body;

    if (title && title !== question.title) {
      question.slug = slugify(title);
    }
    if (title) question.title = title;
    if (description) question.description = description;
    if (difficulty) question.difficulty = difficulty;
    if (tags) question.tags = tags;
    if (constraints !== undefined) question.constraints = constraints;
    if (examples) question.examples = examples;
    if (testCases) question.testCases = testCases;
    if (defaultCode) question.defaultCode = { ...question.defaultCode, ...defaultCode };
    if (isActive !== undefined) question.isActive = isActive;

    await question.save();
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    question.isActive = false;
    await question.save();
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuestionWithTestCases = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getQuestions, getQuestion, createQuestion, updateQuestion, deleteQuestion, getQuestionWithTestCases };
