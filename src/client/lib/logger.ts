// The browser-side logger: one place that talks to the console, so problems are never swallowed silently.
export const logger = {
  warn(message: string, context?: unknown): void {
    console.warn(`orchestrai: ${message}`, context);
  },
};
