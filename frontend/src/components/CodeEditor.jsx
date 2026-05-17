import Editor from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';
import { LANGUAGES } from '../utils/constants';
import LoadingSpinner from './LoadingSpinner';

const CodeEditor = ({
  value,
  onChange,
  language = 'javascript',
  onLanguageChange,
  readOnly = false,
  height = '100%',
  showLanguageSelector = true,
}) => {
  const { isDark } = useTheme();

  return (
    <div className="flex flex-col h-full">
      {showLanguageSelector && onLanguageChange && (
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Language:</span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex-1 overflow-hidden">
        <Editor
          height={height}
          language={LANGUAGES.find((l) => l.id === language)?.monacoLang || language}
          value={value}
          onChange={onChange}
          theme={isDark ? 'vs-dark' : 'light'}
          options={{
            fontSize: 14,
            fontFamily: '"JetBrains Mono", "Fira Code", monospace',
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            lineNumbers: 'on',
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            readOnly,
            padding: { top: 12 },
          }}
          loading={<div className="flex items-center justify-center h-full"><LoadingSpinner /></div>}
        />
      </div>
    </div>
  );
};

export default CodeEditor;
