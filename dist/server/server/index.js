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
exports.dataManager = exports.dutyTableModel = exports.personModel = exports.logger = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path = __importStar(require("path"));
const config_1 = require("./utils/config");
const logger_1 = require("./utils/logger");
const personModel_1 = require("./models/personModel");
const dutyTableModel_1 = require("./models/dutyTableModel");
const dataManager_1 = require("./models/dataManager");
const personRoutes_1 = require("./routes/personRoutes");
const dutyTableRoutes_1 = require("./routes/dutyTableRoutes");
const dataManagerRoutes_1 = require("./routes/dataManagerRoutes");
// Ensure directories exist
config_1.configManager.ensureDataDirectory();
config_1.configManager.ensureLogDirectory();
// Initialize dependencies
const logger = (0, logger_1.createLogger)(config_1.configManager.getConfig());
exports.logger = logger;
const personModel = new personModel_1.PersonModel(logger);
exports.personModel = personModel;
const dutyTableModel = new dutyTableModel_1.DutyTableModel(logger);
exports.dutyTableModel = dutyTableModel;
const dataManager = new dataManager_1.DataManager(logger);
exports.dataManager = dataManager;
// Create Express app
const app = (0, express_1.default)();
exports.app = app;
const PORT = process.env.PORT || 3001;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Log middleware
app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.url}`);
    next();
});
// API routes
app.use('/api/persons', (0, personRoutes_1.createPersonRouter)(logger, personModel));
app.use('/api/duty-tables', (0, dutyTableRoutes_1.createDutyTableRouter)(logger, dutyTableModel));
app.use('/api/data', (0, dataManagerRoutes_1.createDataManagerRouter)(logger, dataManager));
// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    const clientPath = path.join(__dirname, '../../client');
    app.use(express_1.default.static(clientPath));
    app.get('*', (_req, res) => {
        res.sendFile(path.join(clientPath, 'index.html'));
    });
}
// Error handling middleware
app.use((err, _req, res, _next) => {
    logger.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: '服务器内部错误'
    });
});
// Start server
app.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
    console.log(`值班表管理系统服务器已启动: http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map