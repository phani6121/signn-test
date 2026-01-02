/**
 * Logger utility with IST timestamps and human-readable format
 */

type LogLevel = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'DEBUG';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  step: string;
  message: string;
  data?: any;
}

/**
 * Get current time in Indian Standard Time (IST)
 */
function getISTTimestamp(): string {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const istTime = new Date(now.getTime() + istOffset);
  
  return istTime.toISOString()
    .replace('T', ' ')
    .replace('Z', ' IST')
    .substring(0, 23) + ' IST';
}

/**
 * Format log entry for console output
 */
function formatLog(entry: LogEntry): string {
  const { timestamp, level, step, message, data } = entry;
  
  const levelColors: Record<LogLevel, string> = {
    INFO: '\x1b[36m',      // Cyan
    SUCCESS: '\x1b[32m',   // Green
    WARNING: '\x1b[33m',  // Yellow
    ERROR: '\x1b[31m',    // Red
    DEBUG: '\x1b[35m',    // Magenta
  };
  
  const resetColor = '\x1b[0m';
  const color = levelColors[level] || '';
  
  let logLine = `${color}[${level}]${resetColor} ${timestamp} | ${step} | ${message}`;
  
  if (data !== undefined) {
    logLine += ` | Data: ${JSON.stringify(data, null, 2)}`;
  }
  
  return logLine;
}

/**
 * Logger class for application-wide logging
 */
class Logger {
  private context: string;
  
  constructor(context: string = 'APP') {
    this.context = context;
  }
  
  /**
   * Create a child logger with a specific context
   */
  child(context: string): Logger {
    return new Logger(`${this.context} > ${context}`);
  }
  
  /**
   * Log info message
   */
  info(step: string, message: string, data?: any): void {
    this.log('INFO', step, message, data);
  }
  
  /**
   * Log success message
   */
  success(step: string, message: string, data?: any): void {
    this.log('SUCCESS', step, message, data);
  }
  
  /**
   * Log warning message
   */
  warning(step: string, message: string, data?: any): void {
    this.log('WARNING', step, message, data);
  }
  
  /**
   * Log error message
   */
  error(step: string, message: string, error?: any): void {
    const errorData = error instanceof Error 
      ? { message: error.message, stack: error.stack }
      : error;
    this.log('ERROR', step, message, errorData);
  }
  
  /**
   * Log debug message
   */
  debug(step: string, message: string, data?: any): void {
    this.log('DEBUG', step, message, data);
  }
  
  /**
   * Internal log method
   */
  private log(level: LogLevel, step: string, message: string, data?: any): void {
    const entry: LogEntry = {
      timestamp: getISTTimestamp(),
      level,
      step: `${this.context} > ${step}`,
      message,
      data,
    };
    
    const formattedLog = formatLog(entry);
    
    // Output to console
    switch (level) {
      case 'ERROR':
        console.error(formattedLog);
        break;
      case 'WARNING':
        console.warn(formattedLog);
        break;
      default:
        console.log(formattedLog);
    }
  }
  
  /**
   * Log function execution start
   */
  start(functionName: string, params?: any): void {
    this.info('START', `Starting ${functionName}`, params);
  }
  
  /**
   * Log function execution end
   */
  end(functionName: string, result?: any): void {
    this.success('END', `Completed ${functionName}`, result);
  }
  
  /**
   * Log step within a function
   */
  step(stepName: string, details?: any): void {
    this.info('STEP', stepName, details);
  }
}

// Export default logger instance
export const logger = new Logger('APP');

// Export Logger class for creating custom loggers
export { Logger };

// Export convenience functions
export const createLogger = (context: string) => new Logger(context);

