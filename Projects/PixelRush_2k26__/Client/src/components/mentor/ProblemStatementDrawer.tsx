import React, { useState, useEffect } from 'react';
import { useMentorAuth } from '../../context/MentorAuthContext';
import { getApiUrl, type ProblemStatementItem } from '../../services/api';

export const ProblemStatementDrawer: React.FC = () => {
  const { isDrawerOpen, closeDrawer } = useMentorAuth();
  const [statements, setStatements] = useState<ProblemStatementItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTrack, setSelectedTrack] = useState<string>('ALL');

  useEffect(() => {
    if (isDrawerOpen && statements.length === 0) {
      setLoading(true);
      fetch(getApiUrl('/api/problem-statements'))
        .then((res) => res.json())
        .then((data) => {
          if (data && data.statements) {
            setStatements(data.statements);
          }
        })
        .catch((err) => console.error('Failed to load problem statements:', err))
        .finally(() => setLoading(false));
    }
  }, [isDrawerOpen, statements.length]);

  const tracks = ['ALL', ...Array.from(new Set(statements.map((s) => s.track).filter(Boolean)))];

  const filteredStatements = statements.filter((st) => {
    const matchesTrack = selectedTrack === 'ALL' || st.track === selectedTrack;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      st.title.toLowerCase().includes(q) ||
      st.problemId.toLowerCase().includes(q) ||
      st.description.toLowerCase().includes(q) ||
      (st.specs && st.specs.some((spec) => spec.toLowerCase().includes(q)));
    return matchesTrack && matchesQuery;
  });

  if (!isDrawerOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(18, 18, 21, 0.6)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Drawer Panel */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '560px',
          height: '100vh',
          background: '#FAF8F5',
          borderLeft: '1px solid var(--border-strong)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1,
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#FFFFFF',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                color: 'var(--accent-amber-dark)',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              Reference Directory
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: '4px 0 0 0',
              }}
            >
              Problem Statements
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '12px',
              padding: '6px 14px',
              background: '#FFFFFF',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontWeight: 500,
              boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
            }}
          >
            Close [ESC]
          </button>
        </div>

        {/* Filter controls */}
        <div
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            background: '#FAF8F5',
          }}
        >
          {/* Search box */}
          <div>
            <input
              type="text"
              placeholder="Search ID, title, specs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                fontSize: '13px',
                padding: '10px 14px',
                background: '#FFFFFF',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                color: 'var(--text-primary)',
                outline: 'none',
                fontFamily: 'var(--font-sans)',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Track selector boxes */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {tracks.map((tr) => {
              const active = selectedTrack === tr;
              return (
                <button
                  key={tr}
                  type="button"
                  onClick={() => setSelectedTrack(tr)}
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: active ? '1px solid #18181B' : '1px solid var(--border)',
                    background: active ? '#18181B' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#4A4742',
                    cursor: 'pointer',
                    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.12)' : '0 1px 2px rgba(0,0,0,0.02)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Statements List - Distinct Cards Box Container */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px 24px',
            background: '#FAF8F5',
          }}
        >
          {loading ? (
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>
              Loading problem specifications...
            </div>
          ) : filteredStatements.length === 0 ? (
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0', background: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--border)' }}>
              No matching problem statements found.
            </div>
          ) : (
            filteredStatements.map((st, idx) => (
              <div
                key={st.problemId}
                style={{
                  padding: '20px',
                  marginBottom: '16px',
                  background: '#FFFFFF',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                {/* Header & Badges */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: 'var(--accent-cyan)',
                        background: 'rgba(2, 132, 199, 0.08)',
                        border: '1px solid rgba(2, 132, 199, 0.25)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {st.problemId}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--accent-amber-dark)',
                      background: 'rgba(217, 119, 6, 0.08)',
                      border: '1px solid rgba(217, 119, 6, 0.25)',
                      padding: '2px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    {st.track}
                  </span>
                </div>

                {/* Title */}
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  {st.title}
                </h3>

                {/* Description */}
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {st.description}
                </p>

                {/* Specs Box */}
                {st.specs && st.specs.length > 0 && (
                  <div
                    style={{
                      background: '#FAF8F5',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '10.5px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Requirements:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {st.specs.map((spec, sIdx) => (
                        <li key={sIdx} style={{ marginBottom: '3px' }}>{spec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Deliverables Box */}
                {st.deliverables && st.deliverables.length > 0 && (
                  <div
                    style={{
                      background: '#FAF8F5',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '10.5px', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Deliverables:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {st.deliverables.map((deliv, dIdx) => (
                        <li key={dIdx} style={{ marginBottom: '3px' }}>{deliv}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
