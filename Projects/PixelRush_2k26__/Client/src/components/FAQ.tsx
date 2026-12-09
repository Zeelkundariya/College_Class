import React, { useState } from 'react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'Who can participate?',
    answer:
      'Participation is open to all registered students at CodingGita. Every participant must be part of an official 4-person team.',
  },
  {
    id: 'faq-2',
    question: 'Can I use AI tools?',
    answer:
      'You may use AI tools for ideation, brainstorming, and copy generation. However, all core design components in Figma and all frontend HTML and CSS markup must be authored by your team.',
  },
  {
    id: 'faq-3',
    question: 'Can I use existing libraries?',
    answer:
      'Pre-built template packages, component libraries, and website builders are strictly prohibited. Teams must build clean layouts using semantic HTML5 and vanilla CSS.',
  },
  {
    id: 'faq-4',
    question: 'Can beginners participate?',
    answer:
      'Yes, absolutely! PixelRush is designed for all skill levels. Dedicated mentors are actively stationed on the floor to guide and support your team throughout the event.',
  },
  {
    id: 'faq-5',
    question: 'How many members are allowed in a team?',
    answer:
      'Every team must strictly consist of exactly 4 members: 3 boys and 1 girl. This balanced team composition is mandatory.',
  },
  {
    id: 'faq-6',
    question: 'When are the results announced?',
    answer:
      'Winners will be officially declared on Day 2 (06 Oct 2026) at 06:30 PM following the live jury presentations and final code verification.',
  },
  {
    id: 'faq-7',
    question: 'Can we start coding before Round 2?',
    answer:
      'Strictly no. Round 1 and Round 2 are Figma-only design phases. Writing frontend code before receiving formal mentor review clearance will lead to immediate review penalties.',
  },
  {
    id: 'faq-8',
    question: 'Where do I get help during the hackathon?',
    answer:
      'Track mentors and the organizing committee are stationed across campus. You can also trigger an SOS mentor call directly from your student team dashboard.',
  },
];

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      style={{
        padding: '130px 0 140px',
        borderBottom: '1px solid var(--border)',
        background: 'transparent',
      }}
    >
      <div className="container">
        {/* Header - Centered */}
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 48px' }}>
          {/* Top Pill / Label */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-amber, #FFAA00)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '14px',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                background: 'var(--accent-amber, #FFAA00)',
                display: 'inline-block',
                borderRadius: '1px',
                boxShadow: '0 0 8px #FFAA00',
              }}
            />
            06 // INQUIRIES & SUPPORT
          </div>

          {/* Main Heading */}
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(28px, 4.2vw, 44px)',
              fontWeight: 800,
              color: 'var(--text-primary, #FFFFFF)',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              marginBottom: '12px',
            }}
          >
            Frequently Asked Questions
          </h2>

          {/* Subtitle */}
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '15.5px',
              color: 'var(--text-muted, #94A3B8)',
              lineHeight: 1.6,
              margin: '0 auto',
              maxWidth: '580px',
            }}
          >
            Got questions? We have compiled responses to common inquiries below.
          </p>
        </div>

        {/* FAQ Card Stack - Sleek Dark Obsidian Cards */}
        <div
          style={{
            maxWidth: '820px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {FAQ_DATA.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={item.id}
                style={{
                  background: isOpen
                    ? 'linear-gradient(180deg, rgba(255, 170, 0, 0.05) 0%, rgba(18, 20, 28, 0.95) 100%)'
                    : 'rgba(18, 20, 28, 0.85)',
                  borderRadius: '12px',
                  border: isOpen ? '1px solid rgba(255, 170, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow: isOpen
                    ? '0 8px 30px rgba(0, 0, 0, 0.45), 0 0 20px rgba(255, 170, 0, 0.08)'
                    : '0 4px 14px rgba(0, 0, 0, 0.25)',
                  overflow: 'hidden',
                  transition: 'all 0.25s ease',
                }}
              >
                {/* Question Trigger Row */}
                <button
                  type="button"
                  onClick={() => toggleItem(index)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '22px 28px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    outline: 'none',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '16px',
                      fontWeight: 600,
                      color: isOpen ? '#FFAA00' : '#FFFFFF',
                      letterSpacing: '-0.01em',
                      lineHeight: 1.4,
                      paddingRight: '16px',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    {item.question}
                  </span>

                  {/* Clean chevron icon with accent transition */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={isOpen ? '#FFAA00' : '#94A3B8'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.2s ease',
                      flexShrink: 0,
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {/* Answer Area */}
                {isOpen && (
                  <div
                    style={{
                      padding: '0 28px 24px 28px',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '14.5px',
                      lineHeight: 1.65,
                      color: '#CBD5E1',
                    }}
                  >
                    <div
                      style={{
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      {item.answer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
