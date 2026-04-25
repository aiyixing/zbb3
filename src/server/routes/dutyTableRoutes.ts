import { Router, Request, Response } from 'express';
import { ApiResponse, MonthlyDutyTable } from '@shared/types';
import { DutyTableModel } from '../models/dutyTableModel';
import { Logger } from '../utils/logger';

export const createDutyTableRouter = (logger: Logger, dutyTableModel: DutyTableModel): Router => {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const result = dutyTableModel.getAll();
    res.json(result);
  });

  router.get('/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.getByYearMonth(parseInt(year), parseInt(month));
    res.json(result);
  });

  router.post('/generate/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.generateMonthlyTable(parseInt(year), parseInt(month));
    res.json(result);
  });

  router.put('/assignment/:year/:month/:date/:team', (req: Request, res: Response) => {
    try {
      const { year, month, date, team } = req.params;
      const { personId } = req.body;
      
      if (team !== '安宁' && team !== '急诊') {
        const response: ApiResponse<MonthlyDutyTable> = {
          success: false,
          error: '无效的班组名称'
        };
        res.json(response);
        return;
      }
      
      const result = dutyTableModel.updateAssignment(
        parseInt(year),
        parseInt(month),
        date,
        team as '安宁' | '急诊',
        personId || ''
      );
      res.json(result);
    } catch (error) {
      logger.error('Failed to update duty assignment', error);
      const response: ApiResponse<MonthlyDutyTable> = {
        success: false,
        error: '请求参数错误'
      };
      res.json(response);
    }
  });

  router.post('/copy/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.copyFromPreviousMonth(parseInt(year), parseInt(month));
    res.json(result);
  });

  router.get('/conflicts/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.checkConflicts(parseInt(year), parseInt(month));
    res.json(result);
  });

  router.get('/export/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.exportToJson(parseInt(year), parseInt(month));
    res.json(result);
  });

  router.delete('/:year/:month', (req: Request, res: Response) => {
    const { year, month } = req.params;
    const result = dutyTableModel.deleteTable(parseInt(year), parseInt(month));
    res.json(result);
  });

  return router;
};
