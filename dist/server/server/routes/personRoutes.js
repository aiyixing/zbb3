"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPersonRouter = void 0;
const express_1 = require("express");
const createPersonRouter = (logger, personModel) => {
    const router = (0, express_1.Router)();
    // Get all persons
    router.get('/', (_req, res) => {
        const result = personModel.getAll();
        res.json(result);
    });
    // Get person by id
    router.get('/:id', (req, res) => {
        const { id } = req.params;
        const result = personModel.getById(id);
        res.json(result);
    });
    // Create person
    router.post('/', (req, res) => {
        try {
            const personData = req.body;
            const result = personModel.create(personData);
            res.json(result);
        }
        catch (error) {
            logger.error('Failed to create person', error);
            const response = {
                success: false,
                error: '请求参数错误'
            };
            res.json(response);
        }
    });
    // Update person
    router.put('/:id', (req, res) => {
        try {
            const { id } = req.params;
            const personData = req.body;
            const result = personModel.update(id, personData);
            res.json(result);
        }
        catch (error) {
            logger.error('Failed to update person', error);
            const response = {
                success: false,
                error: '请求参数错误'
            };
            res.json(response);
        }
    });
    // Delete person
    router.delete('/:id', (req, res) => {
        const { id } = req.params;
        const result = personModel.delete(id);
        res.json(result);
    });
    // Search persons
    router.get('/search/:query', (req, res) => {
        const { query } = req.params;
        const result = personModel.search(query);
        res.json(result);
    });
    // Get persons by team
    router.get('/team/:team', (req, res) => {
        const { team } = req.params;
        if (team !== '安宁班' && team !== '急诊') {
            const response = {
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
exports.createPersonRouter = createPersonRouter;
//# sourceMappingURL=personRoutes.js.map