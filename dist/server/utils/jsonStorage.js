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
exports.JsonStorage = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class JsonStorage {
    constructor(filePath, logger) {
        this.filePath = filePath;
        this.logger = logger;
        this.ensureFileExists();
    }
    ensureFileExists() {
        const dir = path.dirname(this.filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(this.filePath)) {
            fs.writeFileSync(this.filePath, '[]', 'utf-8');
            this.logger.info(`Created new JSON storage file: ${this.filePath}`);
        }
    }
    read() {
        try {
            const content = fs.readFileSync(this.filePath, 'utf-8');
            return JSON.parse(content);
        }
        catch (error) {
            this.logger.error(`Failed to read JSON file: ${this.filePath}`, error);
            return [];
        }
    }
    write(data) {
        try {
            // Ensure file exists before writing
            this.ensureFileExists();
            const content = JSON.stringify(data, null, 2);
            fs.writeFileSync(this.filePath, content, 'utf-8');
            this.logger.info(`Successfully wrote to JSON file: ${this.filePath}`);
        }
        catch (error) {
            this.logger.error(`Failed to write to JSON file: ${this.filePath}`, error);
            throw error;
        }
    }
    append(item) {
        const data = this.read();
        data.push(item);
        this.write(data);
    }
    update(predicate, updateFn) {
        const data = this.read();
        let updated = false;
        const updatedData = data.map(item => {
            if (predicate(item)) {
                updated = true;
                return updateFn(item);
            }
            return item;
        });
        if (updated) {
            this.write(updatedData);
        }
        return updated;
    }
    delete(predicate) {
        const data = this.read();
        const originalLength = data.length;
        const filteredData = data.filter(item => !predicate(item));
        if (filteredData.length < originalLength) {
            this.write(filteredData);
            return true;
        }
        return false;
    }
    find(predicate) {
        const data = this.read();
        return data.find(predicate);
    }
    filter(predicate) {
        const data = this.read();
        return data.filter(predicate);
    }
}
exports.JsonStorage = JsonStorage;
//# sourceMappingURL=jsonStorage.js.map