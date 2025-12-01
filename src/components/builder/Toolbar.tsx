import { Save, Download, Play, Undo, Redo, FileJson, FileCode, Sparkles, AlertCircle, CheckCircle, Github } from 'lucide-react';

interface ToolbarProps {
    onSave: () => void;
    onExportJSON: () => void;
    onExportYAML: () => void;
    onExportScaffold: () => void;
    onRunLocally: () => void;
    onAskAI: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    validationStatus: 'valid' | 'warning' | 'error';
    errorCount: number;
    onPushToGitHub: () => void;
}

export default function Toolbar({
    onSave,
    onExportJSON,
    onExportYAML,
    onExportScaffold,
    onRunLocally,
    onAskAI,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    validationStatus,
    errorCount,
    onPushToGitHub
}: ToolbarProps) {
    return (
        <>
            {/* Undo/Redo */}
            <div className="flex items-center gap-1">
                <button
                    onClick={onUndo}
                    disabled={!canUndo}
                    className="p-2 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
                    title="Undo (Ctrl+Z)"
                >
                    <Undo className="w-4 h-4" />
                </button>
                <button
                    onClick={onRedo}
                    disabled={!canRedo}
                    className="p-2 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
                    title="Redo (Ctrl+Y)"
                >
                    <Redo className="w-4 h-4" />
                </button>
            </div>

            {/* Validation Status */}
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800">
                {validationStatus === 'valid' && (
                    <>
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-xs text-green-400">Valid</span>
                    </>
                )}
                {validationStatus === 'warning' && (
                    <>
                        <AlertCircle className="w-4 h-4 text-yellow-400" />
                        <span className="text-xs text-yellow-400">Warnings</span>
                    </>
                )}
                {validationStatus === 'error' && (
                    <>
                        <AlertCircle className="w-4 h-4 text-red-400" />
                        <span className="text-xs text-red-400">{errorCount} Errors</span>
                    </>
                )}
            </div>

            {/* Save */}
            <button
                onClick={onSave}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
                <Save className="w-4 h-4" />
                Save
            </button>

            {/* Export Dropdown */}
            <div className="relative group">
                <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors">
                    <Download className="w-4 h-4" />
                    Export
                </button>
                <div className="absolute top-full right-0 mt-1 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <button
                        onClick={onExportJSON}
                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-700 text-slate-300 text-sm transition-colors first:rounded-t-lg"
                    >
                        <FileJson className="w-4 h-4" />
                        Export as JSON
                    </button>
                    <button
                        onClick={onExportYAML}
                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
                    >
                        <FileCode className="w-4 h-4" />
                        Export as YAML
                    </button>
                    <button
                        onClick={onExportScaffold}
                        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-slate-700 text-slate-300 text-sm transition-colors last:rounded-b-lg"
                    >
                        <Download className="w-4 h-4" />
                        Download Scaffold ZIP
                    </button>
                </div>
            </div>

            {/* Push to GitHub */}
            <button
                onClick={onPushToGitHub}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700"
            >
                <Github className="w-4 h-4" />
                Push
            </button>

            {/* Run Locally */}
            <button
                onClick={onRunLocally}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
                <Play className="w-4 h-4" />
                Run
            </button>

            {/* Ask AI */}
            <button
                onClick={onAskAI}
                className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
                <Sparkles className="w-4 h-4" />
                Ask AI
            </button>
        </>
    );
}
