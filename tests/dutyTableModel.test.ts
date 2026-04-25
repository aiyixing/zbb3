import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { DutyTableModel } from '../src/server/models/dutyTableModel'
import { Logger } from '../src/server/utils/logger'
import { configManager } from '../src/server/utils/config'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

describe('DutyTableModel', () => {
  let dutyTableModel: DutyTableModel
  let logger: Logger
  let testDataPath: string
  let testId: string

  beforeEach(() => {
    // Create a unique temporary directory for each test
    testId = uuidv4()
    testDataPath = path.join(process.cwd(), 'temp', `test-${testId}`)
    
    if (!fs.existsSync(testDataPath)) {
      fs.mkdirSync(testDataPath, { recursive: true })
    }
    
    // Update config to use unique temp directory
    configManager.updateConfig({ dataPath: testDataPath })
    
    logger = new Logger(configManager.getConfig())
    dutyTableModel = new DutyTableModel(logger)
  })

  afterEach(() => {
    // Clean up unique test directory
    if (fs.existsSync(testDataPath)) {
      fs.rmSync(testDataPath, { recursive: true, force: true })
    }
  })

  describe('generate monthly table', () => {
    it('should generate a monthly duty table with correct number of days', () => {
      const year = 2024
      const month = 2 // February 2024 has 29 days
      
      const result = dutyTableModel.generateMonthlyTable(year, month)
      
      expect(result.success).toBe(true)
      expect(result.data).not.toBeUndefined()
      
      // Each day has 2 assignments (安宁班 and 急诊)
      const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth()
      expect(result.data?.assignments).toHaveLength(daysInMonth * 2)
    })

    it('should generate table with both teams for each day', () => {
      const year = 2024
      const month = 1
      
      const result = dutyTableModel.generateMonthlyTable(year, month)
      
      expect(result.success).toBe(true)
      
      const assignments = result.data?.assignments || []
      
      // Check first day
      const firstDayAssignments = assignments.filter(a => a.date === '2024-01-01')
      expect(firstDayAssignments).toHaveLength(2)
      
      const anningAssignment = firstDayAssignments.find(a => a.team === '安宁班')
      const emergencyAssignment = firstDayAssignments.find(a => a.team === '急诊')
      
      expect(anningAssignment).not.toBeUndefined()
      expect(emergencyAssignment).not.toBeUndefined()
      expect(anningAssignment?.personIds).toEqual([])
      expect(emergencyAssignment?.personIds).toEqual([])
    })

    it('should return existing table if it already exists', () => {
      const year = 2024
      const month = 1
      
      // Generate first time
      const result1 = dutyTableModel.generateMonthlyTable(year, month)
      expect(result1.success).toBe(true)
      const tableId1 = result1.data?.id
      
      // Generate second time
      const result2 = dutyTableModel.generateMonthlyTable(year, month)
      expect(result2.success).toBe(true)
      const tableId2 = result2.data?.id
      
      // Should be the same table
      expect(tableId1).toBe(tableId2)
    })
  })

  describe('get operations', () => {
    it('should get table by year and month', () => {
      const year = 2024
      const month = 3
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Get table
      const result = dutyTableModel.getByYearMonth(year, month)
      
      expect(result.success).toBe(true)
      expect(result.data).not.toBeNull()
      expect(result.data?.year).toBe(year)
      expect(result.data?.month).toBe(month)
    })

    it('should return null for non-existent table', () => {
      const result = dutyTableModel.getByYearMonth(9999, 1)
      
      expect(result.success).toBe(true)
      expect(result.data).toBeNull()
    })

    it('should get all tables', () => {
      // Generate multiple tables
      dutyTableModel.generateMonthlyTable(2024, 1)
      dutyTableModel.generateMonthlyTable(2024, 2)
      dutyTableModel.generateMonthlyTable(2024, 3)
      
      const result = dutyTableModel.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(3)
    })
  })

  describe('update assignment', () => {
    it('should update assignment with new person IDs', () => {
      const year = 2024
      const month = 1
      const date = '2024-01-15'
      const team: '安宁班' | '急诊' = '安宁班'
      const personIds = ['person-1', 'person-2']
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Update assignment
      const updateResult = dutyTableModel.updateAssignment(year, month, date, team, personIds)
      
      expect(updateResult.success).toBe(true)
      
      // Verify update
      const getResult = dutyTableModel.getByYearMonth(year, month)
      const assignment = getResult.data?.assignments.find(
        a => a.date === date && a.team === team
      )
      
      expect(assignment?.personIds).toEqual(personIds)
    })

    it('should update updatedAt timestamp', () => {
      const year = 2024
      const month = 1
      const date = '2024-01-15'
      const team: '安宁班' | '急诊' = '安宁班'
      
      // Generate table
      const generateResult = dutyTableModel.generateMonthlyTable(year, month)
      const originalUpdatedAt = generateResult.data?.updatedAt!
      
      // Wait a bit
      const updateResult = dutyTableModel.updateAssignment(year, month, date, team, ['person-1'])
      
      expect(updateResult.data?.updatedAt).not.toBe(originalUpdatedAt)
    })
  })

  describe('conflict detection', () => {
    it('should detect conflict when same person is in both teams', () => {
      const year = 2024
      const month = 1
      const date = '2024-01-15'
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Add same person to both teams
      dutyTableModel.updateAssignment(year, month, date, '安宁班', ['person-1'])
      dutyTableModel.updateAssignment(year, month, date, '急诊', ['person-1', 'person-2'])
      
      // Check conflicts
      const result = dutyTableModel.checkConflicts(year, month)
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data[0].date).toBe(date)
      expect(result.data[0].conflict).toContain('person-1')
    })

    it('should not detect conflict when persons are in different teams', () => {
      const year = 2024
      const month = 1
      const date = '2024-01-15'
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Add different persons to each team
      dutyTableModel.updateAssignment(year, month, date, '安宁班', ['person-1'])
      dutyTableModel.updateAssignment(year, month, date, '急诊', ['person-2', 'person-3'])
      
      // Check conflicts
      const result = dutyTableModel.checkConflicts(year, month)
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(0)
    })

    it('should detect multiple conflicts on different days', () => {
      const year = 2024
      const month = 1
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Add conflicts on two different days
      dutyTableModel.updateAssignment(year, month, '2024-01-10', '安宁班', ['person-1'])
      dutyTableModel.updateAssignment(year, month, '2024-01-10', '急诊', ['person-1'])
      
      dutyTableModel.updateAssignment(year, month, '2024-01-20', '安宁班', ['person-2'])
      dutyTableModel.updateAssignment(year, month, '2024-01-20', '急诊', ['person-2'])
      
      // Check conflicts
      const result = dutyTableModel.checkConflicts(year, month)
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(2)
    })
  })

  describe('copy from previous month', () => {
    it('should copy assignments from previous month', () => {
      const prevYear = 2024
      const prevMonth = 1
      const currentYear = 2024
      const currentMonth = 2
      
      // Generate and populate previous month
      dutyTableModel.generateMonthlyTable(prevYear, prevMonth)
      dutyTableModel.updateAssignment(prevYear, prevMonth, '2024-01-15', '安宁班', ['person-1', 'person-2'])
      dutyTableModel.updateAssignment(prevYear, prevMonth, '2024-01-15', '急诊', ['person-3'])
      
      // Copy to current month
      const result = dutyTableModel.copyFromPreviousMonth(currentYear, currentMonth)
      
      expect(result.success).toBe(true)
      
      // Verify assignments were copied
      const currentTable = dutyTableModel.getByYearMonth(currentYear, currentMonth)
      
      // Day 15 of February should have same assignments as day 15 of January
      const anningAssignment = currentTable.data?.assignments.find(
        a => a.date === '2024-02-15' && a.team === '安宁班'
      )
      const emergencyAssignment = currentTable.data?.assignments.find(
        a => a.date === '2024-02-15' && a.team === '急诊'
      )
      
      expect(anningAssignment?.personIds).toEqual(['person-1', 'person-2'])
      expect(emergencyAssignment?.personIds).toEqual(['person-3'])
    })

    it('should handle year boundary (December to January)', () => {
      const prevYear = 2023
      const prevMonth = 12
      const currentYear = 2024
      const currentMonth = 1
      
      // Generate and populate December 2023
      dutyTableModel.generateMonthlyTable(prevYear, prevMonth)
      dutyTableModel.updateAssignment(prevYear, prevMonth, '2023-12-25', '安宁班', ['person-1'])
      
      // Copy to January 2024
      const result = dutyTableModel.copyFromPreviousMonth(currentYear, currentMonth)
      
      expect(result.success).toBe(true)
    })
  })

  describe('delete table', () => {
    it('should delete existing table', () => {
      const year = 2024
      const month = 1
      
      // Generate table
      dutyTableModel.generateMonthlyTable(year, month)
      
      // Verify table exists
      let getResult = dutyTableModel.getByYearMonth(year, month)
      expect(getResult.data).not.toBeNull()
      
      // Delete table
      const deleteResult = dutyTableModel.deleteTable(year, month)
      expect(deleteResult.success).toBe(true)
      
      // Verify table no longer exists
      getResult = dutyTableModel.getByYearMonth(year, month)
      expect(getResult.data).toBeNull()
    })

    it('should return error when deleting non-existent table', () => {
      const result = dutyTableModel.deleteTable(9999, 1)
      
      expect(result.success).toBe(false)
      expect(result.error).not.toBeUndefined()
    })
  })
})
