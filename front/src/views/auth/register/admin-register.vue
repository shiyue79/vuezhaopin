<!-- 招聘者注册页面（企业管理员） -->
<template>
  <div class="flex w-full h-screen">
    <LoginLeftView />

    <div class="relative flex-1">
      <AuthTopBar />

      <div class="auth-right-wrap">
        <div class="form">
          <h3 class="title">{{ $t('register.admin.title') }}</h3>
          <p class="sub-title">{{ $t('register.admin.subTitle') }}</p>
          <ElForm
            class="mt-7.5"
            ref="formRef"
            :model="formData"
            :rules="rules"
            label-position="top"
            :key="formKey"
          >
            <!-- 用户名 -->
            <ElFormItem prop="username">
              <ElInput
                class="custom-height"
                v-model.trim="formData.username"
                :placeholder="$t('register.placeholder.username')"
              />
            </ElFormItem>

            <!-- 密码 -->
            <ElFormItem prop="password">
              <ElInput
                class="custom-height"
                v-model.trim="formData.password"
                :placeholder="$t('register.placeholder.password')"
                type="password"
                autocomplete="off"
                show-password
              />
            </ElFormItem>

            <!-- 确认密码 -->
            <ElFormItem prop="confirmPassword">
              <ElInput
                class="custom-height"
                v-model.trim="formData.confirmPassword"
                :placeholder="$t('register.placeholder.confirmPassword')"
                type="password"
                autocomplete="off"
                show-password
              />
            </ElFormItem>

            <!-- 公司选择 -->
            <ElFormItem prop="companyId">
              <div class="flex gap-2">
                <ElAutocomplete
                  v-model="companySearchText"
                  :fetch-suggestions="querySearchCompany"
                  placeholder="搜索或选择公司"
                  :trigger-on-focus="true"
                  @select="handleSelectCompany"
                  style="flex: 1"
                  clearable
                >
                  <template #default="{ item }">
                    <div class="flex items-center">
                      <span>{{ item.name }}</span>
                    </div>
                  </template>
                </ElAutocomplete>
                <ElButton @click="showCreateCompanyDialog = true" :icon="Plus"> 创建公司</ElButton>
              </div>
              <div v-if="formData.companyId && selectedCompany" class="mt-2 text-xs text-g-500">
                已选择：{{ selectedCompany.name }} ({{ selectedCompany.industry }} |
                {{ selectedCompany.scale }})
              </div>
              <div
                v-else-if="companySearchText && !formData.companyId"
                class="mt-2 text-xs text-g-500"
              >
                未找到该公司，请点击"创建公司"按钮
              </div>
            </ElFormItem>

            <div style="margin-top: 15px">
              <ElButton
                class="w-full custom-height"
                type="primary"
                @click="handleRegister"
                :loading="loading"
                v-ripple
              >
                {{ $t('register.submitBtnText') }}
              </ElButton>
            </div>

            <div class="mt-5 text-sm text-g-600">
              <span>{{ $t('register.hasAccount') }}</span>
              <RouterLink class="text-theme" :to="{ name: 'Login' }"
                >{{ $t('register.toLogin') }}
              </RouterLink>
            </div>
          </ElForm>
        </div>
      </div>
    </div>

    <!-- 创建公司对话框 -->
    <ElDialog
      v-model="showCreateCompanyDialog"
      title="创建公司"
      width="500px"
      :close-on-click-modal="false"
    >
      <ElForm ref="companyFormRef" :model="companyForm" :rules="companyRules" label-position="top">
        <ElFormItem label="公司名称" prop="name">
          <ElInput v-model="companyForm.name" placeholder="请输入公司名称" />
        </ElFormItem>
        <ElFormItem label="行业领域" prop="industry">
          <ElInput v-model="companyForm.industry" placeholder="例如：互联网、教育、金融" />
        </ElFormItem>
        <ElFormItem label="公司规模" prop="scale">
          <ElSelect v-model="companyForm.scale" placeholder="请选择公司规模" style="width: 100%">
            <ElOption label="1-50人" value="1-50" />
            <ElOption label="51-200人" value="51-200" />
            <ElOption label="201-500人" value="201-500" />
            <ElOption label="501-1000人" value="501-1000" />
            <ElOption label="1000人以上" value="1000+" />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="showCreateCompanyDialog = false">取消</ElButton>
        <ElButton type="primary" @click="handleCreateCompany" :loading="creatingCompany">
          确定创建
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import { useI18n } from 'vue-i18n'
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchRegisterAdmin, fetchCreateCompany, fetchSearchCompany, fetchGetCompanyList } from '@/api/auth'
  import { ElMessage } from 'element-plus'

  defineOptions({ name: 'RegisterAdmin' })

  interface AdminRegisterForm {
    username: string
    password: string
    confirmPassword: string
    companyId: number | null
  }

  interface CompanyItem {
    id: number
    name: string
    industry: string
    scale: string
  }

  interface CompanyForm {
    name: string
    industry: string
    scale: string
  }

  const USERNAME_MIN_LENGTH = 3
  const USERNAME_MAX_LENGTH = 20
  const PASSWORD_MIN_LENGTH = 3

  const { t, locale } = useI18n()
  const router = useRouter()
  const formRef = ref<FormInstance>()
  const companyFormRef = ref<FormInstance>()

  const loading = ref(false)
  const formKey = ref(0)
  const companyLoading = ref(false)
  const showCreateCompanyDialog = ref(false)
  const creatingCompany = ref(false)

  // 监听语言切换，重置表单
  watch(locale, () => {
    formKey.value++
  })

  const formData = reactive<AdminRegisterForm>({
    username: '',
    password: '',
    confirmPassword: '',
    companyId: null
  })

  const companyForm = reactive<CompanyForm>({
    name: '',
    industry: '',
    scale: ''
  })

  // 公司搜索文本
  const companySearchText = ref('')

  // 公司列表
  const companyList = ref<CompanyItem[]>([])

  // 选中的完整公司信息
  const selectedCompanyData = ref<CompanyItem | null>(null)

  // 获取选中的公司
  const selectedCompany = computed(() => {
    if (!formData.companyId) return null
    return (
      selectedCompanyData.value ||
      companyList.value.find((c) => c.id === formData.companyId) ||
      null
    )
  })

  // 加载初始公司列表
  const loadInitialCompanies = async () => {
    try {
      companyLoading.value = true
      const data = await fetchGetCompanyList()
      companyList.value = data || []
    } catch (error) {
      console.error('加载公司列表失败:', error)
    } finally {
      companyLoading.value = false
    }
  }

  // 组件挂载时加载公司列表
  onMounted(() => {
    loadInitialCompanies()
  })

  // 验证密码
  const validatePassword = (_rule: any, value: string, callback: (error?: Error) => void) => {
    if (!value) {
      callback(new Error(t('register.placeholder.password')))
      return
    }

    if (formData.confirmPassword) {
      formRef.value?.validateField('confirmPassword')
    }

    callback()
  }

  // 验证确认密码
  const validateConfirmPassword = (
    _rule: any,
    value: string,
    callback: (error?: Error) => void
  ) => {
    if (!value) {
      callback(new Error(t('register.rule.confirmPasswordRequired')))
      return
    }

    if (value !== formData.password) {
      callback(new Error(t('register.rule.passwordMismatch')))
      return
    }

    callback()
  }

  // 验证公司选择
  const validateCompany = (_rule: any, value: number | null, callback: (error?: Error) => void) => {
    if (!value) {
      callback(new Error('请选择公司'))
      return
    }

    callback()
  }

  const rules = computed<FormRules<AdminRegisterForm>>(() => ({
    username: [
      { required: true, message: t('register.placeholder.username'), trigger: 'blur' },
      {
        min: USERNAME_MIN_LENGTH,
        max: USERNAME_MAX_LENGTH,
        message: t('register.rule.usernameLength'),
        trigger: 'blur'
      }
    ],
    password: [
      { required: true, validator: validatePassword, trigger: 'blur' },
      {
        min: PASSWORD_MIN_LENGTH,
        message: `密码长度不能少于${PASSWORD_MIN_LENGTH}位`,
        trigger: 'blur'
      }
    ],
    confirmPassword: [{ required: true, validator: validateConfirmPassword, trigger: 'blur' }],
    companyId: [{ required: true, validator: validateCompany, trigger: 'change' }]
  }))

  const companyRules = computed<FormRules<CompanyForm>>(() => ({
    name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
    industry: [{ required: true, message: '请输入行业领域', trigger: 'blur' }],
    scale: [{ required: true, message: '请选择公司规模', trigger: 'change' }]
  }))

  // 搜索公司（用于ElAutocomplete）
  const querySearchCompany = async (queryString: string, cb: (results: any[]) => void) => {
    if (!queryString) {
      // 如果没有输入，显示所有公司
      cb(
        companyList.value.map((item) => ({
          ...item,
          value: item.name
        }))
      )
      return
    }

    companyLoading.value = true
    try {
      const data = await fetchSearchCompany(queryString)
      const results = (data || []).map((item) => ({
        ...item,
        value: item.name
      }))
      cb(results)
    } catch (error) {
      console.error('搜索公司失败:', error)
      cb([])
    } finally {
      companyLoading.value = false
    }
  }

  // 选择公司
  const handleSelectCompany = (item: CompanyItem) => {
    formData.companyId = item.id
    companySearchText.value = item.name
    selectedCompanyData.value = item
  }

  // 公司选择变化
  const handleCompanyChange = (value: number) => {
    console.log('选择的公司ID:', value)
  }

  // 创建公司
  const handleCreateCompany = async () => {
    if (!companyFormRef.value) return

    try {
      await companyFormRef.value.validate()
      creatingCompany.value = true

      const newCompany = await fetchCreateCompany(companyForm)

      ElMessage.success('公司创建成功')
      showCreateCompanyDialog.value = false

      // 保存公司名称用于搜索
      const createdCompanyName = companyForm.name

      // 自动选中新创建的公司
      formData.companyId = newCompany.id
      selectedCompanyData.value = newCompany
      companySearchText.value = newCompany.name

      // 重置表单
      companyForm.name = ''
      companyForm.industry = ''
      companyForm.scale = ''

      // 重新搜索以刷新列表（使用之前保存的公司名称）
      if (createdCompanyName) {
        await querySearchCompany(createdCompanyName, (results) => {
          companyList.value = results
        })
      }
    } catch (error: any) {
      console.error('创建公司失败:', error)
      if (error.response?.data?.message) {
        ElMessage.error(error.response.data.message)
      } else {
        ElMessage.error('创建公司失败，请稍后重试')
      }
    } finally {
      creatingCompany.value = false
    }
  }

  // 注册
  const handleRegister = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()
      loading.value = true

      // 调用注册 API
      await fetchRegisterAdmin({
        username: formData.username,
        password: formData.password,
        companyId: formData.companyId!,
        companyName: selectedCompany.value?.name || ''
      })

      ElMessage.success('注册成功，请登录')

      // 保存注册信息到 sessionStorage
      sessionStorage.setItem('from_register', 'true')
      sessionStorage.setItem('account_type', 'admin')
      sessionStorage.setItem('registered_username', formData.username)

      // 跳转到登录页面
      router.push({ name: 'Login' })
    } catch (error: any) {
      console.error('注册失败:', error)
      if (error.response?.data?.message) {
        ElMessage.error(error.response.data.message)
      } else {
        ElMessage.error('注册失败，请稍后重试')
      }
    } finally {
      loading.value = false
    }
  }
</script>

<style scoped>
  @import '../login/style.css';
</style>
