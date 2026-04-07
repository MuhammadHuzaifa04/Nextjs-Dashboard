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

const ACTIVITY_UPDATED_EVENT = 'activity-logs-updated';

function now() {
  return Date.now();
}

function notifyActivityLogChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(ACTIVITY_UPDATED_EVENT));
}

export async function getActivityLogs(): Promise<ActivityLog[]> {
  try {
    const response = await fetch('/api/activity-logs', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = (await response.json()) as {
      logs?: ActivityLog[];
      message?: string;
    };

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return Array.isArray(data.logs) ? data.logs : [];
  } catch {
    return [];
  }
}

export async function appendActivityLog(entry: ActivityLogInput) {
  try {
    const response = await fetch('/api/activity-logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(entry),
    });

    const data = (await response.json()) as {
      log?: ActivityLog;
      message?: string;
    };

    if (!response.ok || !data.log) {
      return null;
    }

    notifyActivityLogChange();
    return data.log;
  } catch {
    return null;
  }
}

export async function clearActivityLogs() {
  try {
    await fetch('/api/activity-logs', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    notifyActivityLogChange();
  } catch {
    // No-op: UI can still continue without hard failure.
  }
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
    const sync = async () => {
      const nextLogs = await getActivityLogs();
      setLogs(nextLogs);
    };

    const onUpdated = () => {
      void sync();
    };

    void sync();
    window.addEventListener(ACTIVITY_UPDATED_EVENT, onUpdated);

    return () => {
      window.removeEventListener(ACTIVITY_UPDATED_EVENT, onUpdated);
    };
  }, []);

  return {
    logs,
    refresh: async () => setLogs(await getActivityLogs()),
    appendActivityLog,
    clearActivityLogs,
  };
}
