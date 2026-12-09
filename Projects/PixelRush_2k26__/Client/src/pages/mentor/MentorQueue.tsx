import React, { useState, useEffect, useCallback } from 'react';
import { useMentorAuth } from '../../context/MentorAuthContext';
import { mentorSosApi } from '../../services/mentorApi';
import type { HelpTicket } from '../../services/mentorApi';

export const MentorQueue: React.FC = () => {
  const { mentor, socket, refreshQueueCount } = useMentorAuth();
  const [tickets, setTickets] = useState<HelpTicket[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  
  // Resolution modal state
  const [resolvingTicket, setResolvingTicket] = useState<HelpTicket | null>(null);
  const [resolutionNote, setResolutionNote] = useState<string>('');
  const [resolutionTag, setResolutionTag] = useState<string>('Architecture Guidance');

  // Live ticking clock
  const [, setClock] = useState<number>(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadQueue = useCallback(async () => {
    try {
      const data = await mentorSosApi.getQueue();
      setTickets(data.tickets);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  // Listen for real-time socket events
  useEffect(() => {
    if (!socket) return;

    const handleTicketEvent = () => {
      loadQueue();
      refreshQueueCount();
    };

    socket.on('sos:new', handleTicketEvent);
    socket.on('sos:updated', handleTicketEvent);
    socket.on('sos:status', handleTicketEvent);

    return () => {
      socket.off('sos:new', handleTicketEvent);
      socket.off('sos:updated', handleTicketEvent);
      socket.off('sos:status', handleTicketEvent);
    };
  }, [socket, loadQueue, refreshQueueCount]);

  const handleClaim = async (ticketId: string) => {
    setActionLoading(ticketId);
    setErrorMsg('');
    try {
      await mentorSosApi.claimTicket(ticketId);
      await loadQueue();
      await refreshQueueCount();
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not claim ticket.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleEnRoute = async (ticketId: string) => {
    setActionLoading(ticketId);
    setErrorMsg('');
    try {
      await mentorSosApi.markEnRoute(ticketId);
      await loadQueue();
      await refreshQueueCount();
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not update status.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenResolve = (ticket: HelpTicket) => {
    setResolvingTicket(ticket);
    setResolutionNote('');
    setResolutionTag('Architecture Guidance');
  };

  const handleConfirmResolve = async () => {
    if (!resolvingTicket) return;
    setActionLoading(resolvingTicket.ticketId);
    setErrorMsg('');
    try {
      const fullNote = `[${resolutionTag}] ${resolutionNote.trim()}`;
      await mentorSosApi.resolveTicket(resolvingTicket.ticketId, fullNote);
      setResolvingTicket(null);
      await loadQueue();
      await refreshQueueCount();
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not resolve ticket.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDuration = (startIso: string, endIso?: string | null) => {
    const start = new Date(startIso).getTime();
    const end = endIso ? new Date(endIso).getTime() : Date.now();
    const diffSec = Math.max(0, Math.floor((end - start) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const filteredTickets = tickets.filter((t) => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'ACTIVE') return t.status !== 'RESOLVED';
    return t.status === filterStatus;
  });

  const activeCount = tickets.filter((t) => t.status !== 'RESOLVED').length;
  const pendingCount = tickets.filter((t) => t.status === 'PENDING').length;
  const claimedCount = tickets.filter((t) => t.status === 'CLAIMED').length;
  const enRouteCount = tickets.filter((t) => t.status === 'EN_ROUTE').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Mentor Welcome Banner with Avatar and Details */}
      {mentor && (
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF7F2 100%)',
            border: '1px solid #EAE5DC',
            borderRadius: '16px',
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
            {/* Avatar Image */}
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                border: '2px solid #0284C7',
                overflow: 'hidden',
                background: '#E0F2FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(2, 132, 199, 0.2)',
              }}
            >
              {mentor.avatar ? (
                <img
                  src={mentor.avatar}
                  alt={mentor.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                    const p = (e.currentTarget as HTMLElement).parentElement;
                    if (p) p.innerText = mentor.name?.slice(0, 2).toUpperCase() || 'M';
                  }}
                />
              ) : (
                <span style={{ fontSize: '20px', fontWeight: 700, color: '#0284C7' }}>
                  {mentor.name?.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '22px',
                    fontWeight: 700,
                    color: '#1C1917',
                    letterSpacing: '-0.02em',
                  }}
                >
                  Welcome, {mentor.name}!
                </h2>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: '#E0F2FE',
                    color: '#0369A1',
                    border: '1px solid #BAE6FD',
                  }}
                >
                  {mentor.mentorId}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', flexWrap: 'wrap', fontSize: '13px', color: '#78716C' }}>
                {mentor.track && (
                  <span><strong>Track:</strong> {mentor.track}</span>
                )}
                {mentor.zone && (
                  <span>• <strong>Zone:</strong> {mentor.zone}</span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#16A34A',
                background: '#DCFCE7',
                padding: '5px 12px',
                borderRadius: '20px',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16A34A', display: 'inline-block' }} />
              Active // Ready for Dispatch
            </span>
          </div>
        </div>
      )}

      {/* Header & Horizontal Telemetry */}
      <div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.06em', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
          Mentor Dispatch // Live Call Queue
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(26px, 3.8vw, 34px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              Mentor Help Queue
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px', fontFamily: 'var(--font-sans)' }}>
              Assistance requests from student team leaders. Claim and resolve calls on the floor.
            </p>
          </div>

          {/* Telemetry Boxes */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', minWidth: '70px', flex: '1 1 70px' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>PENDING</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: 700, color: pendingCount > 0 ? '#991B1B' : 'var(--text-primary)' }}>
                {pendingCount}
              </div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', minWidth: '70px', flex: '1 1 70px' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>IN MOTION</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                {claimedCount + enRouteCount}
              </div>
            </div>
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '10px', padding: '8px 16px', textAlign: 'center', minWidth: '70px', flex: '1 1 70px' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>RESOLVED</div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '22px', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {resolvedCount}
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div style={{ marginTop: '16px', borderLeft: '3px solid #991B1B', background: 'rgba(153, 27, 27, 0.06)', borderRadius: '6px', padding: '8px 14px', color: '#991B1B', fontFamily: 'var(--font-sans)', fontSize: '13px' }}>
            {errorMsg}
          </div>
        )}
      </div>

      {/* Filter Tabs & Refresh */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: `All (${tickets.length})` },
            { id: 'ACTIVE', label: `Active (${activeCount})` },
            { id: 'PENDING', label: `Pending (${pendingCount})` },
            { id: 'CLAIMED', label: `Claimed (${claimedCount})` },
            { id: 'EN_ROUTE', label: `En Route (${enRouteCount})` },
            { id: 'RESOLVED', label: `Resolved (${resolvedCount})` },
          ].map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                style={{
                  background: active ? '#18181B' : '#FFFFFF',
                  border: active ? '1px solid #18181B' : '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '7px 14px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12.5px',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#FFFFFF' : '#4A4742',
                  cursor: 'pointer',
                  boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : '0 1px 2px rgba(0,0,0,0.02)',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadQueue}
          style={{
            background: '#FFFFFF',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '7px 14px',
            fontFamily: 'var(--font-sans)',
            fontSize: '12px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          ↻ Refresh Queue
        </button>
      </div>

      {/* Real Table Box Card Layout */}
      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-muted)' }}>
          Loading dispatch queue...
        </div>
      ) : filteredTickets.length === 0 ? (
        <div style={{ padding: '48px 24px', textAlign: 'center', background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '16px' }}>
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
            All Teams Operating Normally
          </div>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-sans)' }}>
            No tickets match this filter. Live calls will appear automatically when requested.
          </div>
        </div>
      ) : (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '8px 20px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)',
            overflowX: 'auto',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              textAlign: 'left',
            }}
          >
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '14px 12px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>DESK</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>TEAM / ID</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>CALLER</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>WAIT TIME</th>
                <th style={{ padding: '14px 16px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>STATUS</th>
                <th style={{ padding: '14px 12px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => {
                const isResolved = ticket.status === 'RESOLVED';
                const isPending = ticket.status === 'PENDING';
                const isClaimed = ticket.status === 'CLAIMED';
                const isEnRoute = ticket.status === 'EN_ROUTE';
                const waitTimeStr = formatDuration(ticket.requestedAt, ticket.resolvedAt);

                return (
                  <tr
                    key={ticket.ticketId}
                    style={{
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    {/* Desk Location */}
                    <td style={{ padding: '16px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {ticket.deskNumber || 'DESK —'}
                    </td>

                    {/* Team */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ticket.teamName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--accent-amber-dark)', marginTop: '2px', fontWeight: 600 }}>{ticket.teamId}</div>
                    </td>

                    {/* Caller */}
                    <td style={{ padding: '16px 16px', color: 'var(--text-secondary)' }}>
                      {ticket.callerName}
                    </td>

                    {/* Wait Time */}
                    <td style={{ padding: '16px 16px', color: isPending ? '#991B1B' : 'var(--text-secondary)', fontWeight: isPending ? 600 : 400 }}>
                      {waitTimeStr}
                    </td>

                    {/* Status Pill Box */}
                    <td style={{ padding: '16px 16px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          fontWeight: 600,
                          fontSize: '11px',
                          padding: '3px 10px',
                          borderRadius: '6px',
                          background: isPending
                            ? 'rgba(153, 27, 27, 0.08)'
                            : isClaimed
                            ? 'rgba(2, 132, 199, 0.08)'
                            : isEnRoute
                            ? 'rgba(217, 119, 6, 0.08)'
                            : 'rgba(122, 118, 111, 0.08)',
                          border: isPending
                            ? '1px solid rgba(153, 27, 27, 0.25)'
                            : isClaimed
                            ? '1px solid rgba(2, 132, 199, 0.25)'
                            : isEnRoute
                            ? '1px solid rgba(217, 119, 6, 0.25)'
                            : '1px solid var(--border)',
                          color: isPending
                            ? '#991B1B'
                            : isClaimed
                            ? 'var(--accent-cyan)'
                            : isEnRoute
                            ? 'var(--accent-amber-dark)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {ticket.status}
                      </span>
                      {ticket.claimedBy && !isResolved && (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                          Mentor: {ticket.claimedBy.mentorName}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                        {isPending && (
                          <button
                            type="button"
                            onClick={() => handleClaim(ticket.ticketId)}
                            disabled={actionLoading === ticket.ticketId}
                            style={{
                              padding: '6px 14px',
                              background: 'var(--accent-amber-dark)',
                              color: '#FFFFFF',
                              border: 'none',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {actionLoading === ticket.ticketId ? 'Claiming...' : 'Claim'}
                          </button>
                        )}

                        {isClaimed && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEnRoute(ticket.ticketId)}
                              disabled={actionLoading === ticket.ticketId}
                              style={{
                                padding: '6px 12px',
                                background: 'none',
                                border: '1px solid var(--accent-cyan)',
                                color: 'var(--accent-cyan)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              En Route →
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenResolve(ticket)}
                              disabled={actionLoading === ticket.ticketId}
                              style={{
                                padding: '6px 12px',
                                background: 'none',
                                border: '1px solid var(--border-strong)',
                                color: 'var(--text-primary)',
                                fontFamily: 'var(--font-mono)',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Resolve
                            </button>
                          </>
                        )}

                        {isEnRoute && (
                          <button
                            type="button"
                            onClick={() => handleOpenResolve(ticket)}
                            disabled={actionLoading === ticket.ticketId}
                            style={{
                              padding: '6px 14px',
                              background: 'var(--panel-dark)',
                              color: '#FFFFFF',
                              border: 'none',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Resolve at Desk ✓
                          </button>
                        )}

                        {isResolved && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            Resolved by {ticket.resolvedBy?.mentorName || ticket.resolvedBy?.role || 'Leader'}
                          </span>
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

      {/* Resolution & Debrief Note Modal */}
      {resolvingTicket && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(18, 18, 21, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '28px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            }}
          >
            {/* Header */}
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--accent-amber-dark)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Assistance Resolution // Log Debrief
              </div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0 0 0' }}>
                Resolve {resolvingTicket.teamName} ({resolvingTicket.deskNumber})
              </h3>
            </div>

            {/* Assistance Category Tags */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                Issue Category
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  'Architecture Guidance',
                  'Figma / Design Tokens',
                  'HTML/CSS Layout Bug',
                  'Git & Workflow',
                  'General Inquiry',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setResolutionTag(tag)}
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '11.5px',
                      padding: '5px 10px',
                      borderRadius: '6px',
                      border: `1px solid ${resolutionTag === tag ? 'var(--accent-amber-dark)' : 'var(--border)'}`,
                      background: resolutionTag === tag ? 'var(--accent-amber-dark)' : '#FAF8F5',
                      color: resolutionTag === tag ? '#FFFFFF' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontWeight: resolutionTag === tag ? 600 : 400,
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Note text */}
            <div style={{ marginBottom: '24px' }}>
              <label
                htmlFor="resolution-notes"
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                }}
              >
                Guidance Notes
              </label>
              <textarea
                id="resolution-notes"
                rows={3}
                placeholder="Brief summary of assistance provided..."
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '13px',
                  fontFamily: 'var(--font-sans)',
                  padding: '10px 12px',
                  background: '#FAF8F5',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>

            {/* Modal actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setResolvingTicket(null)}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  padding: '8px 18px',
                  background: '#FFFFFF',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolve}
                disabled={actionLoading === resolvingTicket.ticketId}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  fontWeight: 600,
                  padding: '8px 20px',
                  background: 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(217, 119, 6, 0.25)',
                }}
              >
                {actionLoading === resolvingTicket.ticketId ? 'Saving...' : 'Confirm Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
