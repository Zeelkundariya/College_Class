export interface TimelineNode {
  icon: string;
  date: string;
  time: string;
  title: string;
  tag?: string;
  description?: string;
  isoTime?: string;
}

export const TIMELINE_NODES: TimelineNode[] = [
  {
    icon: 'clipboard',
    date: '05 Oct',
    time: '08:30 AM',
    title: 'Reporting & Attendance',
    description: 'Mandatory arrival and student verification check at CodingGita innovation floor.',
    isoTime: '2026-10-05T08:30:00+05:30'
  },
  {
    icon: 'target',
    date: '05 Oct',
    time: '09:30 AM',
    title: 'Problem Statements Release',
    tag: 'CRITICAL',
    description: 'Official release of the four design-to-code problem statement tracks.',
    isoTime: '2026-10-05T09:30:00+05:30'
  },
  {
    icon: 'pentool',
    date: '05 Oct',
    time: '10:30 AM',
    title: 'Figma Design Phase Opens',
    tag: 'FIGMA ONLY',
    description: 'Teams start drafting design tokens, component systems, and responsive frames. Zero code allowed.',
    isoTime: '2026-10-05T10:30:00+05:30'
  },
  {
    icon: 'search',
    date: '05 Oct',
    time: '07:00 PM',
    title: 'Mentor Design Review',
    description: 'Track mentors conduct in-person checkpoint reviews across team workstations.',
    isoTime: '2026-10-05T19:00:00+05:30'
  },
  {
    icon: 'shield',
    date: '06 Oct',
    time: '09:00 AM',
    title: 'Round 2 Clearance',
    tag: 'GATE CHECK',
    description: 'Committee unlocks HTML/CSS build window for teams cleared by design mentors.',
    isoTime: '2026-10-06T09:00:00+05:30'
  },
  {
    icon: 'code',
    date: '06 Oct',
    time: '09:30 AM',
    title: 'HTML + CSS Build Window',
    description: 'Production frontend sprint. Semantic HTML5 and pure vanilla CSS with zero template frameworks.',
    isoTime: '2026-10-06T09:30:00+05:30'
  },
  {
    icon: 'flag',
    date: '06 Oct',
    time: '03:00 PM',
    title: 'Submission Deadline',
    tag: 'HARD DEADLINE',
    description: 'Final submission lock closes permanently. Receipts generated and submitted to committee.',
    isoTime: '2026-10-06T15:00:00+05:30'
  },
  {
    icon: 'monitor',
    date: '06 Oct',
    time: '04:00 PM',
    title: 'Final Presentations',
    description: 'Teams pitch live deployments directly to the jury panel.',
    isoTime: '2026-10-06T16:00:00+05:30'
  },
  {
    icon: 'trophy',
    date: '06 Oct',
    time: '06:30 PM',
    title: 'Awards & Results Ceremony',
    tag: 'FINALE',
    description: 'Jury evaluations tallied, scores announced, and winning podium teams awarded.',
    isoTime: '2026-10-06T18:30:00+05:30'
  },
];
