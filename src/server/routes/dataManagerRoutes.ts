import { Router, Request, Response } from 'express';
import { ApiResponse } from '@shared/types';
import { DataManager } from '../models/dataManager';
import { Logger } from '../utils/logger';

export const createDataManagerRouter = (logger: Logger, dataManager: DataManager): Router => {
  const router = Router();

  // Create backup
  router.post('/backup', (_req: Request, res: Response) => {
    const result = dataManager.backup();
    res.json(result);
  });

  // Restore from backup
  router.post('/restore', (req: Request, res: Response) => {
    try {
      const { backupFilePath } = req.body;
      
      if (!backupFilePath) {
        const response: ApiResponse<void> = {
          success: false,
          error: '请提供备份文件路径'
        };
        res.json(response);
        return;
      }
      
      const result = dataManager.restore(backupFilePath);
      res.json(result);
    } catch (error) {
      logger.error('Failed to restore data', error);
      const response: ApiResponse<void> = {
        success: false,
        error: '请求参数错误'
      };
      res.json(response);
    }
  });

  // List all backups
  router.get('/backups', (_req: Request, res: Response) => {
    const result = dataManager.listBackups();
    res.json(result);
  });

  // Export all data
  router.get('/export', (_req: Request, res: Response) => {
    const result = dataManager.exportAllData();
    res.json(result);
  });

  // Import data
  router.post('/import', (req: Request, res: Response) => {
    try {
      const importData = req.body;
      
      if (!importData) {
        const response: ApiResponse<void> = {
          success: false,
          error: '请提供导入数据'
        };
        res.json(response);
        return;
      }
      
      const result = dataManager.importData(importData);
      res.json(result);
    } catch (error) {
      logger.error('Failed to import data', error);
      const response: ApiResponse<void> = {
        success: false,
        error: '请求参数错误'
      };
      res.json(response);
    }
  });

  // Get last backup time
  router.get('/last-backup-time', (_req: Request, res: Response) => {
    const result = dataManager.getLastBackupTime();
    res.json(result);
  });

  return router;
};
