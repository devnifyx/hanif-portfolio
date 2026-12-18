export const profile = {
  name: 'Muhammad Hanif',
  short: 'MH',
  location: 'Malaysia',
  github: 'https://github.com/devnifyx',
  githubLabel: 'github.com/devnifyx',
  linkedin: 'https://www.linkedin.com/in/muhammad-hanif04/',
  linkedinLabel: 'linkedin.com/in/muhammad-hanif04',
  email: 'mhanifnzm168@gmail.com',
  resume: '/Resume-Hanif.pdf',
};

export const openTo = [
  'SOC Analyst', 'CTI Analyst', 'OSINT Analyst', 'Cybersecurity Analyst',
  'Incident Response', 'Junior Pentester', 'IT Executive',
];

export const gen = (name: string) => `/assets/gen/${name}.jpg`;

export const heroRoles = ['THREAT INTEL ANALYST', 'OSINT INVESTIGATOR', 'SOC ANALYST', 'TOOL BUILDER'];

export const disciplines = [
  { title: 'Threat Intelligence', icon: 'radar' },
  { title: 'OSINT Investigation', icon: 'search' },
  { title: 'Security Monitoring', icon: 'activity' },
  { title: 'Software Development', icon: 'code' },
] as const;

export const education = [
  {
    period: '2024 – 2026',
    kind: 'UNIVERSITY',
    title: 'Bachelor of Information Technology (Honours) in Cyber Security',
    school: 'Universiti Poly-Tech Malaysia',
    place: 'Kuala Lumpur, Malaysia',
    image: gen('edu-degree'),
    stats: [
      { label: 'MAJOR', value: 'Cyber Security' },
      { label: 'FINAL YEAR PROJECT', value: 'LekirraX' },
    ],
  },
  {
    period: '2022 – 2024',
    kind: 'DIPLOMA',
    title: 'Diploma in Computer System and Networking',
    school: 'Kolej Poly-Tech MARA Alor Setar',
    place: 'Alor Setar, Kedah',
    image: gen('edu-diploma'),
    stats: [
      { label: 'AWARD', value: 'Best Student' },
      { label: 'AWARDED', value: 'Jul 2023' },
    ],
  },
];

export type SkillDomain = {
  title: string;
  short: string;
  icon: string;
  image: string;
  detail: string;
  tools: { name: string; tone: string }[];
  projects: { name: string; note: string }[];
};

export const skillDomains: SkillDomain[] = [
  {
    title: 'Threat Intelligence & OSINT',
    short: 'Threat Intel & OSINT',
    icon: 'radar',
    image: gen('skill-intel'),
    detail: 'Bringing public threat indicators together so an analyst can compare sources, classify findings, and investigate connections.',
    tools: [
      { name: 'OSINT', tone: 'g' }, { name: 'MISP', tone: 'b' }, { name: 'OpenCTI', tone: 'p' },
    ],
    projects: [
      { name: 'LekirraX', note: 'Threat intelligence platform' },
      { name: 'BaeSpy', note: 'Modular OSINT toolkit' },
    ],
  },
  {
    title: 'Security Monitoring',
    short: 'Security Monitoring',
    icon: 'activity',
    image: gen('skill-monitoring'),
    detail: 'Using decoy services, packet captures, and network logs to examine activity and reconstruct what happened.',
    tools: [
      { name: 'Cowrie', tone: 'o' }, { name: 'Wireshark', tone: 'b' }, { name: 'Zeek', tone: 'g' },
    ],
    projects: [
      { name: 'Honeypot Lab', note: 'Cowrie telemetry lab' },
    ],
  },
  {
    title: 'Programming & Web Dev',
    short: 'Programming & Web',
    icon: 'code',
    image: gen('skill-dev'),
    detail: 'Turning repeated investigation steps into small Python modules, web apps, and dashboards with a shared interface.',
    tools: [
      { name: 'Python', tone: 'b' }, { name: 'Flask', tone: 'w' }, { name: 'Node.js', tone: 'g' },
      { name: 'React', tone: 'c' }, { name: 'TypeScript', tone: 'b' }, { name: 'Electron', tone: 'c' },
      { name: 'Pyodide', tone: 'o' },
    ],
    projects: [
      { name: 'PHANTOM', note: 'Electron + React + Python' },
      { name: 'BaeSpy', note: 'Flask + SQLite toolkit' },
      { name: 'CTF Arena', note: 'React learning platform' },
      { name: 'LekirraX', note: 'Python + Node.js' },
    ],
  },
  {
    title: 'Databases',
    short: 'Databases',
    icon: 'database',
    image: gen('skill-dev'),
    detail: 'Storing investigation data and threat records so they can be queried, compared, and visualized later.',
    tools: [
      { name: 'MariaDB', tone: 'o' }, { name: 'SQLite', tone: 'b' }, { name: 'SQLCipher', tone: 'p' },
      { name: 'Supabase', tone: 'g' },
    ],
    projects: [
      { name: 'LekirraX', note: 'MariaDB Hackathon 2026' },
      { name: 'CTF Arena', note: 'Live scoreboard' },
      { name: 'PHANTOM', note: 'Encrypted SQLCipher store' },
    ],
  },
  {
    title: 'Infrastructure & OS',
    short: 'Infrastructure & OS',
    icon: 'server',
    image: gen('skill-infra'),
    detail: 'Using containers and Linux to run lab services, keep experiments reproducible, and support day-to-day networking.',
    tools: [
      { name: 'Linux', tone: 'w' }, { name: 'Docker', tone: 'b' }, { name: 'Git', tone: 'o' },
    ],
    projects: [
      { name: 'Honeypot Lab', note: 'Dockerised Cowrie' },
      { name: 'PHANTOM', note: 'Docker tool sandboxes' },
    ],
  },
];

export const experiences = [
  {
    key: 'bitranger',
    org: 'BitRanger Sdn. Bhd.',
    banner: 'BITRANGER // CYBER THREAT INTELLIGENCE',
    mode: 'PENANG',
    period: 'JULY 2026 – DECEMBER 2026',
    shortPeriod: 'JUL – DEC 2026',
    status: 'COMPLETED',
    program: 'OSINT & CTI INTERNSHIP',
    roleA: 'OSINT & CTI',
    roleB: 'Intern',
    sub: 'BitRanger · Penang',
    image: gen('exp-osint'),
    imageLabel: 'INTEL WORKSTATION',
    summary: 'Monitoring for leaked corporate data, coordinating phishing and impersonation takedowns, and reviewing external digital assets for security gaps.',
    pipeline: [
      { title: 'Leak Monitoring', note: 'Exposed corporate data' },
      { title: 'Phishing Takedowns', note: 'Coordinated removals' },
      { title: 'Impersonation', note: 'Brand abuse takedowns' },
      { title: 'Asset Review', note: 'External attack surface' },
    ],
    log: [
      { title: 'Onboarding', note: 'CTI team induction' },
      { title: 'Leak Monitoring', note: 'Corporate data exposure' },
      { title: 'Takedowns', note: 'Phishing & impersonation' },
      { title: 'Completed', note: 'December 2026', last: true },
    ],
  },
  {
    key: 'freelance',
    org: 'Self-employed',
    banner: 'FREELANCE // AI ENGINEERING & SOFTWARE',
    mode: 'REMOTE',
    period: 'JUNE 2026 – PRESENT',
    shortPeriod: 'JUN 2026 – NOW',
    status: 'ACTIVE',
    program: 'CLIENT PROJECTS',
    roleA: 'AI Engineer &',
    roleB: 'Developer',
    sub: 'Freelance · Self-employed',
    image: gen('exp-freelance'),
    imageLabel: 'BUILD STATION',
    summary: 'Building custom web applications, dashboards, and AI-assisted workflows for clients.',
    pipeline: [
      { title: 'Web Applications', note: 'Custom client builds' },
      { title: 'Dashboards', note: 'Data & reporting' },
      { title: 'AI Workflows', note: 'AI-assisted automation' },
      { title: 'Delivery', note: 'Hand-off & support' },
    ],
    log: [
      { title: 'Launch', note: 'Freelance practice' },
      { title: 'Discovery', note: 'Client requirements' },
      { title: 'Build', note: 'Apps & dashboards' },
      { title: 'Ongoing', note: 'Since June 2026', last: true },
    ],
  },
  {
    key: 'merbok',
    org: 'Kilang Beras Seri Merbok Sdn. Bhd.',
    banner: 'SERI MERBOK // IT OPERATIONS',
    mode: 'ALOR SETAR',
    period: 'JULY 2024 – NOVEMBER 2024',
    shortPeriod: 'JUL – NOV 2024',
    status: 'COMPLETED',
    program: 'INDUSTRIAL TRAINING',
    roleA: 'IT',
    roleB: 'Intern',
    sub: 'Kilang Beras Seri Merbok · Alor Setar',
    image: '/assets/server-room.webp',
    imageLabel: 'SERVER ROOM',
    summary: 'Supported workstation maintenance, troubleshooting, and day-to-day networking and server room operations.',
    pipeline: [
      { title: 'Workstations', note: 'Maintenance' },
      { title: 'Troubleshooting', note: 'User support' },
      { title: 'Networking', note: 'Day-to-day operations' },
      { title: 'Server Room', note: 'Operations support' },
    ],
    log: [
      { title: 'Onboarding', note: 'IT department' },
      { title: 'Support', note: 'Workstations & users' },
      { title: 'Operations', note: 'Network & server room' },
      { title: 'Completed', note: 'November 2024', last: true },
    ],
  },
];

export const honeypotGuide = '/honeypot/index.html';

export type Project = {
  title: string; full: string; badge: string; categories: string[]; image: string;
  summary: string; capabilities: string[]; tools: string[]; tour?: string; guide?: string;
};

export const projects: Project[] = [
  {
    title: 'LekirraX',
    full: 'THREAT INTELLIGENCE · FINAL YEAR PROJECT',
    badge: 'MARIADB HACKATHON 2026 · 2ND PLACE',
    categories: ['intel', 'osint'],
    image: gen('project-lekirrax'),
    summary: 'A platform that brings open-source threat data into one place for AI-assisted classification, analysis, and visualization. LekirraX combines data collection, classification, and dashboards in one analyst workflow.',
    capabilities: ['Open-source threat collection', 'AI-assisted classification', 'Analyst dashboards'],
    tools: ['Python', 'Node.js', 'MariaDB'],
    tour: '/lekirrax-tour.html',
  },
  {
    title: 'PHANTOM',
    full: 'PENETRATION TESTING · SECURITY AUDITING WORKBENCH',
    badge: '16 SECURITY MODULES',
    categories: ['pentest', 'defense'],
    image: gen('project-phantom'),
    summary: 'A Windows-native desktop workbench for authorized penetration testing and security auditing. It brings reconnaissance, exploitation, forensics, and reporting into one workspace, backed by an encrypted local database and a tamper-evident audit log, with every active scan gated by an explicit, logged authorization.',
    capabilities: ['16 red & blue team modules', 'Docker-sandboxed risky tooling', 'Hash-chained audit log', 'PANIC emergency teardown'],
    tools: ['Electron', 'React', 'TypeScript', 'Python', 'SQLCipher', 'Docker'],
    tour: '/phantom-tour.html',
  },
  {
    title: 'BaeSpy',
    full: 'OSINT TOOLKIT · OPEN-SOURCE INTELLIGENCE',
    badge: 'MODULAR TOOLKIT',
    categories: ['osint'],
    image: gen('project-baespy'),
    summary: 'A modular toolkit for gathering and organizing public information during cybersecurity investigations. Investigation tasks live in separate modules; Flask handles the interface and SQLite stores investigation data locally.',
    capabilities: ['Modular investigation tasks', 'Shared review interface', 'Local evidence store'],
    tools: ['Python', 'Flask', 'SQLite'],
  },
  {
    title: 'Honeypot Lab',
    guide: honeypotGuide,
    full: 'CYBERSECURITY HONEYPOT LAB · SECURITY MONITORING',
    badge: 'CONTROLLED LAB',
    categories: ['defense'],
    image: gen('project-honeypot'),
    summary: 'A Cowrie-based lab for collecting and studying activity against a decoy service in a controlled environment, showing how decoy telemetry can inform defensive monitoring and threat intelligence.',
    capabilities: ['Decoy SSH service', 'Captured session review', 'Telemetry to threat intel'],
    tools: ['Cowrie', 'Docker', 'Linux', 'MISP'],
  },
  {
    title: 'CTF Arena',
    full: 'CAPTURE THE FLAG · EDUCATION',
    badge: '16 CHALLENGES AUTHORED',
    categories: ['education'],
    image: gen('project-ctf'),
    summary: 'A learning platform with 16 cryptography and digital forensics challenges for junior cybersecurity students, with progressively harder exercises, a browser-based Python workspace, flag validation, and a live scoreboard.',
    capabilities: ['In-browser Python workspace', 'Flag validation', 'Live scoreboard'],
    tools: ['React', 'TypeScript', 'Supabase', 'Pyodide'],
  },
];

export const projectFilters = [
  { key: 'all', label: 'All' },
  { key: 'intel', label: 'Threat Intel' },
  { key: 'pentest', label: 'Pentest' },
  { key: 'osint', label: 'OSINT' },
  { key: 'defense', label: 'Defensive' },
  { key: 'education', label: 'Education' },
];

export const achievements = [
  {
    year: '2026', num: '01', icon: 'trophy',
    title: 'Second Place',
    event: 'MariaDB Hackathon', host: '2026',
    detail: 'Placed second for LekirraX, a platform that brings open-source threat data into one AI-assisted analyst workflow.',
    tag: 'LEKIRRAX',
  },
  {
    year: '2023', num: '02', icon: 'award',
    title: 'Best Student Award',
    event: 'Diploma in Computer System & Networking', host: 'KPTM',
    detail: 'Recognised as Best Student of the Diploma in Computer System and Networking at Kolej Poly-Tech MARA Alor Setar.',
    tag: 'ACADEMIC',
  },
  {
    year: '2026', num: '03', icon: 'shield',
    title: 'Google Cybersecurity Certificate',
    event: 'Professional Certificate', host: 'Coursera',
    detail: 'Completed the Google Cybersecurity Professional Certificate.',
    tag: 'VIEW CERTIFICATE',
    href: 'https://www.coursera.org/account/accomplishments/professional-cert/Z48C00YN499Y',
  },
];

export const research = {
  featured: {
    meta: 'FINAL YEAR PROJECT · UPTM',
    date: '2026',
    title: 'LekirraX: Bringing Open-Source Threat Intelligence into One Analyst Workflow',
    summary: 'Using public indicators to piece together a wider threat picture. LekirraX brings collection, classification, and visualization into one workflow, and placed second at the 2026 MariaDB Hackathon.',
    facts: [
      { label: 'INSTITUTION', value: 'Universiti Poly-Tech Malaysia' },
      { label: 'TRACK', value: 'Threat Intelligence' },
      { label: 'RECOGNITION', value: 'MariaDB Hackathon 2026 · 2nd' },
    ],
    image: gen('research-lekirrax'),
    tour: '/lekirrax-tour.html',
  },
  ongoing: [
    {
      num: '01', title: 'Open-Source Threat Intelligence', sub: 'Public indicators → a wider threat picture.',
      detail: 'Collecting, classifying, and visualizing public threat indicators so analysts can compare sources and investigate connections.',
      image: gen('project-lekirrax'), project: 'LekirraX',
    },
    {
      num: '02', title: 'Honeypots & Defensive Monitoring', sub: 'What actually reaches an exposed service.',
      detail: 'A controlled Cowrie lab that collects telemetry and explores how decoy activity can inform defensive monitoring.',
      image: gen('project-honeypot'), project: 'Honeypot Lab',
    },
  ],
};

export const journey = [
  { year: '2022', items: ['Started Diploma in Computer System and Networking — Kolej Poly-Tech MARA Alor Setar'] },
  { year: '2023', items: ['Best Student Award — Diploma in Computer System and Networking (Jul 2023)'] },
  { year: '2024', items: [
    'IT Intern — Kilang Beras Seri Merbok Sdn. Bhd., Alor Setar (Jul 2024 — Nov 2024)',
    'Completed Diploma in Computer System and Networking',
    'Started Bachelor of IT (Honours) in Cyber Security — Universiti Poly-Tech Malaysia',
  ] },
  { year: '2026', items: [
    'LekirraX — Final year threat intelligence platform · 2nd place, MariaDB Hackathon',
    'Google Cybersecurity Professional Certificate',
    'PHANTOM — Desktop workbench for authorized penetration testing & security auditing (Jul 2026 — Present)',
    'Freelance AI Engineer & Software Developer (Jun 2026 — Present)',
    'OSINT & Cyber Threat Intelligence Intern — BitRanger Sdn. Bhd., Penang (Jul 2026 — Dec 2026)',
    'Graduating Bachelor of IT (Honours) in Cyber Security',
  ] },
];

export const journeyStats = [
  { value: String(projects.length), label: 'FEATURED PROJECTS' },
  { value: '16', label: 'CTF CHALLENGES AUTHORED' },
  { value: '3', label: 'AWARDS & CERTIFICATES' },
  { value: '3', label: 'ROLES & INTERNSHIPS' },
  { value: '2026', label: 'GRADUATION YEAR' },
];
