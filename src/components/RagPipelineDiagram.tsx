import {
  ArrowRight,
  Binary,
  Database,
  FileSearch,
  FileUp,
  Layers,
  ScanText,
  Sparkles,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { GeminiBrandIcon, PdfJsBrandIcon } from './BrandIcons';

export interface PipelineStageNode {
  id: string;
  step: string;
  title: string;
  shortTag: string;
  explanation: string;
  inputPacket: string;
  outputPacket: string;
  techRole: string;
}

const PIPELINE_STAGES: PipelineStageNode[] = [
  {
    id: 'upload',
    step: '01',
    title: 'Upload',
    shortTag: 'Multi-PDF stream',
    explanation:
      'You attach up to 10 PDF documents (up to 50 MB each) via the workspace composer or load the sample operations report. Files transfer directly to the Express memory buffer.',
    inputPacket: 'Raw .pdf files (up to 10 documents)',
    outputPacket: 'Validated binary buffers',
    techRole: 'Express + Multer (memoryStorage) in server.ts',
  },
  {
    id: 'extraction',
    step: '02',
    title: 'Text Extraction',
    shortTag: 'Page-by-page',
    explanation:
      'PDF.js reads every page sequentially, inspecting text Y-coordinates so multi-column notes, headings, and numeric tables stay ordered per page.',
    inputPacket: 'Binary PDF stream',
    outputPacket: 'Ordered DocumentPage[] with page numbers',
    techRole: 'pdfjs-dist (Mozilla PDF.js) in server.ts',
  },
  {
    id: 'chunking',
    step: '03',
    title: 'Chunking',
    shortTag: '900 chars · 180 bridge',
    explanation:
      'Long pages are split along paragraph and sentence boundaries into 900-character blocks with a 180-character sliding overlap so table rows and clauses stay connected.',
    inputPacket: 'Full DocumentPage[] text',
    outputPacket: 'Metadata-stamped DocumentChunk[]',
    techRole: 'Recursive chunkDocumentPages() in src/lib/rag.ts',
  },
  {
    id: 'embeddings',
    step: '04',
    title: 'Embeddings',
    shortTag: 'TF-IDF + 3-gram',
    explanation:
      'Each chunk and incoming query is transformed into sparse token TF-IDF vectors alongside character-trigram semantic vectors and Okapi BM25 term statistics.',
    inputPacket: 'DocumentChunk[] + User query',
    outputPacket: 'Weighted lexical & vector representations',
    techRole: 'computeTfIdfCosineScores() & Okapi BM25 in src/lib/rag.ts',
  },
  {
    id: 'vector-db',
    step: '05',
    title: 'Vector Database',
    shortTag: 'Session chunk store',
    explanation:
      'Chunks and indexed source metadata are organized inside a thread-isolated in-memory store persisted per chat session, keeping every PDF bound to its exact page origin.',
    inputPacket: 'Indexed chunks & file metadata',
    outputPacket: 'Searchable session index [file, page]',
    techRole: 'Thread-scoped chunk index + localStorage persistence',
  },
  {
    id: 'retrieval',
    step: '06',
    title: 'Retrieval',
    shortTag: 'RRF top-6 match',
    explanation:
      'BM25 lexical rankings and Cosine similarity rankings merge through Reciprocal Rank Fusion (RRF), then rerank by query term coverage and phrase proximity into the top 6 passages.',
    inputPacket: 'Indexed vector & BM25 store',
    outputPacket: 'Top-6 highest-confidence evidence chunks',
    techRole: 'hybridRerankedSearch() & rrfMerge() in src/lib/rag.ts',
  },
  {
    id: 'ai-answer',
    step: '07',
    title: 'AI Answer',
    shortTag: 'Grounded + cited',
    explanation:
      'Prompt-injection guardrails verify the request, then server-side Google Gemini synthesizes a clean Markdown answer strictly grounded in the top-6 passages with [file, p. X] citations.',
    inputPacket: 'Top-6 passages + Guarded system prompt',
    outputPacket: 'Verified Markdown answer + Evidence quotes',
    techRole: '@google/genai (gemini-helium) + src/lib/guardrails.ts',
  },
];

// Orbital node anchor positions across 1120x276 curved SVG coordinate space
const ORBITAL_COORDS = [
  { x: 84, y: 92, labelAbove: true },
  { x: 242, y: 184, labelAbove: false },
  { x: 400, y: 92, labelAbove: true },
  { x: 560, y: 184, labelAbove: false },
  { x: 720, y: 92, labelAbove: true },
  { x: 878, y: 184, labelAbove: false },
  { x: 1036, y: 92, labelAbove: true },
];

// Smooth continuous cubic-bezier data highway passing seamlessly through all 7 nodes
const NEURAL_FLOW_PATH = [
  'M 84 92',
  'C 150 92, 176 184, 242 184',
  'C 308 184, 334 92, 400 92',
  'C 466 92, 494 184, 560 184',
  'C 626 184, 654 92, 720 92',
  'C 786 92, 812 184, 878 184',
  'C 944 184, 970 92, 1036 92',
].join(' ');

interface RagPipelineDiagramProps {
  onOpenWorkspace: () => void;
}

export function RagPipelineDiagram({ onOpenWorkspace }: RagPipelineDiagramProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [manualPause, setManualPause] = useState<boolean>(false);
  const [isHoveringNode, setIsHoveringNode] = useState<boolean>(false);

  const isPlaying = !manualPause && !isHoveringNode;

  useEffect(() => {
    if (!isPlaying) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 2500);

    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const activeStage = PIPELINE_STAGES[activeIndex] ?? PIPELINE_STAGES[0];

  const renderNodeIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <FileUp className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
      case 1:
        return <PdfJsBrandIcon className="h-6 w-6" />;
      case 2:
        return <Layers className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
      case 3:
        return <Binary className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
      case 4:
        return <Database className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
      case 5:
        return <FileSearch className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
      case 6:
        return <GeminiBrandIcon className="h-6 w-6" />;
      default:
        return <ScanText className="h-5 w-5 text-[#F4CBD5]" aria-hidden="true" />;
    }
  };

  return (
    <div
      data-testid="rag-pipeline-diagram"
      onMouseLeave={() => setIsHoveringNode(false)}
      className="relative overflow-hidden rounded-[2rem] border border-[#4D2432] bg-gradient-to-b from-[#130A0D] via-[#0D0709] to-[#12090D] p-5 text-[#FAF5F0] shadow-[0_38px_100px_-28px_rgba(107,29,47,0.65)] sm:p-8 lg:p-10"
    >
      {/* Volumetric Ambient Burgundy + Dark Rosy Glows */}
      <div
        aria-hidden="true"
        className="animate-aurora-slow pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#6B1D2F]/45 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-reverse pointer-events-none absolute -right-24 -bottom-28 h-96 w-96 rounded-full bg-[#C46B82]/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9E425B]/15 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 bg-luxury-grid"
      />

      {/* Header Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="font-mono text-xs tracking-wide text-[#E79EB2]">
            Cinematic Neural Data-Flow · Hover or click any stage orb
          </div>
          <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#FAF5F0] sm:text-3xl">
            From Raw PDF Upload to Grounded AI Answer
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setManualPause((prev) => !prev);
              setIsHoveringNode(false);
            }}
            className="cursor-pointer whitespace-nowrap rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-medium text-[#EFE6DD] transition-colors hover:border-[#D98299]/60 hover:bg-white/10"
          >
            {manualPause ? 'Resume Stream' : 'Pause Stream'}
          </button>
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6B1D2F] px-4 py-1.5 text-xs font-semibold text-[#FAF5F0] shadow-md transition-all hover:bg-[#8E2941]"
          >
            <span>Test Live</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Desktop Curved Neural Data-Flow Canvas (lg+) */}
      <div className="relative z-10 mt-8 hidden lg:block">
        <div className="relative mx-auto h-[290px] w-full">
          {/* Multi-layered Luminous Curved SVG Paths + Moving Documents + Glowing Particles */}
          <svg
            viewBox="0 0 1120 276"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="neuralCurveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8E2941" stopOpacity="0.7" />
                <stop offset="45%" stopColor="#D98299" stopOpacity="1" />
                <stop offset="100%" stopColor="#FAF5F0" stopOpacity="0.95" />
              </linearGradient>
              <radialGradient id="rosyOrbHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FAF5F0" stopOpacity="1" />
                <stop offset="40%" stopColor="#D98299" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#6B1D2F" stopOpacity="0" />
              </radialGradient>
              <filter id="pathSoftGlow" x="-15%" y="-40%" width="130%" height="180%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Layer 1: Volumetric Burgundy Ribbon Glow */}
            <path
              d={NEURAL_FLOW_PATH}
              fill="none"
              stroke="rgba(142, 41, 65, 0.36)"
              strokeWidth="12"
              strokeLinecap="round"
              filter="url(#pathSoftGlow)"
            />

            {/* Layer 2: Base Curved Signal Track */}
            <path
              d={NEURAL_FLOW_PATH}
              fill="none"
              stroke="rgba(217, 130, 153, 0.28)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Layer 3: Continuous Forward-Flowing Light Stream */}
            <path
              d={NEURAL_FLOW_PATH}
              fill="none"
              stroke="url(#neuralCurveGradient)"
              strokeWidth="3.2"
              strokeDasharray="18 14"
              strokeLinecap="round"
              className="animate-dash-forward"
            />

            {/* Layer 4: 5 Traveling Luminous Energy Particles */}
            {[0, -1.2, -2.4, -3.6, -4.8].map((beginSec, i) => (
              <g key={`orb-${i}`}>
                <circle r="13" fill="url(#rosyOrbHalo)" opacity="0.95">
                  <animateMotion
                    dur="6s"
                    begin={`${beginSec}s`}
                    repeatCount="indefinite"
                    path={NEURAL_FLOW_PATH}
                  />
                </circle>
                <circle r="3.8" fill="#FAF5F0">
                  <animateMotion
                    dur="6s"
                    begin={`${beginSec}s`}
                    repeatCount="indefinite"
                    path={NEURAL_FLOW_PATH}
                  />
                </circle>
              </g>
            ))}

            {/* Layer 5: 3 Moving Micro-Document Packets Gliding Along Curve */}
            {[0, -2.6, -5.2].map((beginSec, i) => (
              <g key={`doc-packet-${i}`}>
                <circle r="19" fill="url(#rosyOrbHalo)" opacity="0.55">
                  <animateMotion
                    dur="7.8s"
                    begin={`${beginSec}s`}
                    repeatCount="indefinite"
                    path={NEURAL_FLOW_PATH}
                  />
                </circle>
                <g transform="translate(-8, -10)">
                  <rect
                    width="16"
                    height="20"
                    rx="3"
                    fill="#2A0F18"
                    stroke="#F4CBD5"
                    strokeWidth="1.4"
                  />
                  <line x1="3.5" y1="6.5" x2="12.5" y2="6.5" stroke="#FAF5F0" strokeWidth="1.3" strokeLinecap="round" />
                  <line x1="3.5" y1="10.5" x2="11" y2="10.5" stroke="#D98299" strokeWidth="1.3" strokeLinecap="round" />
                  <line x1="3.5" y1="14.5" x2="9" y2="14.5" stroke="#D98299" strokeWidth="1.3" strokeLinecap="round" />
                  <animateMotion
                    dur="7.8s"
                    begin={`${beginSec}s`}
                    repeatCount="indefinite"
                    rotate="auto"
                    path={NEURAL_FLOW_PATH}
                  />
                </g>
              </g>
            ))}
          </svg>

          {/* 7 Interactive Orbital Processing Medallions Anchored to Curve */}
          {PIPELINE_STAGES.map((stage, idx) => {
            const coord = ORBITAL_COORDS[idx];
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;

            return (
              <div
                key={stage.id}
                style={{
                  left: `${(coord.x / 1120) * 100}%`,
                  top: `${(coord.y / 276) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  onMouseEnter={() => {
                    setIsHoveringNode(true);
                    setActiveIndex(idx);
                  }}
                  onFocus={() => {
                    setIsHoveringNode(true);
                    setActiveIndex(idx);
                  }}
                  onClick={() => {
                    setManualPause(true);
                    setActiveIndex(idx);
                  }}
                  aria-pressed={isActive}
                  className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  {/* Floating Label Above Node (even stages) */}
                  {coord.labelAbove && (
                    <div className="pointer-events-none absolute bottom-[calc(100%+12px)] w-44 text-center">
                      <div
                        className={`font-mono text-[10px] font-semibold tracking-wider tabular-nums ${
                          isActive ? 'text-[#F4CBD5]' : 'text-[#A9949D]'
                        }`}
                      >
                        {stage.step} · {stage.shortTag}
                      </div>
                      <div
                        className={`mt-0.5 font-display text-sm font-semibold transition-colors ${
                          isActive
                            ? 'text-white'
                            : 'text-[#DFCFD5] group-hover:text-white'
                        }`}
                      >
                        {stage.title}
                      </div>
                    </div>
                  )}

                  {/* Concentric Pulsing Ripple Halo on Active Node */}
                  <div className="relative flex items-center justify-center">
                    {isActive && (
                      <>
                        <span
                          aria-hidden="true"
                          className="animate-node-ripple absolute h-16 w-16 rounded-full border border-[#D98299]/70 bg-[#D98299]/15"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute h-20 w-20 rounded-full bg-[#D98299]/25 blur-md"
                        />
                      </>
                    )}

                    {/* Circular Frosted Glass Orbital Medallion */}
                    <div
                      className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-300 ${
                        isActive
                          ? 'scale-115 border-[#F4CBD5] bg-gradient-to-br from-[#8E2941] via-[#591525] to-[#1A0C11] shadow-[0_0_32px_rgba(217,130,153,0.7)]'
                          : isPassed
                            ? 'border-[#C46B82]/80 bg-gradient-to-br from-[#4A1220] to-[#1A0D12] group-hover:scale-108 group-hover:border-[#F4CBD5]'
                            : 'border-white/20 bg-[#1B1014]/90 group-hover:scale-108 group-hover:border-[#D98299]'
                      }`}
                    >
                      {renderNodeIcon(idx)}
                    </div>
                  </div>

                  {/* Floating Label Below Node (odd stages) */}
                  {!coord.labelAbove && (
                    <div className="pointer-events-none absolute top-[calc(100%+12px)] w-44 text-center">
                      <div
                        className={`font-display text-sm font-semibold transition-colors ${
                          isActive
                            ? 'text-white'
                            : 'text-[#DFCFD5] group-hover:text-white'
                        }`}
                      >
                        {stage.title}
                      </div>
                      <div
                        className={`mt-0.5 font-mono text-[10px] font-semibold tracking-wider tabular-nums ${
                          isActive ? 'text-[#F4CBD5]' : 'text-[#A9949D]'
                        }`}
                      >
                        {stage.step} · {stage.shortTag}
                      </div>
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tablet & Mobile Vertical Flowing Conduit (< lg) */}
      <div className="relative z-10 mt-6 lg:hidden">
        <div className="relative pl-12">
          {/* Vertical Glowing Spine + Flowing Dash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-6 left-5 w-0.5 bg-gradient-to-b from-[#8E2941] via-[#D98299] to-[#FAF5F0]/70 opacity-50"
          />

          <div className="space-y-3">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              const isPassed = idx < activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setManualPause(true);
                    setActiveIndex(idx);
                  }}
                  aria-pressed={isActive}
                  className={`relative flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                    isActive
                      ? 'border-[#D98299] bg-[#241218] shadow-[0_12px_32px_-12px_rgba(217,130,153,0.45)]'
                      : 'border-white/12 bg-[#160D10]/85 hover:border-[#D98299]/60'
                  }`}
                >
                  <div
                    className={`absolute -left-12 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-xl ${
                      isActive
                        ? 'border-[#F4CBD5] bg-[#6B1D2F] shadow-[0_0_20px_rgba(217,130,153,0.6)]'
                        : isPassed
                          ? 'border-[#C46B82]/70 bg-[#3B101B]'
                          : 'border-white/20 bg-[#1B1014]'
                    }`}
                  >
                    {renderNodeIcon(idx)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-white">
                        {stage.title}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#E79EB2] tabular-nums">
                        {stage.step}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#CBB5BD]">{stage.shortTag}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Stage Data Transformation Inspector */}
      <div
        data-testid="pipeline-stage-inspector"
        className="relative z-10 mt-6 grid gap-5 rounded-2xl border border-[#472530] bg-[#180D11]/90 p-5 backdrop-blur-2xl sm:p-6 lg:grid-cols-[1.35fr_1fr] lg:items-center"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#E79EB2]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono font-semibold">Stage {activeStage.step}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#F0D4DC]">{activeStage.techRole}</span>
          </div>
          <h4 className="mt-1.5 font-display text-xl font-semibold text-[#FAF5F0] sm:text-2xl">
            {activeStage.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[#DFCFD5] sm:text-[15px]">
            {activeStage.explanation}
          </p>
        </div>

        <div className="grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
            <div className="font-mono text-[11px] text-[#B99CA6]">Incoming Stream</div>
            <div className="mt-1 text-xs font-medium leading-relaxed text-[#FAF5F0]">
              {activeStage.inputPacket}
            </div>
          </div>
          <div className="rounded-xl border border-[#D98299]/45 bg-[#6B1D2F]/30 p-3.5">
            <div className="font-mono text-[11px] text-[#F4CBD5]">Forwarded Output</div>
            <div className="mt-1 text-xs font-medium leading-relaxed text-[#FAF5F0]">
              {activeStage.outputPacket}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
