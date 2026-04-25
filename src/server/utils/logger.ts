import * as fs from 'fs';
import * as path from 'path';
import { AppConfig } from '@shared/types';

export class Logger {
  private logPath: string;
  private config: AppConfig;

  constructor(config: AppConfig) {
    this.config = config;
    this.logPath = config.logPath;
    this.ensureLogDirectory();
  }

  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logPath)) {
      fs.mkdirSync(this.logPath, { recursive: true });
    }
  }

  private getLogFileName(): string {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    return path.join(this.logPath, `app-${dateStr}.log`);
  }

  private formatLog(level: string, message: string, data?: object): string {
    const now = new Date();
    const timestamp = now.toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data
    };
    return JSON.stringify(logEntry, null, 2);
  }

  private writeLog(level: string, message: string, data?: object): void {
    const logFileName = this.getLogFileName();
    const logEntry = this.formatLog(level, message, data);
    
    try {
      fs.appendFileSync(logFileName, logEntry + '\n');
    } catch (error) {
      console.error('Failed to write log:', error);
    }
  }

  public info(message: string, data?: object): void {
    console.log(`[INFO] ${message}`, data || '');
    this.writeLog('INFO', message, data);
  }

  public error(message: string, data?: object): void {
    console.error(`[ERROR] ${message}`, data || '');
    this.writeLog('ERROR', message, data);
  }

  public warn(message: string, data?: object): void {
    console.warn(`[WARN] ${message}`, data || '');
    this.writeLog('WARN', message, data);
  }

  public debug(message: string, data?: object): void {
    console.log(`[DEBUG] ${message}`, data || '');
    this.writeLog('DEBUG', message, data);
  }
}

export const createLogger = (config: AppConfig) => new Logger(config);
