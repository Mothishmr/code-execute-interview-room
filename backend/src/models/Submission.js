const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  testCase: { type: Number },
  passed: { type: Boolean },
  input: { type: String },
  expectedOutput: { type: String },
  actualOutput: { type: String },
  executionTime: { type: Number },
  memory: { type: Number },
});

const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    language: {
      type: String,
      enum: ['cpp', 'java', 'python', 'javascript'],
      required: true,
    },
    code: { type: String, required: true },
    verdict: {
      type: String,
      enum: [
        'Accepted',
        'Wrong Answer',
        'Runtime Error',
        'Time Limit Exceeded',
        'Compilation Error',
        'Pending',
      ],
      default: 'Pending',
    },
    executionTime: { type: Number },
    memory: { type: Number },
    testResults: [testResultSchema],
    score: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Submission', submissionSchema);
