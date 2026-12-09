import React from 'react';

interface StepData {
  step: string;
  time: string;
  day: string;
  title: string;
  desc: string;
  badge: string;
  badgeColor: string;
  badgeBg: string;
}

const STEPS: StepData[] = [
  {
    step: '01',
    time: '10:00 AM',
    day: 'DAY 01',
    title: 'Problem Release',
    desc: 'Unannounced briefs drop live. Teams analyze tracks & target user personas.',
    badge: 'BRIEFING DROP',
    badgeColor: '#55FFFF',
    badgeBg: 'rgba(85, 255, 255, 0.08)',
  },
  {
    step: '02',
    time: '12:00 PM',
    day: 'DAY 01',
    title: 'Lock Statement',
    desc: 'Commit to one problem. Define core user journeys, hierarchy & architecture.',
    badge: 'HARD COMMIT',
    badgeColor: '#FFAA00',
    badgeBg: 'rgba(255, 170, 0, 0.08)',
  },
  {
    step: '03',
    time: '1:30 PM',
    day: 'DAY 01',
    title: 'Design in Figma',
    desc: 'Hi-fi responsive artboards, tokens & interactive prototypes. Zero code allowed.',
    badge: 'FIGMA ONLY',
    badgeColor: '#FF5555',
    badgeBg: 'rgba(255, 85, 85, 0.1)',
  },
  {
    step: '04',
    time: '09:30 AM',
    day: 'DAY 02',
    title: 'Figma Review Gate',
    desc: 'Mentor sign-off required on design fidelity & states before any code is written.',
    badge: 'GATE CHECK',
    badgeColor: '#FFAA00',
    badgeBg: 'rgba(255, 170, 0, 0.08)',
  },
  {
    step: '05',
    time: 'POST-GATE',
    day: 'DAY 02',
    title: 'HTML + CSS Build',
    desc: 'Convert approved Figma to clean, responsive code. Zero shortcuts. Ship to live URL.',
    badge: 'CODE SPRINT',
    badgeColor: '#55FF55',
    badgeBg: 'rgba(85, 255, 85, 0.08)',
  },
];

export const ChallengeWorkflow: React.FC = () => {
  return (
    <section
      id="challenge"
      style={{
        padding: '110px 0 120px',
        backgroundColor: '#09090b',
        borderTop: '1px solid #1f1f23',
        borderBottom: '1px solid #1f1f23',
        position: 'relative',
      }}
      aria-label="The Challenge: Specification and Workflow"
    >
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span
            style={{
              fontFamily: 'var(--mc-font)',
              fontSize: '10px',
              color: '#FFAA00',
              letterSpacing: '0.12em',
              display: 'inline-block',
              marginBottom: '10px',
            }}
          >
            SPECIFICATION // WORKFLOW
          </span>
          <h2
            style={{
              fontFamily: 'var(--mc-font)',
              fontSize: 'clamp(24px, 3.5vw, 36px)',
              color: '#FFFFFF',
              margin: '0 0 12px 0',
              letterSpacing: '0.5px',
            }}
          >
            The Challenge
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '15px',
              color: '#A1A1AA',
              maxWidth: '520px',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Design first. Build second. Ship clean. Here's how it flows:
          </p>
        </div>

        {/* 5-Step Workflow Grid */}
        <div
          className="challenge-steps-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          {STEPS.map((s) => (
            <div
              key={s.step}
              style={{
                backgroundColor: '#121215',
                border: '1px solid #27272a',
                padding: '20px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                position: 'relative',
                transition: 'border-color 0.15s ease, transform 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#FFAA00';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#27272a';
                e.currentTarget.style.transform = 'none';
              }}
            >
              {/* Step Header: Number & Timing */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--mc-font)',
                      fontSize: '9.5px',
                      color: '#FFAA00',
                      backgroundColor: 'rgba(255, 170, 0, 0.1)',
                      border: '1px solid rgba(255, 170, 0, 0.25)',
                      padding: '2px 8px',
                    }}
                  >
                    STEP {s.step}
                  </span>

                  <span
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '11px',
                      color: '#71717A',
                      fontWeight: 600,
                    }}
                  >
                    {s.day} • {s.time}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: 'var(--mc-font)',
                    fontSize: '13.5px',
                    color: '#FFFFFF',
                    margin: '0 0 8px 0',
                    lineHeight: 1.35,
                  }}
                >
                  {s.title}
                </h3>

                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '13px',
                    lineHeight: 1.55,
                    color: '#A1A1AA',
                    margin: 0,
                  }}
                >
                  {s.desc}
                </p>
              </div>

              {/* Badge Tag */}
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    fontFamily: 'var(--mc-font)',
                    fontSize: '8px',
                    color: s.badgeColor,
                    backgroundColor: s.badgeBg,
                    border: `1px solid ${s.badgeColor}40`,
                    padding: '3px 8px',
                    letterSpacing: '0.5px',
                  }}
                >
                  {s.badge}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Outcome Ribbon */}
        <div
          style={{
            marginTop: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
          }}
        >
          <div style={{ width: '40px', borderTop: '1px solid #27272a' }} />
          <div
            style={{
              fontFamily: 'var(--mc-font)',
              fontSize: '10px',
              color: '#A1A1AA',
              backgroundColor: '#121215',
              border: '1px solid #27272a',
              padding: '6px 16px',
              letterSpacing: '0.06em',
            }}
          >
            SUBMIT → PRESENT → PODIUM
          </div>
          <div style={{ width: '40px', borderTop: '1px solid #27272a' }} />
        </div>
      </div>
    </section>
  );
};
