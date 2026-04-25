<template>
  <div class="data-management">
    <el-row :gutter="20">
      <!-- Backup Section -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span><el-icon><DataBackup /></el-icon> {{ t('dataManagement.backup') }}</span>
            </div>
          </template>
          
          <div class="section-content">
            <div class="backup-info" v-if="lastBackupTime">
              <el-icon class="info-icon"><Clock /></el-icon>
              <span>上次备份时间: {{ formatDate(lastBackupTime) }}</span>
            </div>
            
            <el-button type="primary" size="large" @click="handleBackup" :loading="backingUp">
              <el-icon><Upload /></el-icon>
              {{ t('dataManagement.backup') }}
            </el-button>
            
            <div class="backup-list" v-if="backups.length > 0">
              <h4>备份历史</h4>
              <el-table :data="backups" style="width: 100%" max-height="300">
                <el-table-column prop="name" label="备份文件" />
                <el-table-column prop="createdAt" label="创建时间">
                  <template #default="{ row }">
                    {{ formatDate(row.createdAt) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="120">
                  <template #default="{ row }">
                    <el-button type="primary" link @click="handleRestore(row.path)">
                      {{ t('dataManagement.restore') }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- Import/Export Section -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span><el-icon><Download /></el-icon> {{ t('dataManagement.importData') }} / {{ t('dataManagement.exportData') }}</span>
            </div>
          </template>
          
          <div class="section-content">
            <div class="action-buttons">
              <el-button type="success" size="large" @click="handleExport" :loading="exporting">
                <el-icon><Download /></el-icon>
                {{ t('dataManagement.exportData') }}
              </el-button>
              
              <el-upload
                class="upload-demo"
                drag
                :auto-upload="false"
                :on-change="handleFileChange"
                :limit="1"
                accept=".json"
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">
                  拖拽文件到此处，或<em>点击上传</em>
                </div>
                <template #tip>
                  <div class="el-upload__tip">
                    只能上传JSON格式的数据文件
                  </div>
                </template>
              </el-upload>
              
              <el-button 
                type="warning" 
                size="large" 
                @click="handleImport" 
                :loading="importing"
                :disabled="!selectedFile"
              >
                <el-icon><Upload /></el-icon>
                {{ t('dataManagement.importData') }}
              </el-button>
            </div>
            
            <el-alert
              title="注意"
              type="warning"
              :closable="false"
              style="margin-top: 20px"
            >
              <ul>
                <li>导入数据将覆盖现有的所有数据</li>
                <li>建议在导入前先进行备份</li>
                <li>请确保导入的文件格式正确</li>
              </ul>
            </el-alert>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span><el-icon><Setting /></el-icon> 数据存储信息</span>
            </div>
          </template>
          
          <el-descriptions :column="2" border>
            <el-descriptions-item label="数据存储路径">
              <el-tag>{{ dataPath }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="备份存储路径">
              <el-tag>{{ backupPath }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="人员数据文件">
              <el-tag type="primary">persons.json</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="值班表数据文件">
              <el-tag type="success">duty-tables.json</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { dataManagerApi } from '@/utils/api'
import { i18n } from '@shared/i18n'
import { useSettingsStore } from '@/stores'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'

const settingsStore = useSettingsStore()

const backingUp = ref(false)
const exporting = ref(false)
const importing = ref(false)
const lastBackupTime = ref<string | null>(null)
const backups = ref<{ name: string; path: string; createdAt: string }[]>([])
const selectedFile = ref<any>(null)

const currentLanguage = computed(() => settingsStore.language)

const dataPath = ref('data/')
const backupPath = ref('data/backups/')

const t = (key: string): string => {
  const lang = currentLanguage.value as keyof typeof i18n
  const keys = key.split('.')
  let value: any = i18n[lang]
  
  for (const k of keys) {
    value = value?.[k]
  }
  
  return value || key
}

const formatDate = (dateStr: string): string => {
  return dayjs(dateStr).format('YYYY-MM-DD HH:mm:ss')
}

const loadBackups = async () => {
  const result = await dataManagerApi.listBackups()
  if (result.success && result.data) {
    backups.value = result.data
  }
}

const loadLastBackupTime = async () => {
  const result = await dataManagerApi.getLastBackupTime()
  if (result.success) {
    lastBackupTime.value = result.data
  }
}

const handleBackup = async () => {
  backingUp.value = true
  try {
    const result = await dataManagerApi.backup()
    if (result.success) {
      ElMessage.success(t('dataManagement.backupSuccess'))
      await loadBackups()
      await loadLastBackupTime()
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } finally {
    backingUp.value = false
  }
}

const handleRestore = async (backupFilePath: string) => {
  try {
    await ElMessageBox.confirm(
      `确定要从备份文件恢复数据吗？这将覆盖当前所有数据。`,
      t('dataManagement.restore'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
    
    const result = await dataManagerApi.restore(backupFilePath)
    if (result.success) {
      ElMessage.success(t('dataManagement.restoreSuccess'))
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } catch {
    // User cancelled
  }
}

const handleExport = async () => {
  exporting.value = true
  try {
    const result = await dataManagerApi.exportAllData()
    if (result.success) {
      ElMessage.success(`${t('dataManagement.exportSuccess')}: ${result.data}`)
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } finally {
    exporting.value = false
  }
}

const handleFileChange = (file: any) => {
  selectedFile.value = file
}

const handleImport = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请先选择要导入的文件')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要导入数据吗？这将覆盖当前所有数据。建议先进行备份。`,
      t('dataManagement.importData'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
    
    importing.value = true
    
    // Read the file content
    const file = selectedFile.value.raw
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string
        const importData = JSON.parse(content)
        
        const result = await dataManagerApi.importData(importData)
        if (result.success) {
          ElMessage.success(t('dataManagement.importSuccess'))
          selectedFile.value = null
        } else {
          ElMessage.error(result.error || t('common.failed'))
        }
      } catch (error) {
        ElMessage.error('文件解析失败，请确保文件格式正确')
      } finally {
        importing.value = false
      }
    }
    
    reader.readAsText(file)
  } catch {
    // User cancelled
  }
}

onMounted(() => {
  loadBackups()
  loadLastBackupTime()
})
</script>

<style scoped>
.data-management {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

.section-content {
  padding: 10px 0;
}

.backup-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  padding: 12px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.info-icon {
  color: #409eff;
  font-size: 20px;
}

.backup-list {
  margin-top: 20px;
}

.backup-list h4 {
  margin-bottom: 12px;
  color: #606266;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-demo {
  width: 100%;
}

:deep(.el-upload-dragger) {
  width: 100% !important;
}
</style>
