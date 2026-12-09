import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const TermsPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Fixed Navbar (always visible on /terms page) */}
      <Navbar isVisible={true} />

      <main
        style={{
          paddingTop: 'calc(var(--nav-height) + 48px)',
          paddingBottom: '80px',
        }}
      >
        <div className="container" style={{ maxWidth: '840px' }}>
          {/* Back link */}
          <div style={{ marginBottom: '28px' }}>
            <Link
              to="/"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                color: 'var(--accent-amber-dark)',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              ← Back to PixelRush
            </Link>
          </div>

          {/* Page Heading */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '20px', marginBottom: '32px' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: 'var(--text-muted)',
                letterSpacing: '0.08em',
                marginBottom: '8px',
              }}
            >
              LEGAL & OPERATIONAL FRAMEWORK // CODINGGITA
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(28px, 4.5vw, 42px)',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                lineHeight: 1.2,
              }}
            >
              Terms & Conditions
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              Effective Date: 05 October 2026 · Official Competition Governance
            </p>
          </div>

          {/* Legal Notice Callout */}
          <div
            style={{
              background: 'var(--warning-bg)',
              borderLeft: '4px solid var(--accent-amber)',
              borderTop: '1px solid var(--border)',
              borderRight: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
              padding: '14px 18px',
              marginBottom: '36px',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--text-primary)',
              lineHeight: 1.5,
            }}
          >
            <strong>NOTE:</strong> The clauses below constitute the official rules and participation
            guidelines established for the PixelRush hackathon at CodingGita. All participants are
            bound by these terms upon roster submission.
          </div>

          {/* Terms Content Body */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '32px',
              fontFamily: 'var(--font-sans)',
              fontSize: '15px',
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
            }}
          >
            {/* Clause 1 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                1. Mandatory Student Participation
              </h2>
              <p>
                Participation in PixelRush is strictly compulsory for every student enrolled at CodingGita.
                The event represents an integral component of the frontend engineering and UI/UX design
                curriculum. Unexcused absence or failure to report on 05 October 2026 will result in
                academic non-compliance flags and disqualification from semester credentials.
              </p>
            </section>

            {/* Clause 2 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                2. Gating & Stack Compliance (Figma First)
              </h2>
              <p>
                Rounds 1 and 2 are strictly restricted to Figma wireframing, component architecture, and
                interactive prototypes. Writing HTML, CSS, scaffolding templates, or initializing code
                repositories prior to formal sign-off from designated mentors during Round 2 constitutes
                a serious violation and will invoke immediate review penalties.
              </p>
            </section>

            {/* Clause 4 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                3. Intellectual Property & Submission Ownership
              </h2>
              <p>
                Participants retain primary ownership of the original intellectual property conceived
                and developed during PixelRush. By submitting projects, participants grant CodingGita an
                irrevocable, non-exclusive license to publicly showcase, archive, and demonstrate the
                codebases and design prototypes for educational and institutional promotional purposes.
              </p>
            </section>

            {/* Clause 5 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                4. Code of Conduct & Grounds for Disqualification
              </h2>
              <p>
                All participants must maintain the highest standards of integrity, professional courtesy,
                and mutual respect. Plagiarism, copying uncredited external templates, employing pre-built
                commercial themes, unauthorized external assistance, or disruptive behavior will result
                in immediate disqualification without right of appeal.
              </p>
            </section>

            {/* Clause 6 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                5. Hackathon Committee Authority & Finality
              </h2>
              <p>
                The CodingGita Hackathon Committee and designated jury members hold absolute and final
                jurisdiction over all scoring outcomes, rubric weightings, dispute adjudications, and
                podium award determinations. Decisions rendered by the committee are conclusive and
                binding.
              </p>
            </section>

            {/* Clause 7 */}
            <section>
              <h2
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  marginBottom: '10px',
                }}
              >
                6. Limitation of Liability & Disputes
              </h2>
              <p>
                CodingGita and event organizers are not liable for any personal property loss, hardware
                malfunctions, or network outages experienced on participant machines during the competition.
                All disputes or rule inquiries must be lodged in writing with the Hackathon Committee at{' '}
                <a
                  href="mailto:hackathon@codinggita.com"
                  style={{ color: 'var(--accent-amber-dark)', textDecoration: 'underline' }}
                >
                  hackathon@codinggita.com
                </a>
                .
              </p>
            </section>
          </div>

          {/* Bottom Return Button */}
          <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
            <Link
              to="/"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                fontWeight: 600,
                background: 'var(--panel-dark)',
                color: '#FFFFFF',
                padding: '10px 20px',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              ← Return to Main Page
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
