import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { PersonModel } from '../src/server/models/personModel'
import { Logger } from '../src/server/utils/logger'
import { configManager } from '../src/server/utils/config'
import { v4 as uuidv4 } from 'uuid'
import { Person } from '@shared/types'

describe('PersonModel', () => {
  let personModel: PersonModel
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
    personModel = new PersonModel(logger)
  })

  afterEach(() => {
    // Clean up unique test directory
    if (fs.existsSync(testDataPath)) {
      fs.rmSync(testDataPath, { recursive: true, force: true })
    }
  })

  describe('CRUD operations', () => {
    it('should create a new person', () => {
      const personData = {
        name: '张三',
        department: '内科',
        team: '安宁班' as const,
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active' as const
      }
      
      const result = personModel.create(personData)
      
      expect(result.success).toBe(true)
      expect(result.data).not.toBeUndefined()
      expect(result.data?.name).toBe('张三')
      expect(result.data?.team).toBe('安宁班')
      expect(result.data?.id).not.toBeUndefined()
      expect(result.data?.createdAt).not.toBeUndefined()
      expect(result.data?.updatedAt).not.toBeUndefined()
    })

    it('should get all persons', () => {
      // Create some test persons
      personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      personModel.create({
        name: '李四',
        department: '急诊科',
        team: '急诊',
        phone: '13800138001',
        email: 'lisi@example.com',
        position: '护士',
        status: 'active'
      })
      
      const result = personModel.getAll()
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(2)
    })

    it('should get person by id', () => {
      const createResult = personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      const personId = createResult.data?.id!
      const getResult = personModel.getById(personId)
      
      expect(getResult.success).toBe(true)
      expect(getResult.data?.name).toBe('张三')
    })

    it('should update a person', () => {
      const createResult = personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      const personId = createResult.data?.id!
      const originalUpdatedAt = createResult.data?.updatedAt!
      
      // Wait a bit to ensure updatedAt is different
      const updateResult = personModel.update(personId, {
        name: '张三丰',
        position: '主任医师'
      })
      
      expect(updateResult.success).toBe(true)
      expect(updateResult.data?.name).toBe('张三丰')
      expect(updateResult.data?.position).toBe('主任医师')
      expect(updateResult.data?.updatedAt).not.toBe(originalUpdatedAt)
    })

    it('should delete a person', () => {
      const createResult = personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      const personId = createResult.data?.id!
      
      // Verify person exists
      const getResult = personModel.getById(personId)
      expect(getResult.success).toBe(true)
      expect(getResult.data).not.toBeUndefined()
      
      // Delete person
      const deleteResult = personModel.delete(personId)
      expect(deleteResult.success).toBe(true)
      
      // Verify person no longer exists
      const getResult2 = personModel.getById(personId)
      expect(getResult2.success).toBe(false)
    })
  })

  describe('search operations', () => {
    beforeEach(() => {
      // Create test persons
      personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      personModel.create({
        name: '李四',
        department: '急诊科',
        team: '急诊',
        phone: '13800138001',
        email: 'lisi@example.com',
        position: '护士',
        status: 'active'
      })
      
      personModel.create({
        name: '王五',
        department: '内科',
        team: '安宁班',
        phone: '13800138002',
        email: 'wangwu@example.com',
        position: '医生',
        status: 'inactive'
      })
    })

    it('should search persons by name', () => {
      const result = personModel.search('张三')
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data[0].name).toBe('张三')
    })

    it('should search persons by department', () => {
      const result = personModel.search('内科')
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(2)
    })

    it('should search persons by phone', () => {
      const result = personModel.search('13800138000')
      
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(1)
      expect(result.data[0].phone).toBe('13800138000')
    })

    it('should get persons by team', () => {
      const anningResult = personModel.getByTeam('安宁班')
      const emergencyResult = personModel.getByTeam('急诊')
      
      expect(anningResult.success).toBe(true)
      expect(anningResult.data).toHaveLength(2)
      
      expect(emergencyResult.success).toBe(true)
      expect(emergencyResult.data).toHaveLength(1)
      expect(emergencyResult.data[0].name).toBe('李四')
    })
  })

  describe('error handling', () => {
    it('should return error when getting non-existent person', () => {
      const result = personModel.getById('non-existent-id')
      
      expect(result.success).toBe(false)
      expect(result.error).not.toBeUndefined()
    })

    it('should return error when updating non-existent person', () => {
      const result = personModel.update('non-existent-id', { name: 'Test' })
      
      expect(result.success).toBe(false)
      expect(result.error).not.toBeUndefined()
    })

    it('should return error when deleting non-existent person', () => {
      const result = personModel.delete('non-existent-id')
      
      expect(result.success).toBe(false)
      expect(result.error).not.toBeUndefined()
    })
  })

  describe('data integrity', () => {
    it('should preserve data between operations', () => {
      // Create persons
      personModel.create({
        name: '张三',
        department: '内科',
        team: '安宁班',
        phone: '13800138000',
        email: 'zhangsan@example.com',
        position: '医生',
        status: 'active'
      })
      
      personModel.create({
        name: '李四',
        department: '急诊科',
        team: '急诊',
        phone: '13800138001',
        email: 'lisi@example.com',
        position: '护士',
        status: 'active'
      })
      
      // Verify count
      let result = personModel.getAll()
      expect(result.data).toHaveLength(2)
      
      // Create a new model instance to simulate app restart
      const newPersonModel = new PersonModel(logger)
      
      // Verify data is preserved
      result = newPersonModel.getAll()
      expect(result.success).toBe(true)
      expect(result.data).toHaveLength(2)
    })
  })
})
