import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, Code2, TrendingUp, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getAdminStats } from '../api/adminApi';
import { formatDateTime, getVerdictClass } from '../utils/formatters';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <><Navbar /><LoadingSpinner fullPage /></>;

  const verdictMap = {};
  stats?.verdictStats?.forEach(({ _id, count }) => { verdictMap[_id] = count; });
  const acceptanceRate = stats?.totalSubmissions
    ? Math.round(((verdictMap['Accepted'] || 0) / stats.totalSubmissions) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Admin Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">Platform overview and management</p>
          </div>
          <Link to="/admin/questions" className="btn-primary">
            <BookOpen className="w-4 h-4" />
            Manage Questions
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Users" value={stats?.totalUsers ?? 0} icon={Users} color="blue" />
          <StatsCard label="Questions" value={stats?.totalQuestions ?? 0} icon={BookOpen} color="green" />
          <StatsCard label="Submissions" value={stats?.totalSubmissions ?? 0} icon={Code2} color="purple" />
          <StatsCard label="Acceptance Rate" value={`${acceptanceRate}%`} icon={TrendingUp} color="yellow" subtext={`${verdictMap['Accepted'] || 0} accepted`} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Submissions</h2>
              <Link to="/admin/questions" className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                All questions <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {stats?.recentSubmissions?.length === 0 ? (
                <p className="p-4 text-sm text-gray-500 dark:text-gray-400">No submissions yet.</p>
              ) : (
                stats?.recentSubmissions?.map((sub) => (
                  <div key={sub._id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 flex-shrink-0">
                      {sub.userId?.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{sub.userId?.username}</span>
                      <span className="text-gray-400 mx-1 text-sm">→</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400 truncate">{sub.questionId?.title}</span>
                    </div>
                    <span className={`text-xs font-semibold ${getVerdictClass(sub.verdict)}`}>{sub.verdict}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Verdict Breakdown</h3>
              <div className="space-y-2">
                {[
                  { label: 'Accepted', color: 'bg-green-500', key: 'Accepted' },
                  { label: 'Wrong Answer', color: 'bg-red-500', key: 'Wrong Answer' },
                  { label: 'TLE', color: 'bg-orange-500', key: 'Time Limit Exceeded' },
                  { label: 'Runtime Error', color: 'bg-pink-500', key: 'Runtime Error' },
                  { label: 'Compile Error', color: 'bg-yellow-500', key: 'Compilation Error' },
                ].map(({ label, color, key }) => {
                  const count = verdictMap[key] || 0;
                  const pct = stats?.totalSubmissions ? (count / stats.totalSubmissions) * 100 : 0;
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">{label}</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">{count}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Question Difficulty</h3>
              <div className="space-y-2">
                {[
                  { label: 'Easy', color: 'bg-green-500', key: 'Easy' },
                  { label: 'Medium', color: 'bg-yellow-500', key: 'Medium' },
                  { label: 'Hard', color: 'bg-red-500', key: 'Hard' },
                ].map(({ label, color, key }) => {
                  const count = stats?.difficultyStats?.find((d) => d._id === key)?.count || 0;
                  const total = stats?.totalQuestions || 1;
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600 dark:text-gray-400">{label}</span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">{count}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${(count / total) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
