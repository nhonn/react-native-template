/* eslint-disable no-console -- console for development */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LoggerConfig {
  enabled: boolean;
  minLevel: LogLevel;
  prefix?: string;
  timestamp?: boolean;
}

/** Receives every debug/info/warn/error call, whether or not the console is enabled. */
export type LogSink = (level: LogLevel, message: string, args: unknown[]) => void;

let logSink: LogSink | undefined;

/** Forwards log calls to another destination (Sentry registers one in `initSentry`). */
export const setLogSink = (sink: LogSink | undefined): void => {
  logSink = sink;
};

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class Logger {
  private config: LoggerConfig;

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = {
      enabled: __DEV__,
      minLevel: "debug",
      timestamp: true,
      ...config,
    };
  }

  private shouldLog(level: LogLevel): boolean {
    return this.config.enabled && LOG_LEVELS[level] >= LOG_LEVELS[this.config.minLevel];
  }

  private formatPrefix(): string {
    return this.config.prefix ? `[${this.config.prefix}] ` : "";
  }

  private formatMessage(level: LogLevel, message: string): string {
    const parts: string[] = [];

    if (this.config.prefix) {
      parts.push(`[${this.config.prefix}]`);
    }

    if (this.config.timestamp) {
      parts.push(`[${new Date().toISOString()}]`);
    }

    parts.push(`${level.toUpperCase()}:`, message);

    return parts.join(" ");
  }

  debug(message: string, ...args: unknown[]): void {
    logSink?.("debug", this.formatPrefix() + message, args);
    if (this.shouldLog("debug")) {
      console.log(this.formatMessage("debug", message), ...args);
    }
  }

  info(message: string, ...args: unknown[]): void {
    logSink?.("info", this.formatPrefix() + message, args);
    if (this.shouldLog("info")) {
      console.info(this.formatMessage("info", message), ...args);
    }
  }

  warn(message: string, ...args: unknown[]): void {
    logSink?.("warn", this.formatPrefix() + message, args);
    if (this.shouldLog("warn")) {
      console.warn(this.formatMessage("warn", message), ...args);
    }
  }

  error(message: string, ...args: unknown[]): void {
    logSink?.("error", this.formatPrefix() + message, args);
    if (this.shouldLog("error")) {
      console.error(this.formatMessage("error", message), ...args);
    }
  }

  log(message: string, ...args: unknown[]): void {
    if (this.config.enabled) {
      console.log(message, ...args);
    }
  }

  group(label: string): void {
    if (this.config.enabled) {
      console.group(label);
    }
  }

  groupEnd(): void {
    if (this.config.enabled) {
      console.groupEnd();
    }
  }

  table(data: unknown): void {
    if (this.config.enabled) {
      console.table(data);
    }
  }

  time(label: string): void {
    if (this.config.enabled) {
      console.time(label);
    }
  }

  timeEnd(label: string): void {
    if (this.config.enabled) {
      console.timeEnd(label);
    }
  }

  configure(config: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...config };
  }

  scope(prefix: string): Logger {
    return new Logger({
      ...this.config,
      prefix: this.config.prefix ? `${this.config.prefix}:${prefix}` : prefix,
    });
  }
}

// Default logger instance
export const logger = new Logger();

// Factory function for creating scoped loggers
export const createLogger = (prefix: string, config?: Partial<LoggerConfig>): Logger => {
  return new Logger({ ...config, prefix });
};

// Simple functions that mirror console methods but respect dev mode
export const log = logger.log.bind(logger);
export const debug = logger.debug.bind(logger);
export const info = logger.info.bind(logger);
export const warn = logger.warn.bind(logger);
export const error = logger.error.bind(logger);
