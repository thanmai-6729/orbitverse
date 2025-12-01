import { BuildLog } from '../../types/preview';
import { FileText, CheckCircle, XCircle, Info, Loader2 } from 'lucide-react';

interface BuildLogsPanelProps {
    logs: BuildLog[];
    isBuilding: boolean;
}

export default function BuildLogsPanel({ logs, isBuilding }: BuildLogsPanelProps) {
    const getIcon = (level: string) => {
        switch (level) {
            case 'error':
                return <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />;
            case 'success':
                return <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />;
            case 'info':
                return <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />;
            default:
                return <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />;
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-900">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
                <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-medium text-slate-200">Build Logs</span>
                    {isBuilding && <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />}
                </div>
            </div>

            {/* Logs */}
            <div className="flex-1 overflow-y-auto font-mono text-xs">
                {logs.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <div className="text-center">
                            <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No build logs</p>
                        </div>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-800">
                        {logs.map((log) => (
                            <div
                                key={log.id}
                                className="px-4 py-2 hover:bg-slate-800/50"
                            >
                                <div className="flex items-start gap-2">
                                    {getIcon(log.level)}
                                    <div className="flex-1 min-w-0">
                                        <div className="text-slate-200">{log.message}</div>
                                        <div className="flex items-center gap-2 text-slate-500 text-[10px] mt-1">
                                            <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                            {log.duration && <span>({log.duration}ms)</span>}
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
