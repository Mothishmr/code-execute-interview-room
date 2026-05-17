import { Link } from 'react-router-dom';
import { Home, Code2 } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
    <div className="text-center space-y-4">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl mb-2">
        <Code2 className="w-8 h-8 text-gray-400" />
      </div>
      <h1 className="text-6xl font-bold text-gray-200 dark:text-gray-800">404</h1>
      <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">Page not found</p>
      <p className="text-gray-500 dark:text-gray-400">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary inline-flex mt-4">
        <Home className="w-4 h-4" />
        Go Home
      </Link>
    </div>
  </div>
);

export default NotFound;
