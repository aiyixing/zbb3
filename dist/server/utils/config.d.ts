import { AppConfig } from '@shared/types';
export declare class ConfigManager {
    private config;
    constructor();
    private loadConfig;
    getConfig(): AppConfig;
    updateConfig(updates: Partial<AppConfig>): void;
    private saveConfig;
    ensureDataDirectory(): void;
    ensureLogDirectory(): void;
}
export declare const configManager: ConfigManager;
//# sourceMappingURL=config.d.ts.map