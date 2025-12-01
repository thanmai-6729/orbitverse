import { describe, it, expect } from 'vitest';
import { parseStackTrace, parseRuntimeError } from '../services/preview/errorCapture';

describe('Error Capture', () => {
    it('should parse stack trace correctly', () => {
        const stack = `Error: Test error
    at functionName (file.js:10:5)
    at anotherFunction (app.tsx:25:12)`;

        const frames = parseStackTrace(stack);

        expect(frames).toHaveLength(2);
        expect(frames[0]).toEqual({
            functionName: 'functionName',
            file: 'file.js',
            line: 10,
            column: 5
        });
        expect(frames[1]).toEqual({
            functionName: 'anotherFunction',
            file: 'app.tsx',
            line: 25,
            column: 12
        });
    });

    it('should parse runtime error from postMessage', () => {
        const data = {
            type: 'RUNTIME_ERROR',
            error: {
                message: 'Cannot read property of undefined',
                file: 'App.tsx',
                line: 15,
                column: 8,
                stack: 'Error: Cannot read property of undefined\n    at App (App.tsx:15:8)',
                timestamp: 1234567890
            }
        };

        const error = parseRuntimeError(data);

        expect(error).toBeTruthy();
        expect(error?.message).toBe('Cannot read property of undefined');
        expect(error?.file).toBe('App.tsx');
        expect(error?.line).toBe(15);
        expect(error?.column).toBe(8);
        expect(error?.type).toBe('runtime');
        expect(error?.severity).toBe('error');
    });

    it('should generate helpful suggestions', () => {
        const data = {
            type: 'RUNTIME_ERROR',
            error: {
                message: 'Cannot find module "./Missing"',
                timestamp: Date.now()
            }
        };

        const error = parseRuntimeError(data);

        expect(error?.suggestion).toContain('import path');
    });
});
