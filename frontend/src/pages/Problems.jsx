import { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import Navbar from '../components/Navbar';
import ProblemCard from '../components/ProblemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getQuestions } from '../api/problemsApi';
import { getMySubmissions } from '../api/submissionsApi';
import { DIFFICULTIES } from '../utils/constants';

const Problems = () => {
  const [questions, setQuestions] = useState([]);
  const [solvedIds, setSolvedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [qRes, sRes] = await Promise.all([
          getQuestions({ search, difficulty, page, limit: 30 }),
          getMySubmissions({ limit: 500 }),
        ]);
        setQuestions(qRes.data.questions);
        setMeta({ total: qRes.data.total, pages: qRes.data.pages });

        const solved = new Set(
          sRes.data.submissions
            .filter((s) => s.verdict === 'Accepted')
            .map((s) => s.questionId?._id || s.questionId)
        );
        setSolvedIds(solved);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [search, difficulty, page]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Problems</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{meta.total} problems available</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={difficulty}
              onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
              className="input-field w-auto"
            >
              <option value="">All Difficulties</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
            <span className="w-8 text-xs font-semibold text-gray-400">#</span>
            <span className="w-6" />
            <span className="flex-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Title</span>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Difficulty</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">
              No problems found. Try a different filter.
            </div>
          ) : (
            questions.map((q, i) => (
              <ProblemCard
                key={q._id}
                question={q}
                index={(page - 1) * 30 + i}
                solved={solvedIds.has(q._id)}
              />
            ))
          )}
        </div>

        {meta.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {meta.pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
              disabled={page === meta.pages}
              className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Problems;
