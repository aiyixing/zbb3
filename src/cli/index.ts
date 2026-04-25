import { configManager } from '../server/utils/config'
import { createLogger } from '../server/utils/logger'
import { PersonModel } from '../server/models/personModel'
import { DutyTableModel } from '../server/models/dutyTableModel'
import { DataManager } from '../server/models/dataManager'
import { Person, ApiResponse } from '@shared/types'

// Ensure directories exist
configManager.ensureDataDirectory()
configManager.ensureLogDirectory()

// Initialize dependencies
const config = configManager.getConfig()
const logger = createLogger(config)
const personModel = new PersonModel(logger)
const dutyTableModel = new DutyTableModel(logger)
const dataManager = new DataManager(logger)

// CLI Commands
interface CliCommand {
  name: string
  description: string
  examples: string[]
  handler: (args: string[]) => Promise<ApiResponse<any>>
}

const commands: Record<string, CliCommand> = {
  help: {
    name: 'help',
    description: '显示帮助信息',
    examples: [
      'help',
      'help persons',
      'help duty-table'
    ],
    handler: async (args: string[]) => {
      if (args.length > 0) {
        const subCommand = args[0]
        if (commands[subCommand]) {
          return {
            success: true,
            data: {
              command: commands[subCommand].name,
              description: commands[subCommand].description,
              examples: commands[subCommand].examples
            }
          }
        }
        return {
          success: false,
          error: `未知命令: ${subCommand}`
        }
      }
      
      return {
        success: true,
        data: {
          description: '值班表管理系统 CLI 工具',
          commands: Object.values(commands).map(cmd => ({
            name: cmd.name,
            description: cmd.description
          })),
          usage: [
            '命令格式: cli [command] [args]',
            '参数说明: 不需要使用 -- 或 - 前缀，直接按顺序传入参数'
          ]
        }
      }
    }
  },

  persons: {
    name: 'persons',
    description: '人员管理命令',
    examples: [
      'persons list',
      'persons add 张三 内科 安宁班 医生 13800138000 zhangsan@example.com',
      'persons update 123 张三 内科 安宁班 主任医师',
      'persons delete 123',
      'persons search 张三',
      'persons team 安宁班'
    ],
    handler: async (args: string[]) => {
      if (args.length === 0) {
        return commands.help.handler(['persons'])
      }
      
      const action = args[0]
      const restArgs = args.slice(1)
      
      switch (action) {
        case 'list':
          return personModel.getAll()
        
        case 'add': {
          if (restArgs.length < 4) {
            return {
              success: false,
              error: '参数不足，格式: persons add 姓名 部门 班组 职位 电话 邮箱'
            }
          }
          const [name, department, team, position, phone = '', email = ''] = restArgs
          if (team !== '安宁班' && team !== '急诊') {
            return {
              success: false,
              error: '班组必须是 "安宁班" 或 "急诊"'
            }
          }
          return personModel.create({
            name,
            department,
            team: team as '安宁班' | '急诊',
            position,
            phone,
            email,
            status: 'active'
          })
        }
        
        case 'update': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: persons update id 姓名 部门 班组 职位 电话 邮箱 状态'
            }
          }
          const id = restArgs[0]
          const updates: Partial<Person> = {}
          if (restArgs[1]) updates.name = restArgs[1]
          if (restArgs[2]) updates.department = restArgs[2]
          if (restArgs[3] && (restArgs[3] === '安宁班' || restArgs[3] === '急诊')) {
            updates.team = restArgs[3] as '安宁班' | '急诊'
          }
          if (restArgs[4]) updates.position = restArgs[4]
          if (restArgs[5]) updates.phone = restArgs[5]
          if (restArgs[6]) updates.email = restArgs[6]
          if (restArgs[7] && (restArgs[7] === 'active' || restArgs[7] === 'inactive')) {
            updates.status = restArgs[7] as 'active' | 'inactive'
          }
          return personModel.update(id, updates)
        }
        
        case 'delete': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: persons delete id'
            }
          }
          return personModel.delete(restArgs[0])
        }
        
        case 'search': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: persons search 查询关键词'
            }
          }
          return personModel.search(restArgs.join(' '))
        }
        
        case 'team': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: persons team 班组名'
            }
          }
          const team = restArgs[0]
          if (team !== '安宁班' && team !== '急诊') {
            return {
              success: false,
              error: '班组必须是 "安宁班" 或 "急诊"'
            }
          }
          return personModel.getByTeam(team as '安宁班' | '急诊')
        }
        
        default:
          return {
            success: false,
            error: `未知的人员操作: ${action}`
          }
      }
    }
  },

  'duty-table': {
    name: 'duty-table',
    description: '值班表管理命令',
    examples: [
      'duty-table list',
      'duty-table get 2024 1',
      'duty-table generate 2024 1',
      'duty-table copy 2024 1',
      'duty-table conflicts 2024 1',
      'duty-table export 2024 1'
    ],
    handler: async (args: string[]) => {
      if (args.length === 0) {
        return commands.help.handler(['duty-table'])
      }
      
      const action = args[0]
      const restArgs = args.slice(1)
      
      switch (action) {
        case 'list':
          return dutyTableModel.getAll()
        
        case 'get': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: duty-table get 年份 月份'
            }
          }
          const year = parseInt(restArgs[0])
          const month = parseInt(restArgs[1])
          if (isNaN(year) || isNaN(month)) {
            return {
              success: false,
              error: '年份和月份必须是数字'
            }
          }
          return dutyTableModel.getByYearMonth(year, month)
        }
        
        case 'generate': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: duty-table generate 年份 月份'
            }
          }
          const year = parseInt(restArgs[0])
          const month = parseInt(restArgs[1])
          if (isNaN(year) || isNaN(month)) {
            return {
              success: false,
              error: '年份和月份必须是数字'
            }
          }
          return dutyTableModel.generateMonthlyTable(year, month)
        }
        
        case 'copy': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: duty-table copy 年份 月份'
            }
          }
          const year = parseInt(restArgs[0])
          const month = parseInt(restArgs[1])
          if (isNaN(year) || isNaN(month)) {
            return {
              success: false,
              error: '年份和月份必须是数字'
            }
          }
          return dutyTableModel.copyFromPreviousMonth(year, month)
        }
        
        case 'conflicts': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: duty-table conflicts 年份 月份'
            }
          }
          const year = parseInt(restArgs[0])
          const month = parseInt(restArgs[1])
          if (isNaN(year) || isNaN(month)) {
            return {
              success: false,
              error: '年份和月份必须是数字'
            }
          }
          return dutyTableModel.checkConflicts(year, month)
        }
        
        case 'export': {
          if (restArgs.length < 2) {
            return {
              success: false,
              error: '参数不足，格式: duty-table export 年份 月份'
            }
          }
          const year = parseInt(restArgs[0])
          const month = parseInt(restArgs[1])
          if (isNaN(year) || isNaN(month)) {
            return {
              success: false,
              error: '年份和月份必须是数字'
            }
          }
          return dutyTableModel.exportToJson(year, month)
        }
        
        default:
          return {
            success: false,
            error: `未知的值班表操作: ${action}`
          }
      }
    }
  },

  data: {
    name: 'data',
    description: '数据管理命令',
    examples: [
      'data backup',
      'data restore backup-20240101120000.json',
      'data list-backups',
      'data export',
      'data last-backup'
    ],
    handler: async (args: string[]) => {
      if (args.length === 0) {
        return commands.help.handler(['data'])
      }
      
      const action = args[0]
      const restArgs = args.slice(1)
      
      switch (action) {
        case 'backup':
          return dataManager.backup()
        
        case 'restore': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: data restore 备份文件路径'
            }
          }
          return dataManager.restore(restArgs[0])
        }
        
        case 'list-backups':
          return dataManager.listBackups()
        
        case 'export':
          return dataManager.exportAllData()
        
        case 'last-backup':
          return dataManager.getLastBackupTime()
        
        default:
          return {
            success: false,
            error: `未知的数据操作: ${action}`
          }
      }
    }
  },

  config: {
    name: 'config',
    description: '配置管理命令',
    examples: [
      'config show',
      'config language zh-CN',
      'config theme light'
    ],
    handler: async (args: string[]) => {
      if (args.length === 0) {
        return commands.help.handler(['config'])
      }
      
      const action = args[0]
      const restArgs = args.slice(1)
      
      switch (action) {
        case 'show':
          return {
            success: true,
            data: configManager.getConfig()
          }
        
        case 'language': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: config language zh-CN|en-US'
            }
          }
          const lang = restArgs[0]
          if (lang !== 'zh-CN' && lang !== 'en-US') {
            return {
              success: false,
              error: '语言必须是 "zh-CN" 或 "en-US"'
            }
          }
          configManager.updateConfig({ language: lang })
          return {
            success: true,
            message: `语言已设置为: ${lang}`
          }
        }
        
        case 'theme': {
          if (restArgs.length < 1) {
            return {
              success: false,
              error: '参数不足，格式: config theme light|dark'
            }
          }
          const theme = restArgs[0]
          if (theme !== 'light' && theme !== 'dark') {
            return {
              success: false,
              error: '主题必须是 "light" 或 "dark"'
            }
          }
          configManager.updateConfig({ theme: theme as 'light' | 'dark' })
          return {
            success: true,
            message: `主题已设置为: ${theme}`
          }
        }
        
        default:
          return {
            success: false,
            error: `未知的配置操作: ${action}`
          }
      }
    }
  }
}

// Main CLI handler
async function main() {
  const args = process.argv.slice(2)
  
  if (args.length === 0 || args[0] === 'help' || args[0] === '--help' || args[0] === '-h') {
    const result = await commands.help.handler(args.slice(1))
    console.log(JSON.stringify(result, null, 2))
    process.exit(result.success ? 0 : 1)
  }
  
  const command = args[0]
  const commandArgs = args.slice(1)
  
  if (commands[command]) {
    try {
      logger.info(`Executing CLI command: ${command}`, { args: commandArgs })
      const result = await commands[command].handler(commandArgs)
      console.log(JSON.stringify(result, null, 2))
      logger.info(`CLI command completed: ${command}`, { success: result.success })
      process.exit(result.success ? 0 : 1)
    } catch (error) {
      const errorResult: ApiResponse<any> = {
        success: false,
        error: error instanceof Error ? error.message : '未知错误'
      }
      logger.error(`CLI command failed: ${command}`, error)
      console.log(JSON.stringify(errorResult, null, 2))
      process.exit(1)
    }
  } else {
    const result: ApiResponse<any> = {
      success: false,
      error: `未知命令: ${command}，使用 "help" 查看可用命令`
    }
    console.log(JSON.stringify(result, null, 2))
    process.exit(1)
  }
}

// Run the CLI
main().catch((error) => {
  logger.error('CLI execution failed', error)
  const result: ApiResponse<any> = {
    success: false,
    error: error instanceof Error ? error.message : '未知错误'
  }
  console.log(JSON.stringify(result, null, 2))
  process.exit(1)
})
