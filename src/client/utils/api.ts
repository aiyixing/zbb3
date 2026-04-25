import { Person, MonthlyDutyTable, ApiResponse } from '@shared/types'

const API_BASE_URL = '/api'

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  try {
    const data = await response.json()
    return data as ApiResponse<T>
  } catch (error) {
    return {
      success: false,
      error: '解析响应失败'
    }
  }
}

// Personnel API
export const personnelApi = {
  async getAll(): Promise<ApiResponse<Person[]>> {
    const response = await fetch(`${API_BASE_URL}/persons`)
    return handleResponse<Person[]>(response)
  },

  async getById(id: string): Promise<ApiResponse<Person>> {
    const response = await fetch(`${API_BASE_URL}/persons/${id}`)
    return handleResponse<Person>(response)
  },

  async create(personData: Omit<Person, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Person>> {
    const response = await fetch(`${API_BASE_URL}/persons`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(personData)
    })
    return handleResponse<Person>(response)
  },

  async update(id: string, personData: Partial<Person>): Promise<ApiResponse<Person>> {
    const response = await fetch(`${API_BASE_URL}/persons/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(personData)
    })
    return handleResponse<Person>(response)
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/persons/${id}`, {
      method: 'DELETE'
    })
    return handleResponse<void>(response)
  },

  async search(query: string): Promise<ApiResponse<Person[]>> {
    const response = await fetch(`${API_BASE_URL}/persons/search/${encodeURIComponent(query)}`)
    return handleResponse<Person[]>(response)
  },

  async getByTeam(team: '安宁班' | '急诊'): Promise<ApiResponse<Person[]>> {
    const response = await fetch(`${API_BASE_URL}/persons/team/${encodeURIComponent(team)}`)
    return handleResponse<Person[]>(response)
  }
}

// Duty Table API
export const dutyTableApi = {
  async getAll(): Promise<ApiResponse<MonthlyDutyTable[]>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables`)
    return handleResponse<MonthlyDutyTable[]>(response)
  },

  async getByYearMonth(year: number, month: number): Promise<ApiResponse<MonthlyDutyTable | null>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/${year}/${month}`)
    return handleResponse<MonthlyDutyTable | null>(response)
  },

  async generateMonthlyTable(year: number, month: number): Promise<ApiResponse<MonthlyDutyTable>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/generate/${year}/${month}`, {
      method: 'POST'
    })
    return handleResponse<MonthlyDutyTable>(response)
  },

  async updateAssignment(
    year: number,
    month: number,
    date: string,
    team: '安宁班' | '急诊',
    personIds: string[]
  ): Promise<ApiResponse<MonthlyDutyTable>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/assignment/${year}/${month}/${date}/${team}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ personIds })
    })
    return handleResponse<MonthlyDutyTable>(response)
  },

  async copyFromPreviousMonth(year: number, month: number): Promise<ApiResponse<MonthlyDutyTable>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/copy/${year}/${month}`, {
      method: 'POST'
    })
    return handleResponse<MonthlyDutyTable>(response)
  },

  async checkConflicts(year: number, month: number): Promise<ApiResponse<{ date: string; conflict: string }[]>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/conflicts/${year}/${month}`)
    return handleResponse<{ date: string; conflict: string }[]>(response)
  },

  async exportToJson(year: number, month: number): Promise<ApiResponse<string>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/export/${year}/${month}`)
    return handleResponse<string>(response)
  },

  async deleteTable(year: number, month: number): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/duty-tables/${year}/${month}`, {
      method: 'DELETE'
    })
    return handleResponse<void>(response)
  }
}

// Data Management API
export const dataManagerApi = {
  async backup(): Promise<ApiResponse<string>> {
    const response = await fetch(`${API_BASE_URL}/data/backup`, {
      method: 'POST'
    })
    return handleResponse<string>(response)
  },

  async restore(backupFilePath: string): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/data/restore`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ backupFilePath })
    })
    return handleResponse<void>(response)
  },

  async listBackups(): Promise<ApiResponse<{ name: string; path: string; createdAt: string }[]>> {
    const response = await fetch(`${API_BASE_URL}/data/backups`)
    return handleResponse<{ name: string; path: string; createdAt: string }[]>(response)
  },

  async exportAllData(): Promise<ApiResponse<string>> {
    const response = await fetch(`${API_BASE_URL}/data/export`)
    return handleResponse<string>(response)
  },

  async importData(importData: any): Promise<ApiResponse<void>> {
    const response = await fetch(`${API_BASE_URL}/data/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(importData)
    })
    return handleResponse<void>(response)
  },

  async getLastBackupTime(): Promise<ApiResponse<string | null>> {
    const response = await fetch(`${API_BASE_URL}/data/last-backup-time`)
    return handleResponse<string | null>(response)
  }
}
