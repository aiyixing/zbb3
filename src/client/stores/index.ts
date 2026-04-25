import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { AppConfig, Person, MonthlyDutyTable } from '@shared/types'

export const useSettingsStore = defineStore('settings', () => {
  const language = ref<'zh-CN' | 'en-US'>('zh-CN')
  const theme = ref<'light' | 'dark'>('light')
  const config = ref<AppConfig | null>(null)

  const isDark = computed(() => theme.value === 'dark')

  const setLanguage = (lang: 'zh-CN' | 'en-US') => {
    language.value = lang
    localStorage.setItem('language', lang)
  }

  const setTheme = (newTheme: 'light' | 'dark') => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
  }

  const loadSettings = () => {
    const savedLanguage = localStorage.getItem('language')
    const savedTheme = localStorage.getItem('theme')

    if (savedLanguage === 'zh-CN' || savedLanguage === 'en-US') {
      language.value = savedLanguage
    }

    if (savedTheme === 'light' || savedTheme === 'dark') {
      theme.value = savedTheme
    }
  }

  return {
    language,
    theme,
    config,
    isDark,
    setLanguage,
    setTheme,
    loadSettings
  }
})

export const usePersonnelStore = defineStore('personnel', () => {
  const persons = ref<Person[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activePersons = computed(() => {
    return persons.value.filter(p => p.status === 'active')
  })

  const setPersons = (newPersons: Person[]) => {
    persons.value = newPersons
  }

  const addPerson = (person: Person) => {
    persons.value.push(person)
  }

  const updatePerson = (updatedPerson: Person) => {
    const index = persons.value.findIndex(p => p.id === updatedPerson.id)
    if (index !== -1) {
      persons.value[index] = updatedPerson
    }
  }

  const removePerson = (id: string) => {
    persons.value = persons.value.filter(p => p.id !== id)
  }

  const setLoading = (isLoading: boolean) => {
    loading.value = isLoading
  }

  const setError = (err: string | null) => {
    error.value = err
  }

  const getPersonById = (id: string) => {
    return persons.value.find(p => p.id === id)
  }

  const searchPersons = (query: string) => {
    const lowerQuery = query.toLowerCase()
    return persons.value.filter(
      p =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.department.toLowerCase().includes(lowerQuery) ||
        p.phone.includes(query) ||
        p.email.toLowerCase().includes(lowerQuery)
    )
  }

  return {
    persons,
    loading,
    error,
    activePersons,
    setPersons,
    addPerson,
    updatePerson,
    removePerson,
    setLoading,
    setError,
    getPersonById,
    searchPersons
  }
})

export const useDutyTableStore = defineStore('dutyTable', () => {
  const currentTable = ref<MonthlyDutyTable | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const conflicts = ref<{ date: string; conflict: string }[]>([])

  const setCurrentTable = (table: MonthlyDutyTable | null) => {
    currentTable.value = table
  }

  const setLoading = (isLoading: boolean) => {
    loading.value = isLoading
  }

  const setError = (err: string | null) => {
    error.value = err
  }

  const setConflicts = (newConflicts: { date: string; conflict: string }[]) => {
    conflicts.value = newConflicts
  }

  const updateAssignment = (date: string, team: '安宁' | '急诊', personId: string) => {
    if (!currentTable.value) return

    const updatedAssignments = currentTable.value.assignments.map(assignment => {
      if (assignment.date === date && assignment.team === team) {
        return { ...assignment, personId }
      }
      return assignment
    })

    currentTable.value = {
      ...currentTable.value,
      assignments: updatedAssignments,
      updatedAt: new Date().toISOString()
    }
  }

  const getAssignment = (date: string, team: '安宁' | '急诊') => {
    if (!currentTable.value) return null
    return currentTable.value.assignments.find(
      a => a.date === date && a.team === team
    )
  }

  return {
    currentTable,
    loading,
    error,
    conflicts,
    setCurrentTable,
    setLoading,
    setError,
    setConflicts,
    updateAssignment,
    getAssignment
  }
})
