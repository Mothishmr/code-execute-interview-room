import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, TrendingUp, Plus, ArrowRight, Video } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import SubmissionTable from '../components/SubmissionTable';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { getMySubmissions } from '../api/submissionsApi';
import { createRoom, getRoom } from '../api/roomsApi';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [joiningRoom, setJoiningRoom] = useState(false);

  useEffect(() => {
    getMySubmissions({ limit: 10 })
      .then((res) => setSubmissions(res.data.submissions))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreateRoom = async () => {
    setCreatingRoom(true);
    try {
      const { data } = await createRoom({ language: 'javascript' });
      toast.success(`Room created: ${data.roomCode}`);
      navigate(`/room/${data.roomCode}`);
    } catch {
      toast.error('Failed to create room');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoinRoom = async () => {
    const code = roomCodeInput.trim().toUpperCase();
    if (code.length !== 6) return toast.error('Enter a valid 6-character room code');
    setJoiningRoom(true);
    try {
      await getRoom(code);
      navigate(`/room/${code}`);
    } catch {
      toast.error('Room not found or expired');
    } finally {
      setJoiningRoom(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Welcome back, {user?.username}!
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-0.5">Here's your coding progress.</p>
          </div>
          <button onClick={() => setShowRoomModal(true)} className="btn-primary">
            <Video className="w-4 h-4" />
            Interview Room
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Problems Solved" value={user?.stats?.solved ?? 0} icon={CheckCircle} color="green" />
          <StatsCard label="Attempted" value={user?.stats?.attempted ?? 0} icon={BookOpen} color="blue" />
          <StatsCard label="Total Score" value={user?.stats?.score ?? 0} icon={TrendingUp} color="purple" />
          <StatsCard label="Submissions" value={submissions.length > 0 ? `${submissions.length}+` : 0} icon={ArrowRight} color="yellow" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Submissions</h2>
                <Link to="/problems" className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {loading ? (
                <div className="flex items-center justify-center py-12"><LoadingSpinner /></div>
              ) : (
                <SubmissionTable submissions={submissions} />
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/problems" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors group">
                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Browse Problems</span>
                  <ArrowRight className="w-4 h-4 text-blue-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <button onClick={handleCreateRoom} disabled={creatingRoom} className="w-full flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors group text-left">
                  <Plus className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm font-medium text-green-700 dark:text-green-300">
                    {creatingRoom ? 'Creating...' : 'Create Interview Room'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-green-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
                </button>
                <Link to="/leaderboard" className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors group">
                  <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">View Leaderboard</span>
                  <ArrowRight className="w-4 h-4 text-purple-400 ml-auto group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">Your Rank</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100"># —</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Score: {user?.stats?.score ?? 0} points
              </p>
              <Link to="/leaderboard" className="mt-3 text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                Full leaderboard <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showRoomModal} onClose={() => setShowRoomModal(false)} title="Interview Room">
        <div className="space-y-5">
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Create a new room</h4>
            <button onClick={handleCreateRoom} disabled={creatingRoom} className="btn-primary w-full justify-center">
              <Plus className="w-4 h-4" />
              {creatingRoom ? 'Creating...' : 'Create Room'}
            </button>
          </div>
          <div className="relative flex items-center">
            <div className="flex-1 border-t border-gray-200 dark:border-gray-700" />
            <span className="mx-3 text-xs text-gray-400">or join existing</span>
            <div className="flex-1 border-t border-gray-200 dark:border-gray-700" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Join a room</h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                placeholder="Enter room code"
                maxLength={6}
                className="input-field font-mono tracking-widest uppercase"
                onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
              />
              <button onClick={handleJoinRoom} disabled={joiningRoom} className="btn-primary whitespace-nowrap">
                {joiningRoom ? 'Joining...' : 'Join'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
