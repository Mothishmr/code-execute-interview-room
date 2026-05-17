import { Link } from 'react-router-dom';
import { CheckCircle, Circle } from 'lucide-react';
import { getDifficultyClass } from '../utils/formatters';

const ProblemCard = ({ question, solved = false, index }) => {
  return (
    <Link
      to={`/problems/${question.slug || question._id}`}
      className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 transition-colors group"
    >
      <span className="w-8 text-center text-sm text-gray-400">{index + 1}</span>

      <div className="w-6 flex-shrink-0">
        {solved ? (
          <CheckCircle className="w-5 h-5 text-green-500" />
        ) : (
          <Circle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate block">
          {question.title}
        </span>
        {question.tags?.length > 0 && (
          <div className="flex gap-1 mt-0.5 flex-wrap">
            {question.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs text-gray-400 dark:text-gray-500">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <span className={getDifficultyClass(question.difficulty)}>
        {question.difficulty}
      </span>
    </Link>
  );
};

export default ProblemCard;
