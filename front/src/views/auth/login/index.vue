<!-- 登录页面 -->
<template>
  <div class="flex w-full h-screen">
    <LoginLeftView />

    <div class="relative flex-1">
      <AuthTopBar />

      <div class="auth-right-wrap">
        <div class="form">
          <h3 class="title">{{ $t('login.title') }}</h3>
          <p class="sub-title">{{ $t('login.subTitle') }}</p>
          <ElForm
            ref="formRef"
            :model="formData"
            :rules="rules"
            :key="formKey"
            @keyup.enter="handleSubmit"
            style="margin-top: 25px"
          >
            <ElFormItem prop="account">
              <ElRadioGroup v-model="formData.account" @change="setupAccount">
                <ElRadio
                  v-for="key in accountKeys"
                  :key="key"
                  :label="t(`login.roles.${key}`)"
                  :value="key"
                >
                  <span>{{ t(`login.roles.${key}`) }}</span>
                </ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem prop="username">
              <ElInput
                class="custom-height"
                :placeholder="$t('login.placeholder.username')"
                v-model.trim="formData.username"
              />
            </ElFormItem>
            <ElFormItem prop="password">
              <ElInput
                class="custom-height"
                :placeholder="$t('login.placeholder.password')"
                v-model.trim="formData.password"
                type="password"
                autocomplete="off"
                show-password
              />
            </ElFormItem>

            <!--            &lt;!&ndash; 推拽验证 &ndash;&gt;-->
            <!--            <div class="relative pb-5 mt-6">-->
            <!--              <div-->
            <!--                class="relative z-[2] overflow-hidden select-none rounded-lg border border-transparent tad-300"-->
            <!--                :class="{ '!border-[#FF4E4F]': !isPassing && isClickPass }"-->
            <!--              >-->
            <!--                <ArtDragVerify-->
            <!--                  ref="dragVerify"-->
            <!--                  v-model:value="isPassing"-->
            <!--                  :text="$t('login.sliderText')"-->
            <!--                  textColor="var(&#45;&#45;art-gray-700)"-->
            <!--                  :successText="$t('login.sliderSuccessText')"-->
            <!--                  progressBarBg="var(&#45;&#45;main-color)"-->
            <!--                  :background="isDark ? '#26272F' : '#F1F1F4'"-->
            <!--                  handlerBg="var(&#45;&#45;default-box-color)"-->
            <!--                />-->
            <!--              </div>-->
            <!--              <p-->
            <!--                class="absolute top-0 z-[1] px-px mt-2 text-xs text-[#f56c6c] tad-300"-->
            <!--                :class="{ 'translate-y-10': !isPassing && isClickPass }"-->
            <!--              >-->
            <!--                {{ $t('login.placeholder.slider') }}-->
            <!--              </p>-->
            <!--            </div>-->

            <div class="flex-cb mt-2 text-sm">
              <ElCheckbox v-model="formData.rememberPassword"
                >{{ $t('login.rememberPwd') }}
              </ElCheckbox>
              <RouterLink class="text-theme" :to="{ name: 'ForgetPassword' }"
                >{{ $t('login.forgetPwd') }}
              </RouterLink>
            </div>

            <div style="margin-top: 30px">
              <ElButton
                class="w-full custom-height"
                type="primary"
                @click="handleSubmit"
                :loading="loading"
                v-ripple
              >
                {{ $t('login.btnText') }}
              </ElButton>
            </div>

            <div class="mt-5 text-sm text-g-600">
              <span>{{ $t('login.noAccount') }}</span>
              <RouterLink
                class="text-theme ml-1"
                :to="{ name: formData.account === 'admin' ? 'RegisterAdmin' : 'RegisterUser' }"
              >
                {{ $t('login.register') }}
              </RouterLink>
            </div>
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import AppConfig from '@/config'
  import { useUserStore } from '@/store/modules/user'
  import { useI18n } from 'vue-i18n'
  import { HttpError } from '@/utils/http/error'
  import { fetchLogin } from '@/api/auth'
  import { ElNotification, type FormInstance, type FormRules } from 'element-plus'

  defineOptions({ name: 'Login' })

  const { t, locale } = useI18n()
  const formKey = ref(0)

  // 监听语言切换，重置表单
  watch(locale, () => {
    formKey.value++
  })

  type AccountKey = 'user' | 'admin'

  const accountKeys: AccountKey[] = ['user', 'admin']

  export interface Account {
    key: AccountKey
    label: string
    userName: string
    password: string
    roles: string[]
  }

  const accounts = computed<Account[]>(() => [])

  const userStore = useUserStore()
  const router = useRouter()
  const route = useRoute()
  // const isPassing = ref(false)
  // const isClickPass = ref(false)

  const systemName = AppConfig.systemInfo.name
  const formRef = ref<FormInstance>()

  const formData = reactive({
    account: '',
    username: '',
    password: '',
    rememberPassword: true
  })

  const rules = computed<FormRules>(() => ({
    account: [{ required: true, message: t('login.placeholder.account'), trigger: 'change' }],
    username: [{ required: true, message: t('login.placeholder.username'), trigger: 'blur' }],
    password: [{ required: true, message: t('login.placeholder.password'), trigger: 'blur' }]
  }))

  const loading = ref(false)

  // 记住密码的存储键
  const REMEMBER_PASSWORD_KEY = 'login_remember_password'

  onMounted(() => {
    // 检查是否从注册页面返回（从 sessionStorage 读取）
    checkFromRegister()

    // 加载记住的密码
    const hasRemembered = loadRememberedPassword()

    // 只有在没有记住密码且没有从注册页面返回的情况下，才使用默认账号
    if (!hasRemembered && !sessionStorage.getItem('from_register')) {
      setupAccount(accountKeys[0])
    }
  })

  /**
   * 检查是否从注册页面返回
   */
  const checkFromRegister = () => {
    const fromRegister = sessionStorage.getItem('from_register')
    const accountType = sessionStorage.getItem('account_type')
    const registeredUsername = sessionStorage.getItem('registered_username')

    console.log('登录页面从 sessionStorage 读取的参数:', { fromRegister, accountType, registeredUsername })

    if (fromRegister === 'true' && accountType) {
      // 设置账号类型
      if (accountType === 'admin' || accountType === 'user') {
        formData.account = accountType
        console.log('已设置账号类型为:', accountType)
      }

      // 如果传递了注册的用户名，显示出来
      if (registeredUsername) {
        formData.username = registeredUsername
        console.log('已设置用户名为:', registeredUsername)
      }

      // 清除 sessionStorage 中的标记
      sessionStorage.removeItem('from_register')
      sessionStorage.removeItem('account_type')
      sessionStorage.removeItem('registered_username')
    }
  }

  /**
   * 加载记住的密码
   * @returns 是否成功加载记住的密码
   */
  const loadRememberedPassword = (): boolean => {
    try {
      const saved = localStorage.getItem(REMEMBER_PASSWORD_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        if (data.username && data.password) {
          // 如果有账号类型，也恢复它
          if (data.account) {
            formData.account = data.account
          }
          formData.username = data.username
          formData.password = data.password
          formData.rememberPassword = true
          return true
        }
      }
    } catch (error) {
      console.error('[Login] Load remembered password failed:', error)
    }
    return false
  }

  /**
   * 保存记住的密码
   */
  const saveRememberedPassword = () => {
    if (formData.rememberPassword) {
      try {
        localStorage.setItem(
          REMEMBER_PASSWORD_KEY,
          JSON.stringify({
            account: formData.account,
            username: formData.username,
            password: formData.password
          })
        )
      } catch (error) {
        console.error('[Login] Save remembered password failed:', error)
      }
    } else {
      // 如果未勾选，清除保存的密码
      localStorage.removeItem(REMEMBER_PASSWORD_KEY)
    }
  }

  // 设置账号
  const setupAccount = (key: AccountKey) => {
    const selectedAccount = accounts.value.find((account: Account) => account.key === key)
    formData.account = key
    formData.username = selectedAccount?.userName ?? ''
    formData.password = selectedAccount?.password ?? ''
  }

  // 登录
  const handleSubmit = async () => {
    if (!formRef.value) return
    // 表单验证
    const valid = await formRef.value.validate()
    if (!valid) return
    try {
      // // 拖拽验证
      // if (!isPassing.value) {
      //   isClickPass.value = true
      //   return
      // }

      loading.value = true

      // 登录请求
      const { account, username, password } = formData

      const { token, refreshToken } = await fetchLogin({
        account,
        username,
        password
      })

      // 验证token
      if (!token) {
        throw new Error('Login failed - no token received')
      }

      // 存储 token 和登录状态
      userStore.setToken(token, refreshToken)
      userStore.setLoginStatus(true)

      // 处理记住密码
      saveRememberedPassword()

      // 登录成功处理
      showLoginSuccessNotice()
      // 获取 redirect 参数，如果存在则跳转到指定页面，否则跳转到首页
      const redirect = route.query.redirect as string
      router.push(redirect || '/')
    } catch (error) {
      // 处理 HttpError
      if (error instanceof HttpError) {
        // console.log(error.code)
        ElMessage.error(error.message)
      } else {
        // 处理非 HttpError
        ElMessage.error('登录失败，请稍后重试')
        console.error('[Login] Unexpected error:', error)
      }
    } finally {
      loading.value = false
    }
  }

  // 登录成功提示
  const showLoginSuccessNotice = () => {
    setTimeout(() => {
      ElNotification({
        title: t('login.success.title'),
        type: 'success',
        duration: 2500,
        zIndex: 10000,
        message: `${t('login.success.message')}, ${systemName}!`
      })
    }, 1000)
  }
</script>

<style scoped>
  @import './style.css';
</style>

<style lang="scss" scoped>
  :deep(.el-select__wrapper) {
    height: 40px !important;
  }
</style>
