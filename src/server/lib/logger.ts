// The only place that touches the console: one structured JSON line per event, filtered by LOG_LEVEL.
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 } as const;
export type LogLevel = keyof typeof LEVELS;

let threshold: number = LEVELS.info;

export function setLogLevel(level: LogLevel): void {
  threshold = LEVELS[level];
}

function write(
  level: Exclude<LogLevel, 'silent'>,
  message: string,
  fields: Record<string, unknown>,
): void {
  if (LEVELS[level] < threshold) return;
  const line = JSON.stringify({ severity: level.toUpperCase(), message, ...fields });
  (level === 'error' || level === 'warn' ? console.error : console.log)(line);
}

export const logger = {
  debug: (message: string, fields: Record<string, unknown> = {}): void => {
    write('debug', message, fields);
  },
  info: (message: string, fields: Record<string, unknown> = {}): void => {
    write('info', message, fields);
  },
  warn: (message: string, fields: Record<string, unknown> = {}): void => {
    write('warn', message, fields);
  },
  error: (message: string, fields: Record<string, unknown> = {}): void => {
    write('error', message, fields);
  },
};
