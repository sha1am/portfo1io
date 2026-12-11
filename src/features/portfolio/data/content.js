import { createGoogleDriveAsset } from '../../../shared/utils/googleDrive';
import codingStats from './coding-stats.json';

export const navigationItems = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#achievements', label: 'Achievements' },
  { href: '#contact', label: 'Contact' },
  { href: '/docs', label: 'Docs' },
];

export const docsNavigationItems = [
  { href: '/', label: 'Home' },
  { href: '/docs', label: 'Docs' },
];

export const socialLinks = [
  { href: 'https://github.com/sha1am', label: 'GitHub', icon: 'github', external: true },
  { href: 'https://www.linkedin.com/in/sha1am/', label: 'LinkedIn', icon: 'linkedin', external: true },
  { href: 'mailto:shadab.connect17@gmail.com', label: 'Email', icon: 'email' },
  { href: 'tel:+919958328345', label: 'Phone', icon: 'phone' },
];

export const heroContent = {
  availability: 'Open to backend engineering roles',
  greeting: "Hello, I'm",
  name: 'Shadab Alam',
  roles: ['Backend Engineer', 'Go & Python Developer', 'Distributed Systems Builder', 'Product-Minded Engineer'],
  summary:
    'I design and ship backend systems that stay correct under load - APIs, event-driven services, and the internal platforms teams depend on every day.',
  summaryPoints: [
    '3+ years building production backend systems in Go and Python.',
    'Focused on APIs, event-driven workflows, and internal platforms that need to stay reliable under scale.',
    'I care about clean architecture, delivery quality, and systems that are easy to extend.',
  ],
  primaryActionLabel: 'View Resume',
  secondaryActionLabel: 'Get In Touch',
};

const DEFAULT_RESUME_LINK =
  'https://drive.google.com/file/d/1U7jxgyAmCYZg3Fca-T3ySrZcrYZDvDto/view?usp=drivesdk';

export const resumeAsset = createGoogleDriveAsset(DEFAULT_RESUME_LINK);

/**
 * Solved counts come from `coding-stats.json`, which `npm run stats`
 * refreshes from each platform's API at build time (see
 * scripts/fetch-coding-stats.mjs for why this cannot run in the browser).
 * The values below are the fallback used if a platform is unreachable.
 *
 * StrataScratch has no public API, so its count stays manual - update it here.
 */
const PROFILE_FALLBACKS = {
  leetcode: 194,
  codeforces: 153,
  stratascratch: 25,
};

const solvedFor = (key) =>
  codingStats.platforms?.[key]?.problemsSolved ?? PROFILE_FALLBACKS[key];

export const codingStatsUpdatedAt = codingStats.updatedAt;

export const codingProfiles = [
  {
    name: 'LeetCode',
    url: 'https://leetcode.com/u/sha1am/',
    problemsSolved: solvedFor('leetcode'),
    color: '#ffa116',
    logoType: 'leetcode',
  },
  {
    name: 'CodeForces',
    url: 'https://codeforces.com/profile/shalam',
    problemsSolved: solvedFor('codeforces'),
    color: '#29b6f6',
    logoType: 'codeforces',
  },
  {
    name: 'Stratascratch',
    url: 'https://platform.stratascratch.com/user/sha1am',
    problemsSolved: PROFILE_FALLBACKS.stratascratch,
    color: '#66bb6a',
    logoType: 'stratascratch',
  },
];

export const stats = [
  { label: 'Experience', value: '3+ Years', icon: 'briefcase' },
  { label: 'Problems Solved', value: '400+', icon: 'code' },
  { label: 'Users Reached', value: '2M+', icon: 'users' },
  { label: 'Throughput Gain', value: '2x', icon: 'chart' },
];

export const aboutSection = {
  eyebrow: 'About',
  title: 'Backend-focused software engineer with product sense, systems depth, and measurable delivery.',
  paragraphs: [
    'I build backend systems that have to stay correct under pressure: compliance workflows, event-driven services, reporting pipelines, and internal platforms that teams rely on every day.',
    'My strongest work sits at the intersection of application engineering and data-heavy problem solving. I care about throughput, correctness, operability, and whether the system is still easy for the next engineer to extend.',
    'This portfolio is structured as a deployable product rather than a static gallery so reviewers can evaluate both implementation quality and engineering decisions.',
  ],
};

export const skillsSection = {
  eyebrow: 'Skills',
  title: 'The stack I build with',
  description:
    'Grouped by where each tool actually sits in the systems I ship, rather than as one flat list.',
  groups: [
    { name: 'Languages', items: ['Go', 'Python', 'C++', 'SQL', 'Bash'] },
    { name: 'Frameworks', items: ['Gin', 'Django', 'GraphQL', 'Pandas', 'NumPy'] },
    { name: 'Data', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Kafka'] },
    { name: 'Platform', items: ['Docker', 'Kubernetes', 'AWS', 'Airflow', 'Linux'] },
    { name: 'Tooling', items: ['Git', 'Postman', 'REST APIs', 'Microservices'] },
  ],
};

export const projectCards = [
  {
    title: 'ByteVault: Full-stack File Management',
    tag: 'Full-Stack Application',
    summary: 'Secure file hosting platform with deduplication, advanced search & filtering, React hooks with query caching, and scalable REST APIs in Django.',
    links: {
      website: 'https://byte-vault-fort.vercel.app/',
      github: 'https://github.com/sha1am/ByteVault'
    }
  },
  {
    title: 'GreenWave: Smart Traffic Router',
    tag: 'Computer Vision Project',
    summary: 'Live video streaming application for optimizing vehicle routing at traffic signals with scheduling algorithm to reduce waiting times and carbon footprint.',
    links: {
      website: 'https://drive.google.com/file/d/1Y80xR8pfJcM0fsc5lOouxO5SEdeLpYfV/view',
      github: 'https://github.com/sha1am/MajorProject2023'
    }
  },
  {
    title: 'Interactive 3D Portfolio',
    tag: 'Frontend Experience',
    summary: 'Cinematic portfolio with 3D resume interactions, hover-to-expand functionality, and smooth animations built with React and modern CSS.',
  },
];

/**
 * Section order for the docs index.
 *
 * The reader groups notes under these headings, in this order. A note whose
 * category is not listed here falls into a trailing "More notes" group rather
 * than disappearing, so a module pushed to the repo shows up on the site before
 * anyone gets round to writing its metadata below.
 */
const ALGORITHM_SECTIONS = [
  { name: 'Start here', blurb: 'Scope, conventions, and the map of everything else.' },
  {
    name: 'Foundations',
    blurb: 'Correctness, analysis, and the habits the rest of the archive assumes.',
  },
  {
    name: 'Data structures',
    blurb: 'Sorting, dictionaries, trees, and the cost models behind them.',
  },
  {
    name: 'Design techniques',
    blurb: 'The two general strategies for optimisation problems.',
  },
  { name: 'Graphs', blurb: 'Traversal, spanning trees, shortest paths, and flow.' },
  {
    name: 'Search and strings',
    blurb: 'Exhaustive search done well, and matching text at scale.',
  },
  {
    name: 'Intractability',
    blurb: 'Proving a problem is hard, and what to do once it is.',
  },
];

export const docsRepositories = [
  {
    id: 'algorithm',
    name: 'FinalGrind / Algorithms-S-CLRS',
    eyebrow: 'Docs',
    title: 'Algorithms notes, readable from the portfolio.',
    description:
      'Unified notes from Skiena (TADM 3e) and CLRS (4e), with C++17 implementations. Written for SDE-2 interview preparation and kept in sync with the repository.',
    sections: ALGORITHM_SECTIONS,
    /* Working files that live in the folder but are not study notes. */
    hidden: ['RENAME-PASS-STATUS.md'],
    repository: {
      owner: 'sha1am',
      name: 'finalGrind',
      branch: 'master',
      path: 'Algorithms-S-CLRS',
      url: 'https://github.com/sha1am/finalGrind/tree/master/Algorithms-S-CLRS',
      apiUrl:
        'https://api.github.com/repos/sha1am/finalGrind/contents/Algorithms-S-CLRS?ref=master',
      rawBaseUrl:
        'https://raw.githubusercontent.com/sha1am/finalGrind/master/Algorithms-S-CLRS',
      blobBaseUrl:
        'https://github.com/sha1am/finalGrind/blob/master/Algorithms-S-CLRS',
    },
    files: [
      {
        name: 'README.md',
        title: 'Archive Overview',
        category: 'Start here',
        summary: 'Scope, refinement status, sources, and the C++ conventions used throughout.',
      },
      {
        name: 'INDEX.md',
        title: 'Study Index',
        category: 'Start here',
        summary: 'Module map, the CLRS-Skiena crosswalk, and a suggested revision order.',
      },
      {
        name: 'M01-foundations.md',
        title: 'Foundations of Algorithm Design',
        category: 'Foundations',
        summary: 'Specification, counterexamples, loop invariants, and proof by induction.',
      },
      {
        name: 'M02-asymptotics.md',
        title: 'Asymptotics and the Analysis Toolkit',
        category: 'Foundations',
        summary: 'Growth rates, the notation family, summations, and analysis habits.',
      },
      {
        name: 'M03-divide-conquer.md',
        title: 'Divide and Conquer and Recurrences',
        category: 'Foundations',
        summary: 'Recursive design, recursion trees, substitution, and the master theorem.',
      },
      {
        name: 'M04-randomization.md',
        title: 'Randomization and Probabilistic Analysis',
        category: 'Foundations',
        summary: 'Indicator variables, expected cost, and randomized algorithm design.',
      },
      {
        name: 'M05-sorting.md',
        title: 'Sorting and Order Statistics',
        category: 'Data structures',
        summary: 'Comparison sorting, the lower bound, linear-time sorts, heaps, and selection.',
      },
      {
        name: 'M06-elementary-ds.md',
        title: 'Elementary Data Structures',
        category: 'Data structures',
        summary: 'Arrays, lists, stacks, queues, and the representation tradeoffs between them.',
      },
      {
        name: 'M07-hashing.md',
        title: 'Hashing',
        category: 'Data structures',
        summary: 'Hash functions, collision strategies, open addressing, and expected performance.',
      },
      {
        name: 'M08-search-trees.md',
        title: 'Search Trees and Augmentation',
        category: 'Data structures',
        summary: 'BSTs, balanced trees, B-trees, and augmenting a structure to answer new queries.',
      },
      {
        name: 'M09-amortized.md',
        title: 'Amortized Analysis',
        category: 'Data structures',
        summary: 'Aggregate, accounting, and potential methods, and the dynamic array.',
      },
      {
        name: 'M10-union-find.md',
        title: 'Disjoint Sets and Union-Find',
        category: 'Data structures',
        summary: 'Union by rank, path compression, and the inverse Ackermann bound.',
      },
      {
        name: 'M11-dynamic-programming.md',
        title: 'Dynamic Programming',
        category: 'Design techniques',
        summary: 'Optimal substructure, overlapping subproblems, and the classic recurrences.',
      },
      {
        name: 'M12-greedy.md',
        title: 'Greedy Algorithms',
        category: 'Design techniques',
        summary: 'The greedy-choice property, exchange arguments, and where greed fails.',
      },
      {
        name: 'M13-graphs-traversal.md',
        title: 'Graph Representation and Traversal',
        category: 'Graphs',
        summary: 'Adjacency structures, BFS, DFS, topological sort, and connectivity.',
      },
      {
        name: 'M14-mst.md',
        title: 'Minimum Spanning Trees',
        category: 'Graphs',
        summary: 'Cut and cycle properties, Kruskal, Prim, and why both are correct.',
      },
      {
        name: 'M15-shortest-paths.md',
        title: 'Shortest Paths',
        category: 'Graphs',
        summary: 'Bellman-Ford, Dijkstra, DAG paths, and the all-pairs algorithms.',
      },
      {
        name: 'M16-network-flow.md',
        title: 'Network Flow and Matching',
        category: 'Graphs',
        summary: 'Max-flow min-cut, Ford-Fulkerson through Dinic, and bipartite matching.',
      },
      {
        name: 'M17-backtracking.md',
        title: 'Combinatorial Search and Backtracking',
        category: 'Search and strings',
        summary: 'State spaces, pruning, branch and bound, and what to do when n is small.',
      },
      {
        name: 'M18-strings.md',
        title: 'String Matching and Suffix Structures',
        category: 'Search and strings',
        summary: 'Rabin-Karp, automata, KMP, Z, Boyer-Moore, and suffix trees and arrays.',
      },
      {
        name: 'M19-np-completeness.md',
        title: 'NP-Completeness and Reductions',
        category: 'Intractability',
        summary: 'Reductions, the core hard problems, and the methodology for proving hardness.',
      },
      {
        name: 'M20-heuristics.md',
        title: 'Coping With Hard Problems',
        category: 'Intractability',
        summary: 'Approximation ratios, local search, simulated annealing, and heuristics that ship.',
      },
    ],
  },
  // Add more repositories here in the future
  // {
  //   id: 'another-repo',
  //   name: 'Another Repository',
  //   eyebrow: 'Docs',
  //   title: 'Another documentation set',
  //   description: 'Description of this documentation set.',
  //   sections: [ ... ],
  //   repository: { ... },
  //   files: [ ... ],
  // },
];

// Keep the old structure for backward compatibility, but use the first repo
export const algorithmDocsSection = docsRepositories[0];

export const experienceCards = [
  {
    range: 'Nov 2025 - Present',
    role: 'Software Engineer',
    company: 'Trademo',
    location: 'India · On-site',
    points: [
      'Building scalable backend infrastructure powering global trade compliance workflows.',
      'Implemented ACL-driven access control in User Management System (UMS), enabling secure, granular role and permission management across multiple Trademo products.',
      'Designed, built, and optimized the Tradescreen Service — an LC document screening engine processing 8,000+ documents/day using hybrid rule-based and ML-assisted pipeline.',
      'Achieved 2x throughput improvement and 20% reduction in false positives in document screening.',
    ],
    techStack: ['Python', 'Go', 'REST APIs', 'Microservices', 'Docker', 'AWS', 'PostgreSQL', 'MySQL', 'Kubernetes'],
  },
  {
    range: 'November 2024 - November 2025',
    role: 'SDE-1 Backend',
    company: 'Park+',
    location: 'India · On-site',
    points: [
      'Owned and maintained 3 core backend services for the Park+ app serving 2 crore+ car owners across India.',
      'Managed a Golang and Kafka notification service for high-throughput customer engagement delivery.',
      'Led development of the Help & Support platform with a Python rule engine to streamline support operations.',
      'Designed and maintained a report delivery service in Python and Kafka for scalable inter-service reporting workflows.',
    ],
    techStack: ['Go', 'Python', 'Kafka', 'Microservices', 'AWS'],
  },
  {
    range: 'June 2023 - August 2024',
    role: 'Python Developer',
    company: 'Viveja IT Services',
    location: 'India',
    points: [
      'Built scalable account monitoring dashboard with Python/Django and integrated ML models into production using Docker and Airflow.',
      'Improved system performance by 40% and reliability by 30% through optimization and architectural improvements.',
      'Integrated ML models into production systems with Dockerized delivery and Airflow-based orchestration.',
      'Contributed through code reviews and operational support to improve system uptime and delivery quality.',
    ],
    techStack: ['Python', 'Django', 'Docker', 'Airflow', 'SQL'],
  },
];

export const achievementsSection = {
  eyebrow: 'Achievements',
  title: 'Academic excellence and professional recognition.',
  items: [
    {
      title: 'Solved 400+ Algorithmic Problems',
      description: 'Across competitive programming platforms including LeetCode, Codeforces, and StrataScratch'
    },
    {
      title: '50% Tuition Merit Scholarship',
      description: 'Received INR 5,00,000 during B.Tech for consistent academic excellence (2019–2023)'
    },
    {
      title: 'CBSE Class XII Board Topper',
      description: 'Achieved 93% aggregate; recognized for academic excellence (2018)'
    },
    {
      title: 'CBSE Class X Board Topper',
      description: 'Secured perfect 10 CGPA; awarded for academic distinction (2016)'
    }
  ]
};

export const contactCards = [
  { label: 'Email', value: 'shadab.connect17@gmail.com', href: 'mailto:shadab.connect17@gmail.com', icon: 'email' },
  { label: 'Phone', value: '+91 99583 28345', href: 'tel:+919958328345', icon: 'phone' },
  { label: 'GitHub', value: 'github.com/sha1am', href: 'https://github.com/sha1am', icon: 'github', external: true },
  { label: 'LinkedIn', value: 'linkedin.com/in/sha1am', href: 'https://www.linkedin.com/in/sha1am/', icon: 'linkedin', external: true },
];

/**
 * Public defaults for the Supabase-backed owner editor. Keeping these beside
 * the existing portfolio data makes an unconfigured project render exactly as
 * before and gives the admin form a complete starting document.
 */
export const DEFAULT_SITE_CONTENT = {
  heroContent,
  resumeLink: DEFAULT_RESUME_LINK,
  profileImageUrl: '',
  socialLinks,
  stats,
  aboutSection,
  skillsSection,
  projectCards,
  experienceCards,
  achievementsSection,
  contactCards,
};
