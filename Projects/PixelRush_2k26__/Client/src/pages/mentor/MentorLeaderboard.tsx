import React, { useState, useEffect, useCallback } from 'react';
import { useMentorAuth } from '../../context/MentorAuthContext';
import { mentorLeaderboardApi } from '../../services/mentorApi';
import type { LeaderboardEntry } from '../../services/mentorApi';

export const MentorLeaderboard: React.FC = () => {
  const { socket } = useMentorAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [trackFilter, setTrackFilter] = useState<string>('ALL');
  const [universityFilter, setUniversityFilter] = useState<string>('ALL');

  const fetchLeaderboard = useCallback(async () => {
    try {
      const data = await mentorLeaderboardApi.getLeaderboard();
      setLeaderboard(data.leaderboard);
      setLastUpdated(data.lastUpdated);
    } catch (err: any) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Real-time socket updates
  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => {
      fetchLeaderboard();
    };
    socket.on('leaderboard:update', handleUpdate);
    return () => {
      socket.off('leaderboard:update', handleUpdate);
    };
  }, [socket, fetchLeaderboard]);

  const exportLedgerCsv = () => {
    if (leaderboard.length === 0) return;
    const headers = ['Rank', 'Team ID', 'Team Name', 'University', 'Desk', 'Track', 'Round 1', 'Round 2', 'Round 3', 'Grand Total (300)', 'Status'];
    const rows = leaderboard.map((e) => [
      e.rank,
      e.teamId,
      `"${e.teamName.replace(/"/g, '""')}"`,
      `"${(e.university === 'Swarnim' ? 'Swarnim University' : 'Swaminarayan University').replace(/"/g, '""')}"`,
      e.deskNumber,
      `"${e.track}"`,
      e.round1Total,
      e.round2Total,
      e.round3Total,
      e.grandTotal,
      e.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pixelrush_official_leaderboard_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tracks = ['ALL', ...Array.from(new Set(leaderboard.map((e) => e.track).filter(Boolean)))];

  const filteredEntries = leaderboard.filter((e) => {
    if (trackFilter !== 'ALL' && e.track !== trackFilter) return false;
    if (universityFilter !== 'ALL' && e.university && e.university !== universityFilter) return false;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px', maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header Banner */}
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.08em', marginBottom: '6px' }}>
          OFFICIAL SCORING // LIVE LEADERBOARD
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              Live Event Standings
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Aggregate scores computed strictly from certified checkpoint evaluations (300 Pts max).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={exportLedgerCsv}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                padding: '8px 14px',
                background: 'none',
                border: '1px solid var(--border-strong)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              ↓ Export CSV
            </button>
            <button
              type="button"
              onClick={fetchLeaderboard}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                padding: '8px 14px',
                background: 'none',
                border: '1px solid var(--border-strong)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {lastUpdated && (
          <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-muted)' }}>
            Synchronized at {new Date(lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Filter Row */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '12px',
        }}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
          TRACK:
        </span>
        {tracks.map((tr) => {
          const active = trackFilter === tr;
          return (
            <button
              key={tr}
              type="button"
              onClick={() => setTrackFilter(tr)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid var(--accent-amber-dark)' : '2px solid transparent',
                padding: '2px 0',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: active ? 700 : 500,
                color: active ? 'var(--accent-amber-dark)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {tr}
            </button>
          );
        })}

        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', marginLeft: '12px' }}>
          INSTITUTION:
        </span>
        {['ALL', 'SU', 'Swarnim'].map((u) => {
          const active = universityFilter === u;
          return (
            <button
              key={u}
              type="button"
              onClick={() => setUniversityFilter(u)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid var(--accent-amber-dark)' : '2px solid transparent',
                padding: '2px 0',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: active ? 700 : 500,
                color: active ? 'var(--accent-amber-dark)' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              {u === 'ALL' ? 'ALL' : u === 'SU' ? 'Swaminarayan (SU)' : 'Swarnim'}
            </button>
          );
        })}
      </div>

      {/* Standings Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          Calculating official standings...
        </div>
      ) : filteredEntries.length === 0 ? (
        <div style={{ padding: '48px 0', textAlign: 'center', borderBottom: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-muted)' }}>
          // NO TEAMS RECORDED IN THIS TRACK
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  fontSize: '10px',
                  letterSpacing: '0.04em',
                }}
              >
                <th style={{ padding: '12px 0', width: '50px' }}>RANK</th>
                <th style={{ padding: '12px 16px' }}>TEAM / DESK</th>
                <th style={{ padding: '12px 16px' }}>TRACK</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>ROUND 1 (100)</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>ROUND 2 (100)</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>ROUND 3 (100)</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>GRAND TOTAL</th>
                <th style={{ padding: '12px 0', textAlign: 'right' }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((row) => {
                const isPodium = row.rank <= 3 && row.grandTotal > 0;
                return (
                  <tr
                    key={row.teamId}
                    style={{
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {/* Rank (distinguished by type weight and amber text, no box) */}
                    <td style={{ padding: '16px 0' }}>
                      <span
                        style={{
                          fontWeight: isPodium ? 800 : 500,
                          fontSize: isPodium ? '15px' : '13px',
                          color: row.rank === 1 ? 'var(--accent-amber-dark)' : isPodium ? 'var(--accent-amber)' : 'var(--text-muted)',
                        }}
                      >
                        0{row.rank}
                      </span>
                    </td>

                    {/* Team & Desk & University */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ fontWeight: isPodium ? 700 : 600, color: 'var(--text-primary)', fontSize: '14px' }}>
                        {row.teamName}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span>{row.teamId} • {row.deskNumber || 'NO DESK'}</span>
                        {row.university && (
                          <span
                            style={{
                              fontSize: '9.5px',
                              fontWeight: 700,
                              padding: '1px 5px',
                              borderRadius: '3px',
                              background: row.university === 'Swarnim' ? '#EFF6FF' : '#FEF3C7',
                              color: row.university === 'Swarnim' ? '#1D4ED8' : '#B45309',
                              border: `1px solid ${row.university === 'Swarnim' ? '#BFDBFE' : '#FDE68A'}`,
                            }}
                          >
                            {row.university === 'Swarnim' ? 'Swarnim' : 'SU'}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Track */}
                    <td style={{ padding: '16px 16px', color: 'var(--text-secondary)' }}>
                      {row.track}
                    </td>

                    {/* Round 1 */}
                    <td style={{ padding: '16px 16px', textAlign: 'center', color: row.round1Total > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {row.round1Total}
                    </td>

                    {/* Round 2 */}
                    <td style={{ padding: '16px 16px', textAlign: 'center', color: row.round2Total > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {row.round2Total}
                    </td>

                    {/* Round 3 */}
                    <td style={{ padding: '16px 16px', textAlign: 'center', color: row.round3Total > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {row.round3Total}
                    </td>

                    {/* Grand Total */}
                    <td style={{ padding: '16px 16px', textAlign: 'right' }}>
                      <span
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: isPodium ? 'var(--accent-amber-dark)' : 'var(--text-primary)',
                        }}
                      >
                        {row.grandTotal}
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}> / 300</span>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '16px 0', textAlign: 'right' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {row.status}
                      </span>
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
