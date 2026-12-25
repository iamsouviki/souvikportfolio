import {
  ABOUT_SECTION,
  SKILL_GROUPS,
  EXPERIENCES,
  PROJECTS,
  CERTIFICATIONS,
  EDUCATION,
} from './constants';

const CLAY = { bg: '#cb976f', text: '#351c13' };
const SLATE = { bg: '#8caec2', text: '#102a3a' };
const MAUVE = { bg: '#ad9bbf', text: '#2c193e' };
const JELLY_BY_SHAPE = {
  0: { ...CLAY, jellyColor: '#ff8137', rimColor: '#ffd9ae' },
  1: { ...MAUVE, jellyColor: '#9144e9', rimColor: '#eacbff' },
  2: { ...SLATE, jellyColor: '#198fea', rimColor: '#d0eeff' },
  3: { bg: '#c5aa78', text: '#372809', jellyColor: '#eea716', rimColor: '#fff0a8' },
  6: { bg: '#a9bd7b', text: '#28330e', jellyColor: '#83bd1b', rimColor: '#ecffc2' },
  7: { bg: '#83aca9', text: '#133532', jellyColor: '#25ad9e', rimColor: '#c6fff4' },
  8: { bg: '#c494a0', text: '#391a28', jellyColor: '#e74e7d', rimColor: '#ffd4eb' },
  9: { ...SLATE, jellyColor: '#277ee2', rimColor: '#d6edff' },
  10: { bg: '#9cabc4', text: '#202944', jellyColor: '#556acb', rimColor: '#e5eaff' },
};

export const SECTION_THEMES = {
  be: {
    ...JELLY_BY_SHAPE[1],
    shape: 1,
    split: 0,
    offset: [0.0, 0.05],
    scale: 1.18,
  },
  about: {
    bg: '#cba989',
    text: CLAY.text,
    jellyColor: '#ff853d',
    rimColor: '#fff0db',
    shape: 0,
    split: 0,
    offset: [-0.65, 0.0],
    scale: 0.95,
  },
  skills: {
    ...MAUVE,
    jellyColor: '#8d52ff',
    rimColor: '#eadbff',
    shape: 1,
    split: 0,
    offset: [0.0, 0.12],
    scale: 1.12,
  },
  experience: {
    ...CLAY,
    jellyColor: '#ff7a2f',
    rimColor: '#ffe0b8',
    shape: 2,
    split: 0,
    offset: [-0.65, 0.0],
    scale: 0.95,
  },
  projects: {
    ...SLATE,
    jellyColor: '#2998ff',
    rimColor: '#dff2ff',
    shape: 4,
    split: 0.85,
    offset: [0.6, -0.04],
    scale: 1.05,
  },
  credentials: {
    ...MAUVE,
    jellyColor: '#8d52ff',
    rimColor: '#eadbff',
    shape: 5,
    split: 0,
    offset: [-0.62, 0.0],
    scale: 0.98,
  },
  contact: {
    bg: '#c494a0',
    text: '#391a28',
    jellyColor: '#ff4f8b',
    rimColor: '#ffd9e6',
    shape: 0,
    split: 0,
    offset: [0, 0.06],
    scale: 1.12,
  },
};

export const WHO_ROLES = [
  {
    title: 'GenAI & Agents',
    shape: 1,
    description:
      'Builds Hybrid RAG pipelines (pgvector, PostgreSQL FTS, Neo4j), MCP servers, Google ADK workflows, and strict grounding + PII controls.',
    items: SKILL_GROUPS[1].items,
  },
  {
    title: 'Java & Spring',
    shape: 9,
    description:
      'Architects high-availability Spring Boot microservices, RESTful APIs, Hibernate/JPA, and Keycloak auth at enterprise retail scale.',
    items: SKILL_GROUPS[0].items,
  },
  {
    title: 'Full-Stack',
    shape: 6,
    description:
      'Crafts responsive React, Next.js, React Native, and Flutter interfaces with WCAG 2.1 accessibility and smooth motion.',
    items: SKILL_GROUPS[3].items,
  },
  {
    title: 'Data & Search',
    shape: 2,
    description:
      'Tunes PostgreSQL, MySQL, Neo4j, Redis, and Apache Solr — cutting enterprise search latency by 35%.',
    items: SKILL_GROUPS[2].items,
  },
  {
    title: 'Cloud & DevOps',
    shape: 7,
    description:
      'Ships containerized workloads with Docker, Kubernetes, Jenkins CI/CD, SFCC, and PowerShell batch automation.',
    items: SKILL_GROUPS[4].items,
  },
  {
    title: 'Testing & Governance',
    shape: 10,
    description:
      'Enforces reliability with pytest, REST Assured, Spring Cloud Contract, and SQLGlot AST validation.',
    items: SKILL_GROUPS[5].items,
  },
].map((role) => ({ ...JELLY_BY_SHAPE[role.shape], ...role }));

const domainPresets = [
  { display: 'GenAI', aliases: ['AI', 'agent', 'agents', 'RAG', 'MCP', 'LLM', 'LLMs', 'AI engineer'] },
  { display: 'Java & Spring', aliases: ['backend', 'backend engineer', 'Spring', 'microservices', 'API', 'Java developer'] },
  { display: 'Full-Stack', aliases: ['full stack', 'fullstack', 'frontend', 'front end', 'React'] },
  { display: 'Data & Search', aliases: ['data', 'search', 'database', 'SQL', 'pgvector', 'PostgreSQL', 'Solr'] },
  { display: 'Cloud & DevOps', aliases: ['cloud', 'DevOps', 'commerce', 'automation', 'Jenkins', 'CI/CD'] },
  { display: 'Testing & Governance', aliases: ['governance', 'testing', 'QA', 'accessibility', 'WCAG'] },
];

const ROLE_PRESETS = WHO_ROLES.map((role, index) => ({ ...role, ...domainPresets[index] }));

const extraPresets = [
  { ...JELLY_BY_SHAPE[3], shape: 3, display: 'Mobile Development', aliases: ['mobile', 'Flutter', 'Android', 'Android (Java)', 'React Native'] },
  { ...JELLY_BY_SHAPE[8], shape: 8, display: 'System Architecture', aliases: ['architecture', 'architect', 'system engineer', 'tech lead'] },
];

export const JELLY_ROLE_SEQUENCE = [...ROLE_PRESETS, ...extraPresets];

const normalizeRole = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const roleNames = new Map();
for (const role of ROLE_PRESETS) {
  for (const name of [role.title, role.display, ...role.aliases, ...role.items]) {
    roleNames.set(normalizeRole(name), role);
  }
}
for (const role of extraPresets) {
  for (const name of [role.display, ...role.aliases]) roleNames.set(normalizeRole(name), role);
}

const rolePhrases = [...roleNames].sort(([a], [b]) => b.length - a.length);

export function resolveJellyRole(label) {
  const normalized = normalizeRole(label);
  const match = roleNames.get(normalized)
    || rolePhrases.find(([phrase]) => ` ${normalized} `.includes(` ${phrase} `))?.[1];
  return match || { ...JELLY_BY_SHAPE[0], shape: 0 };
}

export const TIMELINE_BEATS = EXPERIENCES.map((exp, idx) => ({
  ...JELLY_BY_SHAPE[[1, 9, 6, 8][idx]],
  ...exp,
  shortTime: idx === 0 ? '2023–Now' : idx === 1 ? '2022–23' : idx === 2 ? '2021–22' : '2021',
  shape: [1, 9, 6, 8][idx],
}));

export const SPLIT_STEPS = [
  {
    step: '1',
    title: 'Architecture & Spec',
    detail: 'Define clean API contracts, DB schemas, and strict grounding guardrails.',
    split: 0.0,
  },
  {
    step: '2',
    title: 'Parallel Stack Execution',
    detail: 'Spring Boot microservices, Hybrid RAG agents, vector/graph DBs, and React/Flutter UI.',
    split: 0.95,
  },
  {
    step: '3',
    title: 'Production Delivery',
    detail: '40% lower latency, automated batch ops, and verified CI/CD deployment.',
    split: 0.25,
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Are you open to new roles or consulting?',
    a: 'Yes — based in Kolkata, India and open to remote, hybrid, or impactful engineering roles in Java Spring Boot, Full-Stack React/Next.js, and GenAI.',
  },
  {
    q: 'What makes your GenAI systems production-ready?',
    a: 'Hybrid RAG (pgvector + PostgreSQL FTS + Neo4j) with cross-encoder reranking, MCP servers, GLiNER PII redaction, SQLGlot AST validation, and strict grounding.',
  },
  {
    q: 'How is this portfolio built?',
    a: 'React 19, Vite, GSAP, Tailwind CSS, and a live WebGL2 SDF raymarching shader in Three.js with iOS/macOS WebKit-tuned HEVC-alpha portrait video.',
  },
];

export { ABOUT_SECTION, PROJECTS, CERTIFICATIONS, EDUCATION };
