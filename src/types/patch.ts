export type PatchType = 'replaceTool' | 'modifyConfig' | 'addTask' | 'modifyFile' | 'addFile' | 'deleteFile';

export interface PreviewFileSnippet {
  path: string;
  snippet: string;
}

export interface PatchSuggestion {
  id: string;
  description: string;
  patchType: PatchType;
  diff: string;
  previewFiles: PreviewFileSnippet[];
  status?: 'pending' | 'accepted' | 'rejected';
  metadata?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedPatches?: PatchSuggestion[];
}

export interface AuditLogEntry {
  id: string;
  patchId: string;
  patchDescription: string;
  action: 'accepted' | 'rejected';
  actor: 'user' | 'assistant';
  timestamp: string;
}

export interface ProjectModel {
  tools: string[];
  configs: Record<string, string>;
  tasks: Array<{ id: string; title: string; status: 'todo' | 'doing' | 'done' }>;
  metadata: Record<string, any>;
}

