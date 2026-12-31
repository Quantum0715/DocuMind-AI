import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Database,
  FileText,
  History,
  Layers,
  Lock,
  Moon,
  Plus,
  Search,
  Server,
  ShieldCheck,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import {
  ExpressBrandIcon,
  GeminiBrandIcon,
  NodeJsBrandIcon,
  PdfJsBrandIcon,
  ReactBrandIcon,
  TailwindBrandIcon,
  TypeScriptBrandIcon,
  ViteBrandIcon,
} from './BrandIcons';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import { LogoMark } from './LogoMark';
import { RagPipelineDiagram } from './RagPipelineDiagram';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenWorkspace: () => void;
  onTrySample: () => void;
}

interface TechStackCardItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'AI & Parsing';
  versionLabel: string;
  summary: string;
  roleInProject: string;
  fileScope: string;
  glowColor: string;
  renderIcon: () => React.ReactNode;
}

interface ArchitectureLayer {
  id: 'all' | 'frontend' | 'backend' | 'rag';
  label: string;
}

interface UseCaseItem {
  num: string;
  domain: string;
  title: string;
  description: string;
  sampleQuestion: string;
  outcome: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface FooterTopicInfo {
  id: string;
  group: 'Product' | 'Architecture' | 'Trust';
  label: string;
  title: string;
  summary: string;
  details: string[];
}

const AMBIENT_PARTICLES = [
  { left: '8%', top: '18%', size: 4, dur: '11s', delay: '0s' },
  { left: '16%', top: '62%', size: 3, dur: '13s', delay: '-3s' },
  { left: '24%', top: '34%', size: 5, dur: '14s', delay: '-6s' },
  { left: '33%', top: '78%', size: 3, dur: '10s', delay: '-2s' },
  { left: '42%', top: '24%', size: 4, dur: '15s', delay: '-8s' },
  { left: '51%', top: '86%', size: 3, dur: '12s', delay: '-4s' },
  { left: '60%', top: '42%', size: 5, dur: '13s', delay: '-7s' },
  { left: '68%', top: '72%', size: 4, dur: '11s', delay: '-1s' },
  { left: '76%', top: '20%', size: 3, dur: '14s', delay: '-5s' },
  { left: '84%', top: '56%', size: 5, dur: '12s', delay: '-9s' },
  { left: '91%', top: '31%', size: 4, dur: '10s', delay: '-3.5s' },
  { left: '94%', top: '80%', size: 3, dur: '13s', delay: '-6.5s' },
];

const GLOWING_DUST_MOTES = [
  { left: '12%', top: '14%', size: 2, dur: '7.5s', delay: '-1s' },
  { left: '19%', top: '28%', size: 1.5, dur: '9s', delay: '-4.2s' },
  { left: '28%', top: '16%', size: 2.5, dur: '8.2s', delay: '-2.5s' },
  { left: '37%', top: '42%', size: 2, dur: '6.8s', delay: '-5s' },
  { left: '46%', top: '12%', size: 1.5, dur: '8.8s', delay: '-1.8s' },
  { left: '55%', top: '32%', size: 2.5, dur: '7.2s', delay: '-3.6s' },
  { left: '63%', top: '15%', size: 2, dur: '9.4s', delay: '-6.1s' },
  { left: '71%', top: '38%', size: 1.5, dur: '6.9s', delay: '-0.8s' },
  { left: '79%', top: '22%', size: 2.5, dur: '8.5s', delay: '-4.7s' },
  { left: '88%', top: '44%', size: 2, dur: '7.7s', delay: '-2.9s' },
  { left: '14%', top: '52%', size: 2, dur: '8.4s', delay: '-5.5s' },
  { left: '82%', top: '68%', size: 2, dur: '7.9s', delay: '-3.1s' },
  { left: '48%', top: '58%', size: 1.5, dur: '9.1s', delay: '-6.8s' },
  { left: '65%', top: '84%', size: 2, dur: '8.1s', delay: '-2.2s' },
];

type PreviewThreadId = 'audit' | 'sla' | 'regional';

interface PreviewCitationSegment {
  before: string;
  highlight: string;
  after: string;
  pageLabel: string;
}

interface PreviewEvidenceItem {
  page: number;
  method: string;
  excerpt: string;
}

interface PreviewThreadItem {
  id: PreviewThreadId;
  title: string;
  pagesLabel: string;
  prompt: string;
  paragraphs: PreviewCitationSegment[];
  evidence: PreviewEvidenceItem[];
}

const PREVIEW_THREADS: PreviewThreadItem[] = [
  {
    id: 'audit',
    title: 'Operations Q1–Q3 Audit',
    pagesLabel: 'p. 1–2',
    prompt: 'Summarize the Q1–Q3 operational improvements and cite exact page numbers.',
    paragraphs: [
      {
        before: 'Across 14 regional business units, automated document intelligence cut analyst review turnaround by 64.6% from 4.8 hours to ',
        highlight: '1.7 hours',
        after: ' across 5,890 monthly PDFs.',
        pageLabel: 'p. 1',
      },
      {
        before: 'Citation verification accuracy reached ',
        highlight: '98.4%',
        after: ' (+10.2 pts) with SLA uptime targets maintained at 99.95%.',
        pageLabel: 'p. 2',
      },
    ],
    evidence: [
      {
        page: 1,
        method: 'BM25 + Semantic RRF',
        excerpt:
          '“Across 14 regional business units, automated document intelligence reduced manual contract and compliance review time by 64% in Q1–Q3 2026. Average analyst turnaround dropped from 4.8 hours per 80-page dossier to 1.7 hours.”',
      },
      {
        page: 2,
        method: 'Policy & Numeric Match',
        excerpt:
          '“Citation Verification Accuracy: 98.4% (+10.2 pts). Structured tables in quarterly filings and vendor SLAs preserve exact decimals and targets (SLA Uptime Target: 99.95%).”',
      },
    ],
  },
  {
    id: 'sla',
    title: 'SLA Commitment Clauses',
    pagesLabel: 'p. 2',
    prompt: 'What governance rules and SLA targets apply to Q3 executive briefs?',
    paragraphs: [
      {
        before: 'Policy 2.1 requires every compliance claim to cite its exact filename and page number, while Policy 2.2 locks the Q3 cutoff at October 15, 2026 with a ',
        highlight: '99.95% SLA uptime target',
        after: '.',
        pageLabel: 'p. 2',
      },
      {
        before: 'Under Policy 2.3, uploaded PDFs stay strictly isolated inside the active workspace session with ',
        highlight: 'zero cross-tenant mixing',
        after: '.',
        pageLabel: 'p. 2',
      },
    ],
    evidence: [
      {
        page: 2,
        method: 'Policy 2.1–2.2 Clause',
        excerpt:
          '“Every financial, legal, or compliance claim generated for internal stakeholders must cite the exact source filename and page number. Q3 Audit Cutoff: October 15, 2026; SLA Uptime Target: 99.95%.”',
      },
      {
        page: 2,
        method: 'Policy 2.3 Isolation',
        excerpt:
          '“Uploaded customer PDFs remain scoped to the active workspace session. Cross-tenant document mixing is strictly prohibited.”',
      },
    ],
  },
  {
    id: 'regional',
    title: 'Regional Metrics Summary',
    pagesLabel: 'p. 1, 3',
    prompt: 'How did hybrid retrieval impact exceptions and analyst note exports?',
    paragraphs: [
      {
        before: 'Escalated audit exceptions dropped ',
        highlight: '-82.9%',
        after: ' (from 41 down to 7 cases) as monthly PDF volume scaled to 5,890 documents.',
        pageLabel: 'p. 1',
      },
      {
        before: 'Hybrid lexical plus semantic retrieval beat keyword-only search by ',
        highlight: '27 percentage points',
        after: ' in recall, with 78% of board packets exported as Markdown notes.',
        pageLabel: 'p. 3',
      },
    ],
    evidence: [
      {
        page: 1,
        method: 'Table Row Extraction',
        excerpt:
          '“Monthly Processed PDFs: 1,420 docs -> 5,890 docs (+314.8%). Escalated Audit Exceptions: 41 cases -> 7 cases (-82.9%).”',
      },
      {
        page: 3,
        method: 'Q4 Conclusion Match',
        excerpt:
          '“Hybrid lexical plus semantic retrieval outperformed single-mode keyword search on multi-column financial tables by 27 percentage points in recall. Analysts adopted study-note Markdown exports for 78% of board packets.”',
      },
    ],
  },
];

const WORKING_STEPS = [
  {
    num: '01',
    title: 'Attach PDFs or Load Sample',
    detail:
      'Upload up to 10 PDFs (up to 50 MB each) directly from the workspace bar, or open the built-in Enterprise Operations Report immediately.',
    tag: 'Multer + PDF.js',
  },
  {
    num: '02',
    title: 'Automatic Page Indexing',
    detail:
      'Pages extract sequentially with coordinate-aware line reconstruction, chunked into 900-character overlapping blocks tagged with exact page numbers.',
    tag: '900 chars · 180 bridge',
  },
  {
    num: '03',
    title: 'Ask in Natural Language',
    detail:
      'Query clauses, figures, or summaries in English, Hindi, or Hinglish. Security guardrails screen every prompt before hybrid BM25 + Cosine retrieval runs.',
    tag: 'Prompt Firewall Active',
  },
  {
    num: '04',
    title: 'Verify Citations & Export Notes',
    detail:
      'Inspect exact page citations and source excerpts under every Gemini answer, or download the complete session as formatted Markdown study notes.',
    tag: '[file, p. X] proof',
  },
];

const TECH_STACK_ITEMS: TechStackCardItem[] = [
  {
    id: 'react',
    name: 'React 19',
    category: 'Frontend',
    versionLabel: 'react ^19.0.1',
    summary: 'Powers the responsive landing showcase, RAG chatbox, and sidebar history controls.',
    roleInProject:
      'Renders the interactive pipeline inspector, workspace threads, citation pills, evidence drawer, and Light/Dark theme switch.',
    fileScope: 'src/App.tsx · src/components/*',
    glowColor: 'rgba(8, 126, 164, 0.25)',
    renderIcon: () => <ReactBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    versionLabel: 'typescript ^7.0.2',
    summary: 'Strict shared contracts across UI components, retrieval scoring, and API routes.',
    roleInProject:
      'Enforces type safety across DocumentPage, DocumentChunk, ChatSession, Guardrail validation, and backend API responses.',
    fileScope: 'src/lib/types.ts · server.ts',
    glowColor: 'rgba(49, 120, 198, 0.25)',
    renderIcon: () => <TypeScriptBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS v4',
    category: 'Frontend',
    versionLabel: 'tailwindcss ^4.3.3',
    summary: 'Drives responsive layout grids, glass surfaces, and Burgundy/Obsidian/Cream tokens.',
    roleInProject:
      'Coordinates custom @custom-variant dark mode styling, responsive breakpoints from 390px mobile to 1440px desktop, and motion utilities.',
    fileScope: 'src/index.css · @tailwindcss/vite',
    glowColor: 'rgba(6, 182, 212, 0.24)',
    renderIcon: () => <TailwindBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'vite',
    name: 'Vite 8',
    category: 'Frontend',
    versionLabel: 'vite ^8.3.0',
    summary: 'Fast bundler compiling React/TypeScript assets and serving middleware in dev.',
    roleInProject:
      'Mounts directly as Vite dev middleware inside Express and builds optimized static assets into dist/ for deployment.',
    fileScope: 'vite.config.ts · npm run build',
    glowColor: 'rgba(189, 52, 254, 0.22)',
    renderIcon: () => <ViteBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend',
    versionLabel: 'Runtime · tsx ^4.21.0',
    summary: 'Server-side runtime executing PDF extraction, retrieval algorithms, and tests.',
    roleInProject:
      'Hosts the unified full-stack server on port 3000 and runs deterministic RAG and security guardrail unit tests via node:test.',
    fileScope: 'server.ts · src/lib/rag.test.ts',
    glowColor: 'rgba(95, 160, 78, 0.24)',
    renderIcon: () => <NodeJsBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'express',
    name: 'Express.js',
    category: 'Backend',
    versionLabel: 'express ^4.21.2 + multer',
    summary: 'API gateway handling multipart PDF uploads and guarded Gemini chat inference.',
    roleInProject:
      'Serves POST /api/upload and POST /api/chat while isolating GEMINI_API_KEY strictly on the server.',
    fileScope: 'server.ts (/api/upload, /api/chat)',
    glowColor: 'rgba(217, 130, 153, 0.26)',
    renderIcon: () => <ExpressBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'pdfjs',
    name: 'PDF.js (Mozilla)',
    category: 'AI & Parsing',
    versionLabel: 'pdfjs-dist ^6.5.438',
    summary: 'Extracts line-ordered text and numeric tables page by page from uploaded PDFs.',
    roleInProject:
      'Groups PDF text items by Y-coordinate transforms so columns, metrics, and clauses preserve exact page attribution.',
    fileScope: 'extractPagesFromPdfBuffer() in server.ts',
    glowColor: 'rgba(229, 50, 45, 0.24)',
    renderIcon: () => <PdfJsBrandIcon className="h-8 w-8" />,
  },
  {
    id: 'gemini',
    name: 'Google Gemini AI',
    category: 'AI & Parsing',
    versionLabel: '@google/genai · gemini-helium',
    summary: 'Server-side generative model synthesizing verified answers from retrieved chunks.',
    roleInProject:
      'Calls ai.interactions.create() with strict grounding instructions, multilingual handling, and zero server retention (store: false).',
    fileScope: 'server.ts · @google/genai ^2.4.0',
    glowColor: 'rgba(145, 104, 192, 0.26)',
    renderIcon: () => <GeminiBrandIcon className="h-8 w-8" />,
  },
];

const ARCHITECTURE_FILTERS: ArchitectureLayer[] = [
  { id: 'all', label: 'Full Blueprint' },
  { id: 'frontend', label: 'Client Interface' },
  { id: 'backend', label: 'Express & PDF Parser' },
  { id: 'rag', label: 'RAG & Gemini Engine' },
];

const USE_CASES: UseCaseItem[] = [
  {
    num: '01.',
    domain: 'Operations & Analytics',
    title: 'Quarterly Reports & Performance Audits',
    description:
      'Turn dense operational PDFs into exact regional comparisons and SLA summaries without misreading decimals.',
    sampleQuestion: '“Compare Q1 vs Q3 turnaround metrics across regional hubs with page citations.”',
    outcome: 'Structured Markdown tables + page verification',
  },
  {
    num: '02.',
    domain: 'Legal & Compliance',
    title: 'Vendor SLAs & Policy Clause Review',
    description:
      'Cross-search multiple contract annexes simultaneously to locate termination windows, uptime commitments, or exclusions.',
    sampleQuestion: '“What SLA uptime percentage and escalation clause appear in the vendor filing?”',
    outcome: 'Cross-PDF RRF fusion across attached files',
  },
  {
    num: '03.',
    domain: 'Academic & Exam Prep',
    title: 'Lecture Handouts, Papers & Study Notes',
    description:
      'Query textbooks and lab PDFs in natural English, Hindi, or Hinglish, then download Q&A notes for quick revision.',
    sampleQuestion: '“Summarize key experimental conclusions and export structured revision notes.”',
    outcome: '1-Click Markdown study guide download',
  },
  {
    num: '04.',
    domain: 'Engineering & SOPs',
    title: 'Technical Manuals & Runbook Lookups',
    description:
      'Pinpoint configuration steps, error codes, and exact reference tables with lexical BM25 precision.',
    sampleQuestion: '“List all gateway validation rules documented in section 3.”',
    outcome: 'Exact keyword + semantic passage match',
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-citations',
    question: 'How does DocuMind AI verify answers and avoid hallucinations?',
    answer:
      'Every answer is generated exclusively from the top-6 passages retrieved from your attached PDFs. Strict system instructions forbid guessing outside the context, a post-generation lexical check validates token overlap, and every response includes [filename, p. X] citations alongside an expandable evidence drawer.',
  },
  {
    id: 'faq-security',
    question: 'How do the prompt firewall and privacy guardrails work?',
    answer:
      'Incoming prompts pass through deterministic security checks that block instruction overrides, jailbreaks, script/SQL payloads, and requests probing for system prompts, environment keys, or personal data. Outgoing responses are also sanitized automatically to redact accidental email or token patterns.',
  },
  {
    id: 'faq-key',
    question: 'Is the Gemini API key exposed to the browser?',
    answer:
      'No. All calls to Google Gemini (@google/genai) execute exclusively inside the Express backend (server.ts) using the server-side GEMINI_API_KEY environment variable with store: false. The key is never bundled into frontend JavaScript.',
  },
  {
    id: 'faq-limits',
    question: 'What PDF limits and languages are supported?',
    answer:
      'You can attach up to 10 text-based PDFs per upload batch (up to 50 MB each) and maintain multiple isolated chat threads in the sidebar. Queries and conversational responses work seamlessly in English, Hindi, and Hinglish.',
  },
  {
    id: 'faq-history',
    question: 'Can I search, pin, rename, and export my chat history?',
    answer:
      'Yes. The left sidebar lets you search chats by title or attached filename, pin priority threads, rename or delete chats, clear history, toggle Light/Dark mode, and export any session into clean Markdown study notes.',
  },
];

const FOOTER_TOPICS: FooterTopicInfo[] = [
  {
    id: 'about-documind',
    group: 'Product',
    label: 'About DocuMind AI',
    title: 'DocuMind AI — Verifiable Document Intelligence',
    summary:
      'A full-stack Document-Based RAG workspace pairing hybrid retrieval with security-screened Gemini synthesis.',
    details: [
      'Every factual claim inside an answer traces back to an exact PDF filename and page number.',
      'Pairs a familiar workspace sidebar with local history management and 1-click Markdown study export.',
    ],
  },
  {
    id: 'retrieval-pipeline',
    group: 'Product',
    label: 'PDF Retrieval Pipeline',
    title: '7-Stage Extraction, Chunking & RRF Index',
    summary:
      'PDFs are parsed page by page with PDF.js, chunked into 900-character overlapping blocks, and scored with BM25 + Cosine RRF.',
    details: [
      'Inspect live indexed pages, file sizes, and chunk counts anytime inside the Document Pipeline view.',
      'Top-6 passages appear in an expandable evidence tray directly under every assistant reply.',
    ],
  },
  {
    id: 'study-export',
    group: 'Product',
    label: 'Study Notes Export',
    title: 'One-Click Markdown Study Notes',
    summary:
      'Download complete Q&A sessions, attached file lists, and page citations as a clean .md file.',
    details: [
      'Retains structured tables, headings, and page tags for exam review or team handoffs.',
      'Available in the workspace header as soon as a thread has at least one exchange.',
    ],
  },
  {
    id: 'gemini-model',
    group: 'Architecture',
    label: 'Gemini AI Model',
    title: 'Built-In Server-Side Gemini Engine',
    summary:
      'Powered by @google/genai (gemini-helium Interactions API) executed strictly on the Express backend.',
    details: [
      'Configured with strict RAG grounding rules and multilingual fluency across English, Hindi, and Hinglish.',
      'Credentials stay completely isolated inside server-side environment variables.',
    ],
  },
  {
    id: 'hybrid-rag',
    group: 'Architecture',
    label: 'Hybrid BM25 + Cosine',
    title: 'Dual Lexical & Vector Retrieval',
    summary:
      'Combines Okapi BM25 exact keyword matching with token & character-trigram TF-IDF cosine vectors via Reciprocal Rank Fusion.',
    details: [
      'Captures exact clauses, metric codes, and dates alongside paraphrased conceptual questions.',
      'Applies term coverage and phrase proximity reranking before selecting the top-6 snippets.',
    ],
  },
  {
    id: 'history-manager',
    group: 'Architecture',
    label: 'Chat History Manager',
    title: 'Persistent Thread & History Controls',
    summary:
      'Search, pin, rename, delete, or clear isolated PDF conversations from the collapsible sidebar.',
    details: [
      'Each thread keeps its own uploaded PDF index, chunk store, and retrieved evidence passages.',
      'Light and Dark themes plus thread state persist locally across reloads.',
    ],
  },
  {
    id: 'security-guardrails',
    group: 'Trust',
    label: 'Security Guardrails',
    title: 'Prompt Injection & Payload Firewall',
    summary:
      'Deterministic screening filters malicious prompt overrides, jailbreaks, script payloads, and SQL probes before inference.',
    details: [
      'Enforces a 4,000-character input ceiling and rejects system-prompt extraction attempts instantly.',
      'Post-response grounding validation verifies overlap between answers and retrieved PDF context.',
    ],
  },
  {
    id: 'privacy-policy',
    group: 'Trust',
    label: 'Zero-PII Privacy Policy',
    title: 'Zero Personal & Sensitive Info Exposure',
    summary:
      'DocuMind AI protects user privacy and strictly prevents exposing personal emails, identities, tokens, or API secrets.',
    details: [
      'Incoming personal/secret probes are blocked and outgoing patterns are redacted automatically.',
      'Zero personal identifiers or credentials are displayed anywhere in the interface or footer.',
    ],
  },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onOpenWorkspace,
  onTrySample,
}: LandingPageProps) {
  const [previewTab, setPreviewTab] = useState<'chat' | 'evidence'>('chat');
  const [previewThreadId, setPreviewThreadId] = useState<PreviewThreadId>('audit');
  const [techFilter, setTechFilter] = useState<'All' | 'Frontend' | 'Backend' | 'AI & Parsing'>('All');
  const [selectedTechId, setSelectedTechId] = useState<string>('gemini');
  const [archLayer, setArchLayer] = useState<'all' | 'frontend' | 'backend' | 'rag'>('all');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-citations');
  const [activeFooterTopic, setActiveFooterTopic] = useState<FooterTopicInfo | null>(FOOTER_TOPICS[0]);

  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const pageEl = pageContainerRef.current;
    const heroEl = heroSectionRef.current;
    if (!pageEl || !heroEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      pageEl.style.setProperty('--hero-scroll', '0px');
      pageEl.style.setProperty('--hero-mx', '0');
      pageEl.style.setProperty('--hero-my', '0');
      heroEl.style.setProperty('--hero-scroll', '0px');
      return;
    }

    let scrollRafId = 0;
    let pointerRafId = 0;
    let nextMx = 0;
    let nextMy = 0;

    const updateParallax = () => {
      scrollRafId = 0;
      const clamped = Math.max(0, Math.min(window.scrollY || 0, 720));
      pageEl.style.setProperty('--hero-scroll', `${clamped}px`);
      heroEl.style.setProperty('--hero-scroll', `${clamped}px`);
    };

    const updatePointer = () => {
      pointerRafId = 0;
      pageEl.style.setProperty('--hero-mx', nextMx.toFixed(3));
      pageEl.style.setProperty('--hero-my', nextMy.toFixed(3));
    };

    const handleScroll = () => {
      if (scrollRafId === 0) {
        scrollRafId = window.requestAnimationFrame(updateParallax);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      nextMx = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
      nextMy = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
      if (pointerRafId === 0) {
        pointerRafId = window.requestAnimationFrame(updatePointer);
      }
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      if (scrollRafId !== 0) window.cancelAnimationFrame(scrollRafId);
      if (pointerRafId !== 0) window.cancelAnimationFrame(pointerRafId);
    };
  }, []);

  const visibleTechItems =
    techFilter === 'All'
      ? TECH_STACK_ITEMS
      : TECH_STACK_ITEMS.filter((item) => item.category === techFilter);
  const selectedTech =
    TECH_STACK_ITEMS.find((t) => t.id === selectedTechId) ?? TECH_STACK_ITEMS[7];
  const activePreviewThread =
    PREVIEW_THREADS.find((thread) => thread.id === previewThreadId) ?? PREVIEW_THREADS[0];

  return (
    <div
      ref={pageContainerRef}
      className="relative min-h-screen overflow-x-clip bg-[#FAF5F0] text-[#140D10] dark:bg-[#0C090A] dark:text-[#FAF5F0]"
    >
      {/* Global Layered Atmospheric Background: Burgundy/Rosy/Obsidian Gradients, Moving Orbs, Organic Shapes, Dust & Pointer Depth */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Base atmospheric vignette gradient wash */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(158,66,91,0.22)_0%,rgba(241,232,223,0.48)_48%,rgba(107,29,47,0.1)_100%)] dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(124,31,54,0.4)_0%,rgba(18,8,11,0.94)_56%,#090607_100%)]" />

        {/* Pointer + scroll reactive plane A: large drifting Burgundy & Dark Rosy orbs */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--hero-mx, 0) * 26px), calc(var(--hero-my, 0) * 18px + var(--hero-scroll, 0px) * -0.1), 0)',
          }}
        >
          <div className="animate-orb-a absolute -top-36 -left-28 h-[38rem] w-[38rem] rounded-full bg-gradient-to-br from-[#6B1D2F]/30 via-[#C46B82]/22 to-transparent blur-[130px] dark:from-[#8E2941]/52 dark:via-[#6B1D2F]/32" />
          <div className="animate-orb-b absolute top-1/4 -right-32 h-[35rem] w-[35rem] rounded-full bg-gradient-to-bl from-[#9E425B]/26 via-[#D98299]/20 to-transparent blur-[135px] dark:from-[#9E425B]/38 dark:via-[#4A1220]/32" />
          <div className="animate-orb-c absolute -bottom-32 left-1/4 h-[30rem] w-[46rem] rounded-[46%_54%_60%_40%] bg-gradient-to-tr from-[#6B1D2F]/22 via-[#E8C5CF]/28 to-transparent blur-[125px] dark:from-[#4A1220]/46 dark:via-[#9E425B]/24" />
        </div>

        {/* Pointer + scroll reactive plane B: abstract organic ribbons & counter-depth */}
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform:
              'translate3d(calc(var(--hero-mx, 0) * -16px), calc(var(--hero-my, 0) * -12px + var(--hero-scroll, 0px) * -0.05), 0)',
          }}
        >
          <div className="animate-aurora-reverse absolute top-[12%] left-[12%] h-[22rem] w-[36rem] -rotate-12 rounded-[42%_58%_48%_52%] bg-gradient-to-r from-[#D98299]/24 via-[#9E425B]/14 to-transparent blur-[95px] dark:from-[#C46B82]/22 dark:via-[#6B1D2F]/18" />
          <div className="animate-aurora-slow absolute top-[46%] right-[10%] h-[20rem] w-[30rem] rotate-12 rounded-[58%_42%_54%_46%] bg-gradient-to-l from-[#6B1D2F]/18 via-[#D98299]/18 to-transparent blur-[100px] dark:from-[#6B1D2F]/28 dark:via-[#9E425B]/16" />
        </div>

        {/* Architectural subtle textures */}
        <div className="absolute inset-0 opacity-35 bg-luxury-grid" />
        <div className="absolute inset-0 opacity-50 bg-hero-dot-texture [mask-image:radial-gradient(ellipse_at_50%_28%,black_15%,transparent_72%)]" />

        {/* Floating luminous particles */}
        {AMBIENT_PARTICLES.map((p, idx) => (
          <span
            key={`orb-${idx}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--particle-dur': p.dur,
                '--particle-delay': p.delay,
              } as React.CSSProperties
            }
            className="animate-particle-float absolute rounded-full bg-[#8E364F]/48 shadow-[0_0_12px_rgba(196,107,130,0.55)] dark:bg-[#F4CBD5]/48 dark:shadow-[0_0_15px_rgba(244,203,213,0.65)]"
          />
        ))}

        {/* Tiny twinkling glowing dust specks */}
        {GLOWING_DUST_MOTES.map((m, idx) => (
          <span
            key={`dust-${idx}`}
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                '--dust-dur': m.dur,
                '--dust-delay': m.delay,
              } as React.CSSProperties
            }
            className="animate-dust-twinkle absolute rounded-full bg-[#6B1D2F]/55 shadow-[0_0_8px_rgba(158,66,91,0.5)] dark:bg-[#FAF5F0]/75 dark:shadow-[0_0_10px_rgba(244,203,213,0.85)]"
          />
        ))}
      </div>

      {/* Top Navigation Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[#E2D4C8]/90 bg-[#FAF5F0]/84 backdrop-blur-xl dark:border-[#34232B] dark:bg-[#0C090A]/84">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6">
          <a
            href="#top"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display text-base font-semibold tracking-tight text-[#4A1220] sm:gap-2.5 sm:text-lg dark:text-[#FAF5F0]"
          >
            <LogoMark size={20} className="text-[#6B1D2F] dark:text-[#D98299]" />
            <span>DocuMind AI</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#524249] md:flex dark:text-[#D5C1C8]"
          >
            <a
              href="#preview"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#6B1D2F] dark:hover:text-[#F0B6C5]"
            >
              Preview
            </a>
            <a
              href="#rag-workflow"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#6B1D2F] dark:hover:text-[#F0B6C5]"
            >
              RAG Pipeline
            </a>
            <a
              href="#features"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#6B1D2F] dark:hover:text-[#F0B6C5]"
            >
              Features
            </a>
            <a
              href="#tech-stack"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#6B1D2F] dark:hover:text-[#F0B6C5]"
            >
              Tech Stack
            </a>
            <a
              href="#faq"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#6B1D2F] dark:hover:text-[#F0B6C5]"
            >
              FAQ
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light cream theme' : 'Switch to obsidian dark theme'}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFCFC2] bg-[#F1E8DF]/75 text-[#4A1220] transition-colors hover:border-[#9E425B] hover:bg-[#FAF5F0] sm:h-9 sm:w-9 dark:border-[#34232B] dark:bg-[#161013] dark:text-[#F0B6C5] dark:hover:border-[#D98299]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6B1D2F] px-3 py-1.5 text-xs font-medium text-[#FAF5F0] shadow-xs transition-all duration-200 hover:bg-[#4A1220] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E425B] sm:px-4 sm:py-2 sm:text-sm dark:bg-[#FAF5F0] dark:text-[#140D10] dark:hover:bg-[#EFE6DD]"
            >
              <span>Open Workspace</span>
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* 1. Hero Section */}
        <section
          ref={heroSectionRef}
          className="relative overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16"
        >
          {/* Volumetric Backlit Light Blooms, Moving Pink/Burgundy Orbs & Specular Sweep Behind Hero Text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 flex justify-center transition-transform duration-300 ease-out"
            style={{
              transform:
                'translate3d(calc(var(--hero-mx, 0) * 28px), calc(var(--hero-my, 0) * 18px + var(--hero-scroll, 0px) * -0.18), 0)',
            }}
          >
            {/* Central large blurred burgundy-pink bloom behind hero copy */}
            <div className="animate-hero-reflect absolute left-1/2 top-4 h-[29rem] w-[58rem] rounded-full bg-gradient-to-b from-[#D98299]/34 via-[#9E425B]/18 to-transparent blur-[115px] dark:from-[#9E425B]/50 dark:via-[#6B1D2F]/28" />
            {/* Moving left & right ambient light orbs framing the heading */}
            <div className="animate-orb-a absolute top-10 left-[12%] h-[18rem] w-[24rem] rounded-full bg-radial from-[#C46B82]/32 via-[#9E425B]/12 to-transparent blur-[85px] dark:from-[#D98299]/28 dark:via-[#6B1D2F]/20" />
            <div className="animate-orb-b absolute top-16 right-[12%] h-[19rem] w-[24rem] rounded-full bg-radial from-[#6B1D2F]/22 via-[#D98299]/18 to-transparent blur-[90px] dark:from-[#8E2941]/42 dark:via-[#D98299]/18" />
            {/* Soft inner backlit halo directly behind headline */}
            <div className="animate-aurora-slow absolute top-16 h-[16rem] w-[38rem] rounded-full bg-radial from-[#FAF5F0]/80 via-[#F4CBD5]/30 to-transparent blur-[68px] dark:from-[#F4CBD5]/18 dark:via-[#8E2941]/22" />
          </div>

          {/* Occasional ambient light sweep passing softly across the hero aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="animate-hero-sweep absolute top-6 left-1/2 h-[22rem] w-[22rem] bg-gradient-to-r from-transparent via-[#F4CBD5]/35 to-transparent blur-3xl dark:via-[#E79EB2]/20" />
          </div>

          <div
            className="relative mx-auto max-w-6xl px-6 text-center"
            style={{
              transform:
                'translate3d(calc(var(--hero-mx, 0) * -6px), calc(var(--hero-my, 0) * -4px + var(--hero-scroll, 0px) * 0.06), 0)',
              willChange: 'transform',
            }}
          >
            <div className="mx-auto max-w-5xl">
              <div className="animate-hero-fade mb-3 font-mono text-xs font-medium tracking-[0.08em] text-[#8E364F] sm:text-[13px] dark:text-[#E79EB2]">
                Document-Grounded RAG Intelligence · Hybrid Search · Prompt Firewall
              </div>

              <h1
                className="mx-auto max-w-4xl text-[#140D10] dark:text-[#FAF5F0]"
                style={{
                  fontSize: 'clamp(2.25rem, 5.15vw, 4.55rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                  textShadow:
                    theme === 'dark'
                      ? '0 12px 48px rgba(217, 130, 153, 0.22)'
                      : '0 10px 36px rgba(107, 29, 47, 0.08)',
                }}
              >
                <span className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.24em]">
                  <span className="font-sans text-[0.94em] font-bold tracking-[-0.032em] text-[#1D1015] dark:text-[#FAF5F0]">
                    {['Upload', 'with'].map((word, idx) => (
                      <React.Fragment key={`lead-a-${word}-${idx}`}>
                        <span
                          className="animate-hero-word inline-block"
                          style={{ animationDelay: `${idx * 45}ms` }}
                        >
                          {word}
                        </span>
                        {idx === 0 ? ' ' : null}
                      </React.Fragment>
                    ))}
                  </span>{' '}
                  <span
                    className="animate-hero-word hero-word-gradient inline-block px-1 font-display text-[1.06em] font-bold italic tracking-[-0.02em]"
                    style={{ animationDelay: '100ms' }}
                  >
                    Ease,
                  </span>
                </span>

                <br />

                <span className="inline-flex items-baseline justify-center gap-x-[0.22em] whitespace-nowrap">
                  <span className="font-sans text-[0.82em] font-bold tracking-[-0.032em] text-[#3A1623] sm:text-[0.94em] dark:text-[#F4CBD5]">
                    <span
                      className="animate-hero-word inline-block"
                      style={{ animationDelay: '160ms' }}
                    >
                      Find
                    </span>
                  </span>{' '}
                  <span className="font-sans text-[0.84em] font-extrabold tracking-[-0.036em] text-[#140D10] sm:text-[0.96em] dark:text-[#FFFFFF]">
                    {['What', 'You', 'Need,'].map((word, idx) => (
                      <React.Fragment key={`lead-b-${word}-${idx}`}>
                        <span
                          className="animate-hero-word inline-block"
                          style={{ animationDelay: `${(idx + 4) * 45}ms` }}
                        >
                          {word}
                        </span>
                        {idx < 2 ? ' ' : null}
                      </React.Fragment>
                    ))}
                  </span>
                </span>

                <br />

                <span className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.24em]">
                  <span className="font-sans text-[0.92em] font-bold tracking-[-0.032em] text-[#1D1015] dark:text-[#FAF5F0]">
                    {['Get', 'Answers', 'with'].map((word, idx) => (
                      <React.Fragment key={`lead-c-${word}-${idx}`}>
                        <span
                          className="animate-hero-word inline-block"
                          style={{ animationDelay: `${(idx + 7) * 45}ms` }}
                        >
                          {word}
                        </span>
                        {idx < 2 ? ' ' : null}
                      </React.Fragment>
                    ))}
                  </span>{' '}
                  <span
                    className="animate-hero-word hero-word-gradient inline-block px-1 font-display text-[1.08em] font-bold italic tracking-[-0.02em]"
                    style={{ animationDelay: '465ms' }}
                  >
                    Speed.
                  </span>
                </span>
              </h1>

              <p
                className="animate-hero-slide-up mx-auto mt-6 max-w-[46rem] text-base leading-[1.7] font-normal text-[#524249] md:text-[1.1rem] dark:text-[#D5C1C8]"
                style={{ animationDelay: '520ms' }}
              >
                Built for precision{' '}
                <strong className="hero-keyword-glow font-semibold">document intelligence</strong>,{' '}
                powered by{' '}
                <strong className="hero-keyword-glow font-semibold">Gemini AI</strong>
                <br className="hidden md:inline" /> to deliver{' '}
                <strong className="hero-keyword-glow font-semibold">verified answers</strong> backed
                by exact{' '}
                <strong className="hero-keyword-glow font-semibold">page citations</strong> and
                prompt guardrails.
              </p>

              <div
                className="animate-hero-slide-up mt-8 flex items-center justify-center"
                style={{ animationDelay: '600ms' }}
              >
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#6B1D2F] px-8 py-3 text-sm font-semibold text-[#FAF5F0] shadow-[0_14px_34px_-10px_rgba(107,29,47,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4A1220] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E425B] dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Product Preview (#preview) */}
        <section id="preview" className="pb-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="relative">
              {/* Soft ambient radial bloom behind the preview frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-8 -top-10 bottom-4 rounded-[44px] bg-radial from-[#D98299]/24 via-[#6B1D2F]/8 to-transparent blur-3xl dark:from-[#9E425B]/26 dark:via-[#6B1D2F]/14"
              />

              {/* Hairline gradient architectural bezel */}
              <div className="relative rounded-[28px] bg-gradient-to-b from-[#E5CFC5] via-[#DFCFC2]/75 to-[#D4BEB3] p-px shadow-[0_32px_90px_-28px_rgba(74,18,32,0.28)] dark:from-[#4C2C38] dark:via-[#2C1B22] dark:to-[#1C1216] dark:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
                <div className="overflow-hidden rounded-[27px] bg-[#FCF9F6]/96 backdrop-blur-2xl dark:bg-[#110B0E]/96">
                  {/* Top Interactive Window Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE3DA] bg-[#FAF6F2]/85 px-5 py-3.5 sm:px-6 dark:border-[#291B21] dark:bg-[#160F12]/90">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E6D6CC] bg-[#FFFFFF] text-[#6B1D2F] shadow-2xs dark:border-[#3A242D] dark:bg-[#1E1418] dark:text-[#D98299]">
                        <LogoMark size={14} />
                      </span>
                      <span className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#1A1014] dark:text-[#FAF5F0]">
                        Workspace Preview
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-3.5 w-px bg-[#DFCFC2] sm:block dark:bg-[#3A242D]"
                      />
                      <span className="hidden items-center gap-1.5 truncate text-xs text-[#6F5C64] sm:inline-flex dark:text-[#B49FA7]">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                        <span>Enterprise_AI_Operations_2026.pdf · 3 pages</span>
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Switch workspace preview view"
                      className="flex items-center gap-1 rounded-xl border border-[#E4D6CB] bg-[#F3ECE5] p-1 dark:border-[#312128] dark:bg-[#0D080A]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={previewTab === 'chat'}
                        onClick={() => setPreviewTab('chat')}
                        className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                          previewTab === 'chat'
                            ? 'bg-[#6B1D2F] text-[#FAF5F0] shadow-xs dark:bg-[#C46B82] dark:text-[#0C090A]'
                            : 'text-[#5E4D54] hover:text-[#1A1014] dark:text-[#B9A4AC] dark:hover:text-[#FAF5F0]'
                        }`}
                      >
                        Grounded Chatbox
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={previewTab === 'evidence'}
                        onClick={() => setPreviewTab('evidence')}
                        className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                          previewTab === 'evidence'
                            ? 'bg-[#6B1D2F] text-[#FAF5F0] shadow-xs dark:bg-[#C46B82] dark:text-[#0C090A]'
                            : 'text-[#5E4D54] hover:text-[#1A1014] dark:text-[#B9A4AC] dark:hover:text-[#FAF5F0]'
                        }`}
                      >
                        Retrieved Evidence
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[272px_1fr]">
                    {/* Interactive Sidebar Preview */}
                    <div className="hidden border-r border-[#EDE3DA] bg-[#F8F3EE]/85 p-4 md:flex md:flex-col md:justify-between dark:border-[#291B21] dark:bg-[#0E090B]/90">
                      <div>
                        <button
                          type="button"
                          onClick={onOpenWorkspace}
                          className="mb-5 flex w-full cursor-pointer items-center justify-between rounded-xl bg-[#6B1D2F] px-3.5 py-2.5 text-xs font-semibold text-[#FAF5F0] shadow-xs transition-all hover:bg-[#4A1220] dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>New chat</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <div className="px-2 pb-2 text-[11px] font-medium tracking-[0.04em] text-[#8B6F78] uppercase dark:text-[#A9949D]">
                          Threads
                        </div>

                        <div className="space-y-1">
                          {PREVIEW_THREADS.map((thread) => {
                            const isActive = thread.id === activePreviewThread.id;
                            return (
                              <button
                                key={thread.id}
                                type="button"
                                onClick={() => setPreviewThreadId(thread.id)}
                                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-all ${
                                  isActive
                                    ? 'bg-[#FFFFFF] font-semibold text-[#1A1014] shadow-2xs ring-1 ring-[#E2D3C8] dark:bg-[#1E1418] dark:text-[#FAF5F0] dark:ring-[#432934]'
                                    : 'font-medium text-[#5E4D54] hover:bg-[#EFE6DD]/70 hover:text-[#1A1014] dark:text-[#AA959E] dark:hover:bg-[#1A1115] dark:hover:text-[#FAF5F0]'
                                }`}
                              >
                                <span className="truncate">{thread.title}</span>
                                <span
                                  className={`shrink-0 font-mono text-[10px] ${
                                    isActive
                                      ? 'text-[#8E364F] dark:text-[#D98299]'
                                      : 'text-[#8B767F] dark:text-[#7D6870]'
                                  }`}
                                >
                                  {thread.pagesLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-[#EAE0D7] pt-3.5 font-mono text-[11px] text-[#75626A] dark:border-[#291B21] dark:text-[#A9949D]">
                        <Lock className="h-3 w-3 shrink-0 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                        <span>Prompt Firewall · Zero PII</span>
                      </div>
                    </div>

                    {/* Chat / Evidence Pane */}
                    <div className="flex min-w-0 flex-col justify-between bg-[#FFFFFF]/70 p-4 sm:p-7 dark:bg-[#130C0F]/75">
                      <div>
                        {/* Mobile thread selector */}
                        <div className="mb-4 flex flex-wrap gap-1.5 md:hidden">
                          {PREVIEW_THREADS.map((thread) => {
                            const isActive = thread.id === activePreviewThread.id;
                            return (
                              <button
                                key={thread.id}
                                type="button"
                                onClick={() => setPreviewThreadId(thread.id)}
                                className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                                  isActive
                                    ? 'bg-[#6B1D2F] text-[#FAF5F0] dark:bg-[#C46B82] dark:text-[#0C090A]'
                                    : 'border border-[#E4D6CB] bg-[#FAF6F2] text-[#5E4D54] dark:border-[#312128] dark:bg-[#1B1316] dark:text-[#B9A4AC]'
                                }`}
                              >
                                {thread.title}
                              </button>
                            );
                          })}
                        </div>

                        {previewTab === 'chat' ? (
                          <div className="space-y-5">
                            <div className="flex justify-end">
                              <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-[#6B1D2F] to-[#4E1422] px-4 py-3 text-[13.5px] leading-snug text-[#FAF5F0] shadow-xs sm:max-w-md dark:from-[#8C2B42] dark:to-[#5C1829]">
                                {activePreviewThread.prompt}
                              </div>
                            </div>

                            <div className="flex items-start gap-3.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E7D8CE] bg-[#FFFFFF] text-[#6B1D2F] shadow-2xs dark:border-[#3A242D] dark:bg-[#1E1418] dark:text-[#D98299]">
                                <LogoMark size={15} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="space-y-3 text-[14px] leading-[1.65] text-[#2B1E23] dark:text-[#DFCFD5]">
                                  {activePreviewThread.paragraphs.map((para, idx) => (
                                    <p key={`${activePreviewThread.id}-para-${idx}`}>
                                      {para.before}
                                      <strong className="font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                                        {para.highlight}
                                      </strong>
                                      {para.after}
                                      <button
                                        type="button"
                                        onClick={() => setPreviewTab('evidence')}
                                        className="ml-1.5 inline-flex cursor-pointer items-center rounded-md border border-[#E6CBD3] bg-[#FDF4F6] px-1.5 py-0.5 align-baseline font-mono text-[11px] font-medium text-[#7C2338] transition-colors hover:border-[#9E425B] hover:bg-[#F7E5EA] dark:border-[#4D2A37] dark:bg-[#28151D] dark:text-[#E9A6B8] dark:hover:bg-[#3A1E29]"
                                      >
                                        {para.pageLabel}
                                      </button>
                                    </p>
                                  ))}
                                </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE5DC] pt-3 text-xs text-[#6F5C64] dark:border-[#291B21] dark:text-[#A9949D]">
                                  <span className="truncate font-mono text-[11px]">
                                    Verified · Enterprise_AI_Operations_2026.pdf
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setPreviewTab('evidence')}
                                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-[#6B1D2F] transition-colors hover:text-[#4A1220] dark:text-[#D98299] dark:hover:text-[#F0B6C5]"
                                  >
                                    <span>Inspect Evidence</span>
                                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-medium text-[#8E364F] dark:text-[#D98299]">
                                Retrieved Hybrid RRF Chunks · {activePreviewThread.title}
                              </span>
                              <button
                                type="button"
                                onClick={() => setPreviewTab('chat')}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#6B1D2F] hover:text-[#4A1220] dark:text-[#D98299] dark:hover:text-[#FAF5F0]"
                              >
                                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Back to answer</span>
                              </button>
                            </div>

                            <div className="grid gap-3.5 sm:grid-cols-2">
                              {activePreviewThread.evidence.map((chunk, idx) => (
                                <div
                                  key={`${activePreviewThread.id}-ev-${idx}`}
                                  className="rounded-2xl border border-[#EAE0D7] bg-[#FFFFFF] p-4 text-xs shadow-2xs dark:border-[#2F2026] dark:bg-[#1A1115]"
                                >
                                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                                    <span className="font-semibold text-[#6B1D2F] dark:text-[#D98299]">
                                      Page {chunk.page}
                                    </span>
                                    <span className="text-[#8B767F] dark:text-[#A9949D]">
                                      {chunk.method}
                                    </span>
                                  </div>
                                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#36282E] dark:text-[#DFCFD5]">
                                    {chunk.excerpt}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Floating Composer Bar */}
                      <div className="mt-7 flex min-w-0 items-center gap-3 rounded-2xl border border-[#E5D7CC] bg-[#FFFFFF] p-2 pl-4 shadow-[0_8px_24px_-14px_rgba(74,18,32,0.18)] transition-colors hover:border-[#D3B9AA] dark:border-[#34232B] dark:bg-[#191014] dark:shadow-none dark:hover:border-[#523440]">
                        <Search className="h-4 w-4 shrink-0 text-[#9B848D] dark:text-[#8E7780]" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-sm text-[#7A666E] dark:text-[#A9949D]">
                          <span className="sm:hidden">Ask about your PDFs...</span>
                          <span className="hidden sm:inline">
                            Ask any question about your uploaded PDFs...
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={onOpenWorkspace}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-[#FAF5F0] shadow-xs transition-all hover:bg-[#4A1220] dark:bg-[#C46B82] dark:text-[#0C090A] dark:hover:bg-[#D98299]"
                        >
                          <span>Launch Chat</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Detailed Interactive 7-Stage Animated RAG Pipeline (#rag-workflow) */}
        <section
          id="rag-workflow"
          className="border-t border-[#E2D4C8] bg-[#F1E8DF]/65 py-24 backdrop-blur-sm dark:border-[#34232B] dark:bg-[#120C0E]/75"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-12 max-w-3xl">
              <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                Live Document Pipeline
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                Watch how a PDF moves from upload to verified AI answer
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#524249] md:text-lg dark:text-[#D5C1C8]">
                Every uploaded document flows continuously along a live neural path through
                extraction, chunking, vector & lexical scoring, session storage, top-6 retrieval,
                and guarded Gemini synthesis.
              </p>
            </div>

            <RagPipelineDiagram onOpenWorkspace={onOpenWorkspace} />
          </div>
        </section>

        {/* 4. Features & Advantages (#features) — Asymmetric 3D Bento Grid */}
        <section id="features" className="border-t border-[#E2D4C8] py-24 dark:border-[#34232B]">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-3xl">
              <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                Features & Advantages
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                Built for exact citations, strict security, and speed
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#524249] md:text-lg dark:text-[#D5C1C8]">
                Hover any card to experience subtle 3D depth and inspect why DocuMind outperforms
                generic ungrounded AI chatboxes.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Feature 1 (7 cols) */}
              <InteractiveTiltCard
                as="article"
                glowColor="rgba(196, 107, 130, 0.25)"
                className="rounded-3xl border border-[#E2D4C8] bg-[#FAF5F0] p-7 shadow-sm hover:border-[#9E425B] hover:shadow-xl lg:col-span-7 dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299]"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E2D4C8] bg-[#F5E6EA] text-[#6B1D2F] dark:border-[#42232D] dark:bg-[#6B1D2F]/35 dark:text-[#F0B6C5]">
                        <Search className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-medium text-[#8E364F] dark:text-[#D98299]">
                        Hybrid BM25 + Cosine RRF
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                      Dual-Signal Retrieval Beats Keyword-Only or Vector-Only Search
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                      Combines exact Okapi BM25 term matching with token & character-trigram TF-IDF
                      cosine vectors, merged via Reciprocal Rank Fusion so exact clause IDs, numbers,
                      and natural-language paraphrases all rank accurately.
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#EAE0D7] pt-4 text-xs dark:border-[#2C1E24]">
                    <div>
                      <div className="font-mono font-semibold text-[#4A1220] tabular-nums dark:text-[#FAF5F0]">
                        900 chars
                      </div>
                      <div className="text-[#75626A] dark:text-[#A9949D]">Chunk window</div>
                    </div>
                    <div>
                      <div className="font-mono font-semibold text-[#4A1220] tabular-nums dark:text-[#FAF5F0]">
                        180 chars
                      </div>
                      <div className="text-[#75626A] dark:text-[#A9949D]">Slide overlap</div>
                    </div>
                    <div>
                      <div className="font-mono font-semibold text-[#4A1220] tabular-nums dark:text-[#FAF5F0]">
                        Top 6
                      </div>
                      <div className="text-[#75626A] dark:text-[#A9949D]">Evidence hits</div>
                    </div>
                  </div>
                </div>
              </InteractiveTiltCard>

              {/* Feature 2 (5 cols — Deep Burgundy Luxury Highlight) */}
              <InteractiveTiltCard
                as="article"
                glowColor="rgba(250, 245, 240, 0.2)"
                className="rounded-3xl border border-[#561827] bg-gradient-to-br from-[#4A1220] via-[#2A0B13] to-[#120A0D] p-7 text-[#FAF5F0] shadow-lg hover:border-[#D98299] hover:shadow-2xl lg:col-span-5"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#F0B6C5]">
                        <Lock className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-medium text-[#F0B6C5]">
                        Security & Zero PII
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-xl font-semibold text-white">
                      Prompt Firewall & Secret Redaction
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E7D4DB]">
                      Deterministic guardrails stop prompt overrides, jailbreaks, script payloads,
                      and secret extraction probes before touching the model, and strip sensitive
                      patterns from output.
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-xs text-[#F4E6EA]">
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#D98299]" aria-hidden="true" />
                      <span>Server-side GEMINI_API_KEY never reaches browser</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#D98299]" aria-hidden="true" />
                      <span>Abstains cleanly when PDFs lack the requested fact</span>
                    </div>
                  </div>
                </div>
              </InteractiveTiltCard>

              {/* Feature 3 (4 cols) */}
              <InteractiveTiltCard
                as="article"
                glowColor="rgba(196, 107, 130, 0.22)"
                className="rounded-3xl border border-[#E2D4C8] bg-[#FAF5F0] p-6 shadow-sm hover:border-[#9E425B] hover:shadow-xl lg:col-span-4 dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D4C8] bg-[#F1E8DF] text-[#6B1D2F] dark:border-[#34232B] dark:bg-[#24171D] dark:text-[#D98299]">
                  <Table2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  Table & Metric Precision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  PDF.js coordinate parsing preserves column alignment and figures cleanly into
                  structured Markdown tables.
                </p>
              </InteractiveTiltCard>

              {/* Feature 4 (4 cols) */}
              <InteractiveTiltCard
                as="article"
                glowColor="rgba(196, 107, 130, 0.22)"
                className="rounded-3xl border border-[#E2D4C8] bg-[#FAF5F0] p-6 shadow-sm hover:border-[#9E425B] hover:shadow-xl lg:col-span-4 dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D4C8] bg-[#F1E8DF] text-[#6B1D2F] dark:border-[#34232B] dark:bg-[#24171D] dark:text-[#D98299]">
                  <History className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  Searchable Sidebar History
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  Filter past threads, pin key audits, rename sessions, clear history, and switch
                  between Cream Light and Obsidian Dark themes.
                </p>
              </InteractiveTiltCard>

              {/* Feature 5 (4 cols) */}
              <InteractiveTiltCard
                as="article"
                glowColor="rgba(196, 107, 130, 0.22)"
                className="rounded-3xl border border-[#E2D4C8] bg-[#FAF5F0] p-6 shadow-sm hover:border-[#9E425B] hover:shadow-xl lg:col-span-4 dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2D4C8] bg-[#F1E8DF] text-[#6B1D2F] dark:border-[#34232B] dark:bg-[#24171D] dark:text-[#D98299]">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  Evidence Drawer & Study Export
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  Verify exact retrieved quotes under every reply and export Q&A transcripts with
                  page references to Markdown in one click.
                </p>
              </InteractiveTiltCard>
            </div>
          </div>
        </section>

        {/* 5. Working Process (#working-process) — Connected Editorial Step Rail */}
        <section
          id="working-process"
          className="border-t border-[#E2D4C8] bg-[#F1E8DF]/65 py-24 backdrop-blur-sm dark:border-[#34232B] dark:bg-[#120C0E]/75"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                  Working Process
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                  Four simple steps from PDF upload to verified insight
                </h2>
              </div>
              <span className="font-mono text-xs text-[#75626A] dark:text-[#A9949D]">
                Session-isolated · Zero setup required
              </span>
            </div>

            <div className="relative mt-12">
              {/* Continuous horizontal step rail linking medallion nodes (desktop lg+) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-6 right-16 left-6 hidden h-px bg-gradient-to-r from-[#6B1D2F]/60 via-[#9E425B] to-[#D98299]/60 lg:block"
              />

              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                {WORKING_STEPS.map((step) => (
                  <div
                    key={step.num}
                    className="group relative flex flex-col border-l border-[#D8C5BC] pl-5 lg:border-l-0 lg:pl-0 dark:border-[#3A242D]"
                  >
                    <div className="relative z-10 flex items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#9E425B]/50 bg-[#FAF5F0] font-mono text-sm font-semibold text-[#6B1D2F] shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:border-[#6B1D2F] group-hover:bg-[#6B1D2F] group-hover:text-[#FAF5F0] dark:border-[#D98299]/40 dark:bg-[#1B1115] dark:text-[#F0B6C5] dark:group-hover:border-[#D98299] dark:group-hover:bg-[#6B1D2F]">
                        {step.num}
                      </div>
                    </div>

                    <div className="mt-5 flex-1 rounded-2xl border border-[#E2D4C8]/80 bg-[#FAF5F0]/90 p-5 backdrop-blur-md transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#9E425B] group-hover:bg-[#FAF5F0] group-hover:shadow-md dark:border-[#34232B] dark:bg-[#161013]/90 dark:group-hover:border-[#D98299] dark:group-hover:bg-[#1A1115]">
                      <div className="font-mono text-[11px] font-medium text-[#8E364F] dark:text-[#D98299]">
                        {step.tag}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                        {step.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Tech Stack with Real Official Icons (#tech-stack) */}
        <section id="tech-stack" className="border-t border-[#E2D4C8] py-24 dark:border-[#34232B]">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                  Verified Tech Stack
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                  Actual frameworks & tools built into DocuMind AI
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#524249] md:text-lg dark:text-[#D5C1C8]">
                  Every card represents a real dependency running in this project, paired with its
                  official emblem. Click any card to inspect its codebase role.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter technologies by layer"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2D4C8] bg-[#F1E8DF] p-1 dark:border-[#34232B] dark:bg-[#161013]"
              >
                {(['All', 'Frontend', 'Backend', 'AI & Parsing'] as const).map((tab) => {
                  const active = techFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTechFilter(tab)}
                      className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#6B1D2F] text-[#FAF5F0] shadow-xs'
                          : 'text-[#524249] hover:text-[#140D10] dark:text-[#CBB5BD] dark:hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleTechItems.map((tech) => {
                const isSelected = tech.id === selectedTechId;
                return (
                  <InteractiveTiltCard
                    key={tech.id}
                    as="button"
                    ariaPressed={isSelected}
                    onClick={() => setSelectedTechId(tech.id)}
                    glowColor={tech.glowColor}
                    maxTilt={6}
                    className={`flex h-full cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left ${
                      isSelected
                        ? 'border-[#6B1D2F] bg-[#FAF5F0] shadow-[0_18px_40px_-20px_rgba(107,29,47,0.42)] dark:border-[#D98299] dark:bg-[#1C1216]'
                        : 'border-[#E2D4C8] bg-[#FAF5F0]/85 shadow-sm hover:border-[#9E425B] hover:shadow-lg dark:border-[#34232B] dark:bg-[#161013] dark:hover:border-[#D98299]/70'
                    }`}
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E6D9CE] bg-[#F1E8DF] transition-transform duration-300 group-hover:scale-105 dark:border-[#34232B] dark:bg-[#0C090A]">
                            {tech.renderIcon()}
                          </div>
                          <span className="font-mono text-[11px] font-medium text-[#8E364F] dark:text-[#D98299]">
                            {tech.category}
                          </span>
                        </div>

                        <h3 className="mt-4 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                          {tech.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                          {tech.summary}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[#EAE0D7] pt-3 font-mono text-[11px] text-[#75626A] dark:border-[#2C1E24] dark:text-[#A9949D]">
                        {tech.versionLabel}
                      </div>
                    </div>
                  </InteractiveTiltCard>
                );
              })}
            </div>

            {/* Selected Technology Role Spotlight */}
            <div className="mt-6 grid gap-5 rounded-3xl border border-[#42232D] bg-[#0F090B] p-6 text-[#FAF5F0] shadow-lg sm:p-7 lg:grid-cols-[1.4fr_1fr] lg:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/5">
                  {selectedTech.renderIcon()}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#D98299]">
                    <span className="font-mono font-semibold">{selectedTech.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedTech.versionLabel}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl font-semibold text-white">
                    Role of {selectedTech.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#DFCFD5]">
                    {selectedTech.roleInProject}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <div>
                  <div className="font-mono text-[11px] text-[#D98299]">Project Scope</div>
                  <div className="mt-1 font-mono text-xs text-[#FAF5F0]">
                    {selectedTech.fileScope}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FAF5F0] px-5 py-2 text-xs font-semibold text-[#140D10] transition-colors hover:bg-white"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 7. System Architecture (#architecture) */}
        <section
          id="architecture"
          className="border-t border-[#E2D4C8] bg-[#F1E8DF]/65 py-24 backdrop-blur-sm dark:border-[#34232B] dark:bg-[#120C0E]/75"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                  System Architecture
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                  Three-tier design keeping parsing fast and secrets private
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Highlight system architecture layer"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2D4C8] bg-[#FAF5F0] p-1 dark:border-[#34232B] dark:bg-[#161013]"
              >
                {ARCHITECTURE_FILTERS.map((tab) => {
                  const active = archLayer === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setArchLayer(tab.id)}
                      className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#6B1D2F] text-[#FAF5F0]'
                          : 'text-[#524249] hover:text-[#140D10] dark:text-[#CBB5BD] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Tier 1 */}
              <div
                className={`rounded-3xl border p-6 transition-all duration-300 ${
                  archLayer === 'all' || archLayer === 'frontend'
                    ? 'border-[#9E425B] bg-[#FAF5F0] opacity-100 shadow-md dark:border-[#D98299] dark:bg-[#161013]'
                    : 'border-[#E2D4C8] bg-[#FAF5F0]/60 opacity-50 dark:border-[#34232B] dark:bg-[#161013]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#6B1D2F] dark:text-[#D98299]">
                    Tier 01 · Client SPA
                  </span>
                  <Layers className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  React 19 + Workspace UI
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  Manages attached PDF chips, sidebar history search/pin/rename/delete, theme toggle,
                  evidence passage toggle, and Markdown export.
                </p>
                <div className="mt-5 space-y-2 border-t border-[#EAE0D7] pt-4 text-xs dark:border-[#2C1E24]">
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Entry</span>
                    <span className="font-mono font-medium">src/App.tsx</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Persistence</span>
                    <span className="font-mono font-medium">localStorage threads</span>
                  </div>
                </div>
              </div>

              {/* Tier 2 */}
              <div
                className={`rounded-3xl border p-6 transition-all duration-300 ${
                  archLayer === 'all' || archLayer === 'backend'
                    ? 'border-[#9E425B] bg-[#FAF5F0] opacity-100 shadow-md dark:border-[#D98299] dark:bg-[#161013]'
                    : 'border-[#E2D4C8] bg-[#FAF5F0]/60 opacity-50 dark:border-[#34232B] dark:bg-[#161013]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#6B1D2F] dark:text-[#D98299]">
                    Tier 02 · Express Gateway
                  </span>
                  <Server className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  PDF Parser & API Isolation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  Multer ingests up to 10 PDFs in memory while PDF.js extracts line-ordered pages.
                  Built-in Gemini credentials stay strictly inside server.ts.
                </p>
                <div className="mt-5 space-y-2 border-t border-[#EAE0D7] pt-4 text-xs dark:border-[#2C1E24]">
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Upload Route</span>
                    <span className="font-mono font-medium">POST /api/upload</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Credentials</span>
                    <span className="font-mono font-medium">Server process.env</span>
                  </div>
                </div>
              </div>

              {/* Tier 3 */}
              <div
                className={`rounded-3xl border p-6 transition-all duration-300 ${
                  archLayer === 'all' || archLayer === 'rag'
                    ? 'border-[#9E425B] bg-[#FAF5F0] opacity-100 shadow-md dark:border-[#D98299] dark:bg-[#161013]'
                    : 'border-[#E2D4C8] bg-[#FAF5F0]/60 opacity-50 dark:border-[#34232B] dark:bg-[#161013]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#6B1D2F] dark:text-[#D98299]">
                    Tier 03 · RAG & Gemini
                  </span>
                  <Database className="h-4 w-4 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  Retrieval, Firewall & Synthesis
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                  Screens prompts for injections/PII, retrieves top-6 hybrid passages, generates
                  answers via @google/genai, and verifies lexical overlap.
                </p>
                <div className="mt-5 space-y-2 border-t border-[#EAE0D7] pt-4 text-xs dark:border-[#2C1E24]">
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Chat Route</span>
                    <span className="font-mono font-medium">POST /api/chat</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#75626A] dark:text-[#A9949D]">Tests</span>
                    <span className="font-mono font-medium">src/lib/rag.test.ts</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Use Cases (#use-cases) */}
        <section id="use-cases" className="border-t border-[#E2D4C8] py-24 dark:border-[#34232B]">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-3xl">
              <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                Use Cases
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                Designed for high-trust document workflows
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
              {USE_CASES.map((uc) => (
                <div
                  key={uc.num}
                  className="flex flex-col justify-between rounded-3xl border border-[#E2D4C8] bg-[#FAF5F0]/90 p-6 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9E425B] hover:shadow-md dark:border-[#34232B] dark:bg-[#161013]/90 dark:hover:border-[#D98299]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-[#6B1D2F] dark:text-[#D98299]">
                        {uc.num} {uc.domain}
                      </span>
                      <span className="text-[#75626A] dark:text-[#A9949D]">{uc.outcome}</span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                      {uc.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                      {uc.description}
                    </p>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#EAE0D7] bg-[#F1E8DF]/65 px-4 py-3 font-mono text-xs text-[#4A1220] dark:border-[#2C1E24] dark:bg-[#120C0E] dark:text-[#E7C6D0]">
                    {uc.sampleQuestion}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. FAQ Section (#faq) */}
        <section
          id="faq"
          className="border-t border-[#E2D4C8] bg-[#F1E8DF]/65 py-24 backdrop-blur-sm dark:border-[#34232B] dark:bg-[#120C0E]/75"
        >
          <div className="mx-auto max-w-4xl px-6">
            <div className="text-center">
              <div className="font-mono text-xs font-medium tracking-wider text-[#8E364F] uppercase dark:text-[#D98299]">
                Frequently Asked Questions
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.025em] text-[#140D10] sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08] dark:text-[#FAF5F0]">
                Clear answers about accuracy, security & privacy
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#E2D4C8] bg-[#FAF5F0]/90 backdrop-blur-md transition-colors dark:border-[#34232B] dark:bg-[#161013]/90"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left"
                    >
                      <span className="font-display text-base font-semibold text-[#140D10] sm:text-lg dark:text-[#FAF5F0]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#6B1D2F] transition-transform duration-200 dark:text-[#D98299] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#EAE0D7] px-6 py-4 text-sm leading-relaxed text-[#524249] dark:border-[#2C1E24] dark:text-[#D5C1C8]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 10. Final CTA */}
        <section className="border-t border-[#E2D4C8] py-24 dark:border-[#34232B]">
          <div className="mx-auto max-w-6xl px-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#561827] bg-gradient-to-br from-[#4A1220] via-[#260B12] to-[#0C090A] px-8 py-14 text-[#FAF5F0] shadow-[0_32px_90px_-24px_rgba(107,29,47,0.55)] sm:px-14 sm:py-16">
              <div
                aria-hidden="true"
                className="animate-aurora-slow pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#C46B82]/30 blur-[100px]"
              />
              <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-[#F0B6C5] uppercase">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Security Guardrails Armed · Page-Cited Verification</span>
                  </div>
                  <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
                    Ready to analyze your PDFs with verifiable proof?
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#DFCFD5]">
                    Open the workspace to upload your own documents or test immediately with our
                    built-in Enterprise Operations Report.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenWorkspace}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FAF5F0] px-6 py-3 text-sm font-semibold text-[#140D10] shadow-md transition-all hover:bg-white"
                  >
                    <span>Open Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onTrySample}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-medium text-[#FAF5F0] backdrop-blur-md transition-colors hover:bg-white/15"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Load Sample PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Interactive Footer (Zero PII) */}
      <footer
        id="footer-info"
        className="relative z-10 border-t border-[#E2D4C8] bg-[#F1E8DF]/92 py-14 text-sm text-[#524249] backdrop-blur-md dark:border-[#34232B] dark:bg-[#0A0708]/92 dark:text-[#CBB5BD]"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2 font-display text-base font-semibold text-[#4A1220] dark:text-[#FAF5F0]">
                <LogoMark size={20} className="text-[#6B1D2F] dark:text-[#D98299]" />
                <span>DocuMind AI</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#75626A] dark:text-[#A9949D]">
                Document-based RAG workspace powered by Gemini AI. Select any link to inspect its
                specification.
              </p>
            </div>

            {(['Product', 'Architecture', 'Trust'] as const).map((group) => (
              <div key={group}>
                <div className="font-mono text-xs font-semibold text-[#8E364F] dark:text-[#D98299]">
                  {group}
                </div>
                <ul className="mt-3 space-y-2">
                  {FOOTER_TOPICS.filter((item) => item.group === group).map((item) => {
                    const isActive = activeFooterTopic?.id === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => setActiveFooterTopic(item)}
                          className={`cursor-pointer text-left text-sm transition-colors ${
                            isActive
                              ? 'font-semibold text-[#4A1220] underline decoration-[#C46B82] underline-offset-4 dark:text-white dark:decoration-[#D98299]'
                              : 'text-[#524249] hover:text-[#140D10] dark:text-[#CBB5BD] dark:hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {activeFooterTopic && (
            <div
              role="region"
              aria-label={`Details for ${activeFooterTopic.title}`}
              className="mt-10 rounded-2xl border border-[#DFCFC2] bg-[#FAF5F0] p-6 shadow-sm dark:border-[#34232B] dark:bg-[#161013]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-mono text-xs font-medium text-[#8E364F] dark:text-[#D98299]">
                    {activeFooterTopic.group} Documentation
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                    {activeFooterTopic.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close footer info panel"
                  onClick={() => setActiveFooterTopic(null)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#75626A] transition-colors hover:bg-[#F1E8DF] hover:text-[#140D10] dark:text-[#A9949D] dark:hover:bg-[#24171D] dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                {activeFooterTopic.summary}
              </p>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {activeFooterTopic.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-2 rounded-xl border border-[#EAE0D7] bg-[#F1E8DF]/70 p-3 text-xs leading-relaxed text-[#36282E] dark:border-[#2C1E24] dark:bg-[#120C0E] dark:text-[#DFCFD5]"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B1D2F] dark:text-[#D98299]"
                      aria-hidden="true"
                    />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#DFCFC2] pt-6 text-xs text-[#75626A] dark:border-[#34232B] dark:text-[#A9949D]">
            <span>DocuMind AI · Secure Multi-PDF RAG Workspace</span>
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="cursor-pointer font-semibold text-[#6B1D2F] transition-colors hover:text-[#4A1220] dark:text-[#D98299] dark:hover:text-[#F0B6C5]"
            >
              Open Workspace →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
