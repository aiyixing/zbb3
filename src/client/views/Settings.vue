<template>
  <div class="settings">
    <el-card>
      <template #header>
        <div class="card-header">
          <span><el-icon><Setting /></el-icon> {{ t('settings.title') }}</span>
        </div>
      </template>
      
      <el-form label-position="right" label-width="150px" style="max-width: 600px">
        <el-form-item :label="t('settings.language')">
          <el-radio-group v-model="settings.language" @change="handleLanguageChange">
            <el-radio value="zh-CN">{{ t('settings.chinese') }}</el-radio>
            <el-radio value="en-US">{{ t('settings.english') }}</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item :label="t('settings.theme')">
          <el-radio-group v-model="settings.theme" @change="handleThemeChange">
            <el-radio value="light">{{ t('settings.lightTheme') }}</el-radio>
            <el-radio value="dark">{{ t('settings.darkTheme') }}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span><el-icon><InfoFilled /></el-icon> 关于系统</span>
        </div>
      </template>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="系统名称">
          值班表管理系统
        </el-descriptions-item>
        <el-descriptions-item label="版本号">
          v1.0.0
        </el-descriptions-item>
        <el-descriptions-item label="技术栈">
          Vue 3 + TypeScript + Vite + Node.js + Express
        </el-descriptions-item>
        <el-descriptions-item label="数据存储">
          JSON文件存储
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span><el-icon><QuestionFilled /></el-icon> 使用说明</span>
        </div>
      </template>
      
      <el-timeline>
        <el-timeline-item title="步骤 1: 添加人员">
          <p>在"人员管理"页面添加系统使用人员，包括姓名、部门、班组等信息。</p>
          <el-tag type="primary">安宁班</el-tag>
          <el-tag type="danger">急诊</el-tag>
        </el-timeline-item>
        <el-timeline-item title="步骤 2: 生成值班表">
          <p>在"值班安排"页面选择月份，点击"生成值班表"创建该月的空值班表。</p>
          <el-tag type="success">自动生成</el-tag>
        </el-timeline-item>
        <el-timeline-item title="步骤 3: 安排人员">
          <p>点击每个日期格子中的"编辑"按钮，为当天的两个班组安排值班人员。</p>
          <el-tag type="warning">点击选择</el-tag>
        </el-timeline-item>
        <el-timeline-item title="步骤 4: 检查冲突">
          <p>点击"检查冲突"按钮，系统会自动检测是否有人员同时出现在两个班组中。</p>
          <el-tag type="danger">冲突提示</el-tag>
        </el-timeline-item>
        <el-timeline-item title="步骤 5: 数据备份">
          <p>定期在"数据管理"页面进行数据备份，防止数据丢失。</p>
          <el-tag type="info">定期备份</el-tag>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useSettingsStore } from '@/stores'
import { i18n } from '@shared/i18n'

const settingsStore = useSettingsStore()

const settings = reactive({
  language: settingsStore.language,
  theme: settingsStore.theme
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

const handleLanguageChange = (lang: 'zh-CN' | 'en-US') => {
  settingsStore.setLanguage(lang)
}

const handleThemeChange = (theme: 'light' | 'dark') => {
  settingsStore.setTheme(theme)
}

onMounted(() => {
  settingsStore.loadSettings()
  settings.language = settingsStore.language
  settings.theme = settingsStore.theme
})
</script>

<style scoped>
.settings {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

:deep(.el-timeline-item__content) {
  color: #606266;
}

:deep(.el-timeline-item__content p) {
  margin: 8px 0;
}

:deep(.el-timeline-item__content .el-tag) {
  margin-right: 8px;
}
</style>
