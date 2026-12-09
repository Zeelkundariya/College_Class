import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import type { AdminProblemStatement } from '../../services/adminApi';

export const AdminProblemStatements: React.FC = () => {
  const [statements, setStatements] = useState<AdminProblemStatement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newId, setNewId] = useState<string>('');
  const [newTitle, setNewTitle] = useState<string>('');
  const [newTrack, setNewTrack] = useState<string>('Design Systems');
  const [newDesc, setNewDesc] = useState<string>('');
  const [newRequirements, setNewRequirements] = useState<string[]>([]);
  const [newRequirementsInput, setNewRequirementsInput] = useState<string>('');
  const [newDeliverables, setNewDeliverables] = useState<string[]>([]);
  const [newDeliverablesInput, setNewDeliverablesInput] = useState<string>('');
  const [newResources, setNewResources] = useState<string[]>([]);
  const [newResourcesInput, setNewResourcesInput] = useState<string>('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newStatus, setNewStatus] = useState<'Draft' | 'Active'>('Draft');
  const [creating, setCreating] = useState<boolean>(false);

  // Track options for UI/UX + frontend hackathon
  const trackOptions = [
    'Design Systems',
    'DevTools',
    'Micro-Interactions',
    'E-commerce UI',
    'Dashboard/Data Viz',
    'Mobile App UI',
    'Developer Experience',
    'Accessibility & Inclusion',
  ];

  // PDF Upload Modal for Existing Problem
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);

  const loadStatements = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getProblemStatements();
      setStatements(res.statements);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch problem statements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatements();
  }, []);

  const handleToggleLock = async (problemId: string) => {
    try {
      const res = await adminApi.toggleProblemLock(problemId);
      setStatements((prev) =>
        prev.map((s) => (s.problemId === problemId ? { ...s, isLocked: res.isLocked } : s))
      );
      setActionSuccess(`Problem ${problemId} ${res.isLocked ? 'locked' : 'unlocked'}.`);
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to toggle lock status.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId.trim() || !newTitle.trim() || !newTrack.trim() || !newDesc.trim()) {
      setError('Problem ID, title, track, and description are required.');
      return;
    }

    try {
      setCreating(true);
      setError('');
      const res = await adminApi.createProblemStatement({
        problemId: newId.trim().toUpperCase(),
        title: newTitle.trim(),
        track: newTrack.trim(),
        category: newTrack.trim(),
        description: newDesc.trim(),
        specs: newRequirements,
        deliverables: newDeliverables,
        tags: [newTrack].filter(Boolean),
        isLocked: newStatus === 'Draft',
      });

      // If PDF file was selected during creation, upload it right away
      if (newFile) {
        try {
          await adminApi.uploadProblemPdf(res.statement.problemId, newFile);
        } catch {
          // Problem created, PDF upload failed silent/toast
        }
      }

      setShowCreateModal(false);
      setNewId('');
      setNewTitle('');
      setNewTrack('Design Systems');
      setNewDesc('');
      setNewRequirements([]);
      setNewRequirementsInput('');
      setNewDeliverables([]);
      setNewDeliverablesInput('');
      setNewResources([]);
      setNewResourcesInput('');
      setNewFile(null);
      setNewStatus('Draft');
      setActionSuccess('Problem statement published successfully.');
      setTimeout(() => setActionSuccess(''), 4000);
      loadStatements();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create problem statement.');
    } finally {
      setCreating(false);
    }
  };

  const handleUploadPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTargetId || !selectedFile) {
      setError('Please select a PDF file.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      await adminApi.uploadProblemPdf(uploadTargetId, selectedFile);
      setActionSuccess(`PDF attached to ${uploadTargetId}.`);
      setUploadTargetId(null);
      setSelectedFile(null);
      setTimeout(() => setActionSuccess(''), 4000);
      loadStatements();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to upload PDF.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#EA580C', letterSpacing: '0.08em', marginBottom: '6px' }}>
          02 // CHALLENGE SPECIFICATION VAULT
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
              Problem Statements
            </h1>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#78716C' }}>
              Publish challenge tracks, manage specifications, upload official PDF briefs, and inspect team selection rates.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: '#EA580C',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 2px 8px rgba(234, 88, 12, 0.25)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            + Add Problem Statement
          </button>
        </div>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div style={{ padding: '12px 16px', background: '#F0FDF4', borderLeft: '4px solid #16A34A', color: '#166534', fontSize: '13px', borderRadius: '6px', marginBottom: '20px' }}>
          ✓ {actionSuccess}
        </div>
      )}
      {error && (
        <div style={{ padding: '12px 16px', background: '#FEF2F2', borderLeft: '4px solid #DC2626', color: '#991B1B', fontSize: '13px', borderRadius: '6px', marginBottom: '20px' }}>
          ✗ {error}
        </div>
      )}

      {/* Problem Statements Card Grid */}
      {loading ? (
        <div style={{ padding: '60px 0', textAlign: 'center', fontFamily: 'var(--font-mono)', color: '#78716C' }}>
          [SYNCHRONIZING PROBLEM SPECIFICATIONS...]
        </div>
      ) : statements.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#78716C', background: '#FFFFFF', borderRadius: '16px', border: '1px solid #EAE5DC' }}>
          No problem statements published yet. Click "+ Add Problem Statement" to create the first one.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '24px',
          }}
        >
          {statements.map((s) => (
            <div
              key={s.problemId}
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: s.isLocked ? '1px solid #E5E7EB' : '1px solid #EAE5DC',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                opacity: s.isLocked ? 0.75 : 1,
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.02)';
              }}
            >
              <div>
                {/* Top Badges */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        background: '#FAF7F2',
                        border: '1px solid #E5E0D8',
                        color: '#1C1917',
                      }}
                    >
                      {s.problemId}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '6px',
                        background: '#FFF3E8',
                        color: '#C2410C',
                      }}
                    >
                      {s.category || 'General'}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: '10.5px',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: s.isLocked ? '#FEE2E2' : '#DCFCE7',
                      color: s.isLocked ? '#DC2626' : '#166534',
                    }}
                  >
                    {s.isLocked ? 'LOCKED' : 'AVAILABLE'}
                  </span>
                </div>

                {/* Title */}
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 700, color: '#1C1917', lineHeight: 1.3 }}>
                  {s.title}
                </h3>

                {/* Track */}
                <div style={{ fontSize: '12px', color: '#78716C', marginBottom: '14px' }}>
                  Track: <strong style={{ color: '#44403C' }}>{s.track}</strong>
                </div>

                {/* Description */}
                <p style={{ fontSize: '13px', color: '#57534E', lineHeight: 1.55, margin: '0 0 16px 0' }}>
                  {s.description}
                </p>

                {/* PDF Attachment Box */}
                <div
                  style={{
                    background: '#FAF7F2',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    border: '1px solid #EAE5DC',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span style={{ fontSize: '20px' }}>📄</span>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#1C1917',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {s.pdfAttachment ? s.pdfAttachment.originalName : 'No PDF specification attached'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#8C827A' }}>
                          {s.pdfAttachment ? `${Math.round(s.pdfAttachment.size / 1024)} KB • Verified PDF` : 'Upload official briefing document'}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                      {s.pdfAttachment && (
                        <a
                          href={s.pdfAttachment.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: '4px 8px',
                            borderRadius: '6px',
                            background: '#FFFFFF',
                            border: '1px solid #D6D3D1',
                            fontSize: '11px',
                            fontWeight: 600,
                            color: '#2563EB',
                            textDecoration: 'none',
                          }}
                        >
                          View ↗
                        </a>
                      )}
                      <button
                        onClick={() => {
                          setUploadTargetId(s.problemId);
                          setSelectedFile(null);
                        }}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          background: '#FFFFFF',
                          border: '1px solid #D6D3D1',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#EA580C',
                          cursor: 'pointer',
                        }}
                      >
                        {s.pdfAttachment ? 'Replace' : 'Upload'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Teams Count & Lock Switch */}
              <div
                style={{
                  paddingTop: '14px',
                  borderTop: '1px solid #F5F2EB',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontSize: '12px', color: '#78716C', fontFamily: 'var(--font-mono)' }}>
                  <strong>{s.teamCount || 0}</strong> teams selected
                </div>

                <button
                  onClick={() => handleToggleLock(s.problemId)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #D6D3D1',
                    background: s.isLocked ? '#DCFCE7' : '#FAF7F2',
                    color: s.isLocked ? '#166534' : '#57534E',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {s.isLocked ? 'Unlock Problem' : 'Lock Selection'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Problem Statement Modal */}
      {showCreateModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#FAF8F5',
              border: '1px solid #D8D2C4',
              borderRadius: '2px',
              padding: '28px',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1C1917', fontFamily: 'var(--font-mono)' }}>
                Create Problem Statement
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#6D6964', padding: '4px', fontSize: '20px', lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* 1. Problem ID */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                    Problem ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="PS-01"
                    value={newId}
                    onChange={(e) => setNewId(e.target.value.toUpperCase())}
                    className="spec-input"
                    style={{ width: '100%', fontSize: '13px', fontFamily: 'var(--font-mono)' }}
                  />
                </div>

                {/* 2. Problem Title */}
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                    Problem Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Decentralized Carbon Credit Verification Protocol"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="spec-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* 3. Track / Category (single dropdown) */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Track / Category *
                </label>
                <select
                  value={newTrack}
                  onChange={(e) => setNewTrack(e.target.value)}
                  className="spec-input"
                  style={{ width: '100%', fontSize: '13px', padding: '8px 0', background: 'transparent', borderRadius: 0, border: 'none', borderBottom: '1px solid #D8D2C4', color: '#1C1917', appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236D6964' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0 center' }}
                >
                  {trackOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* 4. Description */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain the background, core friction points, and objective for participants..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="spec-textarea"
                  style={{ width: '100%', fontSize: '13px', minHeight: '80px' }}
                />
              </div>

              {/* 5. Requirements (tag-input) */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Requirements (Press Enter to add)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {newRequirements.map((req, idx) => (
                      <span key={idx} style={{ fontSize: '12px', color: '#44403C', padding: '4px 8px 4px 0', borderBottom: '1px solid #D8D2C4', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-sans)' }}>
                        {req}
                        <button
                          type="button"
                          onClick={() => setNewRequirements(newRequirements.filter((_, i) => i !== idx))}
                          style={{ background: 'transparent', border: 'none', color: '#6D6964', cursor: 'pointer', padding: '0', lineHeight: 1, fontSize: '14px' }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={newRequirementsInput}
                    onChange={(e) => setNewRequirementsInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newRequirementsInput.trim()) {
                        e.preventDefault();
                        setNewRequirements([...newRequirements, newRequirementsInput.trim()]);
                        setNewRequirementsInput('');
                      }
                    }}
                    placeholder="Type a requirement and press Enter..."
                    className="spec-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* 6. Deliverables Required (tag-input) */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Deliverables Required (Press Enter to add)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {newDeliverables.map((del, idx) => (
                      <span key={idx} style={{ fontSize: '12px', color: '#44403C', padding: '4px 8px 4px 0', borderBottom: '1px solid #D8D2C4', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-sans)' }}>
                        {del}
                        <button
                          type="button"
                          onClick={() => setNewDeliverables(newDeliverables.filter((_, i) => i !== idx))}
                          style={{ background: 'transparent', border: 'none', color: '#6D6964', cursor: 'pointer', padding: '0', lineHeight: 1, fontSize: '14px' }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={newDeliverablesInput}
                    onChange={(e) => setNewDeliverablesInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newDeliverablesInput.trim()) {
                        e.preventDefault();
                        setNewDeliverables([...newDeliverables, newDeliverablesInput.trim()]);
                        setNewDeliverablesInput('');
                      }
                    }}
                    placeholder="Type a deliverable and press Enter..."
                    className="spec-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* 7. Upload Statement PDF (Optional) */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Upload Statement PDF (Optional, Max 5MB)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {newFile ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #D8D2C4' }}>
                      <span style={{ fontSize: '13px', color: '#1C1917', fontFamily: 'var(--font-mono)' }}>{newFile.name}</span>
                      <button
                        type="button"
                        onClick={() => setNewFile(null)}
                        style={{ background: 'transparent', border: 'none', color: '#6D6964', cursor: 'pointer', padding: '0', fontSize: '14px' }}
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setNewFile(e.target.files?.[0] || null)}
                      style={{ padding: '8px 0', borderBottom: '1px solid #D8D2C4', background: 'transparent', color: '#44403C', fontSize: '13px', cursor: 'pointer' }}
                    />
                  )}
                  <p style={{ fontSize: '11px', color: '#8C827A', margin: 0, fontFamily: 'var(--font-sans)' }}>
                    Supplementary attachment only. Structured fields above carry the real spec. Max 5MB. Magic-byte validated.
                  </p>
                </div>
              </div>

              {/* 8. Release Status */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Release Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as 'Draft' | 'Active')}
                  className="spec-input"
                  style={{ width: '100%', fontSize: '13px', padding: '8px 0', background: 'transparent', borderRadius: 0, border: 'none', borderBottom: '1px solid #D8D2C4', color: '#1C1917', appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236D6964' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0 center' }}
                >
                  <option value="Draft">Draft — Hidden from teams (prep ahead)</option>
                  <option value="Active">Active — Visible when global "Problem Statements Released" gate is on</option>
                </select>
              </div>

              {/* 9. Resources Link URLs (tag-input) */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#6D6964', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px', fontFamily: 'var(--font-sans)' }}>
                  Resources Link URLs (Press Enter to add)
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {newResources.map((url, idx) => (
                      <span key={idx} style={{ fontSize: '12px', color: '#44403C', padding: '4px 8px 4px 0', borderBottom: '1px solid #D8D2C4', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-sans)' }}>
                        {url}
                        <button
                          type="button"
                          onClick={() => setNewResources(newResources.filter((_, i) => i !== idx))}
                          style={{ background: 'transparent', border: 'none', color: '#6D6964', cursor: 'pointer', padding: '0', lineHeight: 1, fontSize: '14px' }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    type="url"
                    value={newResourcesInput}
                    onChange={(e) => setNewResourcesInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newResourcesInput.trim()) {
                        e.preventDefault();
                        setNewResources([...newResources, newResourcesInput.trim()]);
                        setNewResourcesInput('');
                      }
                    }}
                    placeholder="https://example.com/api-docs (press Enter)"
                    className="spec-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '2px',
                    border: '1px solid #D8D2C4',
                    background: 'transparent',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#44403C',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  style={{
                    padding: '9px 20px',
                    borderRadius: '2px',
                    border: 'none',
                    background: '#D97706',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: creating ? 'not-allowed' : 'pointer',
                    opacity: creating ? 0.6 : 1,
                  }}
                >
                  {creating ? 'Publishing...' : 'Publish Statement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload PDF Modal */}
      {uploadTargetId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '24px', maxWidth: '440px', width: '100%', border: '1px solid #EAE5DC' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#1C1917' }}>
              Attach PDF Brief for {uploadTargetId}
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#78716C' }}>
              Upload the official document. Files are validated for binary magic bytes (%PDF- signature) before storage.
            </p>

            <form onSubmit={handleUploadPdf}>
              <input
                type="file"
                required
                accept="application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #D6D3D1', fontSize: '12.5px', marginBottom: '16px' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setUploadTargetId(null)}
                  style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #D6D3D1', background: '#FFFFFF', fontSize: '12px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#EA580C', color: '#FFFFFF', fontSize: '12px', fontWeight: 600, cursor: uploading ? 'not-allowed' : 'pointer' }}
                >
                  {uploading ? 'Verifying & Uploading...' : 'Upload PDF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
