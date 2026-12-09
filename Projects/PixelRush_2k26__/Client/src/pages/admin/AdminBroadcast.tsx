import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';

interface AnnouncementHistoryItem {
  id: string;
  title: string;
  message: string;
  level: string;
  author: string;
  createdAt?: string;
  timestamp?: string;
}

export const AdminBroadcast: React.FC = () => {
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [level, setLevel] = useState<'INFO' | 'WARNING' | 'CRITICAL'>('INFO');
  const [target, setTarget] = useState<'ALL' | 'STUDENTS' | 'MENTORS'>('ALL');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [history, setHistory] = useState<AnnouncementHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getBroadcastHistory();
      setHistory(res.announcements as AnnouncementHistoryItem[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch broadcast history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setError('Title and message are required.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const res = await adminApi.sendBroadcast({
        title: title.trim(),
        message: message.trim(),
        level,
        target,
      });
      setActionSuccess(res.message);
      setTitle('');
      setMessage('');
      setTimeout(() => setActionSuccess(''), 4000);
      loadHistory();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to emit broadcast.');
    } finally {
      setSubmitting(false);
    }
  };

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
            06 / SYSTEM DISPATCH & ANNOUNCEMENTS
          </div>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Network Broadcasts & Live Alerts
          </h1>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Instant push announcements dispatched to student dashboards and mentor queues.
          </div>
        </div>

        <button
          onClick={loadHistory}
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
          REFRESH HISTORY
        </button>
      </div>

      {actionSuccess && (
        <div style={{ padding: '10px 16px', background: '#ECFDF5', borderLeft: '3px solid #10B981', color: '#065F46', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✓ {actionSuccess}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px 16px', background: '#FEF2F2', borderLeft: '3px solid #DC2626', color: '#991B1B', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✗ {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '48px', alignItems: 'start' }}>
        {/* Left: Composer */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: '20px' }}>
            COMPOSE DISPATCH
          </div>

          <form onSubmit={handleBroadcastSubmit}>
            {/* Severity Tier */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                SEVERITY TIER
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['INFO', 'WARNING', 'CRITICAL'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: level === lvl ? (lvl === 'CRITICAL' ? '#991B1B' : lvl === 'WARNING' ? '#D97706' : 'var(--text-primary)') : 'transparent',
                      color: level === lvl ? '#FFFFFF' : 'var(--text-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Audience */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                TARGET AUDIENCE
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['ALL', 'STUDENTS', 'MENTORS'] as const).map((tgt) => (
                  <button
                    key={tgt}
                    type="button"
                    onClick={() => setTarget(tgt)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: target === tgt ? 'var(--text-primary)' : 'transparent',
                      color: target === tgt ? '#FFFFFF' : 'var(--text-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    {tgt === 'ALL' ? 'ALL NETWORK' : tgt === 'STUDENTS' ? 'STUDENTS' : 'MENTORS'}
                  </button>
                ))}
              </div>
            </div>

            {/* Headline */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                HEADLINE *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Schedule Grace Extension: +15 Minutes"
                className="spec-input"
                style={{ width: '100%' }}
              />
            </div>

            {/* Body */}
            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                MESSAGE BODY *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Compose full dispatch announcement..."
                className="spec-textarea"
                style={{ width: '100%' }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '12px 24px',
                background: level === 'CRITICAL' ? '#991B1B' : 'var(--text-primary)',
                color: '#FFFFFF',
                border: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                letterSpacing: '0.04em',
              }}
            >
              {submitting ? 'TRANSMITTING DISPATCH...' : `TRANSMIT TO [${target}] →`}
            </button>
          </form>
        </div>

        {/* Right: Live Preview & History */}
        <div>
          {/* Live Preview */}
          <div style={{ marginBottom: '36px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '12px' }}>
              LIVE PREVIEW
            </div>
            <div
              style={{
                borderLeft: `3px solid ${level === 'CRITICAL' ? '#991B1B' : level === 'WARNING' ? '#D97706' : 'var(--accent)'}`,
                paddingLeft: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                <span>AUDIENCE: {target}</span>
                <span>Just now</span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                {title || 'Announcement Title'}
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {message || 'Announcement body preview will render here across connected user terminals.'}
              </div>
            </div>
          </div>

          {/* Broadcast History */}
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
              DISPATCH HISTORY ({history.length})
            </div>

            {loading ? (
              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                Loading log...
              </div>
            ) : history.length === 0 ? (
              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                No broadcast history recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {history.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      borderBottom: '1px solid var(--border)',
                      padding: '12px 0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: '10px', marginBottom: '4px' }}>
                      <span
                        style={{
                          fontWeight: 700,
                          color: item.level === 'CRITICAL' ? '#991B1B' : item.level === 'WARNING' ? '#D97706' : 'var(--accent)',
                        }}
                      >
                        [{item.level}]
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>{item.author}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }}>
                      {item.title}
                    </div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {item.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
