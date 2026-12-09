import React from 'react';
import { Countdown } from './Countdown';
import { EventTimeline } from './EventTimeline';
import { RulesCardGrid } from './RulesCardGrid';
import { FAQ } from './FAQ';
import { Footer } from './Footer';

export const Sections: React.FC = () => {
  return (
    <main style={{ position: 'relative', zIndex: 10, background: 'var(--bg)' }}>
      {/* 1. ABOUT PIXELRUSH SECTION */}
      <section
        id="about"
        style={{
          padding: '130px 0 140px',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {/* Left Column: Heading and Body Copy */}
            <div>
              <h2
                style={{
                  fontSize: 'clamp(28px, 4vw, 42px)',
                  lineHeight: 1.15,
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  marginBottom: '24px',
                  letterSpacing: '-0.03em',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                About PixelRush
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <p
                  style={{
                    fontSize: '16px',
                    lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                  }}
                >
                  PixelRush is CodingGita's UI/UX and frontend build hackathon — a test of whether a
                  design actually survives the jump from Figma into real, working code.
                </p>

                <p
                  style={{
                    fontSize: '16px',
                    lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Every team designs first, builds second. The hackathon is structured specifically
                  to prevent skipping straight to code — because a good interface is a design decision
                  before it's ever a div.
                </p>

                <p
                  style={{
                    fontSize: '16px',
                    lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Mandatory for every CodingGita student, working in teams of 4.
                </p>
              </div>
            </div>

            {/* Right Column: Visual Graphic (Figma Design to Code Reality) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                paddingLeft: 'clamp(0px, 3vw, 24px)',
              }}
            >
              <picture style={{ display: 'block', width: '100%', textAlign: 'center' }}>
                <source media="(max-width: 768px)" srcSet="/mobile.png" />
                <img
                  src="/desktop.png"
                  alt="From Design to Reality: Figma to Working Code"
                  className="about-jump-image"
                  loading="lazy"
                  style={{
                    width: '100%',
                    maxWidth: '580px',
                    height: 'auto',
                    objectFit: 'contain',
                    display: 'inline-block',
                    filter: 'drop-shadow(0 14px 36px rgba(0, 0, 0, 0.06))',
                    transition: 'transform 0.3s ease',
                  }}
                />
              </picture>
            </div>
          </div>
        </div>
      </section>

      {/* 2. REAL LIVE COUNTDOWN SECTION */}
      <Countdown />

      {/* 3. CHRONOLOGICAL EVENT TIMELINE */}
      <EventTimeline />

      {/* FINAL PRESENTATION & PODIUM (PREMIUM OBSIDIAN CARDS) */}
      <section
        id="presentation"
        style={{
          padding: '130px 0 140px',
          background: 'transparent',
          borderBottom: '1px solid var(--border)',
          position: 'relative',
        }}
      >
        <div className="container">
          <div style={{ maxWidth: '680px', marginBottom: '48px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--accent-amber)',
                letterSpacing: '0.1em',
                fontWeight: 700,
                marginBottom: '12px',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  background: 'var(--accent-amber)',
                  display: 'inline-block',
                  borderRadius: '1px',
                  boxShadow: '0 0 8px var(--accent-amber)',
                }}
              />
              04 / FINAL STAGE // JUDGING & AWARDS
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                lineHeight: 1.2,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
              }}
            >
              Final Presentation & Results
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '15px',
                lineHeight: 1.65,
                color: 'var(--text-muted)',
                marginTop: '12px',
              }}
            >
              Following Round 3 evaluations, shortlisted finalist teams pitch and present live on
              stage to the jury panel for podium placement.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '28px',
            }}
          >
            {/* 1st Winner — Gold / Champion Podium Card */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(255, 170, 0, 0.08) 0%, rgba(18, 20, 28, 0.95) 100%)',
                border: '1px solid rgba(255, 170, 0, 0.35)',
                borderTop: '3px solid #FFAA00',
                borderRadius: '6px',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 24px rgba(255, 170, 0, 0.08)',
                position: 'relative',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#FFAA00',
                    letterSpacing: '0.08em',
                    background: 'rgba(255, 170, 0, 0.12)',
                    border: '1px solid rgba(255, 170, 0, 0.25)',
                    padding: '4px 10px',
                    borderRadius: '3px',
                    marginBottom: '16px',
                  }}
                >
                  <span>👑</span>
                  <span>RANK 01 // CHAMPION</span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '26px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: '12px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  1st Winner
                </h3>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', lineHeight: 1.6, color: '#CBD5E1' }}>
                  Highest cumulative score across Figma design architecture, code fidelity,
                  responsive implementation, and stage demonstration.
                </p>
              </div>
              <div
                style={{
                  marginTop: '28px',
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(255, 170, 0, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: '#FFAA00',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                <span>PODIUM GOLD AWARD</span>
                <span>🏆</span>
              </div>
            </div>

            {/* 2nd Runner-Up — Diamond / Silver Podium Card */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(85, 255, 255, 0.06) 0%, rgba(18, 20, 28, 0.95) 100%)',
                border: '1px solid rgba(85, 255, 255, 0.3)',
                borderTop: '3px solid #55FFFF',
                borderRadius: '6px',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 24px rgba(85, 255, 255, 0.06)',
                position: 'relative',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#55FFFF',
                    letterSpacing: '0.08em',
                    background: 'rgba(85, 255, 255, 0.1)',
                    border: '1px solid rgba(85, 255, 255, 0.25)',
                    padding: '4px 10px',
                    borderRadius: '3px',
                    marginBottom: '16px',
                  }}
                >
                  <span>🥈</span>
                  <span>RANK 02 // RUNNER-UP</span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '26px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: '12px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  2nd Runner-Up
                </h3>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', lineHeight: 1.6, color: '#CBD5E1' }}>
                  Excellence in visual consistency, technical cleanliness, and thoughtful design-to-code
                  execution throughout all stages.
                </p>
              </div>
              <div
                style={{
                  marginTop: '28px',
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(85, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: '#55FFFF',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                <span>PODIUM SILVER AWARD</span>
                <span>💎</span>
              </div>
            </div>

            {/* 3rd Second Runner-Up — Copper / Bronze Podium Card */}
            <div
              style={{
                background: 'linear-gradient(180deg, rgba(249, 115, 22, 0.06) 0%, rgba(18, 20, 28, 0.95) 100%)',
                border: '1px solid rgba(249, 115, 22, 0.3)',
                borderTop: '3px solid #F97316',
                borderRadius: '6px',
                padding: '28px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 24px rgba(249, 115, 22, 0.06)',
                position: 'relative',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#F97316',
                    letterSpacing: '0.08em',
                    background: 'rgba(249, 115, 22, 0.1)',
                    border: '1px solid rgba(249, 115, 22, 0.25)',
                    padding: '4px 10px',
                    borderRadius: '3px',
                    marginBottom: '16px',
                  }}
                >
                  <span>🥉</span>
                  <span>RANK 03 // 2ND RUNNER-UP</span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '26px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginBottom: '12px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  3rd Second Runner-Up
                </h3>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', lineHeight: 1.6, color: '#CBD5E1' }}>
                  Recognized for problem formulation, strong prototype mechanics, and collaborative
                  presentation delivery.
                </p>
              </div>
              <div
                style={{
                  marginTop: '28px',
                  paddingTop: '14px',
                  borderTop: '1px solid rgba(249, 115, 22, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: '#F97316',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                <span>PODIUM BRONZE AWARD</span>
                <span>🥉</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. RULES — CARD GRID */}
      <RulesCardGrid />

      {/* 8. FAQ ACCORDION */}
      <FAQ />

      {/* 9. FOOTER */}
      <Footer />
    </main>
  );
};
