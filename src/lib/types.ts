export interface DocumentPage {
  sourceFile: string;
  page: number; // 0-indexed internally, displayed as page + 1
  content: string;
}

export interface DocumentChunk {
  id: string;
  sourceFile: string;
  page: number; // 0-indexed
  chunkIndex: number;
  content: string;
}

export interface IndexedFileMeta {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  pageCount: number;
  chunkCount: number;
  status: 'Indexed' | 'Empty';
}

export interface CitationItem {
  sourceFile: string;
  pages: number[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string;
  evidence?: DocumentChunk[];
  guardrailStatus?: string;
  createdAt: number;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  pinned: boolean;
  messages: ChatMessage[];
  files: IndexedFileMeta[];
  chunks: DocumentChunk[];
  lastEvidence: DocumentChunk[];
  updatedAt: number;
}

export interface ChatRequestPayload {
  question: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  chunks: DocumentChunk[];
}

export interface ChatResponsePayload {
  answer: string;
  sources: string;
  guardrailStatus: string;
  retrievedDocs: DocumentChunk[];
  route: 'blocked' | 'casual' | 'rag';
  error?: string;
}
