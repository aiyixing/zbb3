import { ApiResponse } from '@shared/types';
import { Logger } from '../utils/logger';
export declare class DataManager {
    private logger;
    private dataPath;
    constructor(logger: Logger);
    backup(): ApiResponse<string>;
    restore(backupFilePath: string): ApiResponse<void>;
    listBackups(): ApiResponse<{
        name: string;
        path: string;
        createdAt: string;
    }[]>;
    exportAllData(): ApiResponse<string>;
    importData(importData: any): ApiResponse<void>;
    getLastBackupTime(): ApiResponse<string | null>;
}
//# sourceMappingURL=dataManager.d.ts.map