import { useEffect, useRef } from 'react';
import { initSocket, disconnectSocket } from '../sockets/socket';

const useSocket = (token) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (token) {
      socketRef.current = initSocket(token);
    }
    return () => {
      disconnectSocket();
    };
  }, [token]);

  return socketRef.current;
};

export default useSocket;
