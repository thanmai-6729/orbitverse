import { RuntimeError } from '../../types/preview';
import { AlertCircle, ExternalLink, Wrench, X, FileCode } from 'lucide-react';

interface ErrorDisplayProps {
    errors: RuntimeError[];
    onJumpToFile?: (file: string, line?: number) => void;
    onAutoFix?: (error: RuntimeError) => void;
    onDismiss?: (errorId: string) => void;
}

export default function ErrorDisplay({ errors, onJumpToFile, onAutoFix, onDismiss }: ErrorDisplayProps) {
    if (errors.length === 0) return null;

    return (
        <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-sm z-50 overflow-y-auto">
            <div className="max-w-4xl mx-auto p-6 space-y-4">
                {errors.map((error) => (
                    <div
                        key={error.id}
                        className="bg-red-950/50 border border-red-500/50 rounded-lg p-6 shadow-xl"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-lg font-semibold text-red-300 mb-1">
                                        {error.type === 'runtime' && 'Runtime Error'}
                                        {error.type === 'build' && 'Build Error'}
                                        {error.type === 'lint' && 'Lint Warning'}
                                    </h3>
                                    <p className="text-red-200 font-mono text-sm">{error.message}</p>
                                </div>
                            </div>
                            {onDismiss && (
                                <button
                                    onClick={() => onDismiss(error.id)}
                                    className="p-1 hover:bg-red-900/50 rounded transition-colors"
                                >
                                    <X className="w-5 h-5 text-red-300" />
                                </button>
                            )}
                        </div>

                        {/* File Location */}
                        {error.file && (
                            <div className="mb-4 flex items-center gap-2 text-sm">
                                <FileCode className="w-4 h-4 text-slate-400" />
                                <span className="text-slate-300 font-mono">
                                    {error.file}
                                    {error.line && `:${error.line}`}
                                    {error.column && `:${error.column}`}
                                </span>
                                {onJumpToFile && (
                                    <button
                                        onClick={() => onJumpToFile(error.file!, error.line)}
                                        className="ml-2 flex items-center gap-1 px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded transition-colors"
                                    >
                                        <ExternalLink className="w-3 h-3" />
                                        Jump to file
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Stack Trace */}
                        {error.stack && (
                            <details className="mb-4">
                                <summary className="cursor-pointer text-sm text-slate-400 hover:text-slate-300 mb-2">
                                    Stack Trace
                                </summary>
                                <pre className="bg-slate-900/50 border border-slate-700 rounded p-3 text-xs text-slate-300 overflow-x-auto font-mono">
                                    {error.stack}
                                </pre>
                            </details>
                        )}

                        {/* Suggestion */}
                        {error.suggestion && (
                            <div className="mb-4 bg-blue-950/30 border border-blue-500/30 rounded p-3">
                                <p className="text-sm text-blue-200">
                                    <span className="font-semibold">Suggestion:</span> {error.suggestion}
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            {onAutoFix && (
                                <button
                                    onClick={() => onAutoFix(error)}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
                                >
                                    <Wrench className="w-4 h-4" />
                                    Attempt Auto-Fix
                                </button>
                            )}
                            <a
                                href={`https://stackoverflow.com/search?q=${encodeURIComponent(error.message)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg transition-colors"
                            >
                                <ExternalLink className="w-4 h-4" />
                                Search on Stack Overflow
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
