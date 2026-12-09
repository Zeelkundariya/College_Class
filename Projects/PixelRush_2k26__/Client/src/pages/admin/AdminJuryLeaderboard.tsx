import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import type { JuryLeaderboardEntry } from '../../services/adminApi';

export const AdminJuryLeaderboard: React.FC = () => {
  const [standings, setStandings] = useState<JuryLeaderboardEntry[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getJuryLeaderboard();
      setStandings(res.leaderboard);
      setLastUpdated(res.lastUpdated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to calculate jury standings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
    const interval = setInterval(loadLeaderboard, 30000);
    return () => clearInterval(interval);
  }, []);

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
            05 / OFFICIAL COMMITTEE STANDINGS
          </div>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '24px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Jury Standings & Disparity Matrix
          </h1>
          {lastUpdated && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
              LAST RE-CALCULATED: {new Date(lastUpdated).toLocaleTimeString()} • AUTO-REFRESH: 30S
            </div>
          )}
        </div>

        <button
          onClick={loadLeaderboard}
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
          RE-CALCULATE
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 16px', background: '#FEF2F2', borderLeft: '3px solid #DC2626', color: '#991B1B', fontFamily: 'var(--font-mono)', fontSize: '12px', marginBottom: '24px' }}>
          ✗ {error}
        </div>
      )}

      {/* Boxless Table */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          [CALCULATING JURY TOTALS & VARIANCE FLAGS...]
        </div>
      ) : standings.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          No scores recorded yet.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '14px 16px 14px 0', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '60px' }}>RANK</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '150px' }}>TEAM & DESK</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>TRACK</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 1</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 2</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '100px' }}>ROUND 3</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', width: '110px' }}>TOTAL (300)</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>STATUS & FLAGS</th>
                <th style={{ padding: '14px 0 14px 16px', color: 'var(--text-muted)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em', textAlign: 'right' }}>DELIVERABLES</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((item) => {
                const isPodium = item.rank <= 3;
                return (
                  <tr
                    key={item.teamId}
                    style={{
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {/* Rank without box */}
                    <td style={{ padding: '16px 16px 16px 0', verticalAlign: 'top' }}>
                      <span
                        style={{
                          fontSize: isPodium ? '16px' : '13px',
                          fontWeight: isPodium ? 800 : 500,
                          color:
                            item.rank === 1
                              ? 'var(--accent)'
                              : item.rank === 2
                              ? 'var(--text-primary)'
                              : item.rank === 3
                              ? '#C26700'
                              : 'var(--text-muted)',
                        }}
                      >
                        {item.rank < 10 ? `0${item.rank}` : item.rank}
                      </span>
                    </td>

                    {/* Team */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.teamId}</span>
                        {item.university && (
                          <span
                            style={{
                              fontSize: '9.5px',
                              fontWeight: 700,
                              padding: '1px 5px',
                              borderRadius: '3px',
                              background: item.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                              color: item.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                              border: `1px solid ${item.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                            }}
                          >
                            {item.university === 'Swarnim' ? 'Swarnim' : 'SU'}
                          </span>
                        )}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{item.teamName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{item.deskNumber || 'Desk Unassigned'}</div>
                    </td>

                    {/* Track */}
                    <td style={{ padding: '16px', verticalAlign: 'top', color: 'var(--text-primary)' }}>
                      {item.track}
                    </td>

                    {/* Round 1 */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      {item.round1 ? (
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {item.round1.total} / 100
                          </div>
                          <div style={{ fontSize: '10px', color: item.round1.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                            {item.round1.isLocked ? '● LOCKED' : '○ DRAFT'}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>

                    {/* Round 2 */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      {item.round2 ? (
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {item.round2.total} / 100
                          </div>
                          <div style={{ fontSize: '10px', color: item.round2.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                            {item.round2.isLocked ? '● LOCKED' : '○ DRAFT'}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>

                    {/* Round 3 */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      {item.round3 ? (
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                            {item.round3.total} / 100
                          </div>
                          <div style={{ fontSize: '10px', color: item.round3.isLocked ? '#065F46' : 'var(--accent)', fontWeight: 600, marginTop: '2px' }}>
                            {item.round3.isLocked ? '● LOCKED' : '○ DRAFT'}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>

                    {/* Grand Total */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: isPodium ? 'var(--accent)' : 'var(--text-primary)' }}>
                        {item.grandTotal}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {item.lockedRoundsCount} / 3 Locked
                      </div>
                    </td>

                    {/* Discrepancy & Flags */}
                    <td style={{ padding: '16px', verticalAlign: 'top' }}>
                      {item.discrepancy ? (
                        <span style={{ color: '#991B1B', fontWeight: 700, fontSize: '11px' }}>
                          ⚠ {item.discrepancy}
                        </span>
                      ) : item.lockedRoundsCount === 3 ? (
                        <span style={{ color: '#065F46', fontSize: '11px', fontWeight: 600 }}>
                          ✓ Complete
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                          In Progress
                        </span>
                      )}
                    </td>

                    {/* Deliverables */}
                    <td style={{ padding: '16px 0 16px 16px', verticalAlign: 'top', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', fontSize: '11px' }}>
                        {item.submission.githubUrl && (
                          <a href={item.submission.githubUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-primary)', textDecoration: 'underline' }}>
                            GitHub →
                          </a>
                        )}
                        {item.submission.deployUrl && (
                          <a href={item.submission.deployUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0284C7', textDecoration: 'underline' }}>
                            Live →
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
