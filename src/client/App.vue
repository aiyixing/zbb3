<template>
  <el-config-provider :locale="currentLocale">
    <div class="app-container">
      <el-container style="height: 100vh">
        <el-aside width="200px" class="sidebar">
          <div class="logo">
            <h2>值班表管理系统</h2>
          </div>
          <el-menu
            :default-active="activeMenu"
            class="el-menu-vertical-demo"
            background-color="#304156"
            text-color="#bfcbd9"
            active-text-color="#409EFF"
            router
          >
            <el-menu-item index="/">
              <el-icon><HomeFilled /></el-icon>
              <span>{{ t('menu.dashboard') }}</span>
            </el-menu-item>
            <el-menu-item index="/personnel">
              <el-icon><User /></el-icon>
              <span>{{ t('menu.personnel') }}</span>
            </el-menu-item>
            <el-menu-item index="/duty-table">
              <el-icon><Calendar /></el-icon>
              <span>{{ t('menu.dutyTable') }}</span>
            </el-menu-item>
            <el-menu-item index="/data-management">
              <el-icon><DataAnalysis /></el-icon>
              <span>{{ t('menu.dataManagement') }}</span>
            </el-menu-item>
            <el-menu-item index="/settings">
              <el-icon><Setting /></el-icon>
              <span>{{ t('menu.settings') }}</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-container>
          <el-header class="header">
            <div class="header-content">
              <div class="current-page">{{ currentPageTitle }}</div>
              <div class="header-actions">
                <el-dropdown @command="handleLanguageChange">
                  <span class="language-dropdown">
                    <el-icon><Globe /></el-icon>
                    {{ currentLanguage === 'zh-CN' ? '中文' : 'EN' }}
                    <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="zh-CN" :disabled="currentLanguage === 'zh-CN'">
                        中文
                      </el-dropdown-item>
                      <el-dropdown-item command="en-US" :disabled="currentLanguage === 'en-US'">
                        English
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
          </el-header>
          <el-main class="main-content">
            <router-view v-slot="{ Component }">
              <transition name="fade" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
          </el-main>
        </el-container>
      </el-container>
    </div>
  </el-config-provider>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSettingsStore } from './stores/settings'
import { i18n, I18nKey } from '@shared/i18n'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

const currentLanguage = computed(() => settingsStore.language)
const currentLocale = computed(() => {
  return currentLanguage.value === 'zh-CN' ? zhCn : en
})

const activeMenu = computed(() => route.path)

const currentPageTitle = computed(() => {
  const t = i18n[currentLanguage.value as keyof typeof i18n] as I18nKey
  
  switch (route.path) {
    case '/':
      return t.menu.dashboard
    case '/personnel':
      return t.menu.personnel
    case '/duty-table':
      return t.menu.dutyTable
    case '/data-management':
      return t.menu.dataManagement
    case '/settings':
      return t.menu.settings
    default:
      return t.menu.dashboard
  }
})

const t = (key: string): string => {
  const lang = currentLanguage.value as keyof typeof i18n
  const keys = key.split('.')
  let value: any = i18n[lang]
  
  for (const k of keys) {
    value = value?.[k]
  }
  
  return value || key
}

const handleLanguageChange = (command: string) => {
  settingsStore.setLanguage(command as 'zh-CN' | 'en-US')
}

// Update document title
watch(
  currentPageTitle,
  (title) => {
    document.title = `${title} - 值班表管理系统`
  },
  { immediate: true }
)
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
}

.app-container {
  height: 100%;
}

.sidebar {
  background-color: #304156;
  transition: width 0.3s;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #263445;
}

.logo h2 {
  color: #fff;
  font-size: 18px;
  margin: 0;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  border-right: none;
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0 20px;
}

.header-content {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.current-page {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.language-dropdown {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  color: #606266;
  transition: color 0.3s;
}

.language-dropdown:hover {
  color: #409EFF;
}

.main-content {
  background-color: #f5f7fa;
  padding: 20px;
  overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
