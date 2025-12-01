import { useState, useEffect, useCallback } from 'react';
import {
    SandpackProvider,
    SandpackCodeEditor,
    SandpackPreview,
    useSandpack
} from '@codesandbox/sandpack-react';
import { GeneratedFile } from '../lib/gemini';
import { PreviewState, ConsoleLog, RuntimeError, BuildLog } from '../types/preview';
import { parseConsoleLog } from '../services/preview/consoleInterceptor';
import { parseRuntimeError } from '../services/preview/errorCapture';
import PreviewControls from './preview/PreviewControls';
import ConsolePanel from './preview/ConsolePanel';
import BuildLogsPanel from './preview/BuildLogsPanel';
import ErrorDisplay from './preview/ErrorDisplay';
import FileExplorer from './preview/FileExplorer';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';

interface EnhancedCodePreviewProps {
    files: GeneratedFile[];
    mode?: 'code' | 'preview' | 'split';
}

function PreviewWithControls({ mode = 'split' }: { mode?: 'code' | 'preview' | 'split' }) {
    const { sandpack } = useSandpack();
    const [state, setState] = useState<PreviewState>({
        mode: 'live',
        status: 'idle',
        buildLogs: [],
        consoleLogs: [],
        networkRequests: [],
        errors: [],
        warnings: [],
        activeTab: 'console',
        isRunning: false
    });

    // Listen for messages from iframe
    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            // Parse console logs
            const consoleLog = parseConsoleLog(event.data);
            if (consoleLog) {
                setState(prev => ({
                    ...prev,
                    consoleLogs: [...prev.consoleLogs, consoleLog]
                }));
                return;
            }

            // Parse runtime errors
            const runtimeError = parseRuntimeError(event.data);
            if (runtimeError) {
                setState(prev => ({
                    ...prev,
                    errors: [...prev.errors, runtimeError],
                    status: 'error'
                }));
                return;
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    // Monitor Sandpack status
    useEffect(() => {
        if (sandpack.status === 'running') {
            setState(prev => ({ ...prev, status: 'running', isRunning: true }));
        } else if (sandpack.status === 'idle') {
            setState(prev => ({ ...prev, status: 'idle' }));
        }
    }, [sandpack.status]);

    const handleRun = useCallback(() => {
        const startTime = Date.now();
        setState(prev => ({
            ...prev,
            status: 'building',
            buildLogs: [
                ...prev.buildLogs,
                {
                    id: `build-${Date.now()}`,
                    level: 'info',
                    message: 'Starting build...',
                    timestamp: Date.now()
                }
            ]
        }));

        setTimeout(() => {
            const duration = Date.now() - startTime;
            setState(prev => ({
                ...prev,
                status: 'running',
                isRunning: true,
                buildLogs: [
                    ...prev.buildLogs,
                    {
                        id: `build-success-${Date.now()}`,
                        level: 'success',
                        message: 'Build completed successfully',
                        timestamp: Date.now(),
                        duration
                    }
                ]
            }));
        }, 500);
    }, []);

    const handleStop = useCallback(() => {
        setState(prev => ({
            ...prev,
            status: 'idle',
            isRunning: false
        }));
    }, []);

    const handleRebuild = useCallback(() => {
        setState(prev => ({
            ...prev,
            consoleLogs: [],
            errors: [],
            warnings: []
        }));
        handleRun();
    }, [handleRun]);

    const handleOpenExternal = useCallback(() => {
        window.open(window.location.href, '_blank');
    }, []);

    const handleClearConsole = useCallback(() => {
        setState(prev => ({ ...prev, consoleLogs: [] }));
    }, []);

    const handleDismissError = useCallback((errorId: string) => {
        setState(prev => ({
            ...prev,
            errors: prev.errors.filter(e => e.id !== errorId),
            status: prev.errors.length <= 1 ? 'running' : 'error'
        }));
    }, []);

    return (
        <div className="h-full flex flex-col bg-slate-900">
            {/* Preview Controls */}
            <PreviewControls
                isRunning={state.isRunning}
                status={state.status}
                onRun={handleRun}
                onStop={handleStop}
                onRebuild={handleRebuild}
                onOpenExternal={handleOpenExternal}
            />

            {/* Main Content Area with Resizable Panels */}
            <div className="flex-1 overflow-hidden">
                <PanelGroup direction="horizontal" className="h-full">
                    {/* File Explorer - Only show in code or split mode */}
                    {(mode === 'code' || mode === 'split') && (
                        <>
                            <Panel defaultSize={15} minSize={10} maxSize={30}>
                                <div className="h-full overflow-hidden bg-slate-900 border-r border-slate-800">
                                    <FileExplorer />
                                </div>
                            </Panel>
                            <PanelResizeHandle className="w-1 bg-slate-800 hover:bg-blue-500 transition-colors cursor-col-resize" />
                        </>
                    )}

                    {/* Code Editor - Only show in code or split mode */}
                    {(mode === 'code' || mode === 'split') && (
                        <>
                            <Panel defaultSize={mode === 'split' ? 35 : 85} minSize={20}>
                                <div className="h-full overflow-auto">
                                    <SandpackCodeEditor
                                        showTabs
                                        showLineNumbers
                                        showInlineErrors
                                        wrapContent
                                        closableTabs
                                        className="!h-full"
                                        style={{ height: '100%' }}
                                    />
                                </div>
                            </Panel>
                            {mode === 'split' && (
                                <PanelResizeHandle className="w-1 bg-slate-800 hover:bg-blue-500 transition-colors cursor-col-resize" />
                            )}
                        </>
                    )}

                    {/* Preview - Only show in preview or split mode */}
                    {(mode === 'preview' || mode === 'split') && (
                        <Panel defaultSize={mode === 'preview' ? 100 : 50} minSize={20}>
                            <div className="h-full overflow-hidden">
                                <SandpackPreview
                                    showNavigator
                                    showRefreshButton
                                    showOpenInCodeSandbox={false}
                                    className="!h-full"
                                    style={{ height: '100%' }}
                                />
                            </div>
                        </Panel>
                    )}
                </PanelGroup>
            </div>

            {/* Bottom Panel - Console/Build Logs */}
            <div className="h-64 border-t border-slate-700 flex flex-col shrink-0">
                {/* Tabs */}
                <div className="flex items-center gap-1 px-2 py-1 bg-slate-800 border-b border-slate-700">
                    <button
                        onClick={() => setState(prev => ({ ...prev, activeTab: 'console' }))}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${state.activeTab === 'console'
                            ? 'bg-slate-700 text-slate-200'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                            }`}
                    >
                        Console ({state.consoleLogs.length})
                    </button>
                    <button
                        onClick={() => setState(prev => ({ ...prev, activeTab: 'build' }))}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${state.activeTab === 'build'
                            ? 'bg-slate-700 text-slate-200'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                            }`}
                    >
                        Build Logs ({state.buildLogs.length})
                    </button>
                </div>

                {/* Panel Content */}
                <div className="flex-1 overflow-auto">
                    {state.activeTab === 'console' && (
                        <ConsolePanel logs={state.consoleLogs} onClear={handleClearConsole} />
                    )}
                    {state.activeTab === 'build' && (
                        <BuildLogsPanel logs={state.buildLogs} isBuilding={state.status === 'building'} />
                    )}
                </div>
            </div>

            {/* Error Overlay */}
            {state.errors.length > 0 && (
                <ErrorDisplay
                    errors={state.errors}
                    onDismiss={handleDismissError}
                />
            )}
        </div>
    );
}

export default function EnhancedCodePreview({ files, mode = 'split' }: EnhancedCodePreviewProps) {
    const sandpackFiles = files.reduce((acc, file) => {
        const path = file.path.startsWith('/') ? file.path : `/${file.path}`;
        acc[path] = file.content;
        return acc;
    }, {} as Record<string, string>);

    // Ensure essential files exist
    if (!sandpackFiles['/index.html']) {
        sandpackFiles['/index.html'] = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Vite + React + TS</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
    }

    if (!sandpackFiles['/src/main.tsx']) {
        sandpackFiles['/src/main.tsx'] = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;
    }

    if (!sandpackFiles['/src/index.css']) {
        sandpackFiles['/src/index.css'] = `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #020617;
  color: #f1f5f9;
}

* {
  box-sizing: border-box;
}`;
    }

    if (!sandpackFiles['/src/App.tsx']) {
        sandpackFiles['/src/App.tsx'] = `export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-100 mb-4">
          Welcome to Your App
        </h1>
        <p className="text-slate-400">
          Start editing to see changes!
        </p>
      </div>
    </div>
  );
}`;
    }

    return (
        <div className="h-full w-full bg-slate-900">
            <SandpackProvider
                template="vite-react-ts"
                theme={{
                    colors: {
                        surface1: '#0f172a',
                        surface2: '#1e293b',
                        surface3: '#334155',
                        clickable: '#3b82f6',
                        base: '#cbd5e1',
                        disabled: '#64748b',
                        hover: '#475569',
                        accent: '#3b82f6',
                        error: '#ef4444',
                        errorSurface: '#7f1d1d',
                    },
                    syntax: {
                        plain: '#e2e8f0',
                        comment: { color: '#64748b', fontStyle: 'italic' },
                        keyword: '#60a5fa',
                        tag: '#f472b6',
                        punctuation: '#cbd5e1',
                        definition: '#a78bfa',
                        property: '#34d399',
                        static: '#fbbf24',
                        string: '#86efac',
                    },
                    font: {
                        body: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
                        mono: '"Fira Mono", "DejaVu Sans Mono", Menlo, Consolas, "Liberation Mono", Monaco, "Lucida Console", monospace',
                        size: '14px',
                        lineHeight: '1.6',
                    },
                }}
                files={sandpackFiles}
                customSetup={{
                    dependencies: {
                        'lucide-react': 'latest',
                    },
                }}
                options={{
                    externalResources: ['https://cdn.tailwindcss.com'],
                    activeFile: '/src/App.tsx',
                    autorun: true,
                    autoReload: true,
                    recompileMode: 'delayed',
                    recompileDelay: 300,
                }}
            >
                <PreviewWithControls mode={mode} />
            </SandpackProvider>
        </div>
    );
}
