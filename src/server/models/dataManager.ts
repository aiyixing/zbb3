import * as fs from 'fs';
import * as path from 'path';
import * as dayjs from 'dayjs';
import { ApiResponse } from '@shared/types';
import { Logger } from '../utils/logger';
import { configManager } from '../utils/config';

export class DataManager {
  private logger: Logger;
  private dataPath: string;

  constructor(logger: Logger) {
    this.logger = logger;
    this.dataPath = configManager.getConfig().dataPath;
  }

  public backup(): ApiResponse<string> {
    try {
      const timestamp = dayjs().format('YYYYMMDDHHmmss');
      const backupDir = path.join(this.dataPath, 'backups');
      
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }

      const backupFileName = `backup-${timestamp}.zip`;
      const backupFilePath = path.join(backupDir, backupFileName);

      // For simplicity, we'll just copy the JSON files
      // In a real implementation, you might want to use archiver for zip
      const personsPath = path.join(this.dataPath, 'persons.json');
      const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');
      
      const backupData = {
        timestamp,
        persons: [],
        dutyTables: []
      };

      if (fs.existsSync(personsPath)) {
        const personsContent = fs.readFileSync(personsPath, 'utf-8');
        backupData.persons = JSON.parse(personsContent);
      }

      if (fs.existsSync(dutyTablesPath)) {
        const dutyTablesContent = fs.readFileSync(dutyTablesPath, 'utf-8');
        backupData.dutyTables = JSON.parse(dutyTablesContent);
      }

      // Save as JSON for simplicity
      const jsonBackupPath = path.join(backupDir, `backup-${timestamp}.json`);
      fs.writeFileSync(jsonBackupPath, JSON.stringify(backupData, null, 2), 'utf-8');
      
      this.logger.info(`Data backup created successfully: ${jsonBackupPath}`);
      return { success: true, data: jsonBackupPath, message: '备份成功' };
    } catch (error) {
      this.logger.error('Failed to create data backup', error);
      return { success: false, error: '备份失败' };
    }
  }

  public restore(backupFilePath: string): ApiResponse<void> {
    try {
      if (!fs.existsSync(backupFilePath)) {
        return { success: false, error: '备份文件不存在' };
      }

      const backupContent = fs.readFileSync(backupFilePath, 'utf-8');
      const backupData = JSON.parse(backupContent);

      const personsPath = path.join(this.dataPath, 'persons.json');
      const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');

      if (backupData.persons) {
        fs.writeFileSync(personsPath, JSON.stringify(backupData.persons, null, 2), 'utf-8');
      }

      if (backupData.dutyTables) {
        fs.writeFileSync(dutyTablesPath, JSON.stringify(backupData.dutyTables, null, 2), 'utf-8');
      }

      this.logger.info(`Data restored successfully from: ${backupFilePath}`);
      return { success: true, message: '恢复成功' };
    } catch (error) {
      this.logger.error(`Failed to restore data from: ${backupFilePath}`, error);
      return { success: false, error: '恢复失败' };
    }
  }

  public listBackups(): ApiResponse<{ name: string; path: string; createdAt: string }[]> {
    try {
      const backupDir = path.join(this.dataPath, 'backups');
      
      if (!fs.existsSync(backupDir)) {
        return { success: true, data: [] };
      }

      const files = fs.readdirSync(backupDir)
        .filter(file => file.startsWith('backup-') && file.endsWith('.json'))
        .map(file => {
          const filePath = path.join(backupDir, file);
          const stats = fs.statSync(filePath);
          return {
            name: file,
            path: filePath,
            createdAt: stats.birthtime.toISOString()
          };
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return { success: true, data: files };
    } catch (error) {
      this.logger.error('Failed to list backups', error);
      return { success: false, error: '获取备份列表失败' };
    }
  }

  public exportAllData(): ApiResponse<string> {
    try {
      const personsPath = path.join(this.dataPath, 'persons.json');
      const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');
      
      const exportData = {
        exportDate: new Date().toISOString(),
        persons: [],
        dutyTables: []
      };

      if (fs.existsSync(personsPath)) {
        const personsContent = fs.readFileSync(personsPath, 'utf-8');
        exportData.persons = JSON.parse(personsContent);
      }

      if (fs.existsSync(dutyTablesPath)) {
        const dutyTablesContent = fs.readFileSync(dutyTablesPath, 'utf-8');
        exportData.dutyTables = JSON.parse(dutyTablesContent);
      }

      const exportPath = path.join(this.dataPath, 'export-all.json');
      fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2), 'utf-8');
      
      this.logger.info(`All data exported successfully to: ${exportPath}`);
      return { success: true, data: exportPath, message: '导出成功' };
    } catch (error) {
      this.logger.error('Failed to export all data', error);
      return { success: false, error: '导出失败' };
    }
  }

  public importData(importData: any): ApiResponse<void> {
    try {
      const personsPath = path.join(this.dataPath, 'persons.json');
      const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');

      if (importData.persons) {
        // Merge with existing persons or replace? Let's replace for simplicity
        fs.writeFileSync(personsPath, JSON.stringify(importData.persons, null, 2), 'utf-8');
      }

      if (importData.dutyTables) {
        fs.writeFileSync(dutyTablesPath, JSON.stringify(importData.dutyTables, null, 2), 'utf-8');
      }

      this.logger.info('Data imported successfully');
      return { success: true, message: '导入成功' };
    } catch (error) {
      this.logger.error('Failed to import data', error);
      return { success: false, error: '导入失败' };
    }
  }

  public getLastBackupTime(): ApiResponse<string | null> {
    try {
      const backups = this.listBackups();
      if (backups.success && backups.data && backups.data.length > 0) {
        return { success: true, data: backups.data[0].createdAt };
      }
      return { success: true, data: null };
    } catch (error) {
      this.logger.error('Failed to get last backup time', error);
      return { success: false, error: '获取上次备份时间失败' };
    }
  }
}
