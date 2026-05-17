<template>
  <div class="enterprise-info-page w-full h-full p-5 max-md:p-2.5">
    <div class="max-w-6xl mx-auto">
      <!-- 企业认证卡片 -->
      <div class="art-card mb-5">
        <div class="p-5 border-b border-g-300">
          <h2 class="text-xl font-medium">企业认证</h2>
          <p class="text-sm text-g-600 mt-1">上传营业执照完成企业认证，提升企业可信度</p>
        </div>

        <div class="p-5">
          <div class="flex items-start gap-5">
            <!-- 营业执照预览 -->
            <div class="flex-shrink-0">
              <div
                v-if="licensePreviewUrl"
                class="relative w-60 h-40 border border-g-300 rounded-lg overflow-hidden group cursor-pointer"
                @click="triggerLicenseUpload"
              >
                <img :src="licensePreviewUrl" alt="营业执照" class="w-full h-full object-cover" />
                <div
                  v-if="isEdit"
                  class="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <span class="text-white text-sm">点击更换</span>
                </div>
                <div
                  v-if="isCertified"
                  class="absolute top-2 right-2 px-2 py-1 bg-success text-white text-xs rounded"
                >
                  已认证
                </div>
              </div>
              <div
                v-else
                class="w-60 h-40 border-2 border-dashed border-g-400 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors"
                @click="triggerLicenseUpload"
              >
                <ArtSvgIcon icon="ri:file-upload-line" class="text-4xl text-g-500 mb-2" />
                <span class="text-sm text-g-600">点击上传营业执照</span>
                <span class="text-xs text-g-500 mt-1">支持 JPG/PNG 格式，不超过 10MB</span>
              </div>
              <input
                ref="licenseInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleLicenseChange"
              />
            </div>

            <!-- 认证状态和操作 -->
            <div class="flex-1">
              <div class="mb-4">
                <h3 class="text-base font-medium mb-2">认证状态</h3>
                <div class="flex items-center gap-2">
                  <ElTag
                    :type="
                      certificationStatus === 'approved'
                        ? 'success'
                        : certificationStatus === 'pending'
                          ? 'warning'
                          : certificationStatus === 'rejected'
                            ? 'danger'
                            : 'info'
                    "
                    size="large"
                  >
                    {{
                      certificationStatus === 'approved'
                        ? '已认证'
                        : certificationStatus === 'pending'
                          ? '待审核'
                          : certificationStatus === 'rejected'
                            ? '审核未通过'
                            : '未认证'
                    }}
                  </ElTag>
                  <span class="text-sm text-g-600">
                    <template v-if="certificationStatus === 'approved'"> 企业已通过认证 </template>
                    <template v-else-if="certificationStatus === 'pending'">
                      营业执照已提交，等待审核
                    </template>
                    <template v-else-if="certificationStatus === 'rejected'">
                      审核未通过，请重新上传营业执照
                    </template>
                    <template v-else> 请上传营业执照进行认证 </template>
                  </span>
                </div>
              </div>

              <div class="flex gap-3">
                <ElButton
                  v-if="(certificationStatus !== 'pending' || licenseFile) && licensePreviewUrl"
                  type="primary"
                  @click="submitCertification"
                >
                  <ArtSvgIcon icon="ri:shield-check-line" class="mr-2" />
                  {{ certificationStatus === 'pending' ? '重新提交审核' : '提交认证' }}
                </ElButton>
                <ElButton
                  v-if="licensePreviewUrl && isEdit"
                  @click="clearLicense"
                  :disabled="!isEdit"
                >
                  删除重传
                </ElButton>
              </div>

              <div class="mt-4 p-3 bg-g-100 rounded-lg">
                <p class="text-xs text-g-700">
                  <ArtSvgIcon icon="ri:error-warning-line" class="inline-block mr-1" />
                  温馨提示：请确保营业执照清晰可见，信息真实有效，审核将在1-3个工作日内完成
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 企业信息维护卡片 -->
      <div class="art-card">
        <div class="p-5 border-b border-g-300 flex items-center justify-between">
          <div>
            <h2 class="text-xl font-medium">企业信息维护</h2>
            <p class="text-sm text-g-600 mt-1">完善企业信息，提升企业形象</p>
          </div>
          <div class="flex gap-3">
            <ElButton v-if="isEdit" @click="cancelEdit">取消</ElButton>
            <ElButton
              type="primary"
              v-ripple
              @click="isEdit ? saveEnterpriseInfo() : (isEdit = true)"
            >
              {{ isEdit ? '保存' : '编辑' }}
            </ElButton>
          </div>
        </div>

        <ElForm
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="120px"
          label-position="top"
          class="p-5"
          :disabled="!isEdit"
        >
          <!-- Logo上传 -->
          <ElFormItem label="企业Logo">
            <div class="flex items-start gap-5">
              <div
                class="relative w-32 h-32 border-2 border-dashed border-g-400 rounded-lg overflow-hidden cursor-pointer group hover:border-primary transition-colors"
                @click="triggerLogoUpload"
              >
                <img
                  v-if="logoPreviewUrl || logoUrl"
                  :src="logoPreviewUrl || logoUrl"
                  alt="Logo"
                  class="w-full h-full object-cover"
                />
                <div v-else class="w-full h-full flex flex-col items-center justify-center">
                  <ArtSvgIcon icon="ri:image-add-line" class="text-3xl text-g-500 mb-2" />
                  <span class="text-xs text-g-600">上传Logo</span>
                </div>
                <div
                  v-if="isEdit"
                  class="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <ArtSvgIcon icon="ri:camera-line" class="text-white text-2xl" />
                </div>
              </div>
              <input
                ref="logoInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleLogoChange"
              />
              <div class="flex-1">
                <p class="text-sm text-g-700 mb-2">建议尺寸 200x200px，支持 JPG/PNG 格式</p>
                <p class="text-xs text-g-600">文件大小不超过 5MB</p>
                <ElButton
                  v-if="(logoPreviewUrl || logoUrl) && isEdit"
                  type="danger"
                  text
                  size="small"
                  class="mt-2"
                  @click="clearLogo"
                >
                  删除Logo
                </ElButton>
              </div>
            </div>
          </ElFormItem>

          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="企业名称" prop="name">
                <ElInput v-model="form.name" placeholder="请输入企业全称" :disabled="!isEdit" />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="所属行业" prop="tag">
                <ElSelect
                  v-model="form.tag"
                  placeholder="请选择所属行业"
                  class="w-full"
                  :disabled="!isEdit"
                >
                  <ElOption
                    v-for="item in industryOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
          </ElRow>
          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="公司所在地" prop="city">
                <ElInput v-model="form.city" placeholder="如：北京市朝阳区" :disabled="!isEdit" />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="公司规模" prop="size">
                <ElSelect
                  v-model="form.size"
                  placeholder="请选择公司规模"
                  class="w-full"
                  :disabled="!isEdit"
                >
                  <ElOption
                    v-for="item in scaleOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
          </ElRow>

          <ElFormItem label="详细地址" prop="location">
            <ElInput v-model="form.location" placeholder="请输入详细办公地址" :disabled="!isEdit" />
          </ElFormItem>

          <ElFormItem label="公司简介">
            <ArtWangEditor
              v-model="form.content"
              :disabled="!isEdit"
              placeholder="请输入公司简介..."
            />
          </ElFormItem>
        </ElForm>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage, ElMessageBox, type FormInstance } from 'element-plus'
  import ArtWangEditor from '@/components/core/forms/art-wang-editor/index.vue'
  import {
    fetchGetEnterpriseInfo,
    fetchSubmitCertification,
    fetchUpdateEnterpriseInfo
  } from '@/api/enterprise'

  defineOptions({ name: 'EnterpriseInfo' })

  // 表单引用
  const formRef = ref<FormInstance>()
  const logoInputRef = ref<HTMLInputElement>()
  const licenseInputRef = ref<HTMLInputElement>()

  // 是否编辑模式
  const isEdit = ref(false)

  // Logo相关
  const logoUrl = ref('')
  const logoFile = ref<File | null>(null)
  const logoPreviewUrl = ref('')

  // 营业执照相关
  const licenseFile = ref<File | null>(null)
  const licensePreviewUrl = ref('')
  const isCertified = ref(false)
  const certificationStatus = ref('') // 认证状态：pending-待审核, approved-已通过, rejected-已拒绝

  // 表单数据
  const form = reactive({
    name: '',
    size: '',
    tag: '',
    location: '',
    city: '',
    content: ''
  })

  // 公司规模选项
  const scaleOptions = [
    { label: '0-20人', value: '0-20人' },
    { label: '20-99人', value: '20-99人' },
    { label: '100-499人', value: '100-499人' },
    { label: '500-999人', value: '500-999人' },
    { label: '1000-9999人', value: '1000-9999人' },
    { label: '10000人以上', value: '10000人以上' }
  ]

  // 行业选项
  const industryOptions = [
    { label: '互联网/IT', value: '互联网/IT' },
    { label: '金融', value: '金融' },
    { label: '教育', value: '教育' },
    { label: '医疗', value: '医疗' },
    { label: '制造业', value: '制造业' },
    { label: '零售/贸易', value: '零售/贸易' },
    { label: '服务业', value: '服务业' },
    { label: '其他', value: '其他' }
  ]

  // 表单验证规则
  const rules = {
    name: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
    tag: [{ required: true, message: '请选择所属行业', trigger: 'change' }],
    city: [{ required: true, message: '请输入公司所在地', trigger: 'blur' }],
    size: [{ required: true, message: '请选择公司规模', trigger: 'change' }],
    location: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
  }

  /**
   * 触发Logo上传
   */
  const triggerLogoUpload = () => {
    if (!isEdit.value) {
      ElMessage.warning('请先点击编辑按钮')
      return
    }
    if (logoInputRef.value) {
      // 清空文件输入框，确保可以重复选择同一文件
      logoInputRef.value.value = ''
    }
    logoInputRef.value?.click()
  }

  /**
   * 处理Logo文件选择
   */
  const handleLogoChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      ElMessage.error('请选择图片文件')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      ElMessage.error('图片大小不能超过 5MB')
      return
    }

    logoFile.value = file
    logoPreviewUrl.value = URL.createObjectURL(file)

    // 释放之前的URL对象以避免内存泄漏
    if (logoUrl.value && logoUrl.value.startsWith('blob:')) {
      URL.revokeObjectURL(logoUrl.value)
    }

    ElMessage.success('Logo已选择，请点击保存上传')
  }

  /**
   * 触发营业执照上传
   */
  const triggerLicenseUpload = () => {
    if (licenseInputRef.value) {
      // 清空文件输入框，确保可以重复选择同一文件
      licenseInputRef.value.value = ''
    }
    licenseInputRef.value?.click()
  }

  /**
   * 处理营业执照文件选择
   */
  const handleLicenseChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      ElMessage.error('请上传图片文件')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      ElMessage.error('图片大小不能超过 10MB')
      return
    }

    licenseFile.value = file
    licensePreviewUrl.value = URL.createObjectURL(file)
    ElMessage.success('营业执照已选择，请点击提交认证')
  }

  /**
   * 删除Logo
   */
  const clearLogo = () => {
    ElMessageBox.confirm('确定要删除Logo吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        logoFile.value = null
        logoPreviewUrl.value = ''
        logoUrl.value = ''
        ElMessage.success('已删除')
      })
      .catch(() => {})
  }

  /**
   * 删除营业执照
   */
  const clearLicense = () => {
    ElMessageBox.confirm('确定要删除营业执照吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        licenseFile.value = null
        licensePreviewUrl.value = ''
        isCertified.value = false
        ElMessage.success('已删除')
      })
      .catch(() => {})
  }

  /**
   * 提交企业认证
   */
  const submitCertification = async () => {
    if (!licenseFile.value && !licensePreviewUrl.value) {
      ElMessage.warning('请先上传营业执照')
      return
    }

    try {
      const formData = new FormData()
      if (licenseFile.value) {
        formData.append('license', licenseFile.value)
      }

      await fetchSubmitCertification(formData)

      // 重新加载企业信息以获取最新的认证状态
      await loadEnterpriseInfo()

      licenseFile.value = null
    } catch (error: any) {
      ElMessage.error(error.message || '提交失败，请稍后重试')
    }
  }

  /**
   * 保存企业信息
   */
  const saveEnterpriseInfo = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()

      const formData = new FormData()
      formData.append('name', form.name)
      formData.append('size', form.size)
      formData.append('tag', form.tag)
      formData.append('location', form.location)
      formData.append('city', form.city)
      formData.append('content', form.content)

      if (logoFile.value) {
        formData.append('logo', logoFile.value)
      } else if (logoUrl.value) {
        formData.append('logo', logoUrl.value)
      }

      await fetchUpdateEnterpriseInfo(formData)

      ElMessage.success('保存成功')
      isEdit.value = false
      logoFile.value = null
    } catch (error: any) {
      if (error !== false) {
        ElMessage.error(error.message || '保存失败，请稍后重试')
      }
    }
  }

  /**
   * 取消编辑
   */
  const cancelEdit = () => {
    isEdit.value = false
    loadEnterpriseInfo()
  }

  /**
   * 加载企业信息
   */
  const loadEnterpriseInfo = async () => {
    try {
      const data = await fetchGetEnterpriseInfo()

      if (!data) {
        console.warn('未获取到企业数据')
        return
      }

      // 字段映射
      form.name = data.companyName || ''
      form.size = data.size || ''
      form.tag = data.tag || ''
      form.location = data.location || ''
      form.city = data.city || ''
      form.content = data.companyIntro || data.content || ''
      const isDev = import.meta.env.DEV
      const baseUrl = isDev ? 'http://localhost:8000' : ''

      logoUrl.value = data.logo ? `${baseUrl}${data.logo}` : ''
      // 认证状态
      isCertified.value = data.isCertified === true
      const certStatus = data.certificationStatus || '0'
      if (certStatus === '0') {
        certificationStatus.value = 'pending'
      } else if (certStatus === '1') {
        if (isCertified.value) {
          certificationStatus.value = 'approved'
        } else {
          certificationStatus.value = 'rejected'
        }
      }
      licensePreviewUrl.value = data.license ? `${baseUrl}${data.license}` : ''
    } catch (error) {
      console.error('加载企业信息失败:', error)
      ElMessage.error('加载企业信息失败，请稍后重试')
    }
  }

  onMounted(() => {
    loadEnterpriseInfo()
  })
</script>

<style scoped>
  .enterprise-info-page {
    background-color: var(--el-bg-color-page);
  }
</style>
