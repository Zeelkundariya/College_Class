import React from 'react';

export interface RuleCard {
  id: string;
  tag: string;
  title: string;
  explanation: string;
  glyph: React.ReactNode;
}

export const RULES_DATA: RuleCard[] = [
  {
    id: 'RULE_01',
    tag: 'POLICY // ATTENDANCE',
    title: 'Mandatory Participation',
    explanation:
      'Participation is strictly compulsory for every student enrolled at CodingGita with zero unexcused absences permitted.',
    glyph: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: 'RULE_02',
    tag: 'PROTOCOL // MENTORSHIP',
    title: 'Follow Committee & Mentor Instructions',
    explanation:
      'Teams must immediately abide by all directives, checkpoint instructions, and design advisories issued by faculty and mentors.',
    glyph: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    id: 'RULE_03',
    tag: 'GATE // STACK ENFORCEMENT',
    title: 'Figma-Only for Rounds 1 & 2',
    explanation:
      'Writing HTML, CSS, or any code before Round 2 evaluation receives formal clearance is strictly prohibited.',
    glyph: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="11" width="18" height="11" rx="0" ry="0" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
  {
    id: 'RULE_04',
    tag: 'SANCTION // ZERO TOLERANCE',
    title: 'Disqualification for Violations',
    explanation:
      'Plagiarism, pre-built template usage, unauthorized external assistance, or roster tampering triggers immediate expulsion.',
    glyph: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      </svg>
    ),
  },
  {
    id: 'RULE_05',
    tag: 'GOVERNANCE // FINALITY',
    title: "Committee Decision is Final",
    explanation:
      'The Hackathon Committee holds absolute jurisdiction over scoring, rubric weightings, dispute resolutions, and podium awards.',
    glyph: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
];
