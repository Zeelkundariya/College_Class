import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { adminApi, getSocketUrl } from '../../services/adminApi';
import type { AdminTeam } from '../../services/adminApi';

export const AdminSubmissions: React.FC = () => {
  const [teams, setTeams] = useState<AdminTeam[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'submitted' | 'draft' | 'pending'>('all');

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getTeams('all');
      setTeams(res.teams || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch team submissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();

    let socket: Socket | null = null;
    try {
      socket = io(getSocketUrl(), { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('submission:locked', () => loadSubmissions());
      socket.on('submission:updated', () => loadSubmissions());
      socket.on('team:updated', () => loadSubmissions());
      socket.on('phases:updated', () => loadSubmissions());
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, []);

  const filteredTeams = teams.filter((t) => {
    const matchesSearch =
      search === '' ||
      t.teamName.toLowerCase().includes(search.toLowerCase()) ||
      t.teamId.toLowerCase().includes(search.toLowerCase()) ||
      (t.deskNumber && t.deskNumber.toLowerCase().includes(search.toLowerCase())) ||
      (t.problemStatementId && t.problemStatementId.toLowerCase().includes(search.toLowerCase()));

    let matchesStatus = true;
    if (statusFilter === 'submitted') matchesStatus = !!t.submission?.isLocked;
    if (statusFilter === 'draft') matchesStatus = !!t.submission?.isDraft && !t.submission?.isLocked;
    if (statusFilter === 'pending') matchesStatus = !t.submission?.isLocked && !t.submission?.isDraft;

    return matchesSearch && matchesStatus;
  });

  const lockedCount = teams.filter((t) => t.submission?.isLocked).length;
  const draftCount = teams.filter((t) => t.submission?.isDraft && !t.submission?.isLocked).length;
  const pendingCount = teams.filter((t) => !t.submission?.isLocked && !t.submission?.isDraft).length;

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#EA580C', letterSpacing: '0.08em', marginBottom: '6px' }}>
          03 // PROJECT DELIVERABLES & VAULT
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '28px',
                fontWeight: 700,
                color: '#1C1917',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              Project Submissions
            </h1>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
              Inspect student deliverables, verified GitHub repositories, live demo URLs, and official cryptographic receipts.
            </p>
          </div>

          <button
            onClick={loadSubmissions}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid #E5E0D8',
              background: '#FFFFFF',
              color: '#44403C',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '14px', border: '1px solid #EAE5DC' }}>
          <div style={{ fontSize: '12px', color: '#78716C', fontWeight: 600 }}>LOCKED SUBMISSIONS</div>
          <div style={{ fontSize: '28px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#16A34A', marginTop: '4px' }}>
            {lockedCount}
          </div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '14px', border: '1px solid #EAE5DC' }}>
          <div style={{ fontSize: '12px', color: '#78716C', fontWeight: 600 }}>DRAFTS SAVED</div>
          <div style={{ fontSize: '28px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#D97706', marginTop: '4px' }}>
            {draftCount}
          </div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '18px 20px', borderRadius: '14px', border: '1px solid #EAE5DC' }}>
          <div style={{ fontSize: '12px', color: '#78716C', fontWeight: 600 }}>PENDING INITIAL DRAFT</div>
          <div style={{ fontSize: '28px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#78716C', marginTop: '4px' }}>
            {pendingCount}
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: '#FEF2F2', borderLeft: '4px solid #DC2626', color: '#991B1B', fontSize: '13px', borderRadius: '6px', marginBottom: '20px' }}>
          ✗ {error}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '20px',
          background: '#FFFFFF',
          padding: '14px 18px',
          borderRadius: '14px',
          border: '1px solid #EAE5DC',
        }}
      >
        <div style={{ flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search by team name, team ID, desk, or problem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: '8px',
              border: '1px solid #D6D3D1',
              fontSize: '13px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'submitted' | 'draft' | 'pending')}
          style={{
            padding: '9px 12px',
            borderRadius: '8px',
            border: '1px solid #D6D3D1',
            fontSize: '13px',
            background: '#FFFFFF',
            color: '#44403C',
          }}
        >
          <option value="all">All Submission States</option>
          <option value="submitted">Locked & Submitted</option>
          <option value="draft">Draft Saved</option>
          <option value="pending">Pending Submission</option>
        </select>
      </div>

      {/* Submissions Table */}
      <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ background: '#FAF7F2', borderBottom: '1px solid #EAE5DC' }}>
                <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700 }}>TEAM & DESK</th>
                <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700 }}>PROBLEM STATEMENT</th>
                <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '120px' }}>STATUS</th>
                <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700 }}>ARTIFACT LINKS</th>
                <th style={{ padding: '12px 16px', color: '#78716C', fontWeight: 700, width: '150px' }}>RECEIPT CODE</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#78716C' }}>
                    [SYNCHRONIZING PROJECT SUBMISSION DELIVERABLES...]
                  </td>
                </tr>
              ) : filteredTeams.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '30px', textAlign: 'center', color: '#78716C' }}>
                    No teams found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredTeams.map((t) => (
                  <tr key={t.teamId} style={{ borderBottom: '1px solid #F5F2EB' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: '#1C1917' }}>{t.teamName}</div>
                      <div style={{ fontSize: '11px', color: '#78716C' }}>{t.teamId} • Desk: {t.deskNumber || 'TBD'}</div>
                    </td>
                    <td style={{ padding: '14px 16px', color: '#44403C' }}>
                      {t.problemStatementId || <span style={{ color: '#A8A29E' }}>Unselected</span>}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {t.submission?.isLocked ? (
                        <span style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '4px', background: '#DCFCE7', color: '#166534', fontWeight: 700 }}>
                          LOCKED
                        </span>
                      ) : t.submission?.isDraft ? (
                        <span style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '4px', background: '#FEF3C7', color: '#92400E', fontWeight: 700 }}>
                          DRAFT
                        </span>
                      ) : (
                        <span style={{ fontSize: '11px', padding: '3px 8px', borderRadius: '4px', background: '#F5F5F4', color: '#78716C' }}>
                          NO DRAFT
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {t.submission?.githubUrl ? (
                          <a href={t.submission.githubUrl} target="_blank" rel="noreferrer" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 600 }}>
                            GitHub ↗
                          </a>
                        ) : (
                          <span style={{ color: '#D6D3D1' }}>No Repo</span>
                        )}
                        {t.submission?.deployUrl && (
                          <a href={t.submission.deployUrl} target="_blank" rel="noreferrer" style={{ color: '#16A34A', textDecoration: 'none', fontWeight: 600 }}>
                            Live Demo ↗
                          </a>
                        )}
                        {t.submission?.figmaUrl && (
                          <a href={t.submission.figmaUrl} target="_blank" rel="noreferrer" style={{ color: '#9333EA', textDecoration: 'none', fontWeight: 600 }}>
                            Figma ↗
                          </a>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '11px', color: '#78716C' }}>
                      {t.submission?.receiptCode || 'Pending Final Lock'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
