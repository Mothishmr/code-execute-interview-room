const axios = require('axios');

const LANGUAGE_IDS = {
  cpp: 54,
  java: 62,
  python: 71,
  javascript: 63,
};

const STATUS_MAP = {
  1: 'Pending',
  2: 'Pending',
  3: 'Accepted',
  4: 'Wrong Answer',
  5: 'Time Limit Exceeded',
  6: 'Compilation Error',
  7: 'Runtime Error',
  8: 'Runtime Error',
  9: 'Runtime Error',
  10: 'Runtime Error',
  11: 'Runtime Error',
  12: 'Runtime Error',
  13: 'Runtime Error',
  14: 'Runtime Error',
};

const getJudge0Headers = () => ({
  'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
  'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
  'Content-Type': 'application/json',
});

const submitCode = async (code, language, stdin = '') => {
  const languageId = LANGUAGE_IDS[language];
  if (!languageId) throw new Error(`Unsupported language: ${language}`);

  const response = await axios.post(
    `${process.env.JUDGE0_BASE_URL}/submissions?base64_encoded=false&wait=false`,
    {
      source_code: code,
      language_id: languageId,
      stdin,
    },
    { headers: getJudge0Headers() }
  );

  return response.data.token;
};

const getResult = async (token) => {
  const response = await axios.get(
    `${process.env.JUDGE0_BASE_URL}/submissions/${token}?base64_encoded=false`,
    { headers: getJudge0Headers() }
  );
  return response.data;
};

const pollResult = async (token, maxAttempts = 15, interval = 1500) => {
  for (let i = 0; i < maxAttempts; i++) {
    const result = await getResult(token);
    if (result.status && result.status.id >= 3) {
      return result;
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
  throw new Error('Execution timed out');
};

const executeCode = async (code, language, stdin = '') => {
  const token = await submitCode(code, language, stdin);
  const result = await pollResult(token);

  return {
    verdict: STATUS_MAP[result.status.id] || 'Runtime Error',
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    compileOutput: result.compile_output || '',
    executionTime: result.time ? parseFloat(result.time) * 1000 : null,
    memory: result.memory || null,
    statusId: result.status.id,
  };
};

const runTestCases = async (code, language, testCases) => {
  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const result = await executeCode(code, language, tc.input);
      const actualOutput = (result.stdout || '').trim();
      const expectedOutput = (tc.expectedOutput || '').trim();
      const passed = actualOutput === expectedOutput && result.statusId === 3;

      results.push({
        testCase: i + 1,
        passed,
        input: tc.isHidden ? '***hidden***' : tc.input,
        expectedOutput: tc.isHidden ? '***hidden***' : expectedOutput,
        actualOutput: tc.isHidden && !passed ? '***hidden***' : actualOutput,
        executionTime: result.executionTime,
        memory: result.memory,
        verdict: passed ? 'Accepted' : result.verdict,
      });
    } catch (err) {
      results.push({
        testCase: i + 1,
        passed: false,
        verdict: 'Runtime Error',
        error: err.message,
      });
    }
  }

  return results;
};

module.exports = { executeCode, runTestCases, LANGUAGE_IDS };
