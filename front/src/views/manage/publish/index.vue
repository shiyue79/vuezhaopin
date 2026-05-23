<template>
  <div class="position-publish-page w-full h-full p-5 max-md:p-2.5">
    <div class="max-w-5xl mx-auto">
      <!-- 页面标题 -->
      <div class="art-card mb-5">
        <div class="p-5 border-b border-g-300">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-xl font-medium">{{ isEdit ? '编辑岗位' : '发布岗位' }}</h2>
              <p class="text-sm text-g-600 mt-1">
                {{ isEdit ? '修改岗位信息并保存' : '填写岗位信息，发布新的招聘职位' }}
              </p>
            </div>
            <ElButton @click="handleCancel">
              <ArtSvgIcon icon="ri:arrow-left-line" class="mr-1" />
              返回列表
            </ElButton>
          </div>
        </div>
      </div>

      <!-- 快速模板 -->
      <div class="art-card mb-5">
        <div class="p-5 border-b border-g-300">
          <h3 class="text-base font-medium mb-3">
            <ArtSvgIcon icon="ri:file-copy-line" class="mr-2 text-theme" />
            快速模板
          </h3>
          <p class="text-sm text-g-600 mb-4">选择预设模板快速发布岗位</p>
          <div class="flex gap-3 flex-wrap">
            <ElButton
              v-for="template in jobTemplates"
              :key="template.name"
              @click="useTemplate(template)"
              plain
            >
              <ArtSvgIcon icon="ri:file-text-line" class="mr-1" />
              {{ template.name }}
            </ElButton>
          </div>
        </div>
      </div>

      <!-- 表单 -->
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
        class="art-card p-5"
      >
        <!-- 基本信息 -->
        <div class="mb-6">
          <h3 class="text-base font-medium mb-4 pb-3 border-b border-g-300">
            <ArtSvgIcon icon="ri:information-line" class="mr-2 text-theme" />
            基本信息
          </h3>

          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="岗位名称" prop="jobName">
                <ElInput v-model="form.jobName" placeholder="如：高级前端工程师" />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="岗位行业" prop="industry">
                <ElCascader
                  v-model="form.industry"
                  :options="industryOptions"
                  :props="{
                    value: 'code',
                    label: 'name',
                    children: 'children',
                    emitPath: true,
                    checkStrictly: true
                  }"
                  placeholder="请选择行业"
                  class="w-full"
                  clearable
                />
              </ElFormItem>
            </ElCol>
          </ElRow>

          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="6">
              <ElFormItem label="最低薪资(K)" prop="salaryMin">
                <ElInputNumber
                  v-model="form.salaryMin"
                  :min="0"
                  :max="100"
                  placeholder="如：15"
                  class="w-full"
                />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="6">
              <ElFormItem label="最高薪资(K)" prop="salaryMax">
                <ElInputNumber
                  v-model="form.salaryMax"
                  :min="0"
                  :max="100"
                  placeholder="如：30"
                  class="w-full"
                />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="6">
              <ElFormItem label="年终奖(薪)" prop="yearEndBonus">
                <ElInputNumber
                  v-model="form.salaryBonus"
                  :min="12"
                  :max="100"
                  placeholder="如：13"
                  class="w-full"
                />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="6">
              <ElFormItem label="招聘人数" prop="headcount">
                <ElInputNumber v-model="form.headcount" :min="1" :max="100" class="w-full" />
              </ElFormItem>
            </ElCol>
          </ElRow>

          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="工作地点" prop="location">
                <ElInput v-model="form.location" placeholder="如：北京市朝阳区" />
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="12">
              <ElFormItem label="紧急程度" prop="urgency">
                <ElSelect v-model="form.urgency" placeholder="请选择紧急程度" class="w-full">
                  <ElOption
                    v-for="item in urgencyOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                    <span :style="{ color: getUrgencyColor(item.value) }">{{ item.label }}</span>
                  </ElOption>
                </ElSelect>
              </ElFormItem>
            </ElCol>
          </ElRow>

          <ElRow :gutter="20">
            <ElCol :xs="24" :sm="8">
              <ElFormItem label="学历要求" prop="education">
                <ElSelect v-model="form.education" placeholder="请选择学历" class="w-full">
                  <ElOption
                    v-for="item in educationOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="8">
              <ElFormItem label="经验要求" prop="experience">
                <ElSelect v-model="form.experience" placeholder="请选择经验" class="w-full">
                  <ElOption
                    v-for="item in experienceOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
            <ElCol :xs="24" :sm="8">
              <ElFormItem label="工作类型" prop="jobType">
                <ElSelect v-model="form.jobType" placeholder="请选择类型" class="w-full">
                  <ElOption
                    v-for="item in jobTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElCol>
          </ElRow>
        </div>

        <!-- 岗位详情 -->
        <div class="mb-6">
          <h3 class="text-base font-medium mb-4 pb-3 border-b border-g-300">
            <ArtSvgIcon icon="ri:file-text-line" class="mr-2 text-theme" />
            岗位详情
          </h3>

          <ElFormItem label="岗位描述" prop="description">
            <ArtWangEditor
              v-model="form.description"
              placeholder="请详细描述岗位信息，包括岗位职责、任职要求等..."
            />
          </ElFormItem>
        </div>

        <!-- 福利待遇 -->
        <div class="mb-6">
          <h3 class="text-base font-medium mb-4 pb-3 border-b border-g-300">
            <ArtSvgIcon icon="ri:gift-line" class="mr-2 text-theme" />
            福利待遇
          </h3>

          <ElFormItem label="福利">
            <div class="flex flex-wrap gap-3 mb-3">
              <ElCheckboxGroup v-model="form.welfare" class="flex flex-wrap gap-3 flex-1">
                <ElCheckbox
                  v-for="item in welfareOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                  class="w-1/4 max-md:w-1/3 max-sm:w-1/2"
                />
              </ElCheckboxGroup>
            </div>
            <!-- 自定义福利 - 单独一行 -->
            <div class="flex items-center gap-2 pt-3 border-t border-g-200">
              <ElCheckbox v-model="isCustomWelfare" class="flex-shrink-0">自定义</ElCheckbox>
              <ElInput
                v-model="customWelfareInput"
                placeholder="输入自定义福利"
                :disabled="!isCustomWelfare"
                class="flex-1"
                @keyup.enter="handleCustomWelfareSubmit"
                @blur="handleCustomWelfareSubmit"
              />
            </div>
          </ElFormItem>
        </div>

        <!-- 操作按钮 -->
        <ElFormItem>
          <div class="flex gap-3 justify-end pt-4 border-t border-g-300">
            <ElButton @click="handleCancel">取消</ElButton>
            <ElButton type="primary" v-ripple @click="handleSubmit">
              <ArtSvgIcon icon="ri:send-plane-line" class="mr-1" />
              {{ isEdit ? '保存修改' : '发布岗位' }}
            </ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage, type FormInstance } from 'element-plus'
  import ArtWangEditor from '@/components/core/forms/art-wang-editor/index.vue'
  import {
    fetchCreateJob,
    fetchUpdateJob,
    fetchGetJobDetail,
    fetchGetIndustryFlat
  } from '@/api/job'

  defineOptions({ name: 'PositionPublish' })

  const route = useRoute()
  const router = useRouter()
  const formRef = ref<FormInstance>()

  // 是否是编辑模式
  const isEdit = ref(false)
  const jobId = ref<number | null>(null)

  // 自定义福利临时输入
  const isCustomWelfare = ref(false)
  const customWelfareInput = ref('')

  /**
   * 处理自定义福利提交
   */
  const handleCustomWelfareSubmit = () => {
    const value = customWelfareInput.value.trim()
    if (!value) {
      ElMessage.warning('请输入福利内容')
      isCustomWelfare.value = false
      return
    }

    // 检查是否已存在（包括预设和自定义福利）
    const allWelfare = [...form.welfare, ...form.customWelfare]
    if (!allWelfare.includes(value)) {
      // 如果输入的是预设福利，加到预设列表
      if (welfareOptions.includes(value)) {
        if (!form.welfare.includes(value)) {
          form.welfare.push(value)
        }
      } else {
        // 否则加到自定义福利列表
        form.customWelfare.push(value)
      }
      ElMessage.success('已添加')
    } else {
      ElMessage.warning('该福利已存在')
    }

    customWelfareInput.value = ''
    isCustomWelfare.value = false
  }

  /**
   * 监听自定义福利复选框变化
   */
  watch(isCustomWelfare, (checked) => {
    if (!checked) {
      customWelfareInput.value = ''
    }
  })

  // 紧急程度配置
  const URGENCY_CONFIG = {
    low: { type: 'info' as const, text: '普通', color: '#909399' },
    medium: { type: '' as const, text: '一般', color: '#409EFF' },
    high: { type: 'warning' as const, text: '紧急', color: '#E6A23C' },
    urgent: { type: 'danger' as const, text: '非常紧急', color: '#F56C6C' }
  } as const

  /**
   * 获取紧急程度颜色
   */
  const getUrgencyColor = (urgency: string) => {
    return URGENCY_CONFIG[urgency as keyof typeof URGENCY_CONFIG]?.color || '#909399'
  }

  // 表单数据
  const form = reactive({
    jobName: '',
    industry: '',
    salaryMin: undefined as number | undefined,
    salaryMax: undefined as number | undefined,
    salaryBonus: 12 as number,
    location: '',
    headcount: 1,
    urgency: 'medium',
    education: '',
    experience: '',
    jobType: 'full-time',
    description: '',
    welfare: [] as string[],
    customWelfare: [] as string[],
    status: 'active'
  })

  // 表单验证规则
  const rules = {
    jobName: [
      { required: true, message: '请输入岗位名称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ],
    industry: [{ required: true, message: '请选择岗位行业', trigger: 'change' }],
    salaryMin: [{ required: true, message: '请输入最低薪资', trigger: 'blur' }],
    salaryMax: [{ required: true, message: '请输入最高薪资', trigger: 'blur' }],
    salaryBonus: [{ required: true, message: '请输入年终奖薪数', trigger: 'change' }],
    location: [{ required: true, message: '请输入工作地点', trigger: 'blur' }],
    headcount: [{ required: true, message: '请输入招聘人数', trigger: 'blur' }],
    urgency: [{ required: true, message: '请选择紧急程度', trigger: 'change' }],
    education: [{ required: true, message: '请选择学历要求', trigger: 'change' }],
    experience: [{ required: true, message: '请选择经验要求', trigger: 'change' }],
    jobType: [{ required: true, message: '请选择工作类型', trigger: 'change' }],
    description: [{ required: true, message: '请输入岗位描述', trigger: 'blur' }]
  }

  // 岗位行业选项
  const industryOptions = ref<any[]>([])

  // 紧急程度选项
  const urgencyOptions = [
    { label: '普通', value: 'low' },
    { label: '一般', value: 'medium' },
    { label: '紧急', value: 'high' },
    { label: '非常紧急', value: 'urgent' }
  ]

  // 学历要求选项
  const educationOptions = [
    { label: '不限', value: '不限' },
    { label: '高中', value: '高中' },
    { label: '大专', value: '大专' },
    { label: '本科', value: '本科' },
    { label: '硕士', value: '硕士' },
    { label: '博士', value: '博士' }
  ]

  // 经验要求选项
  const experienceOptions = [
    { label: '不限', value: '不限' },
    { label: '1年以下', value: '1年以下' },
    { label: '1-3年', value: '1-3年' },
    { label: '3-5年', value: '3-5年' },
    { label: '5-10年', value: '5-10年' },
    { label: '10年以上', value: '10年以上' }
  ]

  // 工作类型选项
  const jobTypeOptions = [
    { label: '全职', value: 'full-time' },
    { label: '兼职', value: 'part-time' },
    { label: '实习', value: 'internship' },
    { label: '临时', value: 'temporary' }
  ]

  // 福利待遇选项
  const welfareOptions = [
    '五险一金',
    '带薪年假',
    '年终奖',
    '定期体检',
    '交通补贴',
    '餐补',
    '房补',
    '加班补助',
    '节日福利',
    '团建活动',
    '弹性工作',
    '周末双休',
    '股票期权',
    '员工培训'
  ]

  // 岗位模板
  const jobTemplates = [
    {
      name: '前端工程师模板',
      data: {
        jobName: '前端开发工程师',
        industry: '技术类',
        salaryMin: 15,
        salaryMax: 30,
        salaryBonus: 13,
        location: '北京',
        headcount: 3,
        urgency: 'medium',
        education: '本科',
        experience: '3-5年',
        jobType: 'full-time',
        description:
          '<p><strong>岗位职责：</strong></p><p>1. 负责公司Web应用的前端开发工作</p><p>2. 配合后端工程师完成接口对接</p><p>3. 优化前端性能和用户体验</p><p><br></p><p><strong>任职要求：</strong></p><p>1. 精通HTML5、CSS3、JavaScript</p><p>2. 熟悉Vue3或React框架</p><p>3. 了解TypeScript</p><p>4. 具有良好的代码规范意识</p>',
        welfare: ['五险一金', '带薪年假', '年终奖', '弹性工作'],
        customWelfare: []
      }
    },
    {
      name: '产品经理模板',
      data: {
        jobName: '产品经理',
        industry: '产品类',
        salaryMin: 20,
        salaryMax: 40,
        salaryBonus: 14,
        location: '上海',
        headcount: 2,
        urgency: 'high',
        education: '本科',
        experience: '3-5年',
        jobType: 'full-time',
        description:
          '<p><strong>岗位职责：</strong></p><p>1. 负责产品规划和需求分析</p><p>2. 编写产品需求文档</p><p>3. 跟进产品开发进度</p><p><br></p><p><strong>任职要求：</strong></p><p>1. 具备良好的产品思维</p><p>2. 熟悉Axure、Visio等工具</p><p>3. 具备优秀的沟通能力</p>',
        welfare: ['五险一金', '带薪年假', '年终奖', '定期体检', '股票期权'],
        customWelfare: []
      }
    },
    {
      name: 'UI设计师模板',
      data: {
        jobName: 'UI设计师',
        industry: '设计类',
        salaryMin: 12,
        salaryMax: 25,
        salaryBonus: 13,
        location: '深圳',
        headcount: 2,
        urgency: 'medium',
        education: '本科',
        experience: '1-3年',
        jobType: 'full-time',
        description:
          '<p><strong>岗位职责：</strong></p><p>1. 负责产品界面设计</p><p>2. 制定设计规范</p><p>3. 配合开发完成设计还原</p><p><br></p><p><strong>任职要求：</strong></p><p>1. 熟练使用Sketch、Figma等设计工具</p><p>2. 具备良好的审美能力</p><p>3. 了解用户体验设计原则</p>',
        welfare: ['五险一金', '带薪年假', '弹性工作', '节日福利'],
        customWelfare: ['设计软件订阅']
      }
    }
  ]

  // 加载行业选项
  const loadIndustryOptions = async () => {
    try {
      const data = await fetchGetIndustryFlat()

      // 处理树形数据，确保 children 字段存在
      const processTreeData = (nodes: any[]): any[] => {
        return nodes.map((node) => ({
          ...node,
          children: node.children && node.children.length > 0 ? processTreeData(node.children) : []
        }))
      }

      if (Array.isArray(data)) {
        industryOptions.value = processTreeData(data)
      }
    } catch (error) {
      console.error('加载行业选项失败:', error)
    }
  }

  // 使用模板
  const useTemplate = (template: any) => {
    Object.assign(form, template.data)
    ElMessage.success('已应用模板')
  }

  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()

      // 验证薪资范围
      if (form.salaryMin && form.salaryMax && form.salaryMin >= form.salaryMax) {
        ElMessage.error('最低薪资必须小于最高薪资')
        return
      }

      // 处理行业字段：数组格式转为 '父code$子code' 格式
      const industryValue = Array.isArray(form.industry) ? form.industry.join('$') : form.industry

      const submitData = {
        ...form,
        industry: industryValue,
        id: isEdit.value ? jobId.value : undefined,
        salaryRange: `${form.salaryMin}-${form.salaryMax}K`,
        allWelfare: [...form.welfare, ...form.customWelfare]
      }

      // 调用后端API
      if (isEdit.value) {
        await fetchUpdateJob(submitData)
        ElMessage.success('更新成功')
      } else {
        await fetchCreateJob(submitData)
        ElMessage.success('发布成功')
      }

      // 返回岗位列表
      setTimeout(() => {
        router.push('/manage/position')
      }, 500)
    } catch (error: any) {
      if (error !== false) {
        ElMessage.error(error.message || '操作失败，请稍后重试')
        console.error('提交失败:', error)
      }
    }
  }

  // 取消操作
  const handleCancel = () => {
    router.push('/manage/position')
  }

  // 加载岗位数据（编辑模式）
  const loadJobData = async () => {
    const id = route.query.id as string
    if (id) {
      isEdit.value = true
      jobId.value = parseInt(id)

      try {
        // 调用后端API获取岗位数据
        const job = await fetchGetJobDetail(parseInt(id))
        let welfareList: string[] = []
        if (job.tags) {
          if (Array.isArray(job.tags)) {
            welfareList = job.tags as string[]
          } else if (typeof job.tags === 'string') {
            try {
              const parsed = JSON.parse(job.tags as string)
              if (Array.isArray(parsed)) {
                welfareList = parsed
              } else if (typeof parsed === 'string') {
                welfareList = [parsed]
              }
            } catch {
              welfareList = (job.tags as string).split(',').map((t) => t.trim())
            }
          }
        }
        welfareList = welfareList
          .map((w: any) => {
            const cleaned = String(w).replace(/[[\]]/g, '').replace(/['"]/g, '').trim()
            return cleaned
          })
          .filter(Boolean)
        // 将福利分类为预设福利和自定义福利
        const presetWelfare = welfareList.filter((w: string) => welfareOptions.includes(w))
        const customWelfare = welfareList.filter((w: string) => !welfareOptions.includes(w))
        form.welfare = presetWelfare
        form.customWelfare = customWelfare

        // 如果有自定义福利，自动勾选"自定义"复选框
        if (customWelfare.length > 0) {
          isCustomWelfare.value = true
          customWelfareInput.value = customWelfare.join('，')
        }

        // 处理行业字段：'父code$子code' 格式转为数组格式
        const industryArray = job.industry ? job.industry.split('$') : []

        // 将后端数据映射到表单字段
        Object.assign(form, {
          jobName: job.name,
          industry: industryArray.length > 0 ? industryArray : '',
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          salaryBonus: job.salaryBonus,
          location: job.city,
          headcount: job.num,
          urgency: job.urgency || 'medium',
          experience: job.exp,
          education: job.edu,
          jobType: job.jobType || 'full-time',
          description: job.content,
          status: job.status
        })
      } catch (error) {
        console.error('加载岗位数据失败:', error)
        ElMessage.error('加载岗位数据失败')
      }
    }
  }

  onMounted(() => {
    loadJobData()
    loadIndustryOptions()
  })
</script>

<style scoped>
  .position-publish-page {
    background-color: var(--el-bg-color-page);
  }
</style>
