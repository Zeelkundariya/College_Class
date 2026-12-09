import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { api, getSocketUrl } from '../../services/api';
import type { ProblemStatementItem } from '../../services/api';

export const Submission: React.FC = () => {
  const { isLeader, team, refreshSession } = useAuth();

  const [figmaUrl, setFigmaUrl] = useState<string>('');
  const [githubUrl, setGithubUrl] = useState<string>('');
  const [deployUrl, setDeployUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [roundInfo, setRoundInfo] = useState<string>('');
  const [deadlineStr, setDeadlineStr] = useState<string>('2026-10-05T22:00:00.000Z');
  const [problemStatement, setProblemStatement] = useState<ProblemStatementItem | null>(null);

  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [portalUnlocked, setPortalUnlocked] = useState<boolean>(true);
  const [pdfEnabled, setPdfEnabled] = useState<boolean>(false);
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const [savingDraft, setSavingDraft] = useState<boolean>(false);
  const [lockingFinal, setLockingFinal] = useState<boolean>(false);
  const [showConfirmLockModal, setShowConfirmLockModal] = useState<boolean>(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Real client-side ticking countdown
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number; isExpired: boolean }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  const loadSubmission = async () => {
    try {
      const data = await api.getSubmissionCurrent();
      setRoundInfo(data.round);
      if (data.deadline) setDeadlineStr(data.deadline);
      if (data.portalUnlocked !== undefined) setPortalUnlocked(Boolean(data.portalUnlocked));
      if (data.pdfEnabled !== undefined) setPdfEnabled(Boolean(data.pdfEnabled));
      setProblemStatement(data.problemStatement);

      const sub = data.submission || {};
      setFigmaUrl(sub.figmaUrl || '');
      setGithubUrl(sub.githubUrl || '');
      setDeployUrl(sub.deployUrl || '');
      setNotes(sub.notes || '');
      setIsLocked(!!sub.isLocked);
      setReceiptCode(sub.receiptCode || null);
      if (sub.submittedAt) {
        setLastSaved(new Date(sub.submittedAt).toLocaleTimeString());
      }
    } catch (err: any) {
      console.error('Failed to load submission data:', err);
    }
  };

  useEffect(() => {
    loadSubmission();

    const socketUrl = getSocketUrl();
    let socket: Socket | null = null;
    try {
      socket = io(socketUrl, { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', (phases: { submissionPortalUnlocked?: boolean; submissionDeadline?: string; certificatesEnabled?: boolean }) => {
        if (phases) {
          if (phases.submissionPortalUnlocked !== undefined) {
            setPortalUnlocked(Boolean(phases.submissionPortalUnlocked));
          }
          if (phases.submissionDeadline) {
            setDeadlineStr(phases.submissionDeadline);
          }
          if (phases.certificatesEnabled !== undefined) {
            setPdfEnabled(Boolean(phases.certificatesEnabled));
          }
        }
      });
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, []);

  // Ticking countdown timer effect
  useEffect(() => {
    const targetDate = new Date(deadlineStr).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = targetDate - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [deadlineStr]);

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || isLocked) return;

    setSavingDraft(true);
    setFeedbackMsg(null);
    try {
      await api.saveDraft({ figmaUrl, githubUrl, deployUrl, notes });
      setLastSaved(new Date().toLocaleTimeString());
      setFeedbackMsg({ type: 'success', text: `Draft saved successfully at ${new Date().toLocaleTimeString()}` });
      await refreshSession();
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Failed to save draft.' });
    } finally {
      setSavingDraft(false);
    }
  };

  const handleConfirmFinalLock = async () => {
    setLockingFinal(true);
    setFeedbackMsg(null);
    try {
      const res = await api.finalLock({ figmaUrl, githubUrl, deployUrl, notes });
      setIsLocked(true);
      setReceiptCode(res.submission?.receiptCode || null);
      setShowConfirmLockModal(false);
      setFeedbackMsg({ type: 'success', text: 'Submission permanently locked. Official receipt generated.' });
      await refreshSession();
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Failed to lock final submission.' });
    } finally {
      setLockingFinal(false);
    }
  };

  const handleDownloadReceipt = async () => {
    try {
      await api.downloadReceipt(team?.teamId || 'TEAM');
    } catch (err: any) {
      alert(err.message || 'Could not download PDF receipt.');
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      await api.downloadCertificate(team?.teamId || 'TEAM');
    } catch (err: any) {
      alert(err.message || 'Certificates are not yet available. PDF generation is currently pending administrative release.');
    }
  };

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* 1. Header */}
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.08em', marginBottom: '6px' }}>
          DELIVERABLE MANAGEMENT // ROUND SUBMISSIONS
        </div>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
          Project Submissions
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Save draft deliverables and lock your final Figma and code links before the round deadline.
        </p>
      </div>

      {/* Portal Closed Notice */}
      {!portalUnlocked && (
        <div
          style={{
            background: '#FFFBEB',
            borderLeft: '3px solid #D97706',
            padding: '14px 18px',
            color: '#92400E',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            lineHeight: 1.5,
          }}
        >
          <div style={{ fontWeight: 700, letterSpacing: '0.04em', marginBottom: '2px' }}>
            [GATE ACTIVE] // SUBMISSION PORTAL CLOSED
          </div>
          The project deliverable submission portal is currently closed by Hackathon Administration. Draft saves and final locks are disabled until the submission window is unlocked.
        </div>
      )}

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div
          style={{
            borderLeft: `2px solid ${feedbackMsg.type === 'success' ? 'var(--accent-cyan)' : 'var(--accent-amber)'}`,
            padding: '8px 12px',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: 'var(--text-primary)',
          }}
        >
          {feedbackMsg.type === 'success' ? 'SUCCESS // ' : 'NOTICE // '}
          {feedbackMsg.text}
        </div>
      )}

      {/* 01 / SUBMISSION DEADLINE — Unboxed Ledger */}
      <div>
        <div className="spec-section-header">
          01 / SUBMISSION WINDOW & COUNTDOWN
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            padding: '16px 0 24px',
            borderBottom: '1px solid var(--border)',
            alignItems: 'baseline',
          }}
        >
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              CURRENT EVALUATION ROUND
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '6px' }}>
              {roundInfo || 'Round 2 — Figma Design Progress'}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Target Deadline: <strong>05 Oct 2026, 10:00 PM IST</strong>
            </div>
            {problemStatement && (
              <div style={{ fontSize: '12px', color: 'var(--accent-amber-dark)', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                Track: [{problemStatement.problemId}] {problemStatement.title}
              </div>
            )}
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              REMAINING TIME
            </div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '28px',
                fontWeight: 700,
                color: timeLeft.isExpired ? '#991B1B' : 'var(--accent-amber-dark)',
                letterSpacing: '-0.02em',
                marginTop: '4px',
              }}
            >
              {timeLeft.isExpired ? (
                'WINDOW CLOSED'
              ) : (
                <>
                  {timeLeft.days > 0 && `${timeLeft.days}d `}
                  {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 02 / VERIFIED RECEIPT (If Locked) */}
      {isLocked && (
        <div>
          <div className="spec-section-header">
            02 / OFFICIAL RECEIPT
          </div>
          <div
            style={{
              padding: '16px 0 24px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                marginBottom: !pdfEnabled ? '16px' : '0',
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700, letterSpacing: '0.06em' }}>
                  STATUS // SUBMISSION PERMANENTLY LOCKED
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                  Verification Code: {receiptCode}
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Your deliverable links are permanently recorded for mentor and jury evaluation.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  disabled={!pdfEnabled}
                  title={!pdfEnabled ? 'PDF generation is currently pending administrative unlock' : 'Download official PDF submission dossier'}
                  style={{
                    background: !pdfEnabled ? '#64748B' : 'var(--panel-dark)',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '12px 22px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    cursor: !pdfEnabled ? 'not-allowed' : 'pointer',
                    opacity: !pdfEnabled ? 0.65 : 1,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {pdfEnabled ? 'Download PDF Receipt ↓' : 'PDF Generation Pending 🔒'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCertificate}
                  disabled={!pdfEnabled}
                  title={!pdfEnabled ? 'PDF certificates are currently pending administrative unlock' : 'Download team participation certificate'}
                  style={{
                    background: 'transparent',
                    color: !pdfEnabled ? 'var(--text-muted)' : 'var(--text-primary)',
                    border: !pdfEnabled ? '1px solid #CBD5E1' : '1px solid var(--border-strong)',
                    padding: '12px 22px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    cursor: !pdfEnabled ? 'not-allowed' : 'pointer',
                    opacity: !pdfEnabled ? 0.65 : 1,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {pdfEnabled ? 'Download Certificate (PDF) ↓' : 'Certificate Pending 🔒'}
                </button>
              </div>
            </div>

            {!pdfEnabled && (
              <div
                style={{
                  background: '#FFFBEB',
                  borderLeft: '3px solid #D97706',
                  padding: '10px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: '#92400E',
                  lineHeight: 1.5,
                }}
              >
                <span style={{ fontWeight: 700 }}>[PDF GENERATION PENDING]:</span> Official submission dossier and certificate PDF downloads are locked until administrative release. This lock will lift automatically the second it is enabled.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 03 / DELIVERABLE ARTIFACTS — Specification Sheet Form */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <div className="spec-section-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            {isLocked ? '03 / VERIFIED DELIVERABLES (LOCKED)' : '02 / DELIVERABLE SPECIFICATIONS'}
          </div>
          {lastSaved && !isLocked && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)' }}>
              // DRAFT SAVED AT {lastSaved}
            </span>
          )}
        </div>

        {!isLeader && !isLocked && (
          <div style={{ padding: '12px 0', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
            NOTE // Only your Team Leader ({team?.members?.find(m => m.role === 'LEADER')?.name}) can save drafts or commit the final submission lock.
          </div>
        )}

        <form onSubmit={handleSaveDraft} style={{ padding: '24px 0 0', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Figma URL */}
          <div>
            <label
              htmlFor="figmaInput"
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                marginBottom: '8px',
              }}
            >
              01 / FIGMA PROTOTYPE URL *
            </label>
            {isLeader && !isLocked ? (
              <input
                id="figmaInput"
                type="url"
                placeholder="https://www.figma.com/design/..."
                value={figmaUrl}
                onChange={(e) => setFigmaUrl(e.target.value)}
                className="spec-input"
                style={{ width: '100%', fontSize: '15px' }}
              />
            ) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: figmaUrl ? 'var(--accent-amber-dark)' : 'var(--text-muted)', padding: '6px 0' }}>
                {figmaUrl ? (
                  <a href={figmaUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                    {figmaUrl}
                  </a>
                ) : (
                  'No link provided yet.'
                )}
              </div>
            )}
          </div>

          {/* GitHub URL */}
          <div>
            <label
              htmlFor="githubInput"
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                marginBottom: '8px',
              }}
            >
              02 / GITHUB SOURCE CODE REPOSITORY
            </label>
            {isLeader && !isLocked ? (
              <input
                id="githubInput"
                type="url"
                placeholder="https://github.com/your-team/pixelrush-project"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="spec-input"
                style={{ width: '100%', fontSize: '15px' }}
              />
            ) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: githubUrl ? 'var(--accent-cyan)' : 'var(--text-muted)', padding: '6px 0' }}>
                {githubUrl ? (
                  <a href={githubUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                    {githubUrl}
                  </a>
                ) : (
                  'No repository linked yet.'
                )}
              </div>
            )}
          </div>

          {/* Deployed App URL */}
          <div>
            <label
              htmlFor="deployInput"
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                marginBottom: '8px',
              }}
            >
              03 / LIVE HOSTING URL (VERCEL / NETLIFY / GITHUB PAGES)
            </label>
            {isLeader && !isLocked ? (
              <input
                id="deployInput"
                type="url"
                placeholder="https://pixelrush-team.vercel.app"
                value={deployUrl}
                onChange={(e) => setDeployUrl(e.target.value)}
                className="spec-input"
                style={{ width: '100%', fontSize: '15px' }}
              />
            ) : (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: deployUrl ? 'var(--text-primary)' : 'var(--text-muted)', padding: '6px 0' }}>
                {deployUrl ? (
                  <a href={deployUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                    {deployUrl}
                  </a>
                ) : (
                  'No live URL linked yet.'
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="notesInput"
              style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '0.06em',
                marginBottom: '8px',
              }}
            >
              04 / TECHNICAL NOTES & INSTRUCTIONS
            </label>
            {isLeader && !isLocked ? (
              <textarea
                id="notesInput"
                rows={3}
                placeholder="Brief summary of design tokens, breakpoints, or dependencies..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="spec-textarea"
                style={{ width: '100%', fontSize: '14px' }}
              />
            ) : (
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, padding: '6px 0' }}>
                {notes || 'No notes submitted.'}
              </div>
            )}
          </div>

          {/* Leader Actions */}
          {isLeader && !isLocked && (
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px', flexWrap: 'wrap' }}>
              <button
                type="submit"
                disabled={savingDraft || !portalUnlocked}
                style={{
                  padding: '12px 24px',
                  background: 'transparent',
                  border: '1px solid var(--border-strong)',
                  color: !portalUnlocked ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: savingDraft || !portalUnlocked ? 'not-allowed' : 'pointer',
                  opacity: !portalUnlocked ? 0.6 : 1,
                }}
              >
                {savingDraft ? 'Saving Draft...' : !portalUnlocked ? 'Draft Locked (Portal Closed)' : 'Save Draft'}
              </button>

              <button
                type="button"
                onClick={() => setShowConfirmLockModal(true)}
                disabled={savingDraft || lockingFinal || !portalUnlocked}
                style={{
                  padding: '12px 24px',
                  background: !portalUnlocked ? '#4B5563' : 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: savingDraft || lockingFinal || !portalUnlocked ? 'not-allowed' : 'pointer',
                  opacity: !portalUnlocked ? 0.6 : 1,
                }}
              >
                {!portalUnlocked ? 'Final Lock Closed' : 'Final Lock & Submit →'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* OVERLAY MODAL: Final Lock Confirmation */}
      {showConfirmLockModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(18, 18, 21, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 200,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid var(--border-strong)',
              maxWidth: '520px',
              width: '100%',
              padding: '28px',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', fontWeight: 700, marginBottom: '8px' }}>
              FINAL LOCK CONFIRMATION // PERMANENT RECORD
            </div>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              Permanently Lock Project Submission?
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
              This will lock your team's submission permanently. You will not be able to edit or resubmit links after this action. An official verifiable PDF receipt will be generated.
            </p>
            <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '12px 0', marginBottom: '20px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
              <div>FIGMA: {figmaUrl || '(None)'}</div>
              <div style={{ marginTop: '4px' }}>GITHUB: {githubUrl || '(None)'}</div>
              <div style={{ marginTop: '4px' }}>DEPLOY: {deployUrl || '(None)'}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowConfirmLockModal(false)}
                disabled={lockingFinal}
                style={{
                  background: 'none',
                  border: '1px solid var(--border-strong)',
                  padding: '8px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmFinalLock}
                disabled={lockingFinal}
                style={{
                  background: 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 20px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: lockingFinal ? 'not-allowed' : 'pointer',
                }}
              >
                {lockingFinal ? 'Locking...' : 'Confirm Final Lock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
