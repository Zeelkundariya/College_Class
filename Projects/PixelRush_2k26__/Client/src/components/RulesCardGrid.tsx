import React from 'react';
import { RULES_DATA } from '../data/rulesData';

export const RulesCardGrid: React.FC = () => {
  return (
    <section
      id="rules-cards"
      style={{
        padding: '130px 0 140px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg)',
      }}
    >
      <div id="rules" style={{ scrollMarginTop: 'calc(var(--nav-height) + 24px)' }} />
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '640px', marginBottom: '40px' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--accent-amber-dark)',
              letterSpacing: '0.08em',
              fontWeight: 700,
              marginBottom: '8px',
            }}
          >
            05 / GOVERNANCE // BINDING REGULATIONS
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(26px, 3.8vw, 38px)',
              fontWeight: 700,
              color: 'var(--text-primary)',
              letterSpacing: '-0.03em',
            }}
          >
            Important Rules & Guidelines
          </h2>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
            Every team and participant is strictly held to the five core competition regulations below.
          </p>
        </div>

        {/* Numbered Architectural Ledger List */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {RULES_DATA.map((rule, idx) => (
            <div
              key={rule.id}
              style={{
                borderTop: '1px solid var(--border)',
                padding: '24px 0',
                display: 'grid',
                gridTemplateColumns: 'clamp(60px, 8vw, 90px) 1fr',
                gap: '24px',
                alignItems: 'baseline',
              }}
            >
              {/* Number Stamp */}
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'clamp(20px, 3vw, 26px)',
                  fontWeight: 700,
                  color: 'var(--accent-amber-dark)',
                  lineHeight: 1,
                }}
              >
                0{idx + 1}
              </div>

              {/* Title & Explanation */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                  <h3
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '17px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      margin: 0,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {rule.title}
                  </h3>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      fontWeight: 700,
                      color: 'var(--accent-amber-dark)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    [{rule.tag}]
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '14px',
                    lineHeight: 1.6,
                    color: 'var(--text-secondary)',
                    margin: 0,
                    maxWidth: '820px',
                  }}
                >
                  {rule.explanation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

