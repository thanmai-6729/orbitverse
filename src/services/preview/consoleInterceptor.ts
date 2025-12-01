import { ConsoleLog, LogLevel } from '../../types/preview';

/**
 * Generates code to inject into the preview iframe to capture console logs
 */
export function getConsoleInterceptorCode(): string {
    return `
(function() {
  const originalConsole = {
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
    debug: console.debug
  };

  function serializeArg(arg) {
    try {
      if (arg === null) return 'null';
      if (arg === undefined) return 'undefined';
      if (typeof arg === 'function') return arg.toString();
      if (arg instanceof Error) return arg.stack || arg.message;
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg, null, 2);
        } catch (e) {
          return String(arg);
        }
      }
      return String(arg);
    } catch (e) {
      return '[Unable to serialize]';
    }
  }

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function(method) {
    console[method] = function(...args) {
      // Send to parent
      if (window.parent !== window) {
        window.parent.postMessage({
          type: 'CONSOLE_LOG',
          level: method === 'debug' ? 'log' : method,
          message: args.map(serializeArg).join(' '),
          args: args.map(serializeArg),
          timestamp: Date.now(),
          source: 'preview'
        }, '*');
      }
      
      // Call original
      originalConsole[method].apply(console, args);
    };
  });

  // Capture unhandled errors
  window.addEventListener('error', function(event) {
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'RUNTIME_ERROR',
        error: {
          message: event.message,
          file: event.filename,
          line: event.lineno,
          column: event.colno,
          stack: event.error?.stack,
          timestamp: Date.now()
        }
      }, '*');
    }
  });

  // Capture unhandled promise rejections
  window.addEventListener('unhandledrejection', function(event) {
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'RUNTIME_ERROR',
        error: {
          message: 'Unhandled Promise Rejection: ' + (event.reason?.message || event.reason),
          stack: event.reason?.stack,
          timestamp: Date.now()
        }
      }, '*');
    }
  });
})();
`;
}

/**
 * Parse console logs from postMessage events
 */
export function parseConsoleLog(data: any): ConsoleLog | null {
    if (data.type !== 'CONSOLE_LOG') return null;

    return {
        id: `console-${data.timestamp}`,
        level: data.level as LogLevel,
        message: data.message,
        args: data.args,
        timestamp: data.timestamp,
        source: data.source
    };
}
