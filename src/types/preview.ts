export type PreviewMode = 'static' | 'live' | 'simulated';
export type PreviewStatus = 'idle' | 'building' | 'running' | 'error';
export type LogLevel = 'log' | 'info' | 'warn' | 'error' | 'success';

export interface ConsoleLog {
    id: string;
    level: LogLevel;
    message: string;
    args?: any[];
    timestamp: number;
    source?: string;
}

export interface BuildLog {
    id: string;
    level: LogLevel;
    message: string;
    timestamp: number;
    duration?: number;
}

export interface NetworkRequest {
    id: string;
    method: string;
    url: string;
    status?: number;
    statusText?: string;
    timestamp: number;
    duration?: number;
    requestHeaders?: Record<string, string>;
    responseHeaders?: Record<string, string>;
    requestBody?: any;
    responseBody?: any;
}

export interface RuntimeError {
    id: string;
    type: 'runtime' | 'build' | 'lint';
    message: string;
    file?: string;
    line?: number;
    column?: number;
    stack?: string;
    timestamp: number;
    severity: 'error' | 'warning';
    suggestion?: string;
}

export interface StackFrame {
    file: string;
    line: number;
    column: number;
    functionName?: string;
}

export interface BuildOutput {
    success: boolean;
    logs: BuildLog[];
    errors: RuntimeError[];
    warnings: RuntimeError[];
    duration: number;
}

export interface AutoFixSuggestion {
    id: string;
    error: RuntimeError;
    description: string;
    changes: FileChange[];
    confidence: number;
}

export interface FileChange {
    path: string;
    oldContent: string;
    newContent: string;
    diff?: string;
}

export interface PreviewState {
    mode: PreviewMode;
    status: PreviewStatus;
    buildLogs: BuildLog[];
    consoleLogs: ConsoleLog[];
    networkRequests: NetworkRequest[];
    errors: RuntimeError[];
    warnings: RuntimeError[];
    activeTab: 'console' | 'network' | 'build';
    isRunning: boolean;
}
