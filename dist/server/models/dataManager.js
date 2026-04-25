"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dayjs_1 = __importDefault(require("dayjs"));
const config_1 = require("../utils/config");
class DataManager {
    constructor(logger) {
        this.logger = logger;
        this.dataPath = config_1.configManager.getConfig().dataPath;
    }
    backup() {
        try {
            const timestamp = (0, dayjs_1.default)().format('YYYYMMDDHHmmss');
            const backupDir = path.join(this.dataPath, 'backups');
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }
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
        }
        catch (error) {
            this.logger.error('Failed to create data backup', error);
            return { success: false, error: '备份失败' };
        }
    }
    restore(backupFilePath) {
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
        }
        catch (error) {
            this.logger.error(`Failed to restore data from: ${backupFilePath}`, error);
            return { success: false, error: '恢复失败' };
        }
    }
    listBackups() {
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
        }
        catch (error) {
            this.logger.error('Failed to list backups', error);
            return { success: false, error: '获取备份列表失败' };
        }
    }
    exportAllData() {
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
        }
        catch (error) {
            this.logger.error('Failed to export all data', error);
            return { success: false, error: '导出失败' };
        }
    }
    importData(importData) {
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
        }
        catch (error) {
            this.logger.error('Failed to import data', error);
            return { success: false, error: '导入失败' };
        }
    }
    getLastBackupTime() {
        try {
            const backups = this.listBackups();
            if (backups.success && backups.data && backups.data.length > 0) {
                return { success: true, data: backups.data[0].createdAt };
            }
            return { success: true, data: null };
        }
        catch (error) {
            this.logger.error('Failed to get last backup time', error);
            return { success: false, error: '获取上次备份时间失败' };
        }
    }
}
exports.DataManager = DataManager;
//# sourceMappingURL=dataManager.js.map