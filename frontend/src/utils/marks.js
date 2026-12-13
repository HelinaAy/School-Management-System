export const letterGrade = (s) =>
  s >= 90 ? 'A+' : s >= 80 ? 'A' : s >= 70 ? 'B' : s >= 60 ? 'C' : s >= 50 ? 'D' : 'F';

// Colours for a score: green, blue, amber, red
export const scoreTone = (s) => {
  if (s >= 80) return { color: '#047857', bg: '#d1fae5', bar: '#10b981' };
  if (s >= 60) return { color: '#1d4ed8', bg: '#dbeafe', bar: '#3b82f6' };
  if (s >= 50) return { color: '#b45309', bg: '#fef3c7', bar: '#f59e0b' };
  return { color: '#b91c1c', bg: '#fee2e2', bar: '#ef4444' };
};

export const average = (list) =>
  list.length ? Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 100) / 100 : null;