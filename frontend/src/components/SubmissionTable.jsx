import { Link } from 'react-router-dom';
import { formatDateTime, formatDuration, getVerdictClass } from '../utils/formatters';

const SubmissionTable = ({ submissions, showQuestion = true }) => {
  if (!submissions?.length) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        No submissions yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            {showQuestion && (
              <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Problem</th>
            )}
            <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Verdict</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Language</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Time</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Submitted</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((sub) => (
            <tr
              key={sub._id}
              className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              {showQuestion && (
                <td className="py-3 px-4">
                  {sub.questionId ? (
                    <Link
                      to={`/problems/${sub.questionId.slug || sub.questionId._id}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      {sub.questionId.title}
                    </Link>
                  ) : (
                    <span className="text-gray-400">Unknown</span>
                  )}
                </td>
              )}
              <td className="py-3 px-4">
                <span className={getVerdictClass(sub.verdict)}>{sub.verdict}</span>
              </td>
              <td className="py-3 px-4 capitalize text-gray-600 dark:text-gray-400">{sub.language}</td>
              <td className="py-3 px-4 text-gray-600 dark:text-gray-400 font-mono">
                {formatDuration(sub.executionTime)}
              </td>
              <td className="py-3 px-4 text-gray-500 dark:text-gray-500">{formatDateTime(sub.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SubmissionTable;
