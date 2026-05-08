import { IntakeLog } from '../types';

export function startOfDay(timestamp: number) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function formatAmount(value: number) {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}

export function formatTimeAgo(timestamp: number) {
  const diffMs = Date.now() - timestamp;
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (remainder === 0) return `${hours}h ago`;
  return `${hours}h ${remainder}m ago`;
}

export function dateLabel(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function groupedHistory(logs: IntakeLog[]) {
  const groups = new Map<number, number>();
  for (const log of logs) {
    const day = startOfDay(log.timestamp);
    groups.set(day, (groups.get(day) ?? 0) + log.amount);
  }
  return Array.from(groups.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([day, total]) => ({ day, total }));
}
