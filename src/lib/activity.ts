'use client';

import { useEffect, useState } from 'react';

export type ActivityLogType =
  | 'success'
  | 'info'
  | 'danger'
  | 'neutral'
  | 'auth';

export type ActivityLog = {
  id: string;
  action: string;
  subject: string;
  by: string;
  type: ActivityLogType;
  timestamp: number;
};

export type ActivityLogInput = Omit<ActivityLog, 'id' | 'timestamp'> & {
  timestamp?: number;
};

const ACTIVITY_LOGS_KEY = 'admin-dashboard-activity-logs';
const MAX_LOGS = 250;

function now() {
  return Date.now();
}

function createLogId() {
  return `log_${now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeLog(entry: unknown): ActivityLog | null {
  if (!entry || typeof entry !== 'object') return null;
  const candidate = entry as Partial<ActivityLog>;

  if (
    typeof candidate.id !== 'string' ||
    typeof candidate.action !== 'string' ||
    typeof candidate.subject !== 'string' ||
    typeof candidate.by !== 'string' ||
    typeof candidate.type !== 'string' ||
    typeof candidate.timestamp !== 'number'
  ) {
    return null;
  }

  return {
    id: candidate.id,
    action: candidate.action,
    subject: candidate.subject,
    by: candidate.by,
    type: candidate.type as ActivityLogType,
    timestamp: candidate.timestamp,
  };
}

export function getActivityLogs(): ActivityLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACTIVITY_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeLog)
      .filter((entry): entry is ActivityLog => Boolean(entry))
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

function saveActivityLogs(logs: ActivityLog[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(
    ACTIVITY_LOGS_KEY,
    JSON.stringify(logs.slice(0, MAX_LOGS))
  );
}

function notifyActivityLogChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('activity-logs-updated'));
}

export function appendActivityLog(entry: ActivityLogInput) {
  if (typeof window === 'undefined') return null;

  const log: ActivityLog = {
    id: createLogId(),
    action: entry.action.trim(),
    subject: entry.subject.trim(),
    by: entry.by.trim(),
    type: entry.type,
    timestamp: entry.timestamp ?? now(),
  };

  const next = [log, ...getActivityLogs()];
  saveActivityLogs(next);
  notifyActivityLogChange();
  return log;
}

export function clearActivityLogs() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACTIVITY_LOGS_KEY);
  notifyActivityLogChange();
}

export function formatActivityTime(timestamp: number) {
  const diffMs = Math.max(0, now() - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;

  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: days > 365 ? 'numeric' : undefined,
  });
}

export function useActivityLogs() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const sync = () => setLogs(getActivityLogs());
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ACTIVITY_LOGS_KEY || event.key === null) {
        sync();
      }
    };

    sync();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('activity-logs-updated', sync);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('activity-logs-updated', sync);
    };
  }, []);

  return {
    logs,
    refresh: () => setLogs(getActivityLogs()),
    appendActivityLog,
    clearActivityLogs,
  };
}
