export const stations = [
  {
    name: 'SOC',
    color: '#39e75f',
    x: -4.28,
    z: -2.3,
    title: 'Security Operations Center',
    intro: 'SOC analysts review alerts, check the context and decide what needs attention first.',
    feed: 'Alert queue',
    work: [
      { kind: 'Project', title: 'Honeypot Lab', text: 'Cowrie decoy service whose telemetry feeds defensive monitoring.', href: '../?project=Honeypot%20Lab#work' },
      { kind: 'Certificate', title: 'Google Cybersecurity Certificate', text: 'SIEM, detection and incident-handling foundations.', href: '../#achievements' },
    ],
    records: [
      [
        'New device sign-in',
        'REVIEW',
        'A staff member signed in from a new laptop. The team is checking the device assignment with IT.',
      ],
      [
        'Endpoint offline',
        'OPEN',
        'The reception laptop missed its check-in. The support team will confirm whether it is being repaired.',
      ],
      [
        'Scheduled update',
        'CLOSED',
        'The activity matches an approved software update. The analyst recorded the change ticket and closed the alert.',
      ],
    ],
  },
  {
    name: 'CTI',
    color: '#67ffc1',
    x: 1.05,
    z: -2.3,
    title: 'Cyber Threat Intelligence',
    intro:
      'The intelligence team compares reports and turns confirmed findings into briefings for defenders.',
    feed: 'Intel briefings',
    work: [
      { kind: 'Project', title: 'LekirraX', text: 'Open-source threat data, AI-assisted classification and analyst dashboards.', href: '../?project=LekirraX#work', tour: '../lekirrax-tour.html' },
      { kind: 'Experience', title: 'BitRanger Sdn. Bhd.', text: 'OSINT & CTI internship (Jul – Dec 2026): leak monitoring and phishing takedowns.', href: '../#experience' },
    ],
    records: [
      [
        'Impersonation reports',
        'DRAFT',
        'Two reports describe fake support messages. The draft advises staff to use the company help desk for verification.',
      ],
      [
        'Industry advisory',
        'NEW',
        'A supplier published an advisory. The team is checking whether the affected product is in the inventory.',
      ],
      [
        'Weekly digest',
        'SENT',
        'The digest highlights recurring email scams and links staff to the incident reporting form.',
      ],
    ],
  },
  {
    name: 'DFIR',
    color: '#bbf978',
    x: -4.28,
    z: 1.83,
    title: 'Digital Forensics & Incident Response',
    intro: 'Responders preserve evidence, reconstruct events and track recovery after an incident.',
    feed: 'Case log',
    work: [
      { kind: 'Project', title: 'CTF Arena', text: '16 cryptography and digital forensics challenges for students.', href: '../?project=CTF%20Arena#work' },
      { kind: 'Project', title: 'PHANTOM · Forensics & IR', text: 'A DFIR workstation module with full chain-of-custody records.', href: '../?project=PHANTOM#work', tour: '../phantom-tour.html' },
    ],
    records: [
      [
        'Case 024 · Timeline',
        'ACTIVE',
        'The team is lining up timestamps from support tickets and system logs to establish the order of events.',
      ],
      [
        'Case 023 · Evidence',
        'SEALED',
        'The case archive includes a verified copy and a record of everyone who handled the original.',
      ],
      [
        'Case 022 · Recovery',
        'DONE',
        'The service owner confirmed the restored files are complete. The team documented lessons for the next exercise.',
      ],
    ],
  },
  {
    name: 'OSINT',
    color: '#7dff9b',
    x: 1.05,
    z: 1.83,
    title: 'Open-Source Intelligence',
    intro:
      'Researchers compare public information, check its origin and flag claims that still need confirmation.',
    feed: 'Source review',
    work: [
      { kind: 'Project', title: 'BaeSpy', text: 'Modular toolkit for gathering and organising public information.', href: '../?project=BaeSpy#work' },
      { kind: 'Experience', title: 'BitRanger Sdn. Bhd.', text: 'Impersonation checks and external attack-surface review.', href: '../#experience' },
    ],
    records: [
      [
        'Service disruption',
        'VERIFIED',
        'The provider’s public status page confirms an outage during the reported time window.',
      ],
      [
        'Shared screenshot',
        'PENDING',
        'The image has no date or original source. It stays out of the briefing until its context is confirmed.',
      ],
      [
        'Duplicate report',
        'MERGED',
        'Three news stories reference the same press release. The team counted them as a single source.',
      ],
    ],
  },
  {
    name: 'Network',
    color: '#39e75f',
    x: 5.83,
    z: 1.58,
    title: 'Network Operations',
    intro: 'The network team tracks service health across office locations and investigates interruptions.',
    feed: 'Office links',
    work: [
      { kind: 'Project', title: 'PHANTOM', text: 'Pentest workbench: network intelligence, scanning and DPI modules.', href: '../?project=PHANTOM#work', tour: '../phantom-tour.html' },
      { kind: 'Experience', title: 'Kilang Beras Seri Merbok', text: 'IT intern: day-to-day networking and server-room operations.', href: '../#experience' },
    ],
    records: [
      ['Kuala Lumpur', '8 ms', 'The primary office link is healthy. All scheduled service checks passed.'],
      ['Penang', '21 ms', 'The branch is connected. A maintenance window is scheduled for Sunday morning.'],
      ['Johor Bahru', '15 ms', 'Latency has returned to its usual range following a provider upgrade.'],
    ],
  },
]

const paths = {
  Overview: 'M12 2 22 7.5v10L12 23 2 17.5v-10Z M2 7.5l10 5.6 10-5.6M12 13v10',
  SOC: 'M12 2 21 6v6c0 5-5 9-9 10-4-1-9-5-9-10V6Z M8 12l3 3 5-6',
  CTI: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12 21 3 M11 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  DFIR: 'M4 11a8 8 0 0 1 16 0v4 M3 15l1-1 M7 19c1-2 1-6 1-8a4 4 0 0 1 8 0c0 5 0 7 2 9 M12 11c0 4 0 7-2 10 M14 17l1 5',
  OSINT: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l7 7 M7 10a3 3 0 0 1 3-3',
  Network: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0 M3 12h18M12 2.5Q4 12 12 21.5Q20 12 12 2.5',
  pause: 'M8 5h2v14H8zM14 5h2v14h-2z',
  play: 'M6 4v16l13-8Z',
  muted: 'M3 9h4l5-4v14l-5-4H3ZM17 10l5 5 M22 10l-5 5',
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.1',
  full: 'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  exit: 'M9 3v6H3 M15 3v6h6 M9 21v-6H3 M15 21v-6h6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  reset: 'M3 12a9 9 0 1 0 3-6l-3 3 M3 3v6h6',
  close: 'M6 6l12 12M18 6 6 18',
  orbit: 'M7 16C-3 14 1 8 12 8s15 6 5 8M9 13l-2 3-4-1 M12 3v18',
  scroll: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
  select: 'M4 3l6 17 3-7 7-3Z M14 14l6 6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
}
export function icon(key) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[key] + '"/></svg>'
}
