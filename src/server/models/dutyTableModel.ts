import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { MonthlyDutyTable, DutyAssignment, ApiResponse } from '@shared/types';
import { JsonStorage } from '../utils/jsonStorage';
import { Logger } from '../utils/logger';
import { configManager } from '../utils/config';

type LegacyDutyAssignment = {
  date: string;
  team: string;
  personIds?: string[];
  personId?: string;
};

type LegacyMonthlyDutyTable = Omit<MonthlyDutyTable, 'assignments'> & {
  assignments: LegacyDutyAssignment[];
};

export class DutyTableModel {
  private storage: JsonStorage<MonthlyDutyTable>;
  private logger: Logger;
  private dataPath: string;

  constructor(logger: Logger) {
    this.logger = logger;
    this.dataPath = configManager.getConfig().dataPath;
    const dutyTablesPath = path.join(this.dataPath, 'duty-tables.json');
    this.storage = new JsonStorage<MonthlyDutyTable>(dutyTablesPath, logger);
  }

  private convertTeamName(team: string): '安宁' | '急诊' {
    if (team === '安宁班' || team === '安宁') return '安宁';
    if (team === '急诊班' || team === '急诊') return '急诊';
    return '安宁';
  }

  private convertAssignment(legacy: LegacyDutyAssignment | DutyAssignment): DutyAssignment {
    if (!legacy) {
      return { date: '', team: '安宁', personId: '' };
    }
    const team = this.convertTeamName(legacy.team);
    let personId = '';
    if ('personId' in legacy && legacy.personId) {
      personId = legacy.personId;
    } else if ('personIds' in legacy && legacy.personIds && legacy.personIds.length > 0) {
      personId = legacy.personIds[0];
    }
    return {
      date: legacy.date || '',
      team,
      personId
    };
  }

  private convertTable(legacy: LegacyMonthlyDutyTable | MonthlyDutyTable): MonthlyDutyTable {
    if (!legacy) {
      return {
        id: '',
        year: 0,
        month: 0,
        assignments: [],
        createdAt: '',
        updatedAt: ''
      };
    }
    const assignments = Array.isArray(legacy.assignments) 
      ? legacy.assignments.map(a => this.convertAssignment(a))
      : [];
    return {
      ...legacy,
      assignments
    };
  }

  public getAll(): ApiResponse<MonthlyDutyTable[]> {
    try {
      const tables = this.storage.read();
      const converted = tables.map(t => this.convertTable(t as unknown as LegacyMonthlyDutyTable));
      return { success: true, data: converted };
    } catch (error) {
      this.logger.error('Failed to get all duty tables', error);
      return { success: false, error: 'Failed to get all duty tables' };
    }
  }

  public getByYearMonth(year: number, month: number): ApiResponse<MonthlyDutyTable | null> {
    try {
      const table = this.storage.find(t => t.year === year && t.month === month);
      if (!table) return { success: true, data: null };
      const converted = this.convertTable(table as unknown as LegacyMonthlyDutyTable);
      return { success: true, data: converted };
    } catch (error) {
      this.logger.error(`Failed to get duty table for ${year}-${month}`, error);
      return { success: false, error: 'Failed to get duty table' };
    }
  }

  public generateMonthlyTable(year: number, month: number): ApiResponse<MonthlyDutyTable> {
    try {
      const existingTable = this.storage.find(t => t.year === year && t.month === month);
      if (existingTable) {
        const converted = this.convertTable(existingTable as unknown as LegacyMonthlyDutyTable);
        return { success: true, data: converted };
      }

      const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth();
      const assignments: DutyAssignment[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const date = dayjs(`${year}-${month}-${day}`).format('YYYY-MM-DD');
        assignments.push({
          date,
          team: '安宁',
          personId: ''
        });
        assignments.push({
          date,
          team: '急诊',
          personId: ''
        });
      }

      const now = new Date().toISOString();
      const newTable: MonthlyDutyTable = {
        id: uuidv4(),
        year,
        month,
        assignments,
        createdAt: now,
        updatedAt: now
      };

      this.storage.append(newTable);
      this.logger.info(`Generated new duty table for ${year}-${month}`);
      return { success: true, data: newTable };
    } catch (error) {
      this.logger.error(`Failed to generate duty table for ${year}-${month}`, error);
      return { success: false, error: 'Failed to generate duty table' };
    }
  }

  public updateAssignment(
    year: number,
    month: number,
    date: string,
    team: '安宁' | '急诊',
    personId: string
  ): ApiResponse<MonthlyDutyTable> {
    try {
      const updated = this.storage.update(
        t => t.year === year && t.month === month,
        t => {
          const updatedAssignments = t.assignments.map(assignment => {
            const assignmentTeam = this.convertTeamName(assignment.team);
            if (assignment.date === date && assignmentTeam === team) {
              return { 
                date: assignment.date,
                team: team,
                personId: personId
              } as DutyAssignment;
            }
            const converted = this.convertAssignment(assignment as unknown as LegacyDutyAssignment);
            return converted;
          });
          
          return {
            ...t,
            assignments: updatedAssignments,
            updatedAt: new Date().toISOString()
          } as MonthlyDutyTable;
        }
      );

      if (!updated) {
        return { success: false, error: 'Duty table not found' };
      }

      const updatedTable = this.storage.find(t => t.year === year && t.month === month);
      if (updatedTable) {
        this.logger.info(`Updated duty assignment for ${date} - ${team}`);
        const converted = this.convertTable(updatedTable as unknown as LegacyMonthlyDutyTable);
        return { success: true, data: converted };
      }

      return { success: false, error: 'Failed to update duty table' };
    } catch (error) {
      this.logger.error(`Failed to update duty assignment for ${date} - ${team}`, error);
      return { success: false, error: 'Failed to update duty assignment' };
    }
  }

  public copyFromPreviousMonth(year: number, month: number): ApiResponse<MonthlyDutyTable> {
    try {
      let prevYear = year;
      let prevMonth = month - 1;
      
      if (prevMonth < 1) {
        prevMonth = 12;
        prevYear -= 1;
      }

      const prevTable = this.storage.find(t => t.year === prevYear && t.month === prevMonth);
      if (!prevTable) {
        return { success: false, error: `No duty table found for ${prevYear}-${prevMonth}` };
      }

      const prevTableConverted = this.convertTable(prevTable as unknown as LegacyMonthlyDutyTable);

      const currentTableResult = this.generateMonthlyTable(year, month);
      if (!currentTableResult.success || !currentTableResult.data) {
        return currentTableResult;
      }

      const updated = this.storage.update(
        t => t.id === currentTableResult.data!.id,
        t => {
          const prevAssignmentMap = new Map<string, DutyAssignment[]>();
          
          for (const assignment of prevTableConverted.assignments) {
            const day = assignment.date.split('-')[2];
            if (!prevAssignmentMap.has(day)) {
              prevAssignmentMap.set(day, []);
            }
            prevAssignmentMap.get(day)!.push(assignment);
          }

          const updatedAssignments = t.assignments.map(assignment => {
            const day = assignment.date.split('-')[2];
            const prevAssignments = prevAssignmentMap.get(day);
            
            if (prevAssignments) {
              const matchingPrev = prevAssignments.find(a => a.team === assignment.team);
              if (matchingPrev) {
                return { ...assignment, personId: matchingPrev.personId };
              }
            }
            return assignment;
          });

          return {
            ...t,
            assignments: updatedAssignments,
            updatedAt: new Date().toISOString()
          };
        }
      );

      if (!updated) {
        return { success: false, error: 'Failed to copy from previous month' };
      }

      const updatedTable = this.storage.find(t => t.id === currentTableResult.data!.id);
      if (updatedTable) {
        this.logger.info(`Copied duty table from ${prevYear}-${prevMonth} to ${year}-${month}`);
        const converted = this.convertTable(updatedTable as unknown as LegacyMonthlyDutyTable);
        return { success: true, data: converted };
      }

      return { success: false, error: 'Failed to retrieve updated table' };
    } catch (error) {
      this.logger.error(`Failed to copy duty table from previous month`, error);
      return { success: false, error: 'Failed to copy from previous month' };
    }
  }

  public checkConflicts(year: number, month: number): ApiResponse<{ date: string; conflict: string }[]> {
    try {
      const table = this.storage.find(t => t.year === year && t.month === month);
      if (!table) {
        return { success: true, data: [] };
      }

      const tableConverted = this.convertTable(table as unknown as LegacyMonthlyDutyTable);
      const conflicts: { date: string; conflict: string }[] = [];

      const dateAssignments = new Map<string, DutyAssignment[]>();
      for (const assignment of tableConverted.assignments) {
        if (!dateAssignments.has(assignment.date)) {
          dateAssignments.set(assignment.date, []);
        }
        dateAssignments.get(assignment.date)!.push(assignment);
      }

      for (const [date, assignments] of dateAssignments) {
        const anningPerson = assignments.find(a => a.team === '安宁')?.personId || '';
        const emergencyPerson = assignments.find(a => a.team === '急诊')?.personId || '';

        if (anningPerson && emergencyPerson && anningPerson === emergencyPerson) {
          conflicts.push({
            date,
            conflict: `人员同时出现在两个班组`
          });
        }
      }

      return { success: true, data: conflicts };
    } catch (error) {
      this.logger.error(`Failed to check conflicts for ${year}-${month}`, error);
      return { success: false, error: 'Failed to check conflicts' };
    }
  }

  public exportToJson(year: number, month: number): ApiResponse<string> {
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
    } catch (error) {
      this.logger.error(`Failed to export duty table for ${year}-${month}`, error);
      return { success: false, error: 'Failed to export duty table' };
    }
  }

  public deleteTable(year: number, month: number): ApiResponse<void> {
    try {
      const deleted = this.storage.delete(t => t.year === year && t.month === month);
      
      if (!deleted) {
        return { success: false, error: 'Duty table not found' };
      }
      
      this.logger.info(`Deleted duty table for ${year}-${month}`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to delete duty table for ${year}-${month}`, error);
      return { success: false, error: 'Failed to delete duty table' };
    }
  }
}
