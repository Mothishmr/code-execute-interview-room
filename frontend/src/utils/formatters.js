export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const formatDuration = (ms) => {
  if (ms == null) return '—';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

export const formatMemory = (kb) => {
  if (kb == null) return '—';
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

export const getDifficultyClass = (difficulty) => {
  if (difficulty === 'Easy') return 'badge-easy';
  if (difficulty === 'Medium') return 'badge-medium';
  return 'badge-hard';
};

export const getVerdictClass = (verdict) => {
  if (verdict === 'Accepted') return 'verdict-accepted';
  if (verdict === 'Pending') return 'verdict-pending';
  return 'verdict-wrong';
};
