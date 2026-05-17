import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Copy, LogOut, Wifi, WifiOff } from 'lucide-react';
import Navbar from '../components/Navbar';
import CodeEditor from '../components/CodeEditor';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { getRoom } from '../api/roomsApi';
import { initSocket, disconnectSocket } from '../sockets/socket';
import useDebounce from '../hooks/useDebounce';
import toast from 'react-hot-toast';

const InterviewRoom = () => {
  const { code: roomCode } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const socketRef = useRef(null);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const { data } = await getRoom(roomCode);
        setCode(data.editorContent || '');
        setLanguage(data.language || 'javascript');
      } catch {
        toast.error('Room not found or expired');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomCode]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = initSocket(token);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-room', { roomCode });
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('room-joined', ({ editorContent, language: lang }) => {
      setCode(editorContent);
      setLanguage(lang);
    });

    socket.on('code-sync', ({ content }) => {
      isRemoteChangeRef.current = true;
      setCode(content);
    });

    socket.on('language-sync', ({ language: lang }) => {
      setLanguage(lang);
    });

    socket.on('room-users-update', ({ participants: p }) => {
      setParticipants(p);
    });

    socket.on('room-error', ({ message }) => {
      toast.error(message);
      navigate('/dashboard');
    });

    socket.on('error', ({ message }) => toast.error(message));

    return () => {
      socket.emit('leave-room', { roomCode });
      disconnectSocket();
    };
  }, [roomCode]);

  const emitCodeChange = useDebounce((content) => {
    socketRef.current?.emit('code-change', { roomCode, content });
  }, 300);

  // Use a ref for isRemoteChange so handleCodeChange doesn't need to recreate
  const isRemoteChangeRef = useRef(false);

  const handleCodeChange = useCallback((value) => {
    if (isRemoteChangeRef.current) {
      isRemoteChangeRef.current = false;
      return;
    }
    setCode(value);
    emitCodeChange(value);
  }, [emitCodeChange]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    socketRef.current?.emit('language-change', { roomCode, language: lang });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    toast.success('Room code copied!');
  };

  const handleLeave = () => {
    socketRef.current?.emit('leave-room', { roomCode });
    navigate('/dashboard');
  };

  if (loading) return <><Navbar /><LoadingSpinner fullPage /></>;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">Interview Room</span>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-800 rounded-lg">
            <span className="text-sm font-mono font-bold text-blue-400 tracking-widest">{roomCode}</span>
            <button onClick={handleCopyCode} className="text-gray-400 hover:text-gray-200 transition-colors">
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className={`flex items-center gap-1 text-xs ${connected ? 'text-green-400' : 'text-red-400'}`}>
            {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-gray-400">
            <Users className="w-4 h-4" />
            <span>{participants.length || 1}</span>
          </div>
          <button onClick={handleLeave} className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
            <LogOut className="w-4 h-4" />
            Leave
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 52px)' }}>
        <div className="flex-1 flex flex-col overflow-hidden">
          <CodeEditor
            value={code}
            onChange={handleCodeChange}
            language={language}
            onLanguageChange={handleLanguageChange}
            height="100%"
          />
        </div>

        <div className="w-56 bg-gray-900 border-l border-gray-800 flex flex-col">
          <div className="p-3 border-b border-gray-800">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Participants ({participants.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {participants.length === 0 ? (
              <div className="flex items-center gap-2 px-2 py-2 rounded-lg">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
                <span className="text-sm text-gray-300 truncate">{user?.username} <span className="text-xs text-gray-500">(you)</span></span>
              </div>
            ) : (
              participants.map((p) => (
                <div key={p.socketId} className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-gray-800 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                    {p.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm text-gray-300 truncate">
                    {p.username}
                    {p.userId === user?._id && <span className="text-xs text-gray-500 ml-1">(you)</span>}
                  </span>
                  <div className="ml-auto w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-gray-800">
            <p className="text-xs text-gray-500">Share the room code to invite others to collaborate in real-time.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewRoom;
