import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import type { AuditLogEntry } from '../../services/adminApi';

export const AdminAuditTrail: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getAuditLogs(actionFilter || undefined);
      setLogs(res.logs);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch operational audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [actionFilter]);

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Spec Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '32px',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '20px',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: '6px' }}>
            07 / OPERATIONS & AUDIT TRAIL
          </div>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Audit Trail & Event Log
          </h1>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Immutable chronological record of administrative actions, score overrides, and phase transitions.
          </div>
        </div>

        <button
          onClick={loadLogs}
          style={{
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          REFRESH LOGS
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 16px', background: '#FEF2F2', borderLeft: '3px solid #DC2626', color: '#991B1B', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✗ {error}
        </div>
      )}

      {/* Filter Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '32px', alignItems: 'center' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, marginRight: '4px' }}>
          FILTER:
        </span>
        {[
          { key: '', label: 'ALL EVENTS' },
          { key: 'ALL_LOGINS', label: 'ALL LOGINS 🔑' },
          { key: 'ALL_LOGOUTS', label: 'ALL LOGOUTS 🚪' },
          { key: 'STUDENT_LOGIN', label: 'STUDENT LOGIN' },
          { key: 'STUDENT_LOGOUT', label: 'STUDENT LOGOUT' },
          { key: 'MENTOR_LOGIN', label: 'MENTOR LOGIN' },
          { key: 'MENTOR_LOGOUT', label: 'MENTOR LOGOUT' },
          { key: 'ADMIN_LOGIN', label: 'ADMIN LOGIN' },
          { key: 'ADMIN_LOGOUT', label: 'ADMIN LOGOUT' },
          { key: 'PHASE_TOGGLED', label: 'PHASE TOGGLED' },
          { key: 'BROADCAST_SENT', label: 'BROADCAST SENT' },
          { key: 'SCORE_OVERRIDDEN', label: 'SCORE OVERRIDDEN' },
          { key: 'TEAM_DISQUALIFIED', label: 'DISQUALIFIED' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setActionFilter(f.key)}
            style={{
              padding: '6px 12px',
              background: actionFilter === f.key ? 'var(--text-primary)' : '#FAF7F2',
              color: actionFilter === f.key ? '#FFFFFF' : 'var(--text-secondary)',
              border: actionFilter === f.key ? '1px solid var(--text-primary)' : '1px solid var(--border)',
              borderRadius: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Boxless Table */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          [LOADING AUDIT TRAIL RECORDS...]
        </div>
      ) : logs.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          No audit logs recorded matching this filter.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: '#FFFFFF', borderRadius: '16px', border: '1px solid var(--border)', padding: '12px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12px', minWidth: '680px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '14px 16px 14px 0', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '130px' }}>TIMESTAMP</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>ACTOR / ADMIN</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>ACTION</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>TARGET</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>OPERATIONAL REASON</th>
                <th style={{ padding: '14px 0 14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', textAlign: 'right', width: '80px' }}>DETAILS</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const isExpanded = expandedLogId === log.logId;
                const isLogin = log.action.includes('LOGIN') && !log.action.includes('FAILED') && !log.action.includes('BLOCKED');
                const isLogout = log.action.includes('LOGOUT');
                const isCritical = log.action.includes('DISQUALIFY') || log.action.includes('DELETE') || log.action.includes('FAILED') || log.action.includes('BLOCKED');
                const isWarning = log.action.includes('OVERRIDE') || log.action.includes('UNLOCK') || log.action.includes('TOGGLE');
                const isBroadcast = log.action.includes('BROADCAST') || log.action.includes('ANNOUNCEMENT');

                const badgeBg = isLogin ? '#F0FDF4' : isLogout ? '#F1F5F9' : isCritical ? '#FEF2F2' : isWarning ? '#FFFBEB' : isBroadcast ? '#EFF6FF' : '#FAF7F2';
                const badgeColor = isLogin ? '#16A34A' : isLogout ? '#475569' : isCritical ? '#DC2626' : isWarning ? '#D97706' : isBroadcast ? '#2563EB' : 'var(--text-primary)';
                const badgeBorder = isLogin ? '#BBF7D0' : isLogout ? '#CBD5E1' : isCritical ? '#FECACA' : isWarning ? '#FDE68A' : isBroadcast ? '#BFDBFE' : 'var(--border)';

                return (
                  <React.Fragment key={log.logId}>
                    <tr
                      style={{
                        borderBottom: '1px solid #F3EFEA',
                      }}
                    >
                      {/* Timestamp */}
                      <td style={{ padding: '14px 16px 14px 0', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                        <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {new Date(log.timestamp).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Actor / Administrator */}
                      <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{log.adminName || 'System'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{log.adminId}</div>
                      </td>

                      {/* Action Badge */}
                      <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 700,
                            letterSpacing: '0.02em',
                            background: badgeBg,
                            color: badgeColor,
                            border: `1px solid ${badgeBorder}`,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {log.action}
                        </span>
                      </td>

                      {/* Target */}
                      <td style={{ padding: '14px 16px', verticalAlign: 'top' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {log.targetType}: {log.targetId || 'GLOBAL'}
                        </span>
                      </td>

                      {/* Reason */}
                      <td style={{ padding: '14px 16px', verticalAlign: 'top', color: 'var(--text-secondary)' }}>
                        {log.reason || '—'}
                      </td>

                      {/* Expand Details */}
                      <td style={{ padding: '16px 0 16px 16px', verticalAlign: 'top', textAlign: 'right' }}>
                        <button
                          onClick={() => setExpandedLogId(isExpanded ? null : log.logId)}
                          style={{
                            padding: '4px 8px',
                            background: 'transparent',
                            border: '1px solid var(--border)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          {isExpanded ? 'LESS' : 'MORE'}
                        </button>
                      </td>
                    </tr>

                    {/* Collapsible Details */}
                    {isExpanded && (
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        <td colSpan={6} style={{ padding: '16px 0' }}>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                            EVENT PAYLOAD TELEMETRY:
                          </div>
                          <pre
                            style={{
                              margin: 0,
                              background: '#FAF8F5',
                              padding: '16px',
                              border: '1px solid var(--border)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '11px',
                              overflowX: 'auto',
                              color: 'var(--text-primary)',
                              lineHeight: 1.4,
                            }}
                          >
                            {JSON.stringify(log.details || log, null, 2)}
                          </pre>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
