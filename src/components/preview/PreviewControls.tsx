import { Play, Square, RotateCw, ExternalLink, Monitor } from 'lucide-react';

interface PreviewControlsProps {
    isRunning: boolean;
    status: 'idle' | 'building' | 'running' | 'error';
    onRun: () => void;
    onStop: () => void;
    onRebuild: () => void;
    onOpenExternal: () => void;
}

export default function PreviewControls({
    isRunning,
    status,
    onRun,
    onStop,
    onRebuild,
    onOpenExternal
}: PreviewControlsProps) {
    return (
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 border-b border-slate-700">
            <div className="flex items-center gap-1">
                {!isRunning ? (
                    <button
                        onClick={onRun}
                        disabled={status === 'building'}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed text-white text-sm font-medium rounded-md transition-colors"
                        title="Run Preview"
                    >
                        <Play className="w-3.5 h-3.5" />
                        Run
                    </button>
                ) : (
                    <button
                        onClick={onStop}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-md transition-colors"
                        title="Stop Preview"
                    >
                        <Square className="w-3.5 h-3.5" />
                        Stop
                    </button>
                )}

                <button
                    onClick={onRebuild}
                    disabled={status === 'building'}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:cursor-not-allowed text-slate-200 text-sm font-medium rounded-md transition-colors"
                    title="Rebuild"
                >
                    <RotateCw className={`w-3.5 h-3.5 ${status === 'building' ? 'animate-spin' : ''}`} />
                    Rebuild
                </button>
            </div>

            <div className="h-4 w-px bg-slate-700" />

            <button
                onClick={onOpenExternal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-md transition-colors"
                title="Open in New Tab"
            >
                <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <div className="flex-1" />

            <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-400 font-medium">
                    {status === 'building' && 'Building...'}
                    {status === 'running' && 'Running'}
                    {status === 'error' && 'Error'}
                    {status === 'idle' && 'Ready'}
                </span>
                {status === 'running' && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                )}
                {status === 'error' && (
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                )}
            </div>
        </div>
    );
}
