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
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLogger = exports.Logger = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class Logger {
    constructor(config) {
        this.logPath = config.logPath;
        this.ensureLogDirectory();
    }
    ensureLogDirectory() {
        if (!fs.existsSync(this.logPath)) {
            fs.mkdirSync(this.logPath, { recursive: true });
        }
    }
    getLogFileName() {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        return path.join(this.logPath, `app-${dateStr}.log`);
    }
    formatLog(level, message, data) {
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
    writeLog(level, message, data) {
        const logFileName = this.getLogFileName();
        const logEntry = this.formatLog(level, message, data);
        try {
            fs.appendFileSync(logFileName, logEntry + '\n');
        }
        catch (error) {
            console.error('Failed to write log:', error);
        }
    }
    info(message, data) {
        console.log(`[INFO] ${message}`, data || '');
        this.writeLog('INFO', message, data);
    }
    error(message, data) {
        console.error(`[ERROR] ${message}`, data || '');
        this.writeLog('ERROR', message, data);
    }
    warn(message, data) {
        console.warn(`[WARN] ${message}`, data || '');
        this.writeLog('WARN', message, data);
    }
    debug(message, data) {
        console.log(`[DEBUG] ${message}`, data || '');
        this.writeLog('DEBUG', message, data);
    }
}
exports.Logger = Logger;
const createLogger = (config) => new Logger(config);
exports.createLogger = createLogger;
//# sourceMappingURL=logger.js.map