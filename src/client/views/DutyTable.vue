<template>
  <div class="duty-table-management">
    <!-- Header Controls -->
    <el-card class="header-card">
      <el-row :gutter="20" align="middle">
        <el-col :span="12">
          <div class="date-selector">
            <el-button-group>
              <el-button @click="changeMonth(-1)">
                <el-icon><ArrowLeft /></el-icon>
              </el-button>
              <el-date-picker
                v-model="selectedDate"
                type="month"
                :placeholder="t('dutyTable.selectYear') + '/' + t('dutyTable.selectMonth')"
                format="YYYY-MM"
                value-format="YYYY-MM"
                @change="handleDateChange"
                style="width: 200px"
              />
              <el-button @click="changeMonth(1)">
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </el-button-group>
            
            <el-button type="primary" @click="goToToday">
              <el-icon><Calendar /></el-icon>
              {{ t('dutyTable.today') }}
            </el-button>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="action-buttons">
            <el-button type="primary" @click="generateTable">
              <el-icon><Plus /></el-icon>
              {{ t('dutyTable.generateTable') }}
            </el-button>
            <el-button type="success" @click="copyLastMonth">
              <el-icon><CopyDocument /></el-icon>
              {{ t('dutyTable.copyLastMonth') }}
            </el-button>
            <el-button type="warning" @click="checkConflicts">
              <el-icon><Warning /></el-icon>
              检查冲突
            </el-button>
            <el-button type="info" @click="exportTable">
              <el-icon><Download /></el-icon>
              {{ t('dutyTable.exportTable') }}
            </el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- Conflict Warnings -->
    <el-alert
      v-if="conflicts.length > 0"
      :title="t('dutyTable.conflictWarning')"
      type="warning"
      :closable="false"
      show-icon
      style="margin-bottom: 20px"
    >
      <ul>
        <li v-for="(conflict, index) in conflicts" :key="index">
          {{ conflict.date }}: {{ conflict.conflict }}
        </li>
      </ul>
    </el-alert>

    <!-- Duty Table -->
    <el-card class="table-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>{{ currentYear }}年{{ currentMonth }}月{{ t('dutyTable.monthlyDutyTable') }}</span>
          <span class="legend">
            <span class="legend-item">
              <span class="legend-color anning-color"></span>
              {{ t('dutyTable.anningTeam') }}
            </span>
            <span class="legend-item">
              <span class="legend-color emergency-color"></span>
              {{ t('dutyTable.emergencyTeam') }}
            </span>
          </span>
        </div>
      </template>

      <div v-if="!currentTable" class="empty-state">
        <el-empty :description="t('common.noData')">
          <el-button type="primary" @click="generateTable">{{ t('dutyTable.generateTable') }}</el-button>
        </el-empty>
      </div>

      <div v-else class="duty-calendar">
        <!-- Weekday Headers -->
        <div class="calendar-weekdays">
          <div v-for="day in weekdays" :key="day" class="weekday-header">
            {{ day }}
          </div>
        </div>

        <!-- Calendar Days -->
        <div class="calendar-days">
          <!-- Empty cells for days before the first day of month -->
          <div
            v-for="i in firstDayOfMonth"
            :key="'empty-' + i"
            class="calendar-day empty"
          ></div>

          <!-- Actual days -->
          <div
            v-for="day in daysInMonth"
            :key="day"
            class="calendar-day"
            :class="{
              'is-today': isToday(day),
              'is-weekend': isWeekend(day)
            }"
          >
            <div class="day-header">
              <span class="day-number">{{ day }}</span>
              <el-tag v-if="isToday(day)" type="danger" size="small">今天</el-tag>
            </div>

            <div class="day-duties">
              <!-- Anning Team -->
              <div class="duty-section anning-team">
                <div class="section-header">
                  <span class="team-name">{{ t('dutyTable.anningTeam') }}</span>
                  <el-button type="primary" link size="small" @click="editDuty(day, '安宁班')">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
                <div class="assigned-persons">
                  <div
                    v-for="personId in getAssignedPersons(day, '安宁班')"
                    :key="personId"
                    class="person-tag"
                  >
                    {{ getPersonName(personId) }}
                  </div>
                  <div v-if="getAssignedPersons(day, '安宁班').length === 0" class="empty-assignment">
                    点击编辑添加
                  </div>
                </div>
              </div>

              <!-- Emergency Team -->
              <div class="duty-section emergency-team">
                <div class="section-header">
                  <span class="team-name">{{ t('dutyTable.emergencyTeam') }}</span>
                  <el-button type="danger" link size="small" @click="editDuty(day, '急诊')">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
                <div class="assigned-persons">
                  <div
                    v-for="personId in getAssignedPersons(day, '急诊')"
                    :key="personId"
                    class="person-tag"
                  >
                    {{ getPersonName(personId) }}
                  </div>
                  <div v-if="getAssignedPersons(day, '急诊').length === 0" class="empty-assignment">
                    点击编辑添加
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Edit Duty Dialog -->
    <el-dialog
      v-model="editDialogVisible"
      :title="editDialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="edit-content">
        <div class="available-persons">
          <h4>可选人员 - {{ currentEditTeam }}</h4>
          <div class="persons-grid">
            <div
              v-for="person in availablePersons"
              :key="person.id"
              class="person-card-select"
              :class="{ selected: isPersonSelected(person.id) }"
              @click="togglePerson(person.id)"
            >
              <div class="avatar" :class="{ 'anning-team': person.team === '安宁班', 'emergency-team': person.team === '急诊' }">
                {{ person.name.charAt(0) }}
              </div>
              <div class="info">
                <div class="name">{{ person.name }}</div>
                <div class="department">{{ person.department }}</div>
              </div>
              <el-icon v-if="isPersonSelected(person.id)" class="check-icon"><CircleCheckFilled /></el-icon>
            </div>
          </div>
        </div>
        
        <div class="selected-summary" v-if="selectedPersons.length > 0">
          <el-tag v-for="id in selectedPersons" :key="id" closable @close="togglePerson(id)">
            {{ getPersonName(id) }}
          </el-tag>
        </div>
      </div>

      <template #footer>
        <el-button @click="editDialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="saveDuty" :loading="saving">
          {{ t('common.save') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { usePersonnelStore, useDutyTableStore } from '@/stores'
import { personnelApi, dutyTableApi } from '@/utils/api'
import { i18n } from '@shared/i18n'
import { useSettingsStore } from '@/stores'
import { Person } from '@shared/types'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const settingsStore = useSettingsStore()
const personnelStore = usePersonnelStore()
const dutyTableStore = useDutyTableStore()

const loading = ref(false)
const saving = ref(false)
const selectedDate = ref(dayjs().format('YYYY-MM'))
const currentYear = computed(() => parseInt(selectedDate.value.split('-')[0]))
const currentMonth = computed(() => parseInt(selectedDate.value.split('-')[1]))

const editDialogVisible = ref(false)
const currentEditDay = ref(1)
const currentEditTeam = ref<'安宁班' | '急诊'>('安宁班')
const selectedPersons = ref<string[]>([])

const conflicts = computed(() => dutyTableStore.conflicts)
const currentTable = computed(() => dutyTableStore.currentTable)

const currentLanguage = computed(() => settingsStore.language)

const t = (key: string): string => {
  const lang = currentLanguage.value as keyof typeof i18n
  const keys = key.split('.')
  let value: any = i18n[lang]
  
  for (const k of keys) {
    value = value?.[k]
  }
  
  return value || key
}

const weekdays = computed(() => [
  t('dutyTable.sunday'),
  t('dutyTable.monday'),
  t('dutyTable.tuesday'),
  t('dutyTable.wednesday'),
  t('dutyTable.thursday'),
  t('dutyTable.friday'),
  t('dutyTable.saturday')
])

const daysInMonth = computed(() => {
  return dayjs(`${currentYear.value}-${currentMonth.value}-01`).daysInMonth()
})

const firstDayOfMonth = computed(() => {
  return dayjs(`${currentYear.value}-${currentMonth.value}-01`).day()
})

const availablePersons = computed(() => {
  return personnelStore.activePersons.filter(p => {
    if (currentEditTeam.value === '安宁班') {
      return p.team === '安宁班'
    }
    return p.team === '急诊'
  })
})

const editDialogTitle = computed(() => {
  return `${currentYear.value}年${currentMonth.value}月${currentEditDay.value}日 - ${currentEditTeam.value}`
})

const isToday = (day: number): boolean => {
  const today = dayjs()
  return (
    today.year() === currentYear.value &&
    today.month() + 1 === currentMonth.value &&
    today.date() === day
  )
}

const isWeekend = (day: number): boolean => {
  const date = dayjs(`${currentYear.value}-${currentMonth.value}-${day}`)
  const weekday = date.day()
  return weekday === 0 || weekday === 6
}

const getAssignedPersons = (day: number, team: '安宁班' | '急诊'): string[] => {
  if (!currentTable.value) return []
  
  const date = dayjs(`${currentYear.value}-${currentMonth.value}-${day}`).format('YYYY-MM-DD')
  const assignment = currentTable.value.assignments.find(
    a => a.date === date && a.team === team
  )
  
  return assignment?.personIds || []
}

const getPersonName = (id: string): string => {
  const person = personnelStore.getPersonById(id)
  return person?.name || id
}

const isPersonSelected = (id: string): boolean => {
  return selectedPersons.value.includes(id)
}

const togglePerson = (id: string) => {
  const index = selectedPersons.value.indexOf(id)
  if (index === -1) {
    selectedPersons.value.push(id)
  } else {
    selectedPersons.value.splice(index, 1)
  }
}

const loadDutyTable = async () => {
  loading.value = true
  try {
    const result = await dutyTableApi.getByYearMonth(currentYear.value, currentMonth.value)
    if (result.success) {
      dutyTableStore.setCurrentTable(result.data)
    }
  } finally {
    loading.value = false
  }
}

const loadPersons = async () => {
  const result = await personnelApi.getAll()
  if (result.success && result.data) {
    personnelStore.setPersons(result.data)
  }
}

const handleDateChange = () => {
  loadDutyTable()
}

const changeMonth = (delta: number) => {
  const date = dayjs(selectedDate.value).add(delta, 'month')
  selectedDate.value = date.format('YYYY-MM')
}

const goToToday = () => {
  selectedDate.value = dayjs().format('YYYY-MM')
}

const generateTable = async () => {
  loading.value = true
  try {
    const result = await dutyTableApi.generateMonthlyTable(currentYear.value, currentMonth.value)
    if (result.success && result.data) {
      dutyTableStore.setCurrentTable(result.data)
      ElMessage.success(t('common.success'))
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } finally {
    loading.value = false
  }
}

const copyLastMonth = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要复制上月排班到本月吗？`,
      t('common.confirm'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
    
    loading.value = true
    const result = await dutyTableApi.copyFromPreviousMonth(currentYear.value, currentMonth.value)
    if (result.success && result.data) {
      dutyTableStore.setCurrentTable(result.data)
      ElMessage.success(t('common.success'))
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } catch {
    // User cancelled
  } finally {
    loading.value = false
  }
}

const checkConflicts = async () => {
  const result = await dutyTableApi.checkConflicts(currentYear.value, currentMonth.value)
  if (result.success && result.data) {
    dutyTableStore.setConflicts(result.data)
    if (result.data.length === 0) {
      ElMessage.success('未发现排班冲突')
    } else {
      ElMessage.warning(`发现 ${result.data.length} 个排班冲突`)
    }
  }
}

const exportTable = async () => {
  const result = await dutyTableApi.exportToJson(currentYear.value, currentMonth.value)
  if (result.success) {
    ElMessage.success(`已导出到: ${result.data}`)
  } else {
    ElMessage.error(result.error || t('common.failed'))
  }
}

const editDuty = (day: number, team: '安宁班' | '急诊') => {
  currentEditDay.value = day
  currentEditTeam.value = team
  selectedPersons.value = [...getAssignedPersons(day, team)]
  editDialogVisible.value = true
}

const saveDuty = async () => {
  saving.value = true
  try {
    const date = dayjs(`${currentYear.value}-${currentMonth.value}-${currentEditDay.value}`).format('YYYY-MM-DD')
    
    // Check for conflicts before saving
    const otherTeam = currentEditTeam.value === '安宁班' ? '急诊' : '安宁班'
    const otherTeamPersons = getAssignedPersons(currentEditDay.value, otherTeam)
    const commonPersons = selectedPersons.value.filter(p => otherTeamPersons.includes(p))
    
    if (commonPersons.length > 0) {
      const names = commonPersons.map(id => getPersonName(id)).join(', ')
      ElMessage.warning(`${names} ${t('dutyTable.samePersonWarning')}`)
      return
    }
    
    const result = await dutyTableApi.updateAssignment(
      currentYear.value,
      currentMonth.value,
      date,
      currentEditTeam.value,
      selectedPersons.value
    )
    
    if (result.success && result.data) {
      dutyTableStore.setCurrentTable(result.data)
      ElMessage.success(t('common.success'))
      editDialogVisible.value = false
      
      // Recheck conflicts
      checkConflicts()
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } finally {
    saving.value = false
  }
}

// Watch for date changes
watch(selectedDate, () => {
  loadDutyTable()
  dutyTableStore.setConflicts([])
})

onMounted(() => {
  loadPersons()
  loadDutyTable()
})
</script>

<style scoped>
.duty-table-management {
  height: 100%;
}

.header-card {
  margin-bottom: 20px;
}

.date-selector {
  display: flex;
  align-items: center;
  gap: 15px;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.table-card {
  min-height: 500px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.legend {
  display: flex;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.anning-color {
  background-color: #409eff;
}

.emergency-color {
  background-color: #f56c6c;
}

.empty-state {
  padding: 60px 0;
}

.duty-calendar {
  width: 100%;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 10px;
}

.weekday-header {
  text-align: center;
  font-weight: bold;
  padding: 12px;
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  color: #606266;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
}

.calendar-day {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  min-height: 180px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.calendar-day:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.calendar-day.empty {
  border: none;
  background: transparent;
}

.calendar-day.is-today {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.calendar-day.is-weekend {
  background-color: #fafafa;
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

.day-number {
  font-weight: bold;
  font-size: 16px;
  color: #303133;
}

.day-duties {
  padding: 8px;
}

.duty-section {
  margin-bottom: 10px;
  padding: 8px;
  border-radius: 6px;
}

.duty-section:last-child {
  margin-bottom: 0;
}

.anning-team {
  background-color: rgba(64, 158, 255, 0.1);
  border: 1px solid rgba(64, 158, 255, 0.2);
}

.emergency-team {
  background-color: rgba(245, 108, 108, 0.1);
  border: 1px solid rgba(245, 108, 108, 0.2);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.team-name {
  font-size: 13px;
  font-weight: bold;
}

.anning-team .team-name {
  color: #409eff;
}

.emergency-team .team-name {
  color: #f56c6c;
}

.assigned-persons {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 24px;
}

.person-tag {
  display: inline-block;
  padding: 2px 8px;
  background-color: #fff;
  border-radius: 4px;
  font-size: 12px;
  border: 1px solid #dcdfe6;
}

.empty-assignment {
  font-size: 11px;
  color: #c0c4cc;
  font-style: italic;
}

/* Edit Dialog */
.edit-content {
  max-height: 400px;
  overflow-y: auto;
}

.available-persons h4 {
  margin-bottom: 15px;
  color: #606266;
}

.persons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.person-card-select {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.person-card-select:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.person-card-select.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.person-card-select .avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 16px;
}

.person-card-select .avatar.anning-team {
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
}

.person-card-select .avatar.emergency-team {
  background: linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%);
}

.person-card-select .info {
  flex: 1;
}

.person-card-select .name {
  font-weight: bold;
  color: #303133;
}

.person-card-select .department {
  font-size: 12px;
  color: #909399;
}

.check-icon {
  color: #409eff;
  font-size: 20px;
}

.selected-summary {
  margin-top: 20px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.selected-summary .el-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}
</style>
