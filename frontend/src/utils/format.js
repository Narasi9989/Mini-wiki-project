export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export function timeAgo(iso) {
  if (!iso) return '';
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return 'just now';
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(-Math.round(seconds / size), unit);
  }
  return rtf.format(-Math.round(seconds / 60), 'minute');
}

export function initials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  );
}

export function readingTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function pluralize(count, word, plural = `${word}s`) {
  return `${count} ${count === 1 ? word : plural}`;
}

export const STATUS_META = {
  DRAFT: { label: 'Draft', tone: 'warning', icon: 'edit' },
<<<<<<< HEAD
  IN_REVIEW: { label: 'In Review', tone: 'info', icon: 'clock' },
  PUBLISHED: { label: 'Published', tone: 'success', icon: 'check' },
  NEEDS_UPDATE: { label: 'Needs Update', tone: 'danger', icon: 'alert' },
=======
  PUBLISHED: { label: 'Published', tone: 'success', icon: 'check' },
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
  ARCHIVED: { label: 'Archived', tone: 'muted', icon: 'archive' },
};

export const ROLE_META = {
  ADMIN: { label: 'Administrator', tone: 'danger' },
  EDITOR: { label: 'Editor', tone: 'primary' },
  VIEWER: { label: 'Viewer', tone: 'info' },
};

const AVATAR_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export function colorFor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
