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

configManager.ensureDataDirectory();
configManager.ensureLogDirectory();

const logger = createLogger(configManager.getConfig());
const personModel = new PersonModel(logger);
const dutyTableModel = new DutyTableModel(logger);
const dataManager = new DataManager(logger);

const initMockData = async () => {
  const personsResult = personModel.getAll();
  if (personsResult.success && personsResult.data && personsResult.data.length === 0) {
    logger.info('初始化模拟人员数据...');
    
    const mockPersons = [
      { name: '张三', department: '内科', position: '主任医师', phone: '13800138001', email: 'zhangsan@hospital.com', status: 'active' as const },
      { name: '李四', department: '内科', position: '副主任医师', phone: '13800138002', email: 'lisi@hospital.com', status: 'active' as const },
      { name: '王五', department: '外科', position: '主任医师', phone: '13800138003', email: 'wangwu@hospital.com', status: 'active' as const },
      { name: '赵六', department: '外科', position: '主治医师', phone: '13800138004', email: 'zhaoliu@hospital.com', status: 'active' as const },
      { name: '钱七', department: '急诊科', position: '主任医师', phone: '13800138005', email: 'qianqi@hospital.com', status: 'active' as const },
      { name: '孙八', department: '急诊科', position: '副主任医师', phone: '13800138006', email: 'sunba@hospital.com', status: 'active' as const },
      { name: '周九', department: '妇产科', position: '主任医师', phone: '13800138007', email: 'zhoujiu@hospital.com', status: 'active' as const },
      { name: '吴十', department: '儿科', position: '主任医师', phone: '13800138008', email: 'wushi@hospital.com', status: 'active' as const },
      { name: '郑十一', department: '内科', position: '主治医师', phone: '13800138009', email: 'zheng11@hospital.com', status: 'active' as const },
      { name: '王十二', department: '外科', position: '住院医师', phone: '13800138010', email: 'wang12@hospital.com', status: 'active' as const },
      { name: '冯十三', department: '内科', position: '主任医师', phone: '13800138011', email: 'feng13@hospital.com', status: 'active' as const },
      { name: '陈十四', department: '急诊科', position: '主治医师', phone: '13800138012', email: 'chen14@hospital.com', status: 'active' as const },
      { name: '褚十五', department: '妇产科', position: '主治医师', phone: '13800138013', email: 'chu15@hospital.com', status: 'active' as const },
      { name: '卫十六', department: '儿科', position: '副主任医师', phone: '13800138014', email: 'wei16@hospital.com', status: 'active' as const },
      { name: '蒋十七', department: '内科', position: '住院医师', phone: '13800138015', email: 'jiang17@hospital.com', status: 'active' as const },
      { name: '沈十八', department: '外科', position: '副主任医师', phone: '13800138016', email: 'shen18@hospital.com', status: 'active' as const },
      { name: '韩十九', department: '急诊科', position: '住院医师', phone: '13800138017', email: 'han19@hospital.com', status: 'active' as const },
      { name: '杨二十', department: '内科', position: '主治医师', phone: '13800138018', email: 'yang20@hospital.com', status: 'active' as const },
      { name: '朱二十一', department: '外科', position: '主治医师', phone: '13800138019', email: 'zhu21@hospital.com', status: 'active' as const },
      { name: '秦二十二', department: '急诊科', position: '主任医师', phone: '13800138020', email: 'qin22@hospital.com', status: 'active' as const },
    ];
    
    for (const personData of mockPersons) {
      personModel.create(personData);
    }
    
    logger.info(`已初始化 ${mockPersons.length} 个模拟人员数据`);
  }
};

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use('/api/persons', createPersonRouter(logger, personModel));
app.use('/api/duty-tables', createDutyTableRouter(logger, dutyTableModel));
app.use('/api/data', createDataManagerRouter(logger, dataManager));

if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../../client');
  app.use(express.static(clientPath));
  
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
});

app.listen(PORT, () => {
  initMockData();
  logger.info(`Server is running on http://localhost:${PORT}`);
  console.log(`值班表管理系统服务器已启动: http://localhost:${PORT}`);
});

export { app, logger, personModel, dutyTableModel, dataManager };
