import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import * as path from 'path';
import { configManager } from './utils/config';
import { createLogger } from './utils/logger';
import { PersonModel } from './models/personModel';
import { DutyTableModel } from './models/dutyTableModel';
import { DataManager } from './models/dataManager';
import { createPersonRouter } from './routes/personRoutes';
import { createDutyTableRouter } from './routes/dutyTableRoutes';
import { createDataManagerRouter } from './routes/dataManagerRoutes';

// Ensure directories exist
configManager.ensureDataDirectory();
configManager.ensureLogDirectory();

// Initialize dependencies
const logger = createLogger(configManager.getConfig());
const personModel = new PersonModel(logger);
const dutyTableModel = new DutyTableModel(logger);
const dataManager = new DataManager(logger);

// Create Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Log middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// API routes
app.use('/api/persons', createPersonRouter(logger, personModel));
app.use('/api/duty-tables', createDutyTableRouter(logger, dutyTableModel));
app.use('/api/data', createDataManagerRouter(logger, dataManager));

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../../client');
  app.use(express.static(clientPath));
  
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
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

export { app, logger, personModel, dutyTableModel, dataManager };
