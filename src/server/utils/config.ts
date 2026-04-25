import * as fs from 'fs';
import * as path from 'path';
import { AppConfig } from '@shared/types';

const DEFAULT_CONFIG: AppConfig = {
  language: 'zh-CN',
  theme: 'light',
  dataPath: path.join(process.cwd(), 'data'),
  logPath: path.join(process.cwd(), 'logs')
};

const CONFIG_FILE = path.join(process.cwd(), 'config.json');

export class ConfigManager {
  private config: AppConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): AppConfig {
    if (fs.existsSync(CONFIG_FILE)) {
      try {
        const configContent = fs.readFileSync(CONFIG_FILE, 'utf-8');
        const userConfig = JSON.parse(configContent);
        return { ...DEFAULT_CONFIG, ...userConfig };
      } catch (error) {
        console.error('Failed to load config file:', error);
        return DEFAULT_CONFIG;
      }
    }
    return DEFAULT_CONFIG;
  }

  public getConfig(): AppConfig {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<AppConfig>): void {
    this.config = { ...this.config, ...updates };
    this.saveConfig();
  }

  private saveConfig(): void {
    try {
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(this.config, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save config file:', error);
    }
  }

  public ensureDataDirectory(): void {
    if (!fs.existsSync(this.config.dataPath)) {
      fs.mkdirSync(this.config.dataPath, { recursive: true });
    }
  }

  public ensureLogDirectory(): void {
    if (!fs.existsSync(this.config.logPath)) {
      fs.mkdirSync(this.config.logPath, { recursive: true });
    }
  }
}

export const configManager = new ConfigManager();
