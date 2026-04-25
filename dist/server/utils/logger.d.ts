import { AppConfig } from '@shared/types';
export declare class Logger {
    private logPath;
    constructor(config: AppConfig);
    private ensureLogDirectory;
    private getLogFileName;
    private formatLog;
    private writeLog;
    info(message: string, data?: unknown): void;
    error(message: string, data?: unknown): void;
    warn(message: string, data?: unknown): void;
    debug(message: string, data?: unknown): void;
}
export declare const createLogger: (config: AppConfig) => Logger;
//# sourceMappingURL=logger.d.ts.map