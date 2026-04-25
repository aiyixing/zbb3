"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDataManagerRouter = void 0;
const express_1 = require("express");
const createDataManagerRouter = (logger, dataManager) => {
    const router = (0, express_1.Router)();
    // Create backup
    router.post('/backup', (_req, res) => {
        const result = dataManager.backup();
        res.json(result);
    });
    // Restore from backup
    router.post('/restore', (req, res) => {
        try {
            const { backupFilePath } = req.body;
            if (!backupFilePath) {
                const response = {
                    success: false,
                    error: '请提供备份文件路径'
                };
                res.json(response);
                return;
            }
            const result = dataManager.restore(backupFilePath);
            res.json(result);
        }
        catch (error) {
            logger.error('Failed to restore data', error);
            const response = {
                success: false,
                error: '请求参数错误'
            };
            res.json(response);
        }
    });
    // List all backups
    router.get('/backups', (_req, res) => {
        const result = dataManager.listBackups();
        res.json(result);
    });
    // Export all data
    router.get('/export', (_req, res) => {
        const result = dataManager.exportAllData();
        res.json(result);
    });
    // Import data
    router.post('/import', (req, res) => {
        try {
            const importData = req.body;
            if (!importData) {
                const response = {
                    success: false,
                    error: '请提供导入数据'
                };
                res.json(response);
                return;
            }
            const result = dataManager.importData(importData);
            res.json(result);
        }
        catch (error) {
            logger.error('Failed to import data', error);
            const response = {
                success: false,
                error: '请求参数错误'
            };
            res.json(response);
        }
    });
    // Get last backup time
    router.get('/last-backup-time', (_req, res) => {
        const result = dataManager.getLastBackupTime();
        res.json(result);
    });
    return router;
};
exports.createDataManagerRouter = createDataManagerRouter;
//# sourceMappingURL=dataManagerRoutes.js.map