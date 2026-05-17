const mongoose = require('mongoose');

const exampleSchema = new mongoose.Schema({
  input: { type: String, required: true },
  output: { type: String, required: true },
  explanation: { type: String },
});

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  expectedOutput: { type: String, required: true },
  isHidden: { type: Boolean, default: false },
});

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
    },
    tags: [{ type: String, trim: true }],
    constraints: { type: String },
    examples: [exampleSchema],
    testCases: [testCaseSchema],
    defaultCode: {
      cpp: {
        type: String,
        default:
          '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // write your code here\n    return 0;\n}',
      },
      java: {
        type: String,
        default:
          'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // write your code here\n    }\n}',
      },
      python: {
        type: String,
        default: '# write your code here\n',
      },
      javascript: {
        type: String,
        default: '// write your code here\n',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
