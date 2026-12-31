import type { DocumentChunk, DocumentPage, IndexedFileMeta } from './types';

export const CHUNK_SIZE = 900;
export const CHUNK_OVERLAP = 180;
export const DENSE_TOP_K = 6;
export const BM25_TOP_K = 6;
export const RERANK_TOP_N = 6;

const DEFAULT_SEPARATORS = ['\n\n', '\n', '. ', ' ', ''];

function mergeSplits(splits: string[], separator: string, chunkSize: number, chunkOverlap: number): string[] {
  const docs: string[] = [];
  let currentDoc: string[] = [];
  let total = 0;

  for (const d of splits) {
    const len = d.length;
    const sepLen = currentDoc.length > 0 ? separator.length : 0;
    if (total + len + sepLen > chunkSize) {
      if (currentDoc.length > 0) {
        const joined = currentDoc.join(separator).trim();
        if (joined) docs.push(joined);
        while (total > chunkOverlap || (total + len + (currentDoc.length > 0 ? separator.length : 0) > chunkSize && total > 0)) {
          const first = currentDoc.shift();
          if (first === undefined) break;
          total -= first.length + (currentDoc.length > 0 ? separator.length : 0);
        }
      }
    }
    currentDoc.push(d);
    total += len + (currentDoc.length > 1 ? separator.length : 0);
  }
  const tail = currentDoc.join(separator).trim();
  if (tail) docs.push(tail);
  return docs;
}

export function recursiveCharacterTextSplit(
  text: string,
  chunkSize = CHUNK_SIZE,
  chunkOverlap = CHUNK_OVERLAP,
  separators: string[] = DEFAULT_SEPARATORS,
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= chunkSize) return [clean];

  let chosenSep = '';
  let nextSeps: string[] = [];
  for (let i = 0; i < separators.length; i++) {
    const sep = separators[i];
    if (sep === '' || clean.includes(sep)) {
      chosenSep = sep;
      nextSeps = separators.slice(i + 1);
      break;
    }
  }

  const rawSplits = chosenSep === '' ? Array.from(clean) : clean.split(chosenSep);
  const goodSplits: string[] = [];
  const finalChunks: string[] = [];

  for (const piece of rawSplits) {
    if (piece.length < chunkSize) {
      goodSplits.push(piece);
    } else {
      if (goodSplits.length > 0) {
        finalChunks.push(...mergeSplits(goodSplits, chosenSep, chunkSize, chunkOverlap));
        goodSplits.length = 0;
      }
      if (nextSeps.length === 0) {
        finalChunks.push(piece);
      } else {
        finalChunks.push(...recursiveCharacterTextSplit(piece, chunkSize, chunkOverlap, nextSeps));
      }
    }
  }

  if (goodSplits.length > 0) {
    finalChunks.push(...mergeSplits(goodSplits, chosenSep, chunkSize, chunkOverlap));
  }

  return finalChunks;
}

export function chunkDocumentPages(
  pages: DocumentPage[],
  chunkSize = CHUNK_SIZE,
  chunkOverlap = CHUNK_OVERLAP,
): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let globalIdx = 0;

  for (const p of pages) {
    const trimmed = p.content.trim();
    if (!trimmed) continue;
    const splits = recursiveCharacterTextSplit(trimmed, chunkSize, chunkOverlap);
    for (const part of splits) {
      chunks.push({
        id: `${p.sourceFile}#p${p.page}#c${globalIdx}`,
        sourceFile: p.sourceFile,
        page: p.page,
        chunkIndex: globalIdx,
        content: part,
      });
      globalIdx += 1;
    }
  }

  return chunks;
}

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((t) => t.length > 1);
}

function buildCharTrigrams(text: string): string[] {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const grams: string[] = [];
  for (let i = 0; i <= normalized.length - 3; i++) {
    grams.push(normalized.slice(i, i + 3));
  }
  return grams;
}

export function bm25Search(query: string, chunks: DocumentChunk[], topK = BM25_TOP_K): DocumentChunk[] {
  if (!chunks.length) return [];
  const qTokens = tokenize(query);
  if (!qTokens.length) return chunks.slice(0, topK);

  const docTokensList = chunks.map((c) => tokenize(c.content));
  const avgDl = docTokensList.reduce((acc, t) => acc + t.length, 0) / Math.max(chunks.length, 1);
  const k1 = 1.5;
  const b = 0.75;

  const docFreq = new Map<string, number>();
  for (const tokens of docTokensList) {
    const uniq = new Set(tokens);
    for (const tok of uniq) {
      docFreq.set(tok, (docFreq.get(tok) ?? 0) + 1);
    }
  }

  const N = chunks.length;
  const scored = chunks.map((chunk, idx) => {
    const tokens = docTokensList[idx];
    const dl = tokens.length || 1;
    const tfMap = new Map<string, number>();
    for (const t of tokens) {
      tfMap.set(t, (tfMap.get(t) ?? 0) + 1);
    }

    let score = 0;
    for (const qt of qTokens) {
      const tf = tfMap.get(qt) ?? 0;
      if (tf === 0) continue;
      const df = docFreq.get(qt) ?? 0;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (dl / Math.max(avgDl, 1)))));
    }
    return { chunk, score };
  });

  scored.sort((a, bScore) => bScore.score - a.score);
  return scored.slice(0, topK).map((s) => s.chunk);
}

export function denseCosineSearch(query: string, chunks: DocumentChunk[], topK = DENSE_TOP_K): DocumentChunk[] {
  if (!chunks.length) return [];

  const featureDocs = chunks.map((c) => [...tokenize(c.content), ...buildCharTrigrams(c.content)]);
  const qFeatures = [...tokenize(query), ...buildCharTrigrams(query)];
  if (!qFeatures.length) return chunks.slice(0, topK);

  const df = new Map<string, number>();
  for (const feats of featureDocs) {
    const uniq = new Set(feats);
    for (const f of uniq) df.set(f, (df.get(f) ?? 0) + 1);
  }

  const N = chunks.length;
  const toVec = (feats: string[]) => {
    const tf = new Map<string, number>();
    for (const f of feats) tf.set(f, (tf.get(f) ?? 0) + 1);
    const vec = new Map<string, number>();
    let normSq = 0;
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((N + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      const w = (1 + Math.log(count)) * idf;
      vec.set(term, w);
      normSq += w * w;
    }
    return { vec, norm: Math.sqrt(normSq) || 1 };
  };

  const qVec = toVec(qFeatures);
  const scored = chunks.map((chunk, idx) => {
    const dVec = toVec(featureDocs[idx]);
    let dot = 0;
    for (const [term, qWeight] of qVec.vec.entries()) {
      const dWeight = dVec.vec.get(term);
      if (dWeight !== undefined) dot += qWeight * dWeight;
    }
    const cosine = dot / (qVec.norm * dVec.norm);
    return { chunk, cosine };
  });

  scored.sort((a, bScore) => bScore.cosine - a.cosine);
  return scored.slice(0, topK).map((s) => s.chunk);
}

export function rrfMerge(
  denseDocs: DocumentChunk[],
  bm25Docs: DocumentChunk[],
  k = 60,
): DocumentChunk[] {
  const scores = new Map<string, number>();
  const docMap = new Map<string, DocumentChunk>();

  const makeKey = (doc: DocumentChunk) => `${doc.sourceFile}::${doc.page}::${doc.content.slice(0, 120)}`;

  denseDocs.forEach((doc, rank) => {
    const key = makeKey(doc);
    docMap.set(key, doc);
    scores.set(key, (scores.get(key) ?? 0) + 1 / (k + rank + 1));
  });

  bm25Docs.forEach((doc, rank) => {
    const key = makeKey(doc);
    docMap.set(key, doc);
    scores.set(key, (scores.get(key) ?? 0) + 1 / (k + rank + 1));
  });

  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => docMap.get(key)!);
}

export function hybridRerankedSearch(
  query: string,
  chunks: DocumentChunk[],
  topN = RERANK_TOP_N,
): DocumentChunk[] {
  if (!chunks.length) return [];
  const denseDocs = denseCosineSearch(query, chunks, DENSE_TOP_K);
  const bm25Docs = bm25Search(query, chunks, BM25_TOP_K);
  const merged = rrfMerge(denseDocs, bm25Docs);
  if (!merged.length) return [];

  const qTerms = Array.from(new Set(tokenize(query)));
  const candidates = merged.slice(0, Math.max(topN * 2, 10));

  const reranked = candidates.map((doc, idx) => {
    const lower = doc.content.toLowerCase();
    const coverage = qTerms.length
      ? qTerms.filter((t) => lower.includes(t)).length / qTerms.length
      : 0;
    const phraseBoost = query.trim().length > 4 && lower.includes(query.trim().toLowerCase()) ? 0.35 : 0;
    const rrfRankBonus = 1 / (idx + 1);
    return { doc, score: coverage * 0.6 + phraseBoost + rrfRankBonus * 0.4 };
  });

  reranked.sort((a, b) => b.score - a.score);
  return reranked.slice(0, topN).map((r) => r.doc);
}

export function buildSampleDocumentPages(): DocumentPage[] {
  const sourceFile = 'Enterprise_AI_Operations_2026.pdf';
  return [
    {
      sourceFile,
      page: 0,
      content: `Enterprise AI Operations & Document Intelligence Report 2026

Executive Summary
Across 14 regional business units, automated document intelligence reduced manual contract and compliance review time by 64% in Q1-Q3 2026. Average analyst turnaround dropped from 4.8 hours per 80-page dossier to 1.7 hours with page-level citation verification enabled.

Key Operational Metrics Table
Metric | Baseline (2025) | Current (2026) | Change
Review Turnaround Time | 4.8 hours | 1.7 hours | -64.6%
Citation Verification Accuracy | 88.2% | 98.4% | +10.2 pts
Monthly Processed PDFs | 1,420 docs | 5,890 docs | +314.8%
Escalated Audit Exceptions | 41 cases | 7 cases | -82.9%`,
    },
    {
      sourceFile,
      page: 1,
      content: `Section 2: Multi-Document Retrieval & Governance Rules

Policy 2.1 — Grounded Response Mandate
Every financial, legal, or compliance claim generated for internal stakeholders must cite the exact source filename and page number. Uncited claims are flagged by the verification guardrail and excluded from executive briefs.

Policy 2.2 — Table & Numeric Preservation
Structured tables in quarterly filings, vendor SLAs, and laboratory logs must preserve exact decimal values, currency units, and reporting dates (for example, Q3 Audit Cutoff: October 15, 2026; SLA Uptime Target: 99.95%).

Policy 2.3 — Data Retention & Access Boundaries
Uploaded customer PDFs remain scoped to the active workspace session. Cross-tenant document mixing is strictly prohibited.`,
    },
    {
      sourceFile,
      page: 2,
      content: `Section 3: Key Conclusions & Q4 Action Items

Conclusions
1. Hybrid lexical plus semantic retrieval outperformed single-mode keyword search on multi-column financial tables by 27 percentage points in recall.
2. Analysts adopted study-note Markdown exports for 78% of board packets, cutting preparation meetings in half.

Action Items for Q4 2026
- Action 1 (Owner: Compliance Lead, Due: Nov 10, 2026): Complete SOC2 Type II evidence mapping across all 5,890 monthly PDFs.
- Action 2 (Owner: Operations Director, Due: Nov 24, 2026): Standardize vendor SLA renewal checklists with mandatory page-cited risk clauses.
- Action 3 (Owner: Engineering Team, Due: Dec 12, 2026): Enable automated table extraction checks on scanned legacy appendices.`,
    },
  ];
}

export interface DocumentQuestionSuggestion {
  category: string;
  label: string;
  prompt: string;
}

function cleanFileDisplayName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || fileName;
}

export function getDocumentPreviewExcerpt(
  fileName: string,
  chunks: DocumentChunk[],
  maxLength = 220,
): { page: number; excerpt: string } | null {
  const fileChunks = chunks
    .filter((c) => c.sourceFile === fileName)
    .sort((a, b) => a.page - b.page || a.chunkIndex - b.chunkIndex);

  if (fileChunks.length === 0) return null;
  const first = fileChunks[0];
  const normalized = first.content.replace(/\s+/g, ' ').trim();
  const excerpt =
    normalized.length <= maxLength
      ? normalized
      : `${normalized.slice(0, maxLength - 1).trimEnd()}…`;

  return { page: first.page + 1, excerpt };
}

export function buildDocumentSuggestions(
  files: IndexedFileMeta[],
  chunks: DocumentChunk[],
): DocumentQuestionSuggestion[] {
  if (files.length === 0) return [];

  const primary = files[0];
  const primaryTitle = cleanFileDisplayName(primary.name);
  const corpus = chunks.map((c) => c.content).join('\n');

  const suggestions: DocumentQuestionSuggestion[] = [
    {
      category: 'Executive Overview',
      label: `Summarize ${primaryTitle}`,
      prompt: `Provide a concise summary of ${primary.name} with exact page citations.`,
    },
  ];

  const hasMetricsOrTables = /\d+(?:\.\d+)?%|\$[\d,]+|\|/.test(corpus);
  if (hasMetricsOrTables) {
    suggestions.push({
      category: 'Metrics & Tables',
      label: 'Extract key numbers & tables',
      prompt: `Extract the key figures, percentages, dates, and table comparisons from ${
        files.length > 1 ? 'the attached PDFs' : primary.name
      } with page citations.`,
    });
  } else {
    suggestions.push({
      category: 'Core Findings',
      label: 'Identify main takeaways',
      prompt: `What are the most important findings and action items in ${primary.name}? Cite exact pages.`,
    });
  }

  const hasPolicyOrClauses = /\b(policy|sla|compliance|clause|section|terms|obligation|rule|governance)\b/i.test(
    corpus,
  );
  if (files.length > 1) {
    suggestions.push({
      category: 'Cross-Document Analysis',
      label: `Compare all ${files.length} uploaded PDFs`,
      prompt: `Compare key points and evidence across all ${files.length} attached documents, citing filenames and page numbers.`,
    });
  } else if (hasPolicyOrClauses) {
    suggestions.push({
      category: 'Governance & Clauses',
      label: 'Inspect key rules & commitments',
      prompt: `List the key policies, commitments, or compliance requirements documented in ${primary.name} with page citations.`,
    });
  } else {
    suggestions.push({
      category: 'Page Breakdown',
      label: `Key points across ${primary.pageCount} page${primary.pageCount === 1 ? '' : 's'}`,
      prompt: `Give a page-by-page breakdown of the main topics covered in ${primary.name}.`,
    });
  }

  return suggestions;
}
