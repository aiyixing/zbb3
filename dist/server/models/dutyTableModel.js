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
exports.DutyTableModel = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const uuid_1 = require("uuid");
const dayjs_1 = __importDefault(require("dayjs"));
const jsonStorage_1 = require("../utils/jsonStorage");
const config_1 = require("../utils/config");
class DutyTableModel {
    constructor(logger) {
        this.logger = logger;
        this.dataPath = config_1.configManager.getConfig().dataPath;
        const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');
        this.storage = new jsonStorage_1.JsonStorage(dutyTablesPath, logger);
    }
    getAll() {
        try {
            const tables = this.storage.read();
            return { success: true, data: tables };
        }
        catch (error) {
            this.logger.error('Failed to get all duty tables', error);
            return { success: false, error: 'Failed to get all duty tables' };
        }
    }
    getByYearMonth(year, month) {
        try {
            const table = this.storage.find(t => t.year === year && t.month === month);
            return { success: true, data: table || null };
        }
        catch (error) {
            this.logger.error(`Failed to get duty table for ${year}-${month}`, error);
            return { success: false, error: 'Failed to get duty table' };
        }
    }
    generateMonthlyTable(year, month) {
        try {
            // Check if table already exists
            const existingTable = this.storage.find(t => t.year === year && t.month === month);
            if (existingTable) {
                return { success: true, data: existingTable };
            }
            // Create new empty monthly table
            const daysInMonth = (0, dayjs_1.default)(`${year}-${month}-01`).daysInMonth();
            const assignments = [];
            for (let day = 1; day <= daysInMonth; day++) {
                const date = (0, dayjs_1.default)(`${year}-${month}-${day}`).format('YYYY-MM-DD');
                // Add empty assignments for both teams
                assignments.push({
                    date,
                    team: '安宁班',
                    personIds: []
                });
                assignments.push({
                    date,
                    team: '急诊',
                    personIds: []
                });
            }
            const now = new Date().toISOString();
            const newTable = {
                id: (0, uuid_1.v4)(),
                year,
                month,
                assignments,
                createdAt: now,
                updatedAt: now
            };
            this.storage.append(newTable);
            this.logger.info(`Generated new duty table for ${year}-${month}`);
            return { success: true, data: newTable };
        }
        catch (error) {
            this.logger.error(`Failed to generate duty table for ${year}-${month}`, error);
            return { success: false, error: 'Failed to generate duty table' };
        }
    }
    updateAssignment(year, month, date, team, personIds) {
        try {
            const updated = this.storage.update(t => t.year === year && t.month === month, t => {
                const updatedAssignments = t.assignments.map(assignment => {
                    if (assignment.date === date && assignment.team === team) {
                        return { ...assignment, personIds };
                    }
                    return assignment;
                });
                return {
                    ...t,
                    assignments: updatedAssignments,
                    updatedAt: new Date().toISOString()
                };
            });
            if (!updated) {
                return { success: false, error: 'Duty table not found' };
            }
            const updatedTable = this.storage.find(t => t.year === year && t.month === month);
            if (updatedTable) {
                this.logger.info(`Updated duty assignment for ${date} - ${team}`);
                return { success: true, data: updatedTable };
            }
            return { success: false, error: 'Failed to update duty table' };
        }
        catch (error) {
            this.logger.error(`Failed to update duty assignment for ${date} - ${team}`, error);
            return { success: false, error: 'Failed to update duty assignment' };
        }
    }
    copyFromPreviousMonth(year, month) {
        try {
            // Get previous month
            let prevYear = year;
            let prevMonth = month - 1;
            if (prevMonth < 1) {
                prevMonth = 12;
                prevYear -= 1;
            }
            // Get previous month's table
            const prevTable = this.storage.find(t => t.year === prevYear && t.month === prevMonth);
            if (!prevTable) {
                return { success: false, error: `No duty table found for ${prevYear}-${prevMonth}` };
            }
            // Generate current month's table
            const currentTableResult = this.generateMonthlyTable(year, month);
            if (!currentTableResult.success || !currentTableResult.data) {
                return currentTableResult;
            }
            // Copy assignments (adjusting dates)
            const updated = this.storage.update(t => t.id === currentTableResult.data.id, t => {
                // Create a map of day to assignments from previous month
                const prevAssignmentMap = new Map();
                for (const assignment of prevTable.assignments) {
                    const day = assignment.date.split('-')[2];
                    if (!prevAssignmentMap.has(day)) {
                        prevAssignmentMap.set(day, []);
                    }
                    prevAssignmentMap.get(day).push(assignment);
                }
                // Update current table's assignments
                const updatedAssignments = t.assignments.map(assignment => {
                    const day = assignment.date.split('-')[2];
                    const prevAssignments = prevAssignmentMap.get(day);
                    if (prevAssignments) {
                        const matchingPrev = prevAssignments.find(a => a.team === assignment.team);
                        if (matchingPrev) {
                            return { ...assignment, personIds: matchingPrev.personIds };
                        }
                    }
                    return assignment;
                });
                return {
                    ...t,
                    assignments: updatedAssignments,
                    updatedAt: new Date().toISOString()
                };
            });
            if (!updated) {
                return { success: false, error: 'Failed to copy from previous month' };
            }
            const updatedTable = this.storage.find(t => t.id === currentTableResult.data.id);
            if (updatedTable) {
                this.logger.info(`Copied duty table from ${prevYear}-${prevMonth} to ${year}-${month}`);
                return { success: true, data: updatedTable };
            }
            return { success: false, error: 'Failed to retrieve updated table' };
        }
        catch (error) {
            this.logger.error(`Failed to copy duty table from previous month`, error);
            return { success: false, error: 'Failed to copy from previous month' };
        }
    }
    checkConflicts(year, month) {
        try {
            const table = this.storage.find(t => t.year === year && t.month === month);
            if (!table) {
                return { success: true, data: [] };
            }
            const conflicts = [];
            // Group assignments by date
            const dateAssignments = new Map();
            for (const assignment of table.assignments) {
                if (!dateAssignments.has(assignment.date)) {
                    dateAssignments.set(assignment.date, []);
                }
                dateAssignments.get(assignment.date).push(assignment);
            }
            // Check for conflicts
            for (const [date, assignments] of dateAssignments) {
                const anningPersons = assignments.find(a => a.team === '安宁班')?.personIds || [];
                const emergencyPersons = assignments.find(a => a.team === '急诊')?.personIds || [];
                // Check if same person is in both teams
                const commonPersons = anningPersons.filter(p => emergencyPersons.includes(p));
                if (commonPersons.length > 0) {
                    conflicts.push({
                        date,
                        conflict: `人员 ${commonPersons.join(', ')} 同时出现在两个班组`
                    });
                }
            }
            return { success: true, data: conflicts };
        }
        catch (error) {
            this.logger.error(`Failed to check conflicts for ${year}-${month}`, error);
            return { success: false, error: 'Failed to check conflicts' };
        }
    }
    exportToJson(year, month) {
        try {
            const table = this.storage.find(t => t.year === year && t.month === month);
            if (!table) {
                return { success: false, error: 'Duty table not found' };
            }
            const exportData = JSON.stringify(table, null, 2);
            const exportPath = path.join(this.dataPath, `export-${year}-${month}.json`);
            fs.writeFileSync(exportPath, exportData, 'utf-8');
            this.logger.info(`Exported duty table to ${exportPath}`);
            return { success: true, data: exportPath };
        }
        catch (error) {
            this.logger.error(`Failed to export duty table for ${year}-${month}`, error);
            return { success: false, error: 'Failed to export duty table' };
        }
    }
    deleteTable(year, month) {
        try {
            const deleted = this.storage.delete(t => t.year === year && t.month === month);
            if (!deleted) {
                return { success: false, error: 'Duty table not found' };
            }
            this.logger.info(`Deleted duty table for ${year}-${month}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Failed to delete duty table for ${year}-${month}`, error);
            return { success: false, error: 'Failed to delete duty table' };
        }
    }
}
exports.DutyTableModel = DutyTableModel;
//# sourceMappingURL=dutyTableModel.js.map