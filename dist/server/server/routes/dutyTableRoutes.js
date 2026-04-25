"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDutyTableRouter = void 0;
const express_1 = require("express");
const createDutyTableRouter = (logger, dutyTableModel) => {
    const router = (0, express_1.Router)();
    // Get all duty tables
    router.get('/', (_req, res) => {
        const result = dutyTableModel.getAll();
        res.json(result);
    });
    // Get duty table by year and month
    router.get('/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.getByYearMonth(parseInt(year), parseInt(month));
        res.json(result);
    });
    // Generate monthly duty table
    router.post('/generate/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.generateMonthlyTable(parseInt(year), parseInt(month));
        res.json(result);
    });
    // Update duty assignment
    router.put('/assignment/:year/:month/:date/:team', (req, res) => {
        try {
            const { year, month, date, team } = req.params;
            const { personIds } = req.body;
            if (team !== '安宁班' && team !== '急诊') {
                const response = {
                    success: false,
                    error: '无效的班组名称'
                };
                res.json(response);
                return;
            }
            const result = dutyTableModel.updateAssignment(parseInt(year), parseInt(month), date, team, personIds);
            res.json(result);
        }
        catch (error) {
            logger.error('Failed to update duty assignment', error);
            const response = {
                success: false,
                error: '请求参数错误'
            };
            res.json(response);
        }
    });
    // Copy from previous month
    router.post('/copy/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.copyFromPreviousMonth(parseInt(year), parseInt(month));
        res.json(result);
    });
    // Check conflicts
    router.get('/conflicts/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.checkConflicts(parseInt(year), parseInt(month));
        res.json(result);
    });
    // Export to JSON
    router.get('/export/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.exportToJson(parseInt(year), parseInt(month));
        res.json(result);
    });
    // Delete duty table
    router.delete('/:year/:month', (req, res) => {
        const { year, month } = req.params;
        const result = dutyTableModel.deleteTable(parseInt(year), parseInt(month));
        res.json(result);
    });
    return router;
};
exports.createDutyTableRouter = createDutyTableRouter;
//# sourceMappingURL=dutyTableRoutes.js.map