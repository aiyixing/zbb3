<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon persons-icon">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ totalPersons }}</div>
              <div class="stat-label">{{ t('personnel.title') }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon anning-icon">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ anningPersonsCount }}</div>
              <div class="stat-label">{{ t('personnel.anningTeam') }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon emergency-icon">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ emergencyPersonsCount }}</div>
              <div class="stat-label">{{ t('personnel.emergencyTeam') }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon duty-icon">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ currentMonth }}月</div>
              <div class="stat-label">当前月份</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>{{ t('menu.personnel') }} - {{ t('personnel.personList') }}</span>
              <el-button type="primary" link @click="$router.push('/personnel')">
                {{ t('common.add') }} <el-icon><Plus /></el-icon>
              </el-button>
            </div>
          </template>
          <el-table :data="recentPersons" style="width: 100%" max-height="300">
            <el-table-column prop="name" :label="t('personnel.name')" width="100" />
            <el-table-column prop="department" :label="t('personnel.department')" width="120" />
            <el-table-column :label="t('personnel.team')" width="100">
              <template #default="{ row }">
                <el-tag :type="row.team === '安宁班' ? 'primary' : 'danger'">
                  {{ row.team }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="phone" :label="t('personnel.phone')" />
            <el-table-column :label="t('personnel.status')" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                  {{ row.status === 'active' ? t('personnel.active') : t('personnel.inactive') }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>{{ currentMonth }}月{{ t('dutyTable.monthlyDutyTable') }}</span>
              <el-button type="primary" link @click="$router.push('/duty-table')">
                {{ t('dutyTable.monthlyDutyTable') }} <el-icon><Right /></el-icon>
              </el-button>
            </div>
          </template>
          <div class="duty-preview">
            <el-calendar v-model="currentDate">
              <template #date-cell="{ data }">
                <div class="calendar-cell">
                  <span :class="data.isSelected ? 'is-selected' : ''">
                    {{ data.day.split('-').slice(1).join('-') }}
                  </span>
                  <div class="cell-duty" v-if="isToday(data.day)">
                    <span class="today-badge">今天</span>
                  </div>
                </div>
              </template>
            </el-calendar>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="quick-actions">
            <el-button type="primary" size="large" @click="$router.push('/personnel')">
              <el-icon><User /></el-icon>
              {{ t('menu.personnel') }}
            </el-button>
            <el-button type="success" size="large" @click="$router.push('/duty-table')">
              <el-icon><Calendar /></el-icon>
              {{ t('menu.dutyTable') }}
            </el-button>
            <el-button type="warning" size="large" @click="$router.push('/data-management')">
              <el-icon><DataAnalysis /></el-icon>
              {{ t('menu.dataManagement') }}
            </el-button>
            <el-button type="info" size="large" @click="$router.push('/settings')">
              <el-icon><Setting /></el-icon>
              {{ t('menu.settings') }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePersonnelStore } from '@/stores'
import { personnelApi } from '@/utils/api'
import { i18n, I18nKey } from '@shared/i18n'
import { useSettingsStore } from '@/stores'

const settingsStore = useSettingsStore()
const personnelStore = usePersonnelStore()

const currentDate = ref(new Date())
const currentMonth = computed(() => currentDate.value.getMonth() + 1)

const totalPersons = computed(() => personnelStore.persons.length)
const anningPersonsCount = computed(() => personnelStore.anningTeamPersons.length)
const emergencyPersonsCount = computed(() => personnelStore.emergencyTeamPersons.length)

const recentPersons = computed(() => {
  return [...personnelStore.persons]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10)
})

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

const isToday = (dateStr: string): boolean => {
  const today = new Date()
  const date = new Date(dateStr)
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  )
}

onMounted(async () => {
  const result = await personnelApi.getAll()
  if (result.success && result.data) {
    personnelStore.setPersons(result.data)
  }
})
</script>

<style scoped>
.dashboard {
  height: 100%;
}

.stat-card {
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.persons-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.anning-icon {
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
}

.emergency-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%);
}

.duty-icon {
  background: linear-gradient(135deg, #909399 0%, #606266 100%);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.duty-preview {
  max-height: 400px;
  overflow: hidden;
}

.quick-actions {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.quick-actions .el-button {
  padding: 20px 30px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
}

.calendar-cell {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 4px;
}

.calendar-cell .is-selected {
  color: #409eff;
  font-weight: bold;
}

.cell-duty {
  margin-top: 4px;
}

.today-badge {
  background-color: #409eff;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}
</style>
