import { GeneratedFile } from '../../lib/gemini';
import { PatchSuggestion } from '../../types/patch';
import { applyPatchToFiles } from './patchService';

export async function requestPatchPreview(
  patch: PatchSuggestion,
  projectFiles: GeneratedFile[]
): Promise<GeneratedFile[]> {
  // Apply the patch to get preview files
  const previewFiles = applyPatchToFiles(patch, projectFiles);
  
  // Ensure we have React entrypoints for Sandpack
  return ensureReactEntrypoints(previewFiles);
}

function ensureReactEntrypoints(files: GeneratedFile[]): GeneratedFile[] {
  const normalizePath = (path: string) => path.startsWith('/') ? path.slice(1) : path;
  const hasIndex = files.some(f => normalizePath(f.path) === 'index.html');
  const hasMain = files.some(f => normalizePath(f.path) === 'src/main.tsx');
  const hasApp = files.some(f => normalizePath(f.path) === 'src/App.tsx');

  const result = [...files];

  if (!hasIndex) {
    result.push({
      path: 'index.html',
      content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Project Preview</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
    });
  }

  if (!hasMain) {
    result.push({
      path: 'src/main.tsx',
      content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`
    });
  }

  if (!hasApp) {
    result.push({
      path: 'src/App.tsx',
      content: `export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <h1 className="text-2xl font-bold">Project Preview</h1>
      <p className="mt-4 text-slate-600">Preview mode - files are being loaded...</p>
    </div>
  );
}`
    });
  }

  return result;
}

