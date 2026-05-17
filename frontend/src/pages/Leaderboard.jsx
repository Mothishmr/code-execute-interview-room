import { useState, useEffect } from 'react';
import { Trophy, Medal } from 'lucide-react';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { getLeaderboard } from '../api/leaderboardApi';
import { formatDate } from '../utils/formatters';

const RankBadge = ({ rank }) => {
  if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return <span className="text-sm font-medium text-gray-500 dark:text-gray-400 w-5 text-center">{rank}</span>;
};

const Leaderboard = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard({ limit: 100 })
      .then((res) => setEntries(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const myEntry = entries.find((e) => e.username === user?.username);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-2xl mb-3">
            <Trophy className="w-6 h-6 text-yellow-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Global Leaderboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Ranked by score and problems solved</p>
        </div>

        {myEntry && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl flex items-center gap-4">
            <div className="w-8 flex-shrink-0 flex items-center justify-center">
              <RankBadge rank={myEntry.rank} />
            </div>
            <div className="flex-1">
              <span className="font-semibold text-blue-700 dark:text-blue-300">{myEntry.username}</span>
              <span className="text-blue-500 dark:text-blue-400 text-xs ml-2">(you)</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-blue-700 dark:text-blue-300">{myEntry.score} pts</div>
              <div className="text-xs text-blue-500 dark:text-blue-400">{myEntry.solved} solved</div>
            </div>
          </div>
        )}

        <div className="card overflow-hidden">
          <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-1 text-center">#</div>
            <div className="col-span-4">User</div>
            <div className="col-span-2 text-center">Solved</div>
            <div className="col-span-2 text-center">Attempted</div>
            <div className="col-span-2 text-right">Score</div>
            <div className="col-span-1 text-right hidden sm:block">Joined</div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : entries.length === 0 ? (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">No rankings yet. Start solving!</div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.userId}
                className={`grid grid-cols-12 gap-2 items-center px-4 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors ${
                  entry.username === user?.username
                    ? 'bg-blue-50/50 dark:bg-blue-900/10'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}
              >
                <div className="col-span-1 flex items-center justify-center">
                  <RankBadge rank={entry.rank} />
                </div>
                <div className="col-span-4 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {entry.username[0].toUpperCase()}
                  </div>
                  <span className="font-medium text-gray-900 dark:text-gray-100 truncate">{entry.username}</span>
                  {entry.username === user?.username && (
                    <span className="text-xs text-blue-500 dark:text-blue-400 hidden sm:block">(you)</span>
                  )}
                </div>
                <div className="col-span-2 text-center font-semibold text-green-600 dark:text-green-400">{entry.solved}</div>
                <div className="col-span-2 text-center text-gray-600 dark:text-gray-400">{entry.attempted}</div>
                <div className="col-span-2 text-right font-bold text-gray-900 dark:text-gray-100">{entry.score}</div>
                <div className="col-span-1 text-right text-xs text-gray-400 hidden sm:block">{formatDate(entry.memberSince)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
