<template>
  <div class="personnel-management">
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item :label="t('common.search')">
          <el-input
            v-model="searchForm.query"
            :placeholder="t('personnel.searchPlaceholder')"
            clearable
            @clear="handleSearch"
            @keyup.enter="handleSearch"
            style="width: 300px"
          >
            <template #append>
              <el-button :icon="Search" @click="handleSearch" />
            </template>
          </el-input>
        </el-form-item>
        <el-form-item :label="t('personnel.team')">
          <el-select v-model="searchForm.team" :placeholder="t('common.pleaseSelect')" clearable @change="handleSearch">
            <el-option label="全部" value="" />
            <el-option :label="t('personnel.anningTeam')" value="安宁班" />
            <el-option :label="t('personnel.emergencyTeam')" value="急诊" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('personnel.status')">
          <el-select v-model="searchForm.status" :placeholder="t('common.pleaseSelect')" clearable @change="handleSearch">
            <el-option label="全部" value="" />
            <el-option :label="t('personnel.active')" value="active" />
            <el-option :label="t('personnel.inactive')" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddPerson">
            <el-icon><Plus /></el-icon>
            {{ t('personnel.addPerson') }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="persons-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>{{ t('personnel.personList') }} ({{ filteredPersons.length }})</span>
        </div>
      </template>
      
      <div v-if="filteredPersons.length === 0" class="empty-state">
        <el-empty :description="t('common.noData')">
          <el-button type="primary" @click="handleAddPerson">{{ t('personnel.addPerson') }}</el-button>
        </el-empty>
      </div>
      
      <div v-else class="persons-grid">
        <transition-group name="person-card">
          <div v-for="person in filteredPersons" :key="person.id" class="person-card">
            <el-card :body-style="{ padding: '0' }" class="card-content">
              <div class="card-header-bar" :class="person.team === '安宁班' ? 'anning-team' : 'emergency-team'">
                <div class="avatar">
                  {{ person.name.charAt(0) }}
                </div>
                <div class="header-info">
                  <div class="name">{{ person.name }}</div>
                  <div class="position">{{ person.position }}</div>
                </div>
                <div class="team-badge">
                  <el-tag :type="person.team === '安宁班' ? 'primary' : 'danger'" size="small">
                    {{ person.team }}
                  </el-tag>
                </div>
              </div>
              
              <div class="card-body">
                <div class="info-item">
                  <el-icon><OfficeBuilding /></el-icon>
                  <span>{{ person.department }}</span>
                </div>
                <div class="info-item">
                  <el-icon><Phone /></el-icon>
                  <span>{{ person.phone }}</span>
                </div>
                <div class="info-item">
                  <el-icon><Message /></el-icon>
                  <span>{{ person.email }}</span>
                </div>
                <div class="info-item">
                  <el-icon><CircleCheckFilled /></el-icon>
                  <el-tag :type="person.status === 'active' ? 'success' : 'info'" size="small">
                    {{ person.status === 'active' ? t('personnel.active') : t('personnel.inactive') }}
                  </el-tag>
                </div>
              </div>
              
              <div class="card-footer">
                <el-button type="primary" link @click="handleEditPerson(person)">
                  <el-icon><Edit /></el-icon>
                  {{ t('common.edit') }}
                </el-button>
                <el-button type="danger" link @click="handleDeletePerson(person)">
                  <el-icon><Delete /></el-icon>
                  {{ t('common.delete') }}
                </el-button>
              </div>
            </el-card>
          </div>
        </transition-group>
      </div>
    </el-card>

    <!-- Add/Edit Person Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? t('personnel.editPerson') : t('personnel.addPerson')"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="personFormRef"
        :model="personForm"
        :rules="formRules"
        label-width="100px"
        @submit.prevent="handleSubmit"
      >
        <el-form-item :label="t('personnel.name')" prop="name">
          <el-input v-model="personForm.name" :placeholder="'请输入' + t('personnel.name')" />
        </el-form-item>
        <el-form-item :label="t('personnel.department')" prop="department">
          <el-input v-model="personForm.department" :placeholder="'请输入' + t('personnel.department')" />
        </el-form-item>
        <el-form-item :label="t('personnel.team')" prop="team">
          <el-select v-model="personForm.team" :placeholder="t('common.pleaseSelect')" style="width: 100%">
            <el-option :label="t('personnel.anningTeam')" value="安宁班" />
            <el-option :label="t('personnel.emergencyTeam')" value="急诊" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('personnel.position')" prop="position">
          <el-input v-model="personForm.position" :placeholder="'请输入' + t('personnel.position')" />
        </el-form-item>
        <el-form-item :label="t('personnel.phone')" prop="phone">
          <el-input v-model="personForm.phone" :placeholder="'请输入' + t('personnel.phone')" />
        </el-form-item>
        <el-form-item :label="t('personnel.email')" prop="email">
          <el-input v-model="personForm.email" :placeholder="'请输入' + t('personnel.email')" />
        </el-form-item>
        <el-form-item :label="t('personnel.status')" prop="status">
          <el-radio-group v-model="personForm.status">
            <el-radio value="active">{{ t('personnel.active') }}</el-radio>
            <el-radio value="inactive">{{ t('personnel.inactive') }}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ t('common.save') }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { usePersonnelStore } from '@/stores'
import { personnelApi } from '@/utils/api'
import { i18n } from '@shared/i18n'
import { useSettingsStore } from '@/stores'
import { Person } from '@shared/types'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

const settingsStore = useSettingsStore()
const personnelStore = usePersonnelStore()

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editingPerson = ref<Person | null>(null)
const personFormRef = ref<FormInstance>()

const searchForm = reactive({
  query: '',
  team: '',
  status: ''
})

const personForm = reactive({
  name: '',
  department: '',
  team: '安宁班' as '安宁班' | '急诊',
  position: '',
  phone: '',
  email: '',
  status: 'active' as 'active' | 'inactive'
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  department: [{ required: true, message: '请输入部门', trigger: 'blur' }],
  team: [{ required: true, message: '请选择班组', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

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

const filteredPersons = computed(() => {
  let persons = personnelStore.persons
  
  if (searchForm.query) {
    const query = searchForm.query.toLowerCase()
    persons = persons.filter(
      p =>
        p.name.toLowerCase().includes(query) ||
        p.department.toLowerCase().includes(query) ||
        p.phone.includes(query) ||
        p.email.toLowerCase().includes(query)
    )
  }
  
  if (searchForm.team) {
    persons = persons.filter(p => p.team === searchForm.team)
  }
  
  if (searchForm.status) {
    persons = persons.filter(p => p.status === searchForm.status)
  }
  
  return persons
})

const loadPersons = async () => {
  loading.value = true
  try {
    const result = await personnelApi.getAll()
    if (result.success && result.data) {
      personnelStore.setPersons(result.data)
    } else {
      ElMessage.error(result.error || '加载人员列表失败')
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  // Search is handled by computed property
}

const handleAddPerson = () => {
  isEdit.value = false
  editingPerson.value = null
  Object.assign(personForm, {
    name: '',
    department: '',
    team: '安宁班' as const,
    position: '',
    phone: '',
    email: '',
    status: 'active' as const
  })
  dialogVisible.value = true
}

const handleEditPerson = (person: Person) => {
  isEdit.value = true
  editingPerson.value = person
  Object.assign(personForm, {
    name: person.name,
    department: person.department,
    team: person.team,
    position: person.position,
    phone: person.phone,
    email: person.email,
    status: person.status
  })
  dialogVisible.value = true
}

const handleDeletePerson = async (person: Person) => {
  try {
    await ElMessageBox.confirm(
      t('personnel.deleteConfirm'),
      t('common.confirmDelete'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )
    
    const result = await personnelApi.delete(person.id)
    if (result.success) {
      personnelStore.removePerson(person.id)
      ElMessage.success(t('common.success'))
    } else {
      ElMessage.error(result.error || t('common.failed'))
    }
  } catch {
    // User cancelled
  }
}

const handleSubmit = async () => {
  if (!personFormRef.value) return
  
  await personFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (isEdit.value && editingPerson.value) {
        const result = await personnelApi.update(editingPerson.value.id, personForm)
        if (result.success && result.data) {
          personnelStore.updatePerson(result.data)
          ElMessage.success(t('common.success'))
          dialogVisible.value = false
        } else {
          ElMessage.error(result.error || t('common.failed'))
        }
      } else {
        const result = await personnelApi.create(personForm)
        if (result.success && result.data) {
          personnelStore.addPerson(result.data)
          ElMessage.success(t('common.success'))
          dialogVisible.value = false
        } else {
          ElMessage.error(result.error || t('common.failed'))
        }
      }
    } finally {
      submitting.value = false
    }
  })
}

onMounted(() => {
  loadPersons()
})
</script>

<style scoped>
.personnel-management {
  height: 100%;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.persons-card {
  min-height: 400px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.empty-state {
  padding: 40px 0;
}

.persons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.person-card {
  transition: all 0.3s ease;
}

.person-card:hover {
  transform: translateY(-5px);
}

.person-card-enter-active,
.person-card-leave-active {
  transition: all 0.3s ease;
}

.person-card-enter-from,
.person-card-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

.card-content {
  overflow: hidden;
}

.card-header-bar {
  padding: 20px;
  color: white;
  display: flex;
  align-items: center;
  gap: 15px;
}

.anning-team {
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
}

.emergency-team {
  background: linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%);
}

.avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
}

.header-info {
  flex: 1;
}

.name {
  font-size: 18px;
  font-weight: bold;
}

.position {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 4px;
}

.card-body {
  padding: 20px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  color: #606266;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .el-icon {
  color: #909399;
}

.card-footer {
  padding: 15px 20px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
