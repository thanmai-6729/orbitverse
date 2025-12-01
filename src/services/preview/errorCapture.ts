import { RuntimeError, StackFrame } from '../../types/preview';

/**
 * Parse runtime error from postMessage event
 */
export function parseRuntimeError(data: any): RuntimeError | null {
    if (data.type !== 'RUNTIME_ERROR') return null;

    const error = data.error;
    const stackFrames = parseStackTrace(error.stack);
    const topFrame = stackFrames[0];

    return {
        id: `error-${error.timestamp || Date.now()}`,
        type: 'runtime',
        message: error.message || 'Unknown error',
        file: error.file || topFrame?.file,
        line: error.line || topFrame?.line,
        column: error.column || topFrame?.column,
        stack: error.stack,
        timestamp: error.timestamp || Date.now(),
        severity: 'error',
        suggestion: generateSuggestion(error.message)
    };
}

/**
 * Parse stack trace string into structured frames
 */
export function parseStackTrace(stack?: string): StackFrame[] {
    if (!stack) return [];

    const frames: StackFrame[] = [];
    const lines = stack.split('\n');

    for (const line of lines) {
        // Match patterns like:
        // at functionName (file.js:10:5)
        // at file.js:10:5
        const match = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?/);
        if (match) {
            frames.push({
                functionName: match[1]?.trim(),
                file: match[2],
                line: parseInt(match[3]),
                column: parseInt(match[4])
            });
        }
    }

    return frames;
}

/**
 * Generate helpful suggestion based on error message
 */
function generateSuggestion(message: string): string | undefined {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('cannot find module') || lowerMessage.includes('module not found')) {
        return 'Check if the import path is correct and the file exists.';
    }

    if (lowerMessage.includes('is not defined')) {
        return 'Make sure the variable is declared before use or imported from the correct module.';
    }

    if (lowerMessage.includes('cannot read property') || lowerMessage.includes('cannot read properties')) {
        return 'Check if the object exists before accessing its properties. Consider using optional chaining (?.).';
    }

    if (lowerMessage.includes('is not a function')) {
        return 'Verify that you are calling a function and not another type of value.';
    }

    if (lowerMessage.includes('unexpected token')) {
        return 'Check for syntax errors like missing brackets, quotes, or semicolons.';
    }

    return undefined;
}

/**
 * Extract file path from Sandpack error
 */
export function extractFileFromSandpackError(error: any): string | undefined {
    if (error.path) return error.path;
    if (error.file) return error.file;

    // Try to extract from message
    const match = error.message?.match(/in\s+(.+?\.tsx?)/);
    return match?.[1];
}
