'use client';

import { useMemo, useState } from 'react';
import AdminShell from '../../components/AdminShell';
import {
  clearActivityLogs,
  formatActivityTime,
  useActivityLogs,
} from '@/lib/activity';

const dotColors: Record<string, string> = {
  danger: '#E24B4A',
  success: '#639922',
  info: '#378ADD',
  neutral: '#888780',
  auth: '#8B5CF6',
};

const badgeMap: Record<string, [string, string]> = {
  danger: ['badge-red', 'Deleted'],
  success: ['badge-green', 'Added'],
  info: ['badge-blue', 'Edited'],
  neutral: ['badge', 'Exported'],
  auth: ['badge-purple', 'Auth'],
};

function countToday(logs: ReturnType<typeof useActivityLogs>['logs']) {
  const today = new Date();
  return logs.filter(log => {
    const logDate = new Date(log.timestamp);
    return (
      logDate.getFullYear() === today.getFullYear() &&
      logDate.getMonth() === today.getMonth() &&
      logDate.getDate() === today.getDate()
    );
  });
}

export default function LogsPage() {
  const { logs } = useActivityLogs();
  const [filter, setFilter] = useState<string>('All actions');

  const filteredLogs = useMemo(() => {
    if (filter === 'All actions') return logs;
    return logs.filter(log => {
      if (filter === 'Added')
        return log.action.includes('Added') || log.type === 'success';
      if (filter === 'Edited')
        return log.action.includes('Edited') || log.type === 'info';
      if (filter === 'Deleted')
        return log.action.includes('Deleted') || log.type === 'danger';
      if (filter === 'Exported')
        return log.action.includes('Exported') || log.type === 'neutral';
      if (filter === 'Auth')
        return log.type === 'auth' || log.action.includes('Signed');
      return true;
    });
  }, [filter, logs]);

  const todaysLogs = useMemo(() => countToday(logs), [logs]);
  const counts = useMemo(
    () => ({
      exports: logs.filter(
        log => log.type === 'neutral' || log.action.includes('Exported')
      ).length,
      adds: logs.filter(
        log => log.action.includes('Added') || log.type === 'success'
      ).length,
      edits: logs.filter(
        log => log.action.includes('Edited') || log.type === 'info'
      ).length,
      deletes: logs.filter(
        log => log.action.includes('Deleted') || log.type === 'danger'
      ).length,
    }),
    [logs]
  );

  const handleClear = () => {
    if (window.confirm('Clear all activity logs?')) {
      clearActivityLogs();
    }
  };

  return (
    <AdminShell
      title="Activity logs"
      subtitle="All admin actions tracked here"
      actions={
        <>
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{
              fontSize: 12,
              padding: '5px 10px',
              borderRadius: 'var(--border-radius-md)',
              border: '0.5px solid var(--color-border-secondary)',
              background: 'var(--color-background-secondary)',
              color: 'var(--color-text-primary)',
            }}
          >
            <option>All actions</option>
            <option>Added</option>
            <option>Edited</option>
            <option>Deleted</option>
            <option>Exported</option>
            <option>Auth</option>
          </select>
          <button
            className="btn-ghost"
            style={{ fontSize: 11 }}
            onClick={handleClear}
          >
            Clear logs
          </button>
        </>
      }
    >
      <div
        className="stat-grid"
        style={{
          gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
          marginBottom: 16,
        }}
      >
        <div className="stat">
          <div className="stat-label">Actions today</div>
          <div className="stat-val">{todaysLogs.length}</div>
          <div className="stat-sub up">Live activity feed</div>
        </div>
        <div className="stat">
          <div className="stat-label">Exports</div>
          <div className="stat-val">{counts.exports}</div>
          <div className="stat-sub">CSV export events</div>
        </div>
        <div className="stat">
          <div className="stat-label">Adds</div>
          <div className="stat-val">{counts.adds}</div>
          <div className="stat-sub">Employee creations</div>
        </div>
        <div className="stat">
          <div className="stat-label">Edits</div>
          <div className="stat-val">{counts.edits}</div>
          <div className="stat-sub">Employee updates</div>
        </div>
      </div>
      <div className="card">
        {filteredLogs.length === 0 ? (
          <div style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
            No activity recorded yet.
          </div>
        ) : (
          filteredLogs.map(log => {
            const [cls, label] = badgeMap[log.type];
            return (
              <div key={log.id} className="log-row">
                <div
                  className="log-dot"
                  style={{ background: dotColors[log.type] }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginBottom: 2,
                    }}
                  >
                    <span className={`badge ${cls}`} style={{ fontSize: 10 }}>
                      {label}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: 'var(--color-text-primary)',
                      }}
                    >
                      {log.action}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {log.subject}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {formatActivityTime(log.timestamp)}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: 'var(--color-text-secondary)',
                      marginTop: 2,
                    }}
                  >
                    by {log.by}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </AdminShell>
  );
}
