import { ArrowDown, FileText, Trash2, Upload } from 'lucide-react';
import type { IndexedFileMeta } from '../lib/types';

interface PipelineViewProps {
  files: IndexedFileMeta[];
  chunkCount: number;
  onUploadClick: () => void;
  onLoadSample: () => void;
  onRemoveFile: (fileName: string) => void;
}

export function PipelineView({
  files,
  chunkCount,
  onUploadClick,
  onLoadSample,
  onRemoveFile,
}: PipelineViewProps) {
  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);

  const stages = [
    {
      step: '01.',
      title: 'Document Ingestion',
      description: 'Layout-aware PDF parsing and page-indexed text extraction via PDF.js.',
      metric: `${files.length} active file${files.length === 1 ? '' : 's'} · ${totalPages} pages`,
    },
    {
      step: '02.',
      title: 'Context Chunking',
      description: 'Overlap-preserving 900-character segments with 180-character boundary continuity.',
      metric: `${chunkCount} chunks indexed`,
    },
    {
      step: '03.',
      title: 'Embeddings & Hybrid Retrieval',
      description: 'Token + trigram TF-IDF vectors fused with Okapi BM25 via Reciprocal Rank Fusion.',
      metric: 'Top-6 reranked evidence',
    },
    {
      step: '04.',
      title: 'Security Guardrails & Gemini Synthesis',
      description: 'Prompt firewall + strict context grounding with [file, p. X] citation proof.',
      metric: 'Page-level proof',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2D4C8] pb-6 dark:border-[#34232B]">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#140D10] dark:text-[#FAF5F0]">
            Document Pipeline
          </h2>
          <p className="mt-1 text-sm text-[#524249] dark:text-[#D5C1C8]">
            Live indexing status and chunk metrics for the active chat session.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C46B82]/45 bg-[#F5E6EA] px-3.5 py-2 text-xs font-medium text-[#6B1D2F] transition-colors hover:bg-[#EED7DE] dark:border-[#D98299]/35 dark:bg-[#6B1D2F]/35 dark:text-[#F4CBD5]"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Sample PDF</span>
          </button>
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#6B1D2F] px-3.5 py-2 text-xs font-medium text-[#FAF5F0] transition-colors hover:bg-[#4A1220] dark:bg-[#C46B82] dark:text-[#0C090A]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Attach PDFs</span>
          </button>
        </div>
      </div>

      {/* Pipeline Steps */}
      <div className="mt-8 space-y-3">
        {stages.map((s, idx) => (
          <div key={s.step}>
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2D4C8] bg-[#FAF5F0] p-5 sm:flex-row sm:items-center dark:border-[#34232B] dark:bg-[#161013]">
              <div>
                <div className="font-display text-base font-semibold text-[#140D10] dark:text-[#FAF5F0]">
                  <span className="mr-2 font-mono text-xs font-medium text-[#8E364F] dark:text-[#D98299]">
                    {s.step}
                  </span>{' '}
                  {s.title}
                </div>
                <p className="mt-1 text-sm text-[#524249] dark:text-[#D5C1C8]">
                  {s.description}
                </p>
              </div>
              <div className="shrink-0 font-mono text-xs font-medium tabular-nums text-[#4A1220] dark:text-[#F0B6C5]">
                {s.metric}
              </div>
            </div>
            {idx < stages.length - 1 && (
              <div className="flex justify-center py-1.5 text-[#8E364F] dark:text-[#D98299]" aria-hidden="true">
                <ArrowDown className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Indexed Files Table */}
      <div className="mt-10">
        <h3 className="font-display text-base font-semibold text-[#140D10] dark:text-[#FAF5F0]">
          Attached Documents
        </h3>

        {files.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-[#DFCFC2] bg-[#FAF5F0] p-8 text-center dark:border-[#34232B] dark:bg-[#161013]">
            <p className="text-sm text-[#524249] dark:text-[#D5C1C8]">
              No PDFs attached to this chat yet. Attach a PDF or load the sample report to inspect
              indexed pages and chunks.
            </p>
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border border-[#E2D4C8] dark:border-[#34232B]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#F1E8DF] text-xs font-medium text-[#4A1220] dark:bg-[#110B0D] dark:text-[#D5C1C8]">
                <tr>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 dark:border-[#34232B]">Document</th>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 text-right dark:border-[#34232B]">Size</th>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 text-right dark:border-[#34232B]">Pages</th>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 text-right dark:border-[#34232B]">Chunks</th>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 dark:border-[#34232B]">Status</th>
                  <th className="border-b border-[#E2D4C8] px-4 py-3 text-right dark:border-[#34232B]">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE0D7] bg-[#FAF5F0] dark:divide-[#2C1E24] dark:bg-[#161013]">
                {files.map((file) => (
                  <tr key={file.name} className="hover:bg-[#F3EAE2] dark:hover:bg-[#20161A]">
                    <td className="px-4 py-3 font-medium text-[#140D10] dark:text-[#FAF5F0]">
                      {file.name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                      {file.sizeLabel}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                      {file.pageCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#524249] dark:text-[#D5C1C8]">
                      {file.chunkCount}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#8E364F] dark:text-[#D98299]">
                      {file.status}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRemoveFile(file.name)}
                        aria-label={`Remove ${file.name}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-[#75626A] transition-colors hover:bg-red-50 hover:text-red-700 dark:text-[#A9949D] dark:hover:bg-red-950/40 dark:hover:text-red-400"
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
  );
}
