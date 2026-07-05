export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

class Logger {
  private level: LogLevel = LogLevel.INFO;

  constructor() {
    const envLevel = process.env.LOG_LEVEL?.toUpperCase();
    if (envLevel === 'DEBUG') this.level = LogLevel.DEBUG;
    if (envLevel === 'INFO') this.level = LogLevel.INFO;
    if (envLevel === 'WARN') this.level = LogLevel.WARN;
    if (envLevel === 'ERROR') this.level = LogLevel.ERROR;
  }

  private format(levelStr: string, message: string, ...args: any[]): string {
    const timestamp = new Date().toISOString();
    let formattedArgs = '';
    if (args.length > 0) {
      formattedArgs = args.map(arg => typeof arg === 'object' ? JSON.stringify(arg) : arg).join(' ');
    }
    return `[${timestamp}] [${levelStr}] ${message} ${formattedArgs}`;
  }

  debug(message: string, ...args: any[]) {
    if (this.level <= LogLevel.DEBUG) {
      console.log('\x1b[36m%s\x1b[0m', this.format('DEBUG', message, ...args));
    }
  }

  info(message: string, ...args: any[]) {
    if (this.level <= LogLevel.INFO) {
      console.log('\x1b[32m%s\x1b[0m', this.format('INFO ', message, ...args));
    }
  }

  warn(message: string, ...args: any[]) {
    if (this.level <= LogLevel.WARN) {
      console.warn('\x1b[33m%s\x1b[0m', this.format('WARN ', message, ...args));
    }
  }

  error(message: string, ...args: any[]) {
    if (this.level <= LogLevel.ERROR) {
      console.error('\x1b[31m%s\x1b[0m', this.format('ERROR', message, ...args));
    }
  }
}

export const logger = new Logger();
export default logger;
