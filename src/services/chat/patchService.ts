import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeneratedFile } from '../../lib/gemini';
import { PatchSuggestion, ChatMessage, AuditLogEntry, ProjectModel } from '../../types/patch';

const API_KEYS = (import.meta.env.VITE_GEMINI_API_KEY || '').split(',').map((k: string) => k.trim()).filter((k: string) => k.length > 0);

const getModel = (keyIndex: number) => {
  const key = API_KEYS[keyIndex % API_KEYS.length];
  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
};

async function withRetry<T>(operation: (model: any) => Promise<T>): Promise<T> {
  let lastError: any;
  for (let i = 0; i < API_KEYS.length; i++) {
    try {
      const model = getModel(i);
      return await operation(model);
    } catch (err: any) {
      lastError = err;
      if (i === API_KEYS.length - 1) throw lastError;
    }
  }
  throw lastError || new Error('All API keys failed');
}

export async function generatePatches(
  userRequest: string,
  currentFiles: GeneratedFile[]
): Promise<PatchSuggestion[]> {
  return withRetry(async (model) => {
    const fileContext = currentFiles
      .slice(0, 10) // Limit context to avoid token limits
      .map(f => `File: ${f.path}\n${f.content.slice(0, 500)}`)
      .join('\n\n---\n\n');

    const systemPrompt = `You are an expert developer assistant. Analyze the user's change request and generate structured patch suggestions.

User Request: "${userRequest}"

Current Project Files (sample):
${fileContext}

INSTRUCTIONS:
1. Analyze the request and determine what changes are needed
2. Generate 1-3 patch suggestions that are actionable and specific
3. Each patch must include:
   - A clear description
   - A patch type: "modifyFile", "addFile", "deleteFile", "replaceTool", "modifyConfig", or "addTask"
   - A human-readable diff showing the changes
   - Preview file snippets showing the affected files with the changes applied

OUTPUT FORMAT (JSON only):
{
  "patches": [
    {
      "description": "Clear description of what this patch does",
      "patchType": "modifyFile",
      "diff": "diff --git a/path/to/file b/path/to/file\n--- a/path/to/file\n+++ b/path/to/file\n@@ -1,3 +1,3 @@\n-old code\n+new code",
      "previewFiles": [
        {
          "path": "path/to/file",
          "snippet": "The new content of the file after the change"
        }
      ],
      "metadata": {
        "filePath": "path/to/file",
        "operation": "modify"
      }
    }
  ]
}

Be specific and actionable. Generate real, working code changes.`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
    });

    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const patches: PatchSuggestion[] = (parsed.patches || []).map((p: any, idx: number) => ({
      id: `patch-${Date.now()}-${idx}`,
      description: p.description,
      patchType: p.patchType || 'modifyFile',
      diff: p.diff || '',
      previewFiles: p.previewFiles || [],
      status: 'pending' as const,
      metadata: p.metadata || {}
    }));

    return patches;
  });
}

export function applyPatchToFiles(
  patch: PatchSuggestion,
  currentFiles: GeneratedFile[]
): GeneratedFile[] {
  const files = [...currentFiles];
  const normalizePath = (path: string) => path.startsWith('/') ? path.slice(1) : path;

  switch (patch.patchType) {
    case 'modifyFile':
    case 'addFile': {
      // Apply changes from previewFiles
      patch.previewFiles.forEach(previewFile => {
        const normalizedPath = normalizePath(previewFile.path);
        const existingIndex = files.findIndex(f => normalizePath(f.path) === normalizedPath);
        if (existingIndex >= 0) {
          files[existingIndex] = {
            path: normalizedPath,
            content: previewFile.snippet
          };
        } else {
          files.push({
            path: normalizedPath,
            content: previewFile.snippet
          });
        }
      });
      break;
    }
    case 'deleteFile': {
      const pathsToDelete = patch.previewFiles.map(f => normalizePath(f.path));
      return files.filter(f => !pathsToDelete.includes(normalizePath(f.path)));
    }
    default:
      // For other patch types, we still apply file changes if previewFiles exist
      patch.previewFiles.forEach(previewFile => {
        const normalizedPath = normalizePath(previewFile.path);
        const existingIndex = files.findIndex(f => normalizePath(f.path) === normalizedPath);
        if (existingIndex >= 0) {
          files[existingIndex] = {
            path: normalizedPath,
            content: previewFile.snippet
          };
        } else {
          files.push({
            path: normalizedPath,
            content: previewFile.snippet
          });
        }
      });
  }

  return files;
}

export function recordAudit(
  action: 'accepted' | 'rejected',
  patch: PatchSuggestion,
  actor: 'user' | 'assistant'
): AuditLogEntry {
  return {
    id: `audit-${Date.now()}`,
    patchId: patch.id,
    patchDescription: patch.description,
    action,
    actor,
    timestamp: new Date().toISOString()
  };
}

