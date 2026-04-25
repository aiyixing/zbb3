import { Router, Request, Response } from 'express';
import { Person, ApiResponse } from '@shared/types';
import { PersonModel } from '../models/personModel';
import { Logger } from '../utils/logger';

export const createPersonRouter = (logger: Logger, personModel: PersonModel): Router => {
  const router = Router();

  // Get all persons
  router.get('/', (_req: Request, res: Response) => {
    const result = personModel.getAll();
    res.json(result);
  });

  // Get person by id
  router.get('/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const result = personModel.getById(id);
    res.json(result);
  });

  // Create person
  router.post('/', (req: Request, res: Response) => {
    try {
      const personData = req.body as Omit<Person, 'id' | 'createdAt' | 'updatedAt'>;
      const result = personModel.create(personData);
      res.json(result);
    } catch (error) {
      logger.error('Failed to create person', error);
      const response: ApiResponse<Person> = {
        success: false,
        error: '请求参数错误'
      };
      res.json(response);
    }
  });

  // Update person
  router.put('/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const personData = req.body as Partial<Person>;
      const result = personModel.update(id, personData);
      res.json(result);
    } catch (error) {
      logger.error('Failed to update person', error);
      const response: ApiResponse<Person> = {
        success: false,
        error: '请求参数错误'
      };
      res.json(response);
    }
  });

  // Delete person
  router.delete('/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const result = personModel.delete(id);
    res.json(result);
  });

  // Search persons
  router.get('/search/:query', (req: Request, res: Response) => {
    const { query } = req.params;
    const result = personModel.search(query);
    res.json(result);
  });

  // Get persons by team
  router.get('/team/:team', (req: Request, res: Response) => {
    const { team } = req.params;
    if (team !== '安宁班' && team !== '急诊') {
      const response: ApiResponse<Person[]> = {
        success: false,
        error: '无效的班组名称'
      };
      res.json(response);
      return;
    }
    const result = personModel.getByTeam(team);
    res.json(result);
  });

  return router;
};
