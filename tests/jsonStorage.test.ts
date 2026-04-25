import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fs from 'fs'
import * as path from 'path'
import { JsonStorage } from '../src/server/utils/jsonStorage'
import { Logger } from '../src/server/utils/logger'
import { configManager } from '../src/server/utils/config'

describe('JsonStorage', () => {
  let storage: JsonStorage<{ id: string; name: string }>
  let testFilePath: string
  let logger: Logger

  beforeEach(() => {
    // Create a temporary directory for testing
    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true })
    }
    
    testFilePath = path.join(tempDir, 'test-storage.json')
    logger = new Logger(configManager.getConfig())
    storage = new JsonStorage<{ id: string; name: string }>(testFilePath, logger)
  })

  afterEach(() => {
    // Clean up test file
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath)
    }
  })

  describe('basic operations', () => {
    it('should create an empty storage file', () => {
      const data = storage.read()
      expect(data).toEqual([])
    })

    it('should write and read data correctly', () => {
      const testData = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ]
      
      storage.write(testData)
      const readData = storage.read()
      
      expect(readData).toEqual(testData)
    })

    it('should append data correctly', () => {
      const initialData = [{ id: '1', name: 'Test 1' }]
      const newItem = { id: '2', name: 'Test 2' }
      
      storage.write(initialData)
      storage.append(newItem)
      
      const data = storage.read()
      expect(data).toHaveLength(2)
      expect(data[1]).toEqual(newItem)
    })
  })

  describe('update operations', () => {
    it('should update existing item', () => {
      const testData = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ]
      
      storage.write(testData)
      
      const updated = storage.update(
        item => item.id === '2',
        item => ({ ...item, name: 'Updated Test 2' })
      )
      
      expect(updated).toBe(true)
      
      const data = storage.read()
      expect(data[1].name).toBe('Updated Test 2')
    })

    it('should return false when no item matches', () => {
      const testData = [{ id: '1', name: 'Test 1' }]
      storage.write(testData)
      
      const updated = storage.update(
        item => item.id === '999',
        item => ({ ...item, name: 'Updated' })
      )
      
      expect(updated).toBe(false)
    })
  })

  describe('delete operations', () => {
    it('should delete matching items', () => {
      const testData = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' },
        { id: '3', name: 'Test 3' }
      ]
      
      storage.write(testData)
      
      const deleted = storage.delete(item => item.id === '2')
      
      expect(deleted).toBe(true)
      
      const data = storage.read()
      expect(data).toHaveLength(2)
      expect(data.find(item => item.id === '2')).toBeUndefined()
    })

    it('should return false when no item matches', () => {
      const testData = [{ id: '1', name: 'Test 1' }]
      storage.write(testData)
      
      const deleted = storage.delete(item => item.id === '999')
      
      expect(deleted).toBe(false)
    })
  })

  describe('find and filter operations', () => {
    it('should find matching item', () => {
      const testData = [
        { id: '1', name: 'Test 1' },
        { id: '2', name: 'Test 2' }
      ]
      
      storage.write(testData)
      
      const found = storage.find(item => item.id === '2')
      
      expect(found).not.toBeUndefined()
      expect(found?.id).toBe('2')
      expect(found?.name).toBe('Test 2')
    })

    it('should return undefined when no item matches', () => {
      const testData = [{ id: '1', name: 'Test 1' }]
      storage.write(testData)
      
      const found = storage.find(item => item.id === '999')
      
      expect(found).toBeUndefined()
    })

    it('should filter matching items', () => {
      const testData = [
        { id: '1', name: 'Apple' },
        { id: '2', name: 'Banana' },
        { id: '3', name: 'Cherry' }
      ]
      
      storage.write(testData)
      
      const filtered = storage.filter(item => item.name.startsWith('A') || item.name.startsWith('C'))
      
      expect(filtered).toHaveLength(2)
      expect(filtered[0].name).toBe('Apple')
      expect(filtered[1].name).toBe('Cherry')
    })
  })

  describe('edge cases', () => {
    it('should handle empty data array', () => {
      storage.write([])
      const data = storage.read()
      expect(data).toEqual([])
    })

    it('should handle large data sets', () => {
      const largeData = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        name: `Test ${i}`
      }))
      
      storage.write(largeData)
      const data = storage.read()
      
      expect(data).toHaveLength(100)
      expect(data[50].name).toBe('Test 50')
    })
  })
})
