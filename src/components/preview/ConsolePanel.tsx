import { ConsoleLog } from '../../types/preview';
import { Terminal, Info, AlertTriangle, XCircle, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface ConsolePanelProps {
    logs: ConsoleLog[];
    onClear: () => void;
}

export default function ConsolePanel({ logs, onClear }: ConsolePanelProps) {
    const [filter, setFilter] = useState<'all' | 'log' | 'warn' | 'error'>('all');
    const [isExpanded, setIsExpanded] = useState(true);

    const filteredLogs = logs.filter(log => {
        if (filter === 'all') return true;
        return log.level === filter;
    });

    const getIcon = (level: string) => {
        switch (level) {
            case 'error':
                return <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />;
            case 'warn':
                return <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />;
            case 'info':
                return <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />;
            default:
                return <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />;
        }
    };

    const getLogClass = (level: string) => {
        switch (level) {
            case 'error':
                return 'bg-red-950/30 border-l-2 border-red-500';
            case 'warn':
                return 'bg-yellow-950/30 border-l-2 border-yellow-500';
            case 'info':
                return 'bg-blue-950/30 border-l-2 border-blue-500';
            default:
                return 'border-l-2 border-transparent';
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-900">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-200">Console</span>
                    <span className="text-xs text-slate-500">({filteredLogs.length})</span>
                </div>

                <div className="flex items-center gap-2">
                    {/* Filter */}
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as any)}
                        className="px-2 py-1 bg-slate-700 border border-slate-600 rounded text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                        <option value="all">All</option>
                        <option value="log">Logs</option>
                        <option value="warn">Warnings</option>
                        <option value="error">Errors</option>
                    </select>

                    <button
                        onClick={onClear}
                        className="px-2 py-1 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors"
                    >
                        Clear
                    </button>
                </div>
            </div>

            {/* Logs */}
            <div className="flex-1 overflow-y-auto font-mono text-xs">
                {filteredLogs.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <div className="text-center">
                            <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No console output</p>
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-800">
                        {filteredLogs.map((log) => (
                            <div
                                key={log.id}
                                className={`px-4 py-2 hover:bg-slate-800/50 ${getLogClass(log.level)}`}
                            >
                                <div className="flex items-start gap-2">
                                    {getIcon(log.level)}
                                    <div className="flex-1 min-w-0">
                                        <div className="text-slate-200 break-words whitespace-pre-wrap">
                                            {log.message}
                                        </div>
                                        <div className="text-slate-500 text-[10px] mt-1">
                                            {new Date(log.timestamp).toLocaleTimeString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
