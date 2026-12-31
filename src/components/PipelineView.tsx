import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Layers,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import type { IndexedFileMeta } from '../lib/types';
import { GeminiBrandIcon, PdfJsBrandIcon } from './BrandIcons';

interface PipelineViewProps {
  files: IndexedFileMeta[];
  chunkCount: number;
  isUploading?: boolean;
  onUploadClick: () => void;
  onBackToWorkspace: () => void;
  onRemoveFile: (fileName: string) => void;
}

interface StageDefinition {
  id: string;
  stepLabel: string;
  title: string;
  processSummary: string;
  userBenefitTitle: string;
  userBenefit: string;
  statusLabel: string;
  metricLabel: string;
  isActive: boolean;
}

const PIPELINE_DUST_MOTES = [
  { left: '8%', top: '12%', size: 3, dur: '9s', delay: '-1s' },
  { left: '19%', top: '38%', size: 2, dur: '11s', delay: '-4s' },
  { left: '34%', top: '18%', size: 3.5, dur: '10s', delay: '-2.5s' },
  { left: '54%', top: '26%', size: 2.5, dur: '12s', delay: '-5.5s' },
  { left: '72%', top: '14%', size: 3, dur: '9.5s', delay: '-3s' },
  { left: '86%', top: '42%', size: 2.5, dur: '11.5s', delay: '-6s' },
  { left: '14%', top: '68%', size: 3, dur: '10.5s', delay: '-2s' },
  { left: '63%', top: '76%', size: 2.5, dur: '12.5s', delay: '-4.8s' },
  { left: '88%', top: '78%', size: 3, dur: '9.8s', delay: '-1.4s' },
];

// Locked-aspect 140x784 center-corridor serpentine path so nodes, particles & document icons never collide with copy
const CENTER_SPINE_PATH = [
  'M 28 98',
  'C 28 196, 112 196, 112 294',
  'C 112 392, 28 392, 28 490',
  'C 28 588, 112 588, 112 686',
].join(' ');

export function PipelineView({
  files,
  chunkCount,
  isUploading = false,
  onUploadClick,
  onBackToWorkspace,
  onRemoveFile,
}: PipelineViewProps) {
  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);
  const hasDocuments = files.length > 0;
  const hasChunks = chunkCount > 0;

  const [focusedStageIdx, setFocusedStageIdx] = useState<number>(0);
  const [revealedMask, setRevealedMask] = useState<boolean[]>([true, true, true, true]);
  const [scrollDepthIdx, setScrollDepthIdx] = useState<number>(1);
  const stageRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileStageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rootContainerRef = useRef<HTMLDivElement | null>(null);

  const stages: StageDefinition[] = [
    {
      id: 'ingestion',
      stepLabel: 'Stage One',
      title: 'Document Ingestion',
      processSummary:
        'PDF.js parses every uploaded page sequentially, reconstructing line order and column geometry.',
      userBenefitTitle: 'Benefit to you',
      userBenefit:
        'Even dense financial tables and multi-column layouts stay accurate instead of turning into jumbled text.',
      statusLabel: isUploading
        ? 'Parsing attached PDFs'
        : hasDocuments
          ? 'Pages indexed'
          : 'Waiting for PDF',
      metricLabel: `${files.length} active file${files.length === 1 ? '' : 's'} · ${totalPages} page${totalPages === 1 ? '' : 's'}`,
      isActive: isUploading || hasDocuments,
    },
    {
      id: 'chunking',
      stepLabel: 'Stage Two',
      title: 'Context Chunking',
      processSummary:
        'Extracted pages divide into 900-character passages linked by a 180-character overlapping bridge.',
      userBenefitTitle: 'Benefit to you',
      userBenefit:
        'Important clauses and figures that cross paragraph or page borders stay connected so context is never lost.',
      statusLabel: hasChunks ? 'Passages segmented' : 'Awaiting extracted text',
      metricLabel: `${chunkCount} chunk${chunkCount === 1 ? '' : 's'} indexed`,
      isActive: hasChunks,
    },
    {
      id: 'retrieval',
      stepLabel: 'Stage Three',
      title: 'Embeddings & Hybrid Retrieval',
      processSummary:
        'Token and trigram TF-IDF vectors fuse with exact-match BM25 scoring through Reciprocal Rank Fusion.',
      userBenefitTitle: 'Benefit to you',
      userBenefit:
        'Finds both exact numbers and paraphrased ideas across all your files, surfacing the 6 strongest matches.',
      statusLabel: hasChunks ? 'Search vectors ready' : 'Standing by',
      metricLabel: hasChunks ? 'Top-6 reranked evidence' : 'Needs indexed chunks',
      isActive: hasChunks,
    },
    {
      id: 'synthesis',
      stepLabel: 'Stage Four',
      title: 'Security Guardrails & Gemini Synthesis',
      processSummary:
        'Prompt guardrails verify safety first, then Gemini synthesizes answers strictly grounded in retrieved pages.',
      userBenefitTitle: 'Benefit to you',
      userBenefit:
        'Every answer comes with verifiable page proof you can double-check—no guessing and no private data exposure.',
      statusLabel: hasChunks ? 'Verified citations active' : 'Guardrails armed',
      metricLabel: 'Page-level citation proof',
      isActive: hasChunks,
    },
  ];

  // Observe sequential scroll reveal + pathway illumination as user scrolls through stages
  useEffect(() => {
    const scrollContainer = rootContainerRef.current?.closest('.overflow-y-auto') ?? null;

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const idxAttr = entry.target.getAttribute('data-stage-idx');
            if (!idxAttr) return;
            const idx = Number(idxAttr);
            if (entry.isIntersecting) {
              setRevealedMask((prev) => {
                if (prev[idx]) return prev;
                const next = [...prev];
                next[idx] = true;
                return next;
              });
              setScrollDepthIdx((prev) => Math.max(prev, idx));
            }
          });
        },
        { root: scrollContainer, threshold: 0.2 },
      );

      stageRowRefs.current.forEach((el) => el && observer.observe(el));
      mobileStageRefs.current.forEach((el) => el && observer.observe(el));

      return () => observer.disconnect();
    }

    return undefined;
  }, []);

  // Illumination ratio along the continuous curve advances smoothly with scroll, focus & real indexing state
  const highestActiveStage = hasChunks ? 3 : hasDocuments || isUploading ? 0 : scrollDepthIdx;
  const illuminatedRatio = Math.max(
    0.25,
    Math.min(1, (Math.max(scrollDepthIdx, focusedStageIdx, highestActiveStage) + 1) / stages.length),
  );
  const flowLive = hasDocuments || isUploading;

  const renderStageIcon = (idx: number, active: boolean) => {
    const iconTone = active
      ? 'text-[#FAF5F0] dark:text-[#140D10]'
      : 'text-[#8E364F] dark:text-[#F4CBD5]';

    switch (idx) {
      case 0:
        return <PdfJsBrandIcon className="h-6 w-6" />;
      case 1:
        return <Layers className={`h-5 w-5 ${iconTone}`} aria-hidden="true" />;
      case 2:
        return <Database className={`h-5 w-5 ${iconTone}`} aria-hidden="true" />;
      case 3:
        return <GeminiBrandIcon className="h-6 w-6" />;
      default:
        return <Sparkles className={`h-5 w-5 ${iconTone}`} aria-hidden="true" />;
    }
  };

  return (
    <div
      ref={rootContainerRef}
      className="relative min-h-full overflow-hidden bg-gradient-to-b from-[#FAF2F4] via-[#FAF5F0] to-[#F7ECEF] text-[#140D10] dark:from-[#160A0F] dark:via-[#0C090A] dark:to-[#13080C] dark:text-[#FAF5F0]"
    >
      {/* Hero-Matched Blush Pink, Soft Rosy & Warm Cream Atmospheric Canvas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-orb-a absolute -top-28 -left-24 h-[28rem] w-[28rem] rounded-full bg-radial from-[#F4CBD5]/55 via-[#D98299]/22 to-transparent blur-[110px] dark:from-[#8E2941]/38 dark:via-[#6B1D2F]/22" />
        <div className="animate-orb-b absolute top-1/3 -right-28 h-[26rem] w-[26rem] rounded-full bg-radial from-[#D98299]/35 via-[#F5E0E6]/35 to-transparent blur-[115px] dark:from-[#9E425B]/28 dark:via-[#4A1220]/20" />
        <div className="animate-aurora-slow absolute bottom-8 left-1/4 h-[22rem] w-[36rem] rounded-full bg-radial from-[#F9E6EC]/70 via-[#E7B5C3]/20 to-transparent blur-[105px] dark:from-[#6B1D2F]/28 dark:via-[#9E425B]/12" />
        <div className="absolute inset-0 opacity-45 bg-hero-dot-texture [mask-image:radial-gradient(ellipse_at_50%_30%,black_20%,transparent_78%)]" />

        {PIPELINE_DUST_MOTES.map((mote, idx) => (
          <span
            key={`pipeline-mote-${idx}`}
            style={
              {
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                '--dust-dur': mote.dur,
                '--dust-delay': mote.delay,
              } as React.CSSProperties
            }
            className="animate-dust-twinkle absolute rounded-full bg-[#9E425B]/40 shadow-[0_0_8px_rgba(217,130,153,0.45)] dark:bg-[#F4CBD5]/55 dark:shadow-[0_0_10px_rgba(244,203,213,0.75)]"
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-11">
        {/* Expressive Editorial Header & Session Actions */}
        <div className="flex flex-col gap-6 border-b border-[#E7D4DC]/80 pb-8 lg:flex-row lg:items-end lg:justify-between dark:border-[#3A222C]">
          <div className="max-w-2xl">
            <div className="text-xs font-medium tracking-[0.06em] text-[#8E364F] dark:text-[#E79EB2]">
              Document Processing Journey · Transparent Step-by-Step Verification
            </div>

            <h1
              className="mt-2.5 text-[#1D1015] dark:text-[#FAF5F0]"
              style={{
                fontSize: 'clamp(1.85rem, 3.6vw, 2.95rem)',
                lineHeight: 1.14,
                textWrap: 'balance',
              }}
            >
              <span className="font-sans font-medium tracking-[-0.02em] text-[#3B232B] dark:text-[#EADCE1]">
                Behind{' '}
              </span>
              <span className="font-display font-bold tracking-[-0.02em] text-[#1D1015] dark:text-[#FAF5F0]">
                Every Answer,{' '}
              </span>
              <br className="hidden sm:inline" />
              <span className="font-display text-[0.86em] font-medium italic tracking-[-0.01em] text-[#7D2C43] dark:text-[#E79EB2]">
                There’s a{' '}
              </span>
              <span className="hero-word-gradient font-display text-[1.06em] font-bold italic tracking-[-0.02em]">
                Smarter Process.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
            <button
              type="button"
              onClick={onBackToWorkspace}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D49AAE]/60 bg-[#FAF5F0]/90 px-4 py-2 text-xs font-medium text-[#6B1D2F] shadow-2xs transition-all hover:border-[#9E425B] hover:bg-[#F7E5EC] dark:border-[#D98299]/35 dark:bg-[#241219]/90 dark:text-[#F4CBD5] dark:hover:bg-[#341823]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Workspace</span>
            </button>
            <button
              type="button"
              onClick={onUploadClick}
              disabled={isUploading}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6B1D2F] px-4 py-2 text-xs font-semibold text-[#FAF5F0] shadow-[0_10px_24px_-10px_rgba(107,29,47,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#4A1220] disabled:opacity-60 dark:bg-[#D98299] dark:text-[#140D10] dark:hover:bg-[#E79EB2]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isUploading ? 'Indexing PDFs...' : 'Attach PDFs'}</span>
            </button>
          </div>
        </div>

        {/* Clean Minimal Session Metrics Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#6B505A] tabular-nums dark:text-[#CFB6C0]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#4A1220] dark:text-[#FAF5F0]">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${
                flowLive
                  ? 'text-[#9E425B] dark:text-[#E79EB2]'
                  : 'text-[#A68E97] dark:text-[#7D656F]'
              }`}
              aria-hidden="true"
            />
            <span>{isUploading ? 'Indexing' : hasDocuments ? 'Active' : 'Ready'}</span>
          </span>
          <span aria-hidden="true" className="text-[#CFAFBC] dark:text-[#4D303C]">
            ·
          </span>
          <span>
            <strong className="font-semibold text-[#1D1015] dark:text-[#FAF5F0]">{files.length}</strong>{' '}
            file{files.length === 1 ? '' : 's'}
          </span>
          <span>
            <strong className="font-semibold text-[#1D1015] dark:text-[#FAF5F0]">{totalPages}</strong>{' '}
            page{totalPages === 1 ? '' : 's'}
          </span>
          <span>
            <strong className="font-semibold text-[#1D1015] dark:text-[#FAF5F0]">{chunkCount}</strong>{' '}
            chunk{chunkCount === 1 ? '' : 's'}
          </span>
        </div>

        {/* Continuous Curved Serpentine Flowing Pipeline (Desktop lg+) */}
        <div data-testid="workspace-flowing-pipeline" className="relative mt-10 hidden lg:block">
          <div className="relative mx-auto w-full max-w-[940px]">
            {/* Locked-aspect Center Corridor SVG Spine (140x784) — zero overlap with stage text */}
            <svg
              viewBox="0 0 140 784"
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 h-[784px] w-[140px] -translate-x-1/2 overflow-visible"
            >
              <defs>
                <linearGradient id="wsPipelineGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9E425B" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#D98299" stopOpacity="1" />
                  <stop offset="100%" stopColor="#6B1D2F" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="wsParticleHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FAF5F0" stopOpacity="1" />
                  <stop offset="45%" stopColor="#D98299" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#6B1D2F" stopOpacity="0" />
                </radialGradient>
                <filter id="wsCurveSoftBloom" x="-50%" y="-10%" width="200%" height="120%">
                  <feGaussianBlur stdDeviation="7" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft outer ambient rosy-blush halo */}
              <path
                d={CENTER_SPINE_PATH}
                fill="none"
                stroke="rgba(217, 130, 153, 0.24)"
                strokeWidth="12"
                strokeLinecap="round"
                filter="url(#wsCurveSoftBloom)"
              />

              {/* Resting subtle rosy curved spline */}
              <path
                d={CENTER_SPINE_PATH}
                fill="none"
                stroke="rgba(158, 66, 91, 0.26)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Scroll & stage-progressive illuminated solid gradient curve */}
              <path
                d={CENTER_SPINE_PATH}
                fill="none"
                stroke="url(#wsPipelineGlowGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={100 - illuminatedRatio * 100}
                style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />

              {/* Forward-flowing luminous dash stream */}
              {flowLive && (
                <path
                  d={CENTER_SPINE_PATH}
                  fill="none"
                  stroke="rgba(244, 203, 213, 0.9)"
                  strokeWidth="2.5"
                  strokeDasharray="16 18"
                  strokeLinecap="round"
                  className="animate-dash-forward"
                />
              )}

              {/* Moving Glowing Particles & Traveling Document Icons (strictly when real PDFs exist/upload) */}
              {flowLive &&
                [0, -2.0, -4.0].map((beginSec, i) => (
                  <g key={`ws-particle-${i}`}>
                    <circle r="11" fill="url(#wsParticleHalo)" opacity="0.92">
                      <animateMotion
                        dur="6s"
                        begin={`${beginSec}s`}
                        repeatCount="indefinite"
                        path={CENTER_SPINE_PATH}
                      />
                    </circle>
                    <circle r="3" fill="#FAF5F0">
                      <animateMotion
                        dur="6s"
                        begin={`${beginSec}s`}
                        repeatCount="indefinite"
                        path={CENTER_SPINE_PATH}
                      />
                    </circle>
                  </g>
                ))}

              {flowLive &&
                [0, -3.5].map((beginSec, i) => (
                  <g key={`ws-doc-traveler-${i}`}>
                    <circle r="19" fill="url(#wsParticleHalo)" opacity="0.52">
                      <animateMotion
                        dur="7s"
                        begin={`${beginSec}s`}
                        repeatCount="indefinite"
                        path={CENTER_SPINE_PATH}
                      />
                    </circle>
                    <g transform="translate(-8, -10)">
                      <rect
                        width="16"
                        height="20"
                        rx="3.5"
                        fill="#6B1D2F"
                        stroke="#FAF5F0"
                        strokeWidth="1.4"
                      />
                      <line x1="3.5" y1="6.5" x2="12.5" y2="6.5" stroke="#FAF5F0" strokeWidth="1.3" strokeLinecap="round" />
                      <line x1="3.5" y1="10.5" x2="11" y2="10.5" stroke="#F4CBD5" strokeWidth="1.3" strokeLinecap="round" />
                      <line x1="3.5" y1="14.5" x2="9" y2="14.5" stroke="#F4CBD5" strokeWidth="1.3" strokeLinecap="round" />
                      <animateMotion
                        dur="7s"
                        begin={`${beginSec}s`}
                        repeatCount="indefinite"
                        rotate="auto"
                        path={CENTER_SPINE_PATH}
                      />
                    </g>
                  </g>
                ))}
            </svg>

            {/* 4 Alternating Editorial Stage Rows Aligned to Center Curve */}
            <div className="flex flex-col">
              {stages.map((stage, idx) => {
                const isHighlighted = focusedStageIdx === idx;
                const isRevealed = revealedMask[idx];
                const isLeftCopy = idx % 2 === 0;
                const nodeLeftPx = isLeftCopy ? 28 : 112;

                const copyBlock = (
                  <div
                    onMouseEnter={() => setFocusedStageIdx(idx)}
                    className={`transition-all duration-500 ${
                      isLeftCopy ? 'pr-5 text-right' : 'pl-5 text-left'
                    } ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-80 translate-y-2'}`}
                  >
                    <div
                      className={`flex flex-wrap items-center gap-2 text-xs font-medium text-[#8E364F] dark:text-[#E79EB2] ${
                        isLeftCopy ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <span className="font-display italic">{stage.stepLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{stage.metricLabel}</span>
                    </div>

                    <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#1D1015] xl:text-2xl dark:text-[#FAF5F0]">
                      {stage.title}
                    </h2>

                    <p className="mt-1.5 text-sm leading-relaxed text-[#4E3B42] dark:text-[#DFCFD5]">
                      {stage.processSummary}
                    </p>

                    <div
                      className={`mt-2.5 transition-all duration-300 ${
                        isHighlighted ? 'opacity-100 translate-y-0' : 'opacity-90'
                      }`}
                    >
                      <p className="text-[13px] leading-relaxed text-[#5A3440] dark:text-[#EADCE1]">
                        <span className="font-semibold text-[#6B1D2F] dark:text-[#F4CBD5]">
                          {stage.userBenefitTitle}:{' '}
                        </span>
                        <span>{stage.userBenefit}</span>
                      </p>
                      <div
                        className={`mt-1 text-xs font-medium text-[#8E364F] dark:text-[#D98299] ${
                          isLeftCopy ? 'text-right' : 'text-left'
                        }`}
                      >
                        {stage.statusLabel}
                      </div>
                    </div>
                  </div>
                );

                return (
                  <div
                    key={stage.id}
                    ref={(el) => {
                      stageRowRefs.current[idx] = el;
                    }}
                    data-stage-idx={idx}
                    className="grid h-[196px] grid-cols-[1fr_140px_1fr] items-center"
                  >
                    {/* Left Column */}
                    <div className="min-w-0">
                      {isLeftCopy ? copyBlock : null}
                    </div>

                    {/* Center Orbital Node Column */}
                    <div className="relative h-full w-[140px]">
                      <button
                        type="button"
                        onMouseEnter={() => setFocusedStageIdx(idx)}
                        onFocus={() => setFocusedStageIdx(idx)}
                        onClick={() => setFocusedStageIdx(idx)}
                        aria-pressed={isHighlighted}
                        aria-label={`${stage.stepLabel}: ${stage.title}`}
                        style={{ left: `${nodeLeftPx}px` }}
                        className="group absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center focus:outline-none"
                      >
                        {(stage.isActive || isHighlighted) && (
                          <>
                            <span
                              aria-hidden="true"
                              className="animate-node-ripple absolute h-20 w-20 rounded-full border border-[#D98299]/65 bg-[#F4CBD5]/25 dark:border-[#E79EB2]/65 dark:bg-[#D98299]/15"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute h-24 w-24 rounded-full bg-[#D98299]/28 blur-lg dark:bg-[#D98299]/24"
                            />
                          </>
                        )}

                        <span
                          className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-300 ${
                            stage.isActive
                              ? 'border-[#FAF5F0] bg-gradient-to-br from-[#8E2941] via-[#6B1D2F] to-[#4A1220] shadow-[0_14px_34px_-8px_rgba(107,29,47,0.6)] dark:border-[#F4CBD5] dark:from-[#E79EB2] dark:to-[#C46B82]'
                              : isHighlighted
                                ? 'scale-110 border-[#9E425B] bg-gradient-to-br from-[#FAF5F0] to-[#F7DCE4] shadow-[0_12px_28px_-8px_rgba(158,66,91,0.4)] dark:border-[#D98299] dark:from-[#2C151D] dark:to-[#180C10]'
                                : 'border-[#DFC2CC] bg-[#FAF5F0]/95 shadow-sm group-hover:scale-108 group-hover:border-[#9E425B] dark:border-[#4A2B36] dark:bg-[#190F13]/95 dark:group-hover:border-[#D98299]'
                          }`}
                        >
                          {renderStageIcon(idx, stage.isActive)}
                        </span>
                      </button>
                    </div>

                    {/* Right Column */}
                    <div className="min-w-0">
                      {!isLeftCopy ? copyBlock : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Responsive Curved Vertical Conduit (< lg tablet & mobile layout, no rectangular card boxes) */}
        <div className="relative mt-9 lg:hidden">
          <div className="relative pl-14">
            {/* Curved Vertical SVG Conduit on Mobile/Tablet */}
            <svg
              viewBox="0 0 40 600"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-4 bottom-4 left-2 h-[calc(100%-2rem)] w-8 overflow-visible"
            >
              <path
                d="M 16 10 Q 28 150, 16 300 T 16 590"
                fill="none"
                stroke="rgba(158, 66, 91, 0.25)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 16 10 Q 28 150, 16 300 T 16 590"
                fill="none"
                stroke="#C46B82"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={100 - illuminatedRatio * 100}
              />
              {flowLive && (
                <circle r="4" fill="#FAF5F0" stroke="#9E425B" strokeWidth="1.5">
                  <animateMotion
                    dur="4.8s"
                    repeatCount="indefinite"
                    path="M 16 10 Q 28 150, 16 300 T 16 590"
                  />
                </circle>
              )}
            </svg>

            <div className="space-y-8">
              {stages.map((stage, idx) => {
                const isHighlighted = focusedStageIdx === idx;
                return (
                  <div
                    key={`mob-${stage.id}`}
                    ref={(el) => {
                      mobileStageRefs.current[idx] = el;
                    }}
                    data-stage-idx={idx}
                    className="relative"
                  >
                    <button
                      type="button"
                      onClick={() => setFocusedStageIdx(idx)}
                      aria-pressed={isHighlighted}
                      className="flex w-full cursor-pointer items-start text-left focus:outline-none"
                    >
                      <span
                        className={`absolute -left-12 top-0.5 flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-xl transition-all ${
                          stage.isActive
                            ? 'border-[#FAF5F0] bg-[#6B1D2F] shadow-[0_8px_22px_-4px_rgba(107,29,47,0.55)] dark:border-[#F4CBD5] dark:bg-[#D98299]'
                            : isHighlighted
                              ? 'border-[#9E425B] bg-[#F7E5EC] dark:border-[#D98299] dark:bg-[#2C151D]'
                              : 'border-[#DFC2CC] bg-[#FAF5F0] dark:border-[#4A2B36] dark:bg-[#190F13]'
                        }`}
                      >
                        {renderStageIcon(idx, stage.isActive)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E364F] dark:text-[#E79EB2]">
                          <span className="font-display font-medium italic">{stage.stepLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{stage.metricLabel}</span>
                        </div>
                        <h2 className="mt-0.5 font-display text-lg font-bold text-[#1D1015] dark:text-[#FAF5F0]">
                          {stage.title}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#4E3B42] dark:text-[#DFCFD5]">
                          {stage.processSummary}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#5A3440] dark:text-[#EADCE1]">
                          <span className="font-semibold text-[#6B1D2F] dark:text-[#F4CBD5]">
                            {stage.userBenefitTitle}:{' '}
                          </span>
                          {stage.userBenefit}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Attached Documents Section (Clean Cream/Blush/Obsidian Surface, Zero Coding Fonts) */}
        <div className="mt-12 border-t border-[#E7D4DC]/80 pt-8 dark:border-[#3A222C]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-[#1D1015] dark:text-[#FAF5F0]">
              Attached Documents
            </h3>
            <span className="text-xs text-[#6B505A] tabular-nums dark:text-[#B9A4AC]">
              {files.length} active file{files.length === 1 ? '' : 's'}
            </span>
          </div>

          {files.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#DFC2CC] bg-[#FAF5F0]/75 p-8 text-center backdrop-blur-sm dark:border-[#432934] dark:bg-[#161013]/75">
              <p className="mx-auto max-w-md text-sm leading-relaxed text-[#524249] dark:text-[#D5C1C8]">
                No PDFs attached to this workspace yet. Attach a PDF document to watch live page
                extraction and passage indexing flow through each stage.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onUploadClick}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#6B1D2F] px-4 py-1.5 text-xs font-semibold text-[#FAF5F0] transition-colors hover:bg-[#4A1220] dark:bg-[#D98299] dark:text-[#140D10]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Attach PDFs</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E7D4DC] bg-[#FCF8F6]/90 backdrop-blur-sm dark:border-[#3A222C] dark:bg-[#161013]/90">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-[#F6EAEF]/80 text-xs font-semibold text-[#4A1220] dark:bg-[#1E1217] dark:text-[#F4CBD5]">
                  <tr>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 dark:border-[#3A222C]">
                      Document
                    </th>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 text-right dark:border-[#3A222C]">
                      Size
                    </th>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 text-right dark:border-[#3A222C]">
                      Pages
                    </th>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 text-right dark:border-[#3A222C]">
                      Chunks
                    </th>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 dark:border-[#3A222C]">
                      Status
                    </th>
                    <th className="border-b border-[#E7D4DC] px-4 py-3 text-right dark:border-[#3A222C]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE0E6] dark:divide-[#2C1A22]">
                  {files.map((file) => (
                    <tr
                      key={file.name}
                      className="transition-colors hover:bg-[#F9EEF2]/70 dark:hover:bg-[#22141A]"
                    >
                      <td className="px-4 py-3 font-medium text-[#1D1015] dark:text-[#FAF5F0]">
                        {file.name}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                        {file.sizeLabel}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                        {file.pageCount}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                        {file.chunkCount}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#8E364F] dark:text-[#E79EB2]">
                        {file.status}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveFile(file.name)}
                          aria-label={`Remove ${file.name}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#75626A] transition-colors hover:bg-red-50 hover:text-red-700 dark:text-[#B9A4AC] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
