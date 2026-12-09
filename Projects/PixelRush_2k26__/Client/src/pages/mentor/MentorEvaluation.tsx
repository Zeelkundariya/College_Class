import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { mentorEvalApi, mentorTeamsApi } from '../../services/mentorApi';
import { getSocketUrl } from '../../services/api';
import type {
  TeamEvaluationData,
  TeamDirectoryItem,
  TeamDetailData,
} from '../../services/mentorApi';

interface RubricField {
  key: string;
  label: string;
  max: number;
  description: string;
}

const RUBRIC_CONFIG: Record<number, { title: string; subtitle: string; fields: RubricField[] }> = {
  1: {
    title: 'Round 1: Architecture, Ideation & Problem Definition',
    subtitle: 'Checkpoint 1 (Hour 06) • Evaluates setup, problem clarity, design mockups, and milestone roadmap.',
    fields: [
      {
        key: 'technicalArchitecture',
        label: 'Technical Architecture & Tech Stack Justification',
        max: 30,
        description: 'Assess soundness of technology choices, system architecture diagrams, database schema design, and scalability considerations.',
      },
      {
        key: 'problemUnderstanding',
        label: 'Problem Understanding & Solution Scope',
        max: 30,
        description: 'Evaluate depth of problem understanding, user persona definition, core feature breakdown, and realistic milestone scoping.',
      },
      {
        key: 'wireframesFigma',
        label: 'Wireframes, User Flow & Design Specs',
        max: 20,
        description: 'Quality and completeness of UI wireframes, Figma flows, navigation intuition, and design system craftsmanship.',
      },
      {
        key: 'milestonePacing',
        label: 'Milestone Feasibility & Repository Setup',
        max: 20,
        description: 'Git repository initialization, clean commit practices, branching strategy, and viability of the execution roadmap.',
      },
    ],
  },
  2: {
    title: 'Round 2: Mid-Hack Progress & Engineering Execution',
    subtitle: 'Checkpoint 2 (Hour 18) • Evaluates functional code execution, database models, and API integration.',
    fields: [
      {
        key: 'codeQualityStructure',
        label: 'Code Quality, Modularity & Architecture',
        max: 30,
        description: 'Clean coding practices, modular directory structure, type safety, error boundaries, and maintainable software patterns.',
      },
      {
        key: 'coreLogicIntegration',
        label: 'Core Backend Logic, Database & API Integration',
        max: 25,
        description: 'Working server routes, functional database operations, schema integrity, and live third-party service connections.',
      },
      {
        key: 'gitHygieneCommits',
        label: 'Git Hygiene & Team Collaboration',
        max: 20,
        description: 'Consistent commit distribution across all team members, descriptive PRs, active branch hygiene, and teamwork.',
      },
      {
        key: 'midwayProgressFeasibility',
        label: 'Execution Velocity vs Proposed Scope',
        max: 25,
        description: 'Tangible milestone progress achieved relative to Round 1 targets, and realistic probability of shipping full MVP.',
      },
    ],
  },
  3: {
    title: 'Round 3: Final Product, Polish & Technical Innovation',
    subtitle: 'Final Evaluation (Hour 32) • Evaluates working software, polish, pitch, and technical innovation.',
    fields: [
      {
        key: 'featureCompleteness',
        label: 'Working Software & Feature Completeness',
        max: 30,
        description: 'End-to-end functionality of core user flows, bug-free execution, edge-case stability, and production readiness.',
      },
      {
        key: 'uiPolishUxPolish',
        label: 'UI/UX Polish, Responsiveness & Visual Craft',
        max: 25,
        description: 'Visual aesthetics, responsive layout across screen sizes, micro-interactions, accessibility, and high UI standards.',
      },
      {
        key: 'innovationEdge',
        label: 'Innovation Edge & Engineering Complexity',
        max: 25,
        description: 'Unique technical innovation, sophisticated algorithms, novel integrations, or overcoming complex technical challenges.',
      },
      {
        key: 'presentationClarity',
        label: 'Product Pitch, Live Demo & Technical Defense',
        max: 20,
        description: 'Clarity and confidence of live product demonstration, articulation of technical choices, and handling jury Q&A.',
      },
    ],
  },
};

export const MentorEvaluation: React.FC = () => {
  const [teams, setTeams] = useState<TeamDirectoryItem[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [teamDetail, setTeamDetail] = useState<TeamDetailData | null>(null);
  const [evalData, setEvalData] = useState<TeamEvaluationData | null>(null);
  const [activeRound, setActiveRound] = useState<number>(1);
  const [currentScores, setCurrentScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<string>('');
  const [loadingTeams, setLoadingTeams] = useState<boolean>(true);
  const [loadingEval, setLoadingEval] = useState<boolean>(false);
  const [savingDraft, setSavingDraft] = useState<boolean>(false);
  const [lockingRound, setLockingRound] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showConfirmLock, setShowConfirmLock] = useState<boolean>(false);

  // Load team list
  useEffect(() => {
    mentorTeamsApi
      .getTeams()
      .then((data) => {
        setTeams(data.teams);
        if (data.teams.length > 0) {
          setSelectedTeamId(data.teams[0].teamId);
        }
      })
      .catch((err) => console.error('Failed to load teams:', err))
      .finally(() => setLoadingTeams(false));
  }, []);

  // Load selected team evaluation & deliverable details
  const loadTeamEvaluation = useCallback(async (tId: string) => {
    if (!tId) return;
    setLoadingEval(true);
    setStatusMsg(null);
    try {
      const [evalRes, detailRes] = await Promise.all([
        mentorEvalApi.getTeamScores(tId),
        mentorTeamsApi.getTeamDetails(tId),
      ]);
      setEvalData(evalRes);
      setTeamDetail(detailRes);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to fetch team data.' });
    } finally {
      setLoadingEval(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTeamId) {
      loadTeamEvaluation(selectedTeamId);
    }

    const socketUrl = getSocketUrl();
    let socket: Socket | null = null;
    try {
      socket = io(socketUrl, { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', () => {
        if (selectedTeamId) {
          loadTeamEvaluation(selectedTeamId);
        }
      });
    } catch {
      // Socket fallback
    }

    return () => {
      socket?.disconnect();
    };
  }, [selectedTeamId, loadTeamEvaluation]);

  // Sync inputs when activeRound or evalData changes
  useEffect(() => {
    if (!evalData) return;
    const rKey = `round${activeRound}` as 'round1' | 'round2' | 'round3';
    const roundObj = evalData.scores[rKey];
    if (roundObj) {
      setCurrentScores((roundObj.scores as Record<string, number>) || {});
      setNotes(roundObj.notes || '');
    } else {
      setCurrentScores({});
      setNotes('');
    }
    setStatusMsg(null);
  }, [evalData, activeRound]);

  const activeRoundConfig = RUBRIC_CONFIG[activeRound];
  const activeRoundData = evalData ? evalData.scores[`round${activeRound}` as 'round1' | 'round2' | 'round3'] : null;
  const isLocked = activeRoundData?.isLocked ?? false;
  const isRoundActive = evalData?.activeRounds
    ? evalData.activeRounds[`round${activeRound}` as 'round1' | 'round2' | 'round3'] !== false
    : true;

  // Running sum for active round
  const runningRoundTotal = useMemo(() => {
    return activeRoundConfig.fields.reduce((sum, f) => {
      const val = Number(currentScores[f.key]) || 0;
      return sum + val;
    }, 0);
  }, [activeRoundConfig, currentScores]);

  const handleScoreChange = (key: string, max: number, valueStr: string) => {
    if (isLocked || !isRoundActive) return;
    if (valueStr === '') {
      setCurrentScores((prev) => ({ ...prev, [key]: 0 }));
      return;
    }
    const num = parseInt(valueStr, 10);
    if (isNaN(num)) return;
    const clamped = Math.max(0, Math.min(max, num));
    setCurrentScores((prev) => ({ ...prev, [key]: clamped }));
  };

  const handleSaveDraft = async () => {
    if (!selectedTeamId || isLocked || !isRoundActive) return;
    setSavingDraft(true);
    setStatusMsg(null);
    try {
      const res = await mentorEvalApi.saveDraft(selectedTeamId, activeRound, currentScores, notes);
      setStatusMsg({ type: 'success', text: `Draft saved for Round ${activeRound}. Current total: ${res.round.totalScore} pts.` });
      await loadTeamEvaluation(selectedTeamId);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to save evaluation draft.' });
    } finally {
      setSavingDraft(false);
    }
  };

  const handleLockRound = async () => {
    if (!selectedTeamId || isLocked || !isRoundActive) return;
    setLockingRound(true);
    setStatusMsg(null);
    try {
      const res = await mentorEvalApi.lockRound(selectedTeamId, activeRound, currentScores, notes);
      setShowConfirmLock(false);
      setStatusMsg({
        type: 'success',
        text: `Round ${activeRound} officially locked (${res.round.totalScore} pts). Score is now final.`,
      });
      await loadTeamEvaluation(selectedTeamId);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to lock round.' });
    } finally {
      setLockingRound(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header Banner */}
      <div>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber-dark)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '6px' }}>
          Official Evaluation System // 300 Points Total
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(24px, 3.5vw, 32px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em', margin: 0 }}>
              Team Evaluation Matrix
            </h1>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.5 }}>
              Grade teams across 3 evaluation checkpoints (100 pts each). Drafts can be saved continuously; locking permanently commits the score to the jury leaderboard.
            </p>
          </div>

          {/* Grand Total Ledger Readout */}
          {evalData && (
            <div style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 20px', textAlign: 'right', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Overall Grand Total
              </div>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '26px', fontWeight: 800, color: 'var(--accent-amber-dark)', marginTop: '2px' }}>
                {evalData.scores.grandTotal}
                <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-muted)' }}> / 300</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Team Selection & Deliverable Box */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '16px 20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 340px', minWidth: 0 }}>
          <label
            htmlFor="team-select"
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
            }}
          >
            Assigned Team:
          </label>
          <select
            id="team-select"
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            disabled={loadingTeams}
            style={{
              flex: 1,
              maxWidth: '420px',
              fontSize: '13.5px',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: '#FAF8F5',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {teams.map((t) => (
              <option key={t.teamId} value={t.teamId}>
                {t.teamId} — {t.teamName} ({t.deskNumber || 'NO DESK'})
              </option>
            ))}
          </select>
        </div>

        {/* Deliverable Links */}
        {teamDetail && (
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {teamDetail.submission?.githubUrl && (
              <a
                href={teamDetail.submission.githubUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--accent-cyan)',
                  textDecoration: 'none',
                  background: '#F0F9FF',
                  border: '1px solid #BAE6FD',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>GitHub</span> ↗
              </a>
            )}

            {teamDetail.submission?.figmaUrl && (
              <a
                href={teamDetail.submission.figmaUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--accent-amber-dark)',
                  textDecoration: 'none',
                  background: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>Figma</span> ↗
              </a>
            )}

            {teamDetail.submission?.deployUrl && (
              <a
                href={teamDetail.submission.deployUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#059669',
                  textDecoration: 'none',
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>Live Demo</span> ↗
              </a>
            )}

            {teamDetail.problemStatementId && (
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  background: '#F5F2EB',
                  border: '1px solid #EAE5DC',
                  borderRadius: '6px',
                  padding: '5px 10px',
                }}
              >
                Track: {teamDetail.problemStatementId}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Round Tabs */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[1, 2, 3].map((rNum) => {
          const rObj = evalData?.scores[`round${rNum}` as 'round1' | 'round2' | 'round3'];
          const active = activeRound === rNum;
          return (
            <button
              key={rNum}
              type="button"
              onClick={() => setActiveRound(rNum)}
              style={{
                background: active ? 'var(--accent-amber-dark)' : '#FFFFFF',
                border: `1px solid ${active ? 'var(--accent-amber-dark)' : 'var(--border)'}`,
                borderRadius: '10px',
                padding: '10px 18px',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: active ? 700 : 500,
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: active ? '0 2px 6px rgba(180, 83, 9, 0.2)' : '0 1px 3px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <span>Round 0{rNum}</span>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: active ? '#FEF3C7' : 'var(--text-muted)',
                  background: active ? 'rgba(0,0,0,0.12)' : '#F5F2EB',
                  padding: '2px 6px',
                  borderRadius: '4px',
                }}
              >
                {rObj ? `${rObj.totalScore}/100` : '0/100'} {rObj?.isLocked ? '🔒' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Status feedback message */}
      {statusMsg && (
        <div
          style={{
            background: statusMsg.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            border: `1px solid ${statusMsg.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            borderRadius: '10px',
            padding: '12px 16px',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            color: statusMsg.type === 'success' ? '#065F46' : '#991B1B',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>{statusMsg.type === 'success' ? '✓' : '⚠'}</span>
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Main Rubric Form */}
      {loadingEval ? (
        <div style={{ textAlign: 'center', padding: '60px 0', fontFamily: 'var(--font-sans)', color: 'var(--text-muted)' }}>
          Loading evaluation criteria and scorecard...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Round Header & Status Pill */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '18px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div>
              <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {activeRoundConfig.title}
              </h2>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                {activeRoundConfig.subtitle}
              </p>
            </div>

            <div>
              {isLocked ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#ECFDF5',
                    color: '#059669',
                    border: '1px solid #A7F3D0',
                    borderRadius: '999px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  🔒 Locked & Committed ({activeRoundData?.totalScore} pts)
                </span>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#FEF3C7',
                    color: '#B45309',
                    border: '1px solid #FDE68A',
                    borderRadius: '999px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                >
                  ✎ Draft in Progress ({runningRoundTotal} / 100 pts)
                </span>
              )}
            </div>
          </div>

          {/* Round Inactive Notice */}
          {!isRoundActive && (
            <div
              style={{
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                borderLeft: '4px solid #D97706',
                borderRadius: '10px',
                padding: '14px 18px',
                color: '#92400E',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                [GATE CLOSED] Round {activeRound} Evaluation is Inactive
              </div>
              Scoring for Round {activeRound} is currently locked by Hackathon Administration. Draft saving and score locking are disabled until this evaluation phase is activated.
            </div>
          )}

          {/* Rubric Category Fields - Distinct Card Boxes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeRoundConfig.fields.map((field, idx) => {
              const val = currentScores[field.key] ?? 0;
              return (
                <div
                  key={field.key}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                >
                  {/* Top Row: Number, Title, Max points badge, and Score Input */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '260px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          background: '#F5F2EB',
                          color: '#78716C',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '12px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: '1px solid #EAE5DC',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontSize: '15.5px',
                          fontWeight: 600,
                          color: '#1C1917',
                        }}
                      >
                        {field.label}
                      </span>
                      <span
                        style={{
                          background: '#FEF3C7',
                          color: '#B45309',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          border: '1px solid #FDE68A',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Max: {field.max} pts
                      </span>
                    </div>

                    {/* Numeric Score Input Box */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="number"
                        min={0}
                        max={field.max}
                        value={val === 0 ? '' : val}
                        placeholder="0"
                        onChange={(e) => handleScoreChange(field.key, field.max, e.target.value)}
                        disabled={isLocked || !isRoundActive}
                        style={{
                          width: '74px',
                          height: '42px',
                          textAlign: 'center',
                          fontSize: '18px',
                          fontWeight: 700,
                          fontFamily: 'var(--font-sans)',
                          borderRadius: '8px',
                          border: '1.5px solid var(--border)',
                          background: isLocked ? '#F5F2EB' : '#FFFFFF',
                          color: '#1C1917',
                          outline: 'none',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = 'var(--accent-amber-dark)')}
                        onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
                      />
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                        / {field.max}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#57534E', lineHeight: '1.55' }}>
                    {field.description}
                  </div>

                  {/* Tactile Slider for smooth scoring */}
                  {!isLocked && isRoundActive && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingTop: '4px' }}>
                      <input
                        type="range"
                        min={0}
                        max={field.max}
                        value={val}
                        onChange={(e) => handleScoreChange(field.key, field.max, e.target.value)}
                        style={{
                          flex: 1,
                          accentColor: 'var(--accent-amber-dark)',
                          cursor: 'pointer',
                          height: '5px',
                        }}
                      />
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {[0, Math.round(field.max * 0.5), Math.round(field.max * 0.75), field.max].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleScoreChange(field.key, field.max, String(preset))}
                            style={{
                              background: val === preset ? 'var(--accent-amber-dark)' : '#FAF8F5',
                              color: val === preset ? '#FFFFFF' : '#57534E',
                              border: `1px solid ${val === preset ? 'var(--accent-amber-dark)' : 'var(--border)'}`,
                              borderRadius: '6px',
                              padding: '2px 8px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              fontFamily: 'var(--font-sans)',
                              transition: 'all 0.1s ease',
                            }}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Computed Total Summary Box */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '22px 26px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Round 0{activeRound} Computed Total
                </div>
                <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#57534E', marginTop: '2px' }}>
                  {isLocked ? 'Score is permanently committed to jury leaderboard' : 'Sum of all rubric criteria for this round'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '32px',
                    fontWeight: 800,
                    color: runningRoundTotal > 100 ? '#DC2626' : runningRoundTotal >= 70 ? '#059669' : 'var(--accent-amber-dark)',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {runningRoundTotal}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  / 100 PTS
                </span>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div style={{ width: '100%', height: '8px', background: '#F5F2EB', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, Math.max(0, runningRoundTotal))}%`,
                  background: runningRoundTotal > 100 ? '#DC2626' : runningRoundTotal >= 70 ? '#059669' : 'var(--accent-amber-dark)',
                  borderRadius: '999px',
                  transition: 'width 0.3s ease, background 0.3s ease',
                }}
              />
            </div>

            {runningRoundTotal > 100 && (
              <div style={{ color: '#DC2626', fontSize: '12.5px', fontWeight: 600, fontFamily: 'var(--font-sans)' }}>
                ⚠️ Total score exceeds 100 maximum points limit. Please adjust criteria before locking.
              </div>
            )}
          </div>

          {/* Mentor Feedback & Observations Card */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '22px 26px',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '18px' }}>💬</span>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Mentor Feedback & Technical Observations
                  </span>
                  {isLocked && (
                    <span
                      style={{
                        background: '#ECFDF5',
                        color: '#059669',
                        border: '1px solid #A7F3D0',
                        borderRadius: '999px',
                        padding: '2px 8px',
                        fontSize: '11px',
                        fontWeight: 600,
                      }}
                    >
                      🔒 Locked Feedback
                    </span>
                  )}
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#57534E', margin: '4px 0 0 0', lineHeight: 1.5 }}>
                  Write constructive technical feedback, architectural observations, code quality reviews, and actionable guidance for the team.
                </p>
              </div>

              <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: 'var(--text-muted)' }}>
                {notes.length} characters
              </div>
            </div>

            {/* Quick Suggestions (clickable tags) */}
            {!isLocked && isRoundActive && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', marginRight: '2px' }}>
                  Quick Suggestions:
                </span>
                {[
                  'Strong system architecture & clean schemas.',
                  'Solid Git workflow with frequent commits.',
                  'Good API wiring; add robust error handling.',
                  'Needs defensive edge-case handling.',
                  'UI polish and responsiveness look great.',
                  'Focus on completing core MVP flows next.',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setNotes((prev) => {
                        const trimmed = prev.trim();
                        return trimmed ? `${trimmed} ${tag}` : tag;
                      });
                    }}
                    style={{
                      background: '#FAF8F5',
                      border: '1px solid var(--border)',
                      borderRadius: '6px',
                      padding: '4px 9px',
                      fontSize: '11.5px',
                      color: '#44403C',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-sans)',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--accent-amber-dark)';
                      e.currentTarget.style.color = 'var(--accent-amber-dark)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.color = '#44403C';
                    }}
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            )}

            {/* Textarea */}
            <textarea
              id="mentor-notes"
              rows={4}
              placeholder="Provide constructive technical notes, architectural feedback, code quality highlights, and guidance for this team..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isLocked || !isRoundActive}
              style={{
                width: '100%',
                minHeight: '120px',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '1.5px solid var(--border)',
                background: isLocked ? '#FAF8F5' : '#FFFFFF',
                fontFamily: 'var(--font-sans)',
                fontSize: '13.5px',
                color: 'var(--text-primary)',
                lineHeight: 1.6,
                boxSizing: 'border-box',
                outline: 'none',
                resize: 'vertical',
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--accent-amber-dark)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
            />

            {isLocked && activeRoundData?.evaluatedBy && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  color: '#57534E',
                  padding: '8px 12px',
                  background: '#FAF8F5',
                  borderRadius: '6px',
                  border: '1px solid #EAE5DC',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <span>Evaluated & submitted by:</span>
                <strong style={{ color: '#1C1917' }}>{activeRoundData.evaluatedBy.mentorName}</strong>
                {activeRoundData.evaluatedBy.mentorId && (
                  <span style={{ color: 'var(--text-muted)' }}>({activeRoundData.evaluatedBy.mentorId})</span>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {!isLocked && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '14px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={savingDraft || !isRoundActive}
                style={{
                  padding: '12px 24px',
                  background: '#FFFFFF',
                  border: '1.5px solid var(--border)',
                  color: !isRoundActive ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  fontWeight: 600,
                  borderRadius: '8px',
                  cursor: savingDraft || !isRoundActive ? 'not-allowed' : 'pointer',
                  opacity: !isRoundActive ? 0.6 : 1,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (isRoundActive && !savingDraft) e.currentTarget.style.borderColor = 'var(--border-strong)';
                }}
                onMouseLeave={(e) => {
                  if (isRoundActive && !savingDraft) e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                {savingDraft ? 'Saving Draft...' : !isRoundActive ? `Round 0${activeRound} Closed` : 'Save Draft Scores'}
              </button>

              <button
                type="button"
                onClick={() => setShowConfirmLock(true)}
                disabled={savingDraft || lockingRound || !isRoundActive || runningRoundTotal > 100}
                style={{
                  padding: '12px 26px',
                  background: !isRoundActive || runningRoundTotal > 100 ? '#4B5563' : 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: savingDraft || lockingRound || !isRoundActive || runningRoundTotal > 100 ? 'not-allowed' : 'pointer',
                  opacity: !isRoundActive || runningRoundTotal > 100 ? 0.6 : 1,
                  boxShadow: '0 2px 8px rgba(180, 83, 9, 0.25)',
                  transition: 'all 0.15s ease',
                }}
              >
                {!isRoundActive ? `Round 0${activeRound} Closed` : `Lock Round 0${activeRound} Scores →`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmLock && (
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
              borderRadius: '16px',
              border: '1px solid var(--border)',
              padding: '28px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', fontWeight: 700, color: 'var(--accent-amber-dark)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Official Permanent Score Lock
            </div>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px 0' }}>
              Lock Round 0{activeRound} Score ({runningRoundTotal} pts)?
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '24px' }}>
              Locking is irreversible by mentors. Once committed, this score and your feedback are posted to the live leaderboard and cannot be modified without administrative authorization.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowConfirmLock(false)}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  padding: '10px 18px',
                  background: '#FFFFFF',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLockRound}
                disabled={lockingRound}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '13px',
                  fontWeight: 700,
                  padding: '10px 22px',
                  background: 'var(--accent-amber-dark)',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: lockingRound ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 6px rgba(180, 83, 9, 0.25)',
                }}
              >
                {lockingRound ? 'Locking...' : 'Confirm & Permanently Lock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
