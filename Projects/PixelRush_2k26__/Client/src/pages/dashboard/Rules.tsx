import React from 'react';
import { RULES_DATA } from '../../data/rulesData';

export const Rules: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px', maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-amber-dark)', letterSpacing: '0.08em', marginBottom: '6px' }}>
          REGULATORY GUIDELINES // CODE OF CONDUCT
        </div>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(26px, 3.8vw, 36px)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
          Rules & Guidelines
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '6px' }}>
          Mandatory rules governing team formation, design restrictions, allowed tools, and attendance throughout PixelRush.
        </p>
      </div>

      {/* Numbered Architectural List - Boxless Ledger */}
      <div style={{ borderTop: '1px solid var(--border)' }}>
        {RULES_DATA.map((rule, idx) => (
          <div
            key={rule.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '60px 180px 1fr 140px',
              gap: '24px',
              padding: '28px 0',
              borderBottom: '1px solid var(--border)',
              alignItems: 'baseline',
            }}
            className="rules-ledger-row"
          >
            {/* Number */}
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--accent-amber-dark)',
              }}
            >
              0{idx + 1}
            </div>

            {/* Tag & Title */}
            <div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  color: 'var(--accent-amber-dark)',
                  letterSpacing: '0.06em',
                  fontWeight: 700,
                  display: 'block',
                }}
              >
                {rule.tag}
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '16px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.02em',
                  marginTop: '4px',
                }}
              >
                {rule.title}
              </h2>
            </div>

            {/* Explanation */}
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                margin: 0,
              }}
            >
              {rule.explanation}
            </p>

            {/* Article Code */}
            <div style={{ textAlign: 'right' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                }}
              >
                // {rule.id}
              </span>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .rules-ledger-row {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }
          .rules-ledger-row > div:last-child {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
};
