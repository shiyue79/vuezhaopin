<!-- 个人中心页面 -->
<template>
  <div class="w-full h-full p-0 bg-transparent border-none shadow-none">
    <div class="relative flex-b mt-2.5 max-md:block max-md:mt-1">
      <div class="w-112 mr-5 max-md:w-full max-md:mr-0">
        <div class="art-card-sm relative p-9 pb-6 overflow-hidden text-center">
          <img class="absolute top-0 left-0 w-full h-50 object-cover" src="@imgs/user/bg.webp" />
          <!-- 头像上传 -->
          <div
            class="relative z-10 w-20 h-20 mt-30 mx-auto cursor-pointer group"
            @click="triggerAvatarUpload"
          >
            <img
              :src="avatarUrl || '@imgs/user/avatar.webp'"
              class="w-full h-full object-cover border-2 border-white rounded-full"
            />
            <div
              class="absolute inset-0 bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
            >
              <ArtSvgIcon icon="ri:camera-line" class="text-white text-xl" />
            </div>
          </div>
          <input
            ref="avatarInputRef"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleAvatarChange"
          />

          <h2 class="mt-5 text-xl font-normal">{{ userInfo.username }}</h2>

          <div class="w-75 mx-auto mt-7.5 text-left">
            <!-- 求职者显示邮箱和城市 -->
            <template v-if="!isAdmin">
              <div class="mt-2.5">
                <ArtSvgIcon icon="ri:mail-line" class="text-g-700" />
                <span class="ml-2 text-sm">{{ form.email || '暂无' }}</span>
              </div>
              <div class="mt-2.5">
                <ArtSvgIcon icon="ri:map-pin-line" class="text-g-700" />
                <span class="ml-2 text-sm">{{ form.city || '暂无' }}</span>
              </div>
            </template>

            <!-- 管理员显示公司和职位 -->
            <template v-else>
              <div class="mt-2.5">
                <ArtSvgIcon icon="ri:building-line" class="text-g-700" />
                <span class="ml-2 text-sm">{{ form.comName || '暂无' }}</span>
              </div>
              <div class="mt-2.5">
                <ArtSvgIcon icon="ri:briefcase-line" class="text-g-700" />
                <span class="ml-2 text-sm">{{ form.position || '暂无' }}</span>
              </div>
            </template>
          </div>

          <!--          <div class="mt-10">-->
          <!--            <h3 class="text-sm font-medium">标签（用户画像）</h3>-->
          <!--            <div class="mt-3.5 text-sm text-g-700">-->
          <!--              {{ form || '暂无' }}-->
          <!--            </div>-->
          <!--          </div>-->
        </div>
      </div>

      <div class="flex-1 overflow-hidden max-md:w-full max-md:mt-3.5">
        <!-- 基本信息设置 -->
        <div class="art-card-sm">
          <h1 class="p-4 text-xl font-normal border-b border-g-300">基本信息</h1>

          <ElForm
            :model="form"
            class="box-border p-5 [&>.el-row_.el-form-item]:w-[calc(50%-10px)] [&>.el-row_.el-input]:w-full [&>.el-row_.el-select]:w-full"
            ref="ruleFormRef"
            :rules="rules"
            label-width="86px"
            label-position="top"
          >
            <!-- 公共字段：姓名、性别 -->
            <ElRow>
              <ElFormItem label="姓名" prop="realName">
                <ElInput v-model="form.realName" :disabled="!isEdit" placeholder="请输入真实姓名" />
              </ElFormItem>
              <ElFormItem label="性别" prop="sex" class="ml-5">
                <ElSelect v-model="form.sex" placeholder="请选择性别" :disabled="!isEdit">
                  <ElOption
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElRow>

            <!-- 求职者专属字段 -->
            <template v-if="!isAdmin">
              <ElRow>
                <ElFormItem label="邮箱" prop="email">
                  <ElInput v-model="form.email" :disabled="!isEdit" placeholder="请输入邮箱" />
                </ElFormItem>
                <ElFormItem label="年龄" prop="age" class="ml-5">
                  <ElInputNumber
                    v-model="form.age"
                    :disabled="!isEdit"
                    :min="18"
                    :max="100"
                    placeholder="请输入年龄"
                    class="w-full"
                  />
                </ElFormItem>
              </ElRow>

              <ElRow>
                <ElFormItem label="手机" prop="mobile">
                  <ElInput v-model="form.mobile" :disabled="!isEdit" placeholder="请输入手机号" />
                </ElFormItem>
                <ElFormItem label="期望城市" prop="city" class="ml-5">
                  <ElInput v-model="form.city" :disabled="!isEdit" placeholder="请输入所在城市" />
                </ElFormItem>
              </ElRow>

              <ElRow>
                <ElFormItem label="期望职位" prop="work">
                  <ElInput v-model="form.work" :disabled="!isEdit" placeholder="请输入期望职位" />
                </ElFormItem>
                <ElFormItem label="教育背景" prop="education" class="ml-5">
                  <ElSelect
                    v-model="form.education"
                    :disabled="!isEdit"
                    placeholder="请选择教育背景"
                    class="w-full"
                  >
                    <ElOption
                      v-for="item in educationOptions"
                      :key="item"
                      :label="item"
                      :value="item"
                    />
                  </ElSelect>
                </ElFormItem>
              </ElRow>

              <ElRow>
                <ElFormItem label="工作经验" prop="experience">
                  <ElSelect
                    v-model="form.experience"
                    :disabled="!isEdit"
                    placeholder="请选择工作经验"
                    class="w-full"
                  >
                    <ElOption
                      v-for="item in experienceOptions"
                      :key="item"
                      :label="item"
                      :value="item"
                    />
                  </ElSelect>
                </ElFormItem>
              </ElRow>

              <ElFormItem label="简历上传" prop="resume" class="w-full">
                <div class="flex items-start gap-3">
                  <!-- 简历文件显示 -->
                  <div
                    v-if="resumeFileName"
                    class="flex items-center flex-1 p-3 border border-g-300 rounded-lg"
                  >
                    <ArtSvgIcon
                      :icon="isPdf ? 'ri:file-pdf-line' : 'ri:file-word-2-line'"
                      class="text-2xl mr-3"
                      :class="isPdf ? 'text-red-500' : 'text-blue-500'"
                    />
                    <div class="flex-1">
                      <div class="text-sm font-medium">{{ resumeFileName }}</div>
                      <div class="text-xs text-g-500">已上传</div>
                    </div>
                    <ElButton v-if="isEdit" type="danger" text size="small" @click="clearResume">
                      删除
                    </ElButton>
                  </div>

                  <!-- 上传按钮 -->
                  <div class="flex-shrink-0">
                    <ElUpload
                      ref="resumeUploadRef"
                      :auto-upload="false"
                      :show-file-list="false"
                      accept=".doc,.docx,.pdf"
                      :limit="1"
                      :on-change="handleResumeChange"
                      :disabled="!isEdit"
                    >
                      <ElButton type="primary" :disabled="!isEdit">
                        <ArtSvgIcon icon="ri:upload-line" class="mr-2" />
                        {{ resumeFileName ? '更换简历' : '上传简历' }}
                      </ElButton>
                    </ElUpload>
                    <input
                      ref="resumeInputRef"
                      type="file"
                      accept=".doc,.docx,.pdf"
                      class="hidden"
                      @change="handleResumeFileChange"
                    />
                  </div>
                </div>
                <div class="text-xs text-g-500 mt-2">
                  支持 Word 或 PDF 格式，文件大小不超过 10MB
                </div>
              </ElFormItem>
            </template>

            <!-- 管理员专属字段 -->
            <template v-else>
              <ElRow>
                <ElFormItem label="公司名称" prop="comName">
                  <ElInput v-model="form.comName" :disabled="true" placeholder="公司名称" />
                </ElFormItem>
                <ElFormItem label="职位" prop="position" class="ml-5">
                  <ElInput v-model="form.position" :disabled="!isEdit" placeholder="请输入职位" />
                </ElFormItem>
              </ElRow>
            </template>

            <div class="flex-c justify-end gap-2">
              <ElButton v-if="isEdit" class="w-22.5" @click="cancelEdit"> 取消</ElButton>
              <ElButton type="primary" class="w-22.5" v-ripple @click="handleEdit">
                {{ isEdit ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>

        <!-- 更改密码 -->
        <div class="art-card-sm my-5">
          <h1 class="p-4 text-xl font-normal border-b border-g-300">更改密码</h1>

          <ElForm
            :model="pwdForm"
            class="box-border p-5"
            label-width="86px"
            label-position="top"
            ref="pwdFormRef"
            :rules="pwdRules"
          >
            <ElFormItem label="当前密码" prop="password">
              <ElInput
                v-model="pwdForm.password"
                type="password"
                :disabled="!isEditPwd"
                show-password
                placeholder="请输入当前密码"
              />
            </ElFormItem>

            <ElFormItem label="新密码" prop="newPassword">
              <ElInput
                v-model="pwdForm.newPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
                placeholder="请输入新密码"
              />
            </ElFormItem>

            <ElFormItem label="确认新密码" prop="confirmPassword">
              <ElInput
                v-model="pwdForm.confirmPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
                placeholder="请再次输入新密码"
              />
            </ElFormItem>

            <div class="flex-c justify-end gap-2">
              <ElButton v-if="isEditPwd" class="w-22.5" @click="cancelPwdEdit"> 取消</ElButton>
              <ElButton type="primary" class="w-22.5" v-ripple @click="handleEditPwd">
                {{ isEditPwd ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>
      </div>
    </div>

    <!-- 头像裁剪弹窗 -->
    <ElDialog v-model="showAvatarCrop" title="裁剪头像" width="500px" :close-on-click-modal="false">
      <div class="text-center">
        <img :src="avatarCropUrl" class="max-w-full max-h-96 mx-auto" />
      </div>
      <template #footer>
        <ElButton @click="showAvatarCrop = false">取消</ElButton>
        <ElButton type="primary" @click="confirmAvatarCrop">确定</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { useUserStore } from '@/store/modules/user'
  import type { FormInstance, FormRules, UploadFile } from 'element-plus'
  import { fetchUpdateUserInfo, fetchChangePassword } from '@/api/auth'
  import { ElMessage, ElMessageBox } from 'element-plus'

  defineOptions({ name: 'UserCenter' })

  const userStore = useUserStore()
  const userInfo = computed(() => userStore.getUserInfo)

  // 判断是否为管理员
  const isAdmin = computed(() => {
    const roles = userInfo.value.roles
    return roles && (roles.includes('R_ADMIN') || roles.includes('admin'))
  })

  const isEdit = ref(false)
  const isEditPwd = ref(false)
  const ruleFormRef = ref<FormInstance>()
  const pwdFormRef = ref<FormInstance>()

  // 头像上传相关
  const avatarInputRef = ref<HTMLInputElement>()
  const avatarUrl = ref('')
  const avatarFile = ref<File | null>(null)
  const showAvatarCrop = ref(false)
  const avatarCropUrl = ref('')

  // 简历上传相关
  const resumeInputRef = ref<HTMLInputElement>()
  const resumeFile = ref<File | null>(null)
  const resumeFileName = ref('')
  const isPdf = computed(() => resumeFileName.value?.endsWith('.pdf'))

  /**
   * 用户信息表单
   */
  const form = reactive({
    realName: '',
    email: '',
    mobile: '',
    sex: '',
    age: undefined as number | undefined,
    education: '',
    experience: '',
    work: '',
    city: '',
    resume: '',
    avatar: '',
    // 管理员专属字段
    position: '',
    company: undefined as number | undefined,
    comName: ''
  })

  /**
   * 密码修改表单
   */
  const pwdForm = reactive({
    password: '',
    newPassword: '',
    confirmPassword: ''
  })

  /**
   * 表单验证规则
   */
  const rules = reactive<FormRules>({
    realName: [
      { required: true, message: '请输入姓名', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ],
    email: [{ type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }],
    mobile: [
      { required: true, message: '请输入手机号码', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
    ],
    age: [
      {
        validator: (_rule: any, value: number | undefined, callback: any) => {
          if (value !== undefined && value !== null) {
            if (value < 18 || value > 100) {
              callback(new Error('年龄必须在 18-100 之间'))
            } else {
              callback()
            }
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ],
    position: [
      { required: true, message: '请输入职位', trigger: 'blur' }
    ]
  })

  /**
   * 密码表单验证规则
   */
  const pwdRules = reactive<FormRules>({
    password: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请确认新密码', trigger: 'blur' },
      {
        validator: (_rule: any, value: string, callback: any) => {
          if (value !== pwdForm.newPassword) {
            callback(new Error('两次输入密码不一致'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ]
  })

  /**
   * 性别选项
   */
  const options = [
    { value: '1', label: '男' },
    { value: '2', label: '女' }
  ]

  /**
   * 教育背景选项
   */
  const educationOptions = [
    '不限',
    '初中',
    '高中',
    '中专/中技',
    '大专',
    '本科',
    '硕士',
    'MBA/EMBA',
    '博士'
  ]

  /**
   * 工作经验选项
   */
  const experienceOptions = ['不限', '无经验', '1年以下', '1-3年', '3-5年', '5-10年', '10年以上']

  onMounted(() => {
    loadUserInfo()
  })

  /**
   * 加载用户信息
   */
  const loadUserInfo = () => {
    const info = userInfo.value
    if (info) {
      // 从后端返回的用户信息中填充表单
      form.realName = info.realName || ''
      form.email = info.email || ''
      form.mobile = info.mobile || ''
      form.sex = info.sex || ''
      form.age = info.age || undefined
      form.education = info.education || ''
      form.experience = info.experience || ''
      form.work = info.work || ''
      form.city = info.city || ''
      form.resume = info.resume || ''
      form.avatar = info.avatar || ''

      // 管理员专属字段
      if ('position' in info) {
        form.position = (info as any).position || ''
      }
      if ('company' in info) {
        form.company = (info as any).company
      }
      if ('comName' in info) {
        form.comName = (info as any).comName || ''
      }

      // 设置头像显示
      avatarUrl.value = info.avatar || ''

      // 设置简历文件名
      if (info.resume) {
        const resumeUrl = info.resume
        const fileName = resumeUrl.substring(resumeUrl.lastIndexOf('/') + 1)
        resumeFileName.value = fileName
      }
    }
  }

  /**
   * 触发头像上传
   */
  const triggerAvatarUpload = () => {
    if (!isEdit.value) {
      ElMessage.warning('请先点击编辑按钮')
      return
    }
    avatarInputRef.value?.click()
  }

  /**
   * 处理头像文件选择
   */
  const handleAvatarChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      ElMessage.error('请选择图片文件')
      return
    }

    // 验证文件大小（5MB）
    if (file.size > 5 * 1024 * 1024) {
      ElMessage.error('图片大小不能超过 5MB')
      return
    }

    avatarFile.value = file
    avatarCropUrl.value = URL.createObjectURL(file)
    showAvatarCrop.value = true
  }

  /**
   * 确认裁剪头像
   */
  const confirmAvatarCrop = () => {
    showAvatarCrop.value = false
    avatarUrl.value = avatarCropUrl.value
    ElMessage.success('头像已选择，请点击保存上传')
  }

  /**
   * 处理简历文件选择
   */
  const handleResumeChange = (file: UploadFile) => {
    handleResumeFile(file.raw)
  }

  /**
   * 处理简历文件
   */
  const handleResumeFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) {
      handleResumeFile(file)
    }
  }

  /**
   * 处理简历文件逻辑
   */
  const handleResumeFile = (file?: File) => {
    if (!file) return

    // 验证文件类型
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
    if (!allowedTypes.includes(file.type)) {
      ElMessage.error('只支持 Word 或 PDF 格式')
      return
    }

    // 验证文件大小（10MB）
    if (file.size > 10 * 1024 * 1024) {
      ElMessage.error('文件大小不能超过 10MB')
      return
    }

    resumeFile.value = file
    resumeFileName.value = file.name
    ElMessage.success('简历已选择，请点击保存上传')
  }

  /**
   * 清除简历
   */
  const clearResume = () => {
    ElMessageBox.confirm('确定要删除已上传的简历吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        resumeFile.value = null
        resumeFileName.value = ''
        ElMessage.success('已删除')
      })
      .catch(() => {})
  }

  /**
   * 保存用户信息
   */
  const saveUserInfo = async () => {
    if (!ruleFormRef.value) return

    try {
      // 表单验证
      await ruleFormRef.value.validate()

      // 构建 FormData
      const formData = new FormData()
      formData.append('realName', form.realName)
      formData.append('sex', form.sex)

      // 求职者专属字段
      if (!isAdmin.value) {
        formData.append('email', form.email)
        formData.append('mobile', form.mobile || '')
        formData.append('age', String(form.age || ''))
        formData.append('education', form.education || '')
        formData.append('experience', form.experience || '')
        formData.append('work', form.work || '')
        formData.append('city', form.city || '')
        formData.append('resume', form.resume || '')

        // 如果有简历文件，添加到 FormData
        if (resumeFile.value) {
          formData.append('resumeFile', resumeFile.value)
        }
      } else {
        // 管理员专属字段
        formData.append('position', form.position || '')
        if (form.company !== undefined) {
          formData.append('company', String(form.company))
        }
      }

      // 如果有头像文件，添加到 FormData
      if (avatarFile.value) {
        formData.append('avatar', avatarFile.value)
      } else if (form.avatar) {
        formData.append('avatar', form.avatar)
      }

      // 调用后端接口
      await fetchUpdateUserInfo(formData)

      ElMessage.success('保存成功')
      isEdit.value = false

      // 清空文件缓存
      avatarFile.value = null
      if (!isAdmin.value) {
        resumeFile.value = null
      }
    } catch (error: any) {
      if (error !== false) {
        ElMessage.error(error.message || '保存失败，请稍后重试')
        console.error('[UserCenter] Save user info failed:', error)
      }
    }
  }

  /**
   * 保存密码修改
   */
  const savePassword = async () => {
    if (!pwdFormRef.value) return

    try {
      // 表单验证
      await pwdFormRef.value.validate()

      // 调用后端接口
      await fetchChangePassword({
        oldPwd: pwdForm.password,
        newPwd: pwdForm.newPassword,
        checkPwd: pwdForm.confirmPassword
      })

      ElMessage.success('密码修改成功，请重新登录')
      isEditPwd.value = false

      // 清空密码表单
      pwdForm.password = ''
      pwdForm.newPassword = ''
      pwdForm.confirmPassword = ''

      // 延迟退出登录
      setTimeout(() => {
        userStore.logOut()
      }, 1500)
    } catch (error: any) {
      if (error !== false) {
        ElMessage.error(error.message || '密码修改失败，请稍后重试')
        console.error('[UserCenter] Change password failed:', error)
      }
    }
  }

  /**
   * 编辑/保存 - 用户信息
   */
  const handleEdit = () => {
    if (isEdit.value) {
      saveUserInfo()
    } else {
      isEdit.value = true
    }
  }

  /**
   * 取消编辑 - 用户信息
   */
  const cancelEdit = () => {
    isEdit.value = false
    loadUserInfo()
    avatarFile.value = null
    if (!isAdmin.value) {
      resumeFile.value = null
    }
  }

  /**
   * 编辑/保存 - 密码
   */
  const handleEditPwd = () => {
    if (isEditPwd.value) {
      savePassword()
    } else {
      isEditPwd.value = true
    }
  }

  /**
   * 取消编辑 - 密码
   */
  const cancelPwdEdit = () => {
    isEditPwd.value = false
    pwdForm.password = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
  }
</script>
