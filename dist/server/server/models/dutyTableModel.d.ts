import { MonthlyDutyTable, ApiResponse } from '@shared/types';
import { Logger } from '../utils/logger';
export declare class DutyTableModel {
    private storage;
    private logger;
    private dataPath;
    constructor(logger: Logger);
    getAll(): ApiResponse<MonthlyDutyTable[]>;
    getByYearMonth(year: number, month: number): ApiResponse<MonthlyDutyTable | null>;
    generateMonthlyTable(year: number, month: number): ApiResponse<MonthlyDutyTable>;
    updateAssignment(year: number, month: number, date: string, team: '安宁班' | '急诊', personIds: string[]): ApiResponse<MonthlyDutyTable>;
    copyFromPreviousMonth(year: number, month: number): ApiResponse<MonthlyDutyTable>;
    checkConflicts(year: number, month: number): ApiResponse<{
        date: string;
        conflict: string;
    }[]>;
    exportToJson(year: number, month: number): ApiResponse<string>;
    deleteTable(year: number, month: number): ApiResponse<void>;
}
//# sourceMappingURL=dutyTableModel.d.ts.map