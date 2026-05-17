import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Send, ChevronLeft, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import CodeEditor from '../components/CodeEditor';
import LoadingSpinner from '../components/LoadingSpinner';
import { getQuestion } from '../api/problemsApi';
import { executeCode, submitCode, getSubmissionStatus, getMySubmissions } from '../api/submissionsApi';
import { getDifficultyClass, formatDuration, getVerdictClass } from '../utils/formatters';
import toast from 'react-hot-toast';

const TABS = ['Description', 'Submissions'];

const ProblemDetail = () => {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Description');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => {
    getQuestion(id)
      .then((res) => {
        setQuestion(res.data);
        const def = res.data.defaultCode?.[language] || '';
        setCode(def);
      })
      .catch(() => toast.error('Question not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (question?.defaultCode) {
      setCode(question.defaultCode[language] || '');
    }
  }, [language]);

  const handleRun = async () => {
    if (!code.trim()) return toast.error('Please write some code first');
    setRunning(true);
    setRunResult(null);
    try {
      const { data } = await executeCode({ code, language, stdin });
      setRunResult(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Execution failed');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) return toast.error('Please write some code first');
    setSubmitting(true);
    setSubmitResult({ verdict: 'Pending' });
    try {
      const { data } = await submitCode({ questionId: question._id, language, code });
      const submissionId = data.submissionId;
      let pollCount = 0;
      const MAX_POLLS = 30; // 60 seconds max

      pollRef.current = setInterval(async () => {
        pollCount++;
        try {
          const { data: status } = await getSubmissionStatus(submissionId);
          if (status.verdict !== 'Pending') {
            clearInterval(pollRef.current);
            setSubmitResult(status);
            setSubmitting(false);
            if (status.verdict === 'Accepted') {
              toast.success('Accepted!', { icon: '🎉' });
            } else {
              toast.error(status.verdict);
            }
          } else if (pollCount >= MAX_POLLS) {
            clearInterval(pollRef.current);
            setSubmitting(false);
            setSubmitResult({ verdict: 'Runtime Error' });
            toast.error('Execution timed out. Please try again.');
          }
        } catch {}
      }, 2000);
    } catch (err) {
      setSubmitting(false);
      setSubmitResult(null);
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  useEffect(() => () => clearInterval(pollRef.current), []);

  if (loading) return <><Navbar /><LoadingSpinner fullPage /></>;

  if (!question) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-500">Question not found.</p>
            <Link to="/problems" className="text-blue-500 hover:underline mt-2 block">Back to problems</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <Navbar />
      <div className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>
        {/* Left Panel */}
        <div className="w-full lg:w-[45%] flex flex-col border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
            <Link to="/problems" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{question.title}</h1>
            </div>
            <span className={getDifficultyClass(question.difficulty)}>{question.difficulty}</span>
          </div>

          <div className="flex border-b border-gray-200 dark:border-gray-800">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 p-5 overflow-y-auto">
            {activeTab === 'Description' && (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap text-sm leading-relaxed">
                  {question.description}
                </div>

                {question.examples?.length > 0 && (
                  <div className="mt-6 space-y-4">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">Examples</h3>
                    {question.examples.map((ex, i) => (
                      <div key={i} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 space-y-2 font-mono text-xs">
                        <div><span className="text-gray-500">Input:</span> <span className="text-gray-900 dark:text-gray-100">{ex.input}</span></div>
                        <div><span className="text-gray-500">Output:</span> <span className="text-gray-900 dark:text-gray-100">{ex.output}</span></div>
                        {ex.explanation && <div className="text-gray-500">{ex.explanation}</div>}
                      </div>
                    ))}
                  </div>
                )}

                {question.constraints && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Constraints</h3>
                    <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap font-mono bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
                      {question.constraints}
                    </div>
                  </div>
                )}

                {question.tags?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {question.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Submissions' && (
              <SubmissionsTab questionId={question._id} />
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="hidden lg:flex flex-1 flex-col">
          <div className="flex-1 overflow-hidden">
            <CodeEditor
              value={code}
              onChange={setCode}
              language={language}
              onLanguageChange={setLanguage}
              height="100%"
            />
          </div>

          <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3 space-y-3">
            {/* Custom Input */}
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Custom Input (stdin)</label>
              <textarea
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                rows={2}
                placeholder="Enter custom input..."
                className="input-field font-mono text-xs resize-none"
              />
            </div>

            {/* Run Result */}
            {runResult && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 font-mono text-xs space-y-1">
                <div className="flex items-center gap-2">
                  {runResult.statusId === 3
                    ? <CheckCircle className="w-4 h-4 text-green-500" />
                    : <XCircle className="w-4 h-4 text-red-500" />}
                  <span className={getVerdictClass(runResult.verdict)}>{runResult.verdict}</span>
                  {runResult.executionTime && (
                    <span className="text-gray-400 ml-auto flex items-center gap-1">
                      <Clock className="w-3 h-3" />{formatDuration(runResult.executionTime)}
                    </span>
                  )}
                </div>
                {runResult.stdout && <pre className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{runResult.stdout}</pre>}
                {runResult.stderr && <pre className="text-red-500 whitespace-pre-wrap">{runResult.stderr}</pre>}
                {runResult.compileOutput && <pre className="text-orange-500 whitespace-pre-wrap">{runResult.compileOutput}</pre>}
              </div>
            )}

            {/* Submit Result */}
            {submitResult && (
              <div className={`rounded-lg p-3 flex items-center gap-2 text-sm font-medium ${
                submitResult.verdict === 'Accepted'
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                  : submitResult.verdict === 'Pending'
                  ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
              }`}>
                {submitResult.verdict === 'Accepted' && <CheckCircle className="w-4 h-4" />}
                {submitResult.verdict === 'Pending' && <AlertCircle className="w-4 h-4 animate-pulse" />}
                {!['Accepted', 'Pending'].includes(submitResult.verdict) && <XCircle className="w-4 h-4" />}
                {submitResult.verdict}
                {submitResult.score !== undefined && submitResult.verdict !== 'Accepted' && (
                  <span className="ml-auto text-xs opacity-70">Score: {submitResult.score}%</span>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button onClick={handleRun} disabled={running} className="btn-secondary flex-1 justify-center">
                <Play className="w-4 h-4" />
                {running ? 'Running...' : 'Run'}
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex-1 justify-center">
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SubmissionsTab = ({ questionId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMySubmissions({ questionId, limit: 20 })
      .then((res) => setSubmissions(res.data.submissions))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [questionId]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-2">
      {submissions.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">No submissions yet for this problem.</p>
      ) : (
        submissions.map((sub) => (
          <div key={sub._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
            <span className={getVerdictClass(sub.verdict)}>{sub.verdict}</span>
            <span className="text-gray-500 capitalize">{sub.language}</span>
            <span className="text-gray-400 font-mono text-xs">{formatDuration(sub.executionTime)}</span>
          </div>
        ))
      )}
    </div>
  );
};

export default ProblemDetail;
