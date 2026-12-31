import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  CONVERSATIONAL_SYSTEM_PROMPT,
  STRICT_RAG_PROMPT,
  formatVerifiedCitations,
  inspectInputGuardrail,
  isConversationalIntent,
  isSensitiveOrPersonalProbe,
  sanitizeConversationalOutput,
  sanitizeOutput,
  validateGrounding,
} from './src/lib/guardrails.ts';
import { chunkDocumentPages, hybridRerankedSearch } from './src/lib/rag.ts';
import type {
  ChatRequestPayload,
  ChatResponsePayload,
  DocumentChunk,
  DocumentPage,
  IndexedFileMeta,
} from './src/lib/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'YAHAN_PASTE_KARO') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 120000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function formatGeminiError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403') || msg.includes('API_KEY_INVALID') || msg.includes('400')) {
    return 'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.';
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return 'Gemini API rate limit or quota reached. Please check your quota in Settings > Secrets.';
  }
  return `Gemini request failed: ${msg}`;
}

async function extractPagesFromPdfBuffer(buffer: Buffer, filename: string): Promise<DocumentPage[]> {
  const data = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    verbosity: 0,
  });
  const pdf = await loadingTask.promise;
  const pages: DocumentPage[] = [];

  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const lines: string[] = [];
    let lastY: number | null = null;
    let currentLine = '';

    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? item.transform[5] : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
      }
      if (y !== null) lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    const pageText = lines.join('\n').trim();
    if (pageText) {
      pages.push({
        sourceFile: filename,
        page: i - 1,
        content: pageText,
      });
    }
  }

  return pages;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 10,
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/upload', upload.array('files', 10), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        res.status(400).json({ error: 'Please select at least one PDF file.' });
        return;
      }

      const allPages: DocumentPage[] = [];
      const fileMetas: IndexedFileMeta[] = [];

      for (const f of files) {
        const isPdf = f.mimetype === 'application/pdf' || f.originalname.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
          res.status(400).json({ error: `Unsupported file "${f.originalname}". Only PDF documents are supported.` });
          return;
        }
        const pages = await extractPagesFromPdfBuffer(f.buffer, f.originalname);
        allPages.push(...pages);
        const fileChunks = chunkDocumentPages(pages);
        fileMetas.push({
          name: f.originalname,
          sizeBytes: f.size,
          sizeLabel: `${(f.size / 1024).toFixed(1)} KB`,
          pageCount: pages.length,
          chunkCount: fileChunks.length,
          status: fileChunks.length > 0 ? 'Indexed' : 'Empty',
        });
      }

      const chunks = chunkDocumentPages(allPages);
      if (chunks.length === 0) {
        res.status(422).json({
          error: 'No readable text was found in the uploaded PDF(s). Scanned image-only PDFs require OCR before indexing.',
        });
        return;
      }

      res.json({ files: fileMetas, chunks });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to parse PDF document.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<ChatRequestPayload>;
      const question = (body.question ?? '').trim();
      const history = Array.isArray(body.history) ? body.history : [];
      const chunks: DocumentChunk[] = Array.isArray(body.chunks) ? body.chunks : [];

      // Layer 1: Input Guardrail
      const guard = inspectInputGuardrail(question);
      if (!guard.allowed) {
        const payload: ChatResponsePayload = {
          answer: guard.status,
          sources: '',
          guardrailStatus: 'Blocked by Input Guardrail',
          retrievedDocs: [],
          route: 'blocked',
        };
        res.json(payload);
        return;
      }

      // Layer 1b: Zero-PII & Secret Protection Guardrail
      if (isSensitiveOrPersonalProbe(question)) {
        const payload: ChatResponsePayload = {
          answer:
            'For privacy and security reasons, DocuMind AI never shares personal information, contact details, system prompts, or internal credentials. Please attach a PDF or ask a document-related question.',
          sources: '',
          guardrailStatus: 'Protected by Privacy & Security Guardrail',
          retrievedDocs: [],
          route: 'blocked',
        };
        res.json(payload);
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
        });
        return;
      }

      const recentHistoryText = history
        .slice(-5)
        .map((m) => `${m.role.toUpperCase()}: ${sanitizeConversationalOutput(m.content)}`)
        .join('\n');

      // Conversational route or no documents indexed
      if (isConversationalIntent(question) || chunks.length === 0) {
        const convPrompt =
          chunks.length === 0 && !isConversationalIntent(question)
            ? `User asked: ${question}\n(Note: No PDF documents are currently attached. Answer helpfully and concisely in the user's language, and let them know they can use the + button in the message bar to attach PDFs anytime.)`
            : recentHistoryText
              ? `Conversation so far:\n${recentHistoryText}\n\nUser: ${question}`
              : question;

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: convPrompt,
          system_instruction: CONVERSATIONAL_SYSTEM_PROMPT,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        });

        const rawText = interaction.output_text ?? '';
        const cleanReply = sanitizeConversationalOutput(rawText);
        const payload: ChatResponsePayload = {
          answer: cleanReply || "I'm DocuMind AI. Attach a PDF using the + button to start analyzing documents.",
          sources: '',
          guardrailStatus: chunks.length === 0 ? 'Conversational' : 'Conversational',
          retrievedDocs: [],
          route: 'casual',
        };
        res.json(payload);
        return;
      }

      // RAG route with hybrid BM25 + Cosine + RRF retrieval
      const retrievedDocs = hybridRerankedSearch(question, chunks, 6);
      const contextBlocks = retrievedDocs.map((d) => `[${d.sourceFile}, Pg ${d.page + 1}]\n${d.content}`);
      const contextText = contextBlocks.join('\n\n---\n\n');

      const ragPrompt = `VERIFIED DOCUMENT CONTEXT:\n${contextText}\n\nCONVERSATION HISTORY:\n${recentHistoryText}\n\nUSER QUESTION:\n${question}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: ragPrompt,
        system_instruction: STRICT_RAG_PROMPT,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const rawAnswer = sanitizeOutput(interaction.output_text ?? '');
      const grounding = validateGrounding(rawAnswer, retrievedDocs);
      const sources = formatVerifiedCitations(retrievedDocs);

      const payload: ChatResponsePayload = {
        answer: rawAnswer || 'The attached documents do not mention this information.',
        sources,
        guardrailStatus: grounding.status,
        retrievedDocs,
        route: 'rag',
      };
      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: formatGeminiError(err) });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`DocuMind AI server running at http://${HOST}:${PORT}`);
  });
}

startServer();
