<template>
  <div class="candidate-process-page art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      ref="searchBarRef"
      v-model="searchForm"
      :items="formItems"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard class="art-table-card">
      <!-- 表格头部 -->
      <ArtTableHeader :loading="loading" @refresh="refreshData" :showColumnSetting="false">
        <template #left>
          <ElSpace wrap>
            <ElButton @click="handleBatchAction" v-ripple>
              <ArtSvgIcon icon="ri:list-check-2" class="mr-1" />
              批量操作
            </ElButton>
            <ElButton @click="handleExportCandidates" v-ripple>
              <ArtSvgIcon icon="ri:download-line" class="mr-1" />
              导出数据
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 标签页切换 -->
      <ElTabs v-model="activeTab" @tab-change="handleTabChange" class="mb-4">
        <ElTabPane label="简历收件箱" name="inbox">
          <template #label>
            <span>简历收件箱 ({{ inboxCount }})</span>
          </template>
        </ElTabPane>
        <ElTabPane label="筛选中" name="screening">
          <template #label>
            <span>筛选中 ({{ screeningCount }})</span>
          </template>
        </ElTabPane>
        <ElTabPane label="面试中" name="interview">
          <template #label>
            <span>面试中 ({{ interviewCount }})</span>
          </template>
        </ElTabPane>
        <ElTabPane label="人才库" name="talentPool">
          <template #label>
            <span>人才库 ({{ talentPoolCount }})</span>
          </template>
        </ElTabPane>
      </ElTabs>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @selection-change="handleSelectionChange"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
        <!-- 状态列 -->
        <template #status="{ row }">
          <ElTag :type="getStatusConfig(row.status).type" effect="light">
            {{ getStatusConfig(row.status).text }}
          </ElTag>
        </template>

        <!-- 筛选状态列 -->
        <template #screenStatus="{ row }">
          <ElTag :type="getScreenStatusConfig(row.screenStatus).type" size="small">
            {{ getScreenStatusConfig(row.screenStatus).text }}
          </ElTag>
        </template>

        <!-- 面试阶段列 -->
        <template #interviewStage="{ row }">
          <div v-if="row.interviewStages && row.interviewStages.length > 0" class="stage-steps">
            <ElSteps :active="getCurrentStageIndex(row)" direction="horizontal" simple>
              <ElStep
                v-for="(stage, index) in row.interviewStages"
                :key="index"
                :title="stage.name"
                :status="getStageStatus(row.currentStageIndex, index)"
              />
            </ElSteps>
            <div class="stage-info">
              <span class="current-stage">{{ getCurrentStageName(row) }}</span>
            </div>
          </div>
          <span v-else class="text-gray-400">未安排</span>
        </template>

        <!-- 标签列 -->
        <template #tags="{ row }">
          <div class="tag-list">
            <ElTag
              v-for="tag in row.tags"
              :key="tag"
              size="small"
              closable
              @close="handleRemoveTag(row, tag)"
            >
              {{ tag }}
            </ElTag>
            <ElButton
              link
              type="primary"
              size="small"
              @click="handleAddTag(row)"
              class="add-tag-btn"
            >
              + 添加
            </ElButton>
          </div>
        </template>

        <!-- 操作列 -->
        <template #operation="{ row }">
          <ElSpace wrap>
            <ElButton
              v-if="activeTab === 'inbox'"
              link
              type="primary"
              @click="handleScreenResume(row)"
            >
              筛选
            </ElButton>
            <ElButton
              v-if="activeTab === 'screening'"
              link
              type="success"
              @click="handleArrangeInterview(row)"
            >
              安排面试
            </ElButton>
            <ElButton
              v-if="activeTab === 'interview'"
              link
              type="warning"
              @click="handleAdvanceStage(row)"
            >
              推进阶段
            </ElButton>
            <ElButton link type="info" @click="handleViewDetail(row)">详情</ElButton>
            <ElButton link type="danger" @click="handleRejectCandidate(row)">不合适</ElButton>
          </ElSpace>
        </template>
      </ArtTable>
    </ElCard>

    <!-- 简历筛选对话框 -->
    <ElDialog
      v-model="screenDialogVisible"
      title="简历筛选"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="screen-form">
        <ElForm :model="screenForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.name }}</span>
          </ElFormItem>
          <ElFormItem label="应聘岗位">
            <span>{{ currentCandidate.position }}</span>
          </ElFormItem>
          <ElFormItem label="筛选结果" required>
            <ElRadioGroup v-model="screenForm.result">
              <ElRadio value="interested">感兴趣</ElRadio>
              <ElRadio value="pending">待定</ElRadio>
              <ElRadio value="rejected">不合适</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="自定义标签">
            <ElInputTag v-model="screenForm.tags" placeholder="输入标签后按回车" :max-tags="5" />
          </ElFormItem>
          <ElFormItem label="备注">
            <ElInput
              v-model="screenForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注信息"
            />
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="screenDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitScreenResult">确定</ElButton>
      </template>
    </ElDialog>

    <!-- 安排面试对话框 -->
    <ElDialog
      v-model="interviewDialogVisible"
      title="安排面试"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="interview-form">
        <ElForm :model="interviewForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.name }}</span>
          </ElFormItem>
          <ElFormItem label="应聘岗位">
            <span>{{ currentCandidate.position }}</span>
          </ElFormItem>
          <ElFormItem label="面试阶段" required>
            <ElSelect v-model="interviewForm.stage" placeholder="请选择面试阶段">
              <ElOption
                v-for="stage in availableStages"
                :key="stage.value"
                :label="stage.label"
                :value="stage.value"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="面试时间" required>
            <ElDatePicker
              v-model="interviewForm.time"
              type="datetime"
              placeholder="选择日期时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </ElFormItem>
          <ElFormItem label="面试方式" required>
            <ElRadioGroup v-model="interviewForm.type">
              <ElRadio value="onsite">现场面试</ElRadio>
              <ElRadio value="phone">电话面试</ElRadio>
              <ElRadio value="video">视频面试</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
          <ElFormItem label="面试官">
            <ElInput v-model="interviewForm.interviewer" placeholder="请输入面试官姓名" />
          </ElFormItem>
          <ElFormItem label="面试地点">
            <ElInput v-model="interviewForm.location" placeholder="请输入面试地点" />
          </ElFormItem>
          <ElFormItem label="备注">
            <ElInput
              v-model="interviewForm.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入面试说明"
            />
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="interviewDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitInterviewArrange">发送邀请</ElButton>
      </template>
    </ElDialog>

    <!-- 面试评价对话框 -->
    <ElDialog
      v-model="evaluationDialogVisible"
      title="面试评价"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="evaluation-form">
        <ElForm :model="evaluationForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.name }}</span>
          </ElFormItem>
          <ElFormItem label="当前阶段">
            <ElTag type="primary">{{ getCurrentStageName(currentCandidate) }}</ElTag>
          </ElFormItem>
          <ElFormItem label="面试评分">
            <ElRate v-model="evaluationForm.score" :max="5" show-score />
          </ElFormItem>
          <ElFormItem label="专业能力">
            <ElSlider v-model="evaluationForm.professionalScore" :max="100" show-input />
          </ElFormItem>
          <ElFormItem label="沟通能力">
            <ElSlider v-model="evaluationForm.communicationScore" :max="100" show-input />
          </ElFormItem>
          <ElFormItem label="综合素质">
            <ElSlider v-model="evaluationForm.comprehensiveScore" :max="100" show-input />
          </ElFormItem>
          <ElFormItem label="面试评价" required>
            <ElInput
              v-model="evaluationForm.comment"
              type="textarea"
              :rows="4"
              placeholder="请输入面试评价"
            />
          </ElFormItem>
          <ElFormItem label="是否通过">
            <ElRadioGroup v-model="evaluationForm.passed">
              <ElRadio :value="true">通过</ElRadio>
              <ElRadio :value="false">不通过</ElRadio>
            </ElRadioGroup>
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="evaluationDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitEvaluation">提交评价</ElButton>
      </template>
    </ElDialog>

    <!-- 候选人详情抽屉 -->
    <ElDrawer
      v-model="detailDrawerVisible"
      title="候选人详情"
      size="60%"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="candidate-detail">
        <ElDescriptions :column="2" border>
          <ElDescriptionsItem label="姓名">{{ currentCandidate.name }}</ElDescriptionsItem>
          <ElDescriptionsItem label="手机">{{
            currentCandidate.phone || '未填写'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="邮箱">{{
            currentCandidate.email || '未填写'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="工作经验">{{
            currentCandidate.experience || '未填写'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="学历">{{
            currentCandidate.education || '未填写'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="所在城市">{{
            currentCandidate.city || '未填写'
          }}</ElDescriptionsItem>
          <ElDescriptionsItem label="应聘岗位">{{ currentCandidate.position }}</ElDescriptionsItem>
          <ElDescriptionsItem label="当前状态">
            <ElTag :type="getStatusConfig(currentCandidate.status).type">
              {{ getStatusConfig(currentCandidate.status).text }}
            </ElTag>
          </ElDescriptionsItem>
        </ElDescriptions>

        <ElDivider>面试流程</ElDivider>
        <div v-if="currentCandidate.interviewStages" class="interview-timeline">
          <ElTimeline>
            <ElTimelineItem
              v-for="(stage, index) in currentCandidate.interviewStages"
              :key="index"
              :timestamp="stage.time || ''"
              :type="index <= currentCandidate.currentStageIndex ? 'primary' : 'info'"
            >
              <div class="timeline-content">
                <h4>{{ stage.name }}</h4>
                <p v-if="stage.evaluation">{{ stage.evaluation }}</p>
                <ElTag v-if="stage.score" size="small">评分: {{ stage.score }}</ElTag>
              </div>
            </ElTimelineItem>
          </ElTimeline>
        </div>

        <ElDivider>标签</ElDivider>
        <div class="tag-display">
          <ElTag v-for="tag in currentCandidate.tags" :key="tag" class="mb-2">
            {{ tag }}
          </ElTag>
          <span
            v-if="!currentCandidate.tags || currentCandidate.tags.length === 0"
            class="text-gray-400"
          >
            暂无标签
          </span>
        </div>

        <ElDivider>备注</ElDivider>
        <div class="remark-display">
          {{ currentCandidate.remark || '暂无备注' }}
        </div>
      </div>
    </ElDrawer>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, h, onMounted } from 'vue'
  import {
    ElTag,
    ElMessage,
    ElMessageBox,
    ElButton,
    ElSpace,
    ElTabs,
    ElTabPane,
    ElSteps,
    ElStep,
    ElDialog,
    ElForm,
    ElFormItem,
    ElInput,
    ElInputTag,
    ElSelect,
    ElOption,
    ElRadio,
    ElRadioGroup,
    ElDatePicker,
    ElRate,
    ElSlider,
    ElDescriptions,
    ElDescriptionsItem,
    ElDivider,
    ElTimeline,
    ElTimelineItem,
    ElDrawer,
    type TableColumnCtx
  } from 'element-plus'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import ArtTable from '@/components/core/tables/art-table/index.vue'
  import ArtTableHeader from '@/components/core/tables/art-table-header/index.vue'

  defineOptions({ name: 'CandidateProcess' })

  const searchBarRef = ref()
  const activeTab = ref('inbox')

  // 搜索表单
  const searchForm = ref({
    keyword: '',
    position: '',
    status: '',
    dateRange: []
  })

  // 表单配置
  const formItems = computed(() => [
    {
      label: '关键词',
      key: 'keyword',
      type: 'input',
      placeholder: '请输入姓名/手机/邮箱',
      clearable: true
    },
    {
      label: '应聘岗位',
      key: 'position',
      type: 'input',
      placeholder: '请输入岗位名称',
      clearable: true
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择状态',
        options: [
          { label: '新投递', value: 'new' },
          { label: '已读', value: 'read' },
          { label: '感兴趣', value: 'interested' },
          { label: '待定', value: 'pending' },
          { label: '不合适', value: 'rejected' },
          { label: '面试中', value: 'interviewing' },
          { label: '已录用', value: 'hired' },
          { label: '人才库', value: 'talent_pool' }
        ],
        clearable: true
      }
    },
    {
      label: '投递时间',
      key: 'dateRange',
      type: 'daterange',
      props: {
        startPlaceholder: '开始日期',
        endPlaceholder: '结束日期',
        valueFormat: 'YYYY-MM-DD'
      }
    }
  ])

  // 数据状态
  const data = ref<any[]>([])
  const loading = ref(false)
  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  })
  const selectedRows = ref<any[]>([])

  // 各标签页数量
  const inboxCount = ref(0)
  const screeningCount = ref(0)
  const interviewCount = ref(0)
  const talentPoolCount = ref(0)

  // 对话框状态
  const screenDialogVisible = ref(false)
  const interviewDialogVisible = ref(false)
  const evaluationDialogVisible = ref(false)
  const detailDrawerVisible = ref(false)
  const currentCandidate = ref<any>(null)

  // 筛选表单
  const screenForm = ref({
    result: '',
    tags: [] as string[],
    remark: ''
  })

  // 面试安排表单
  const interviewForm = ref({
    stage: '',
    time: '',
    type: '',
    interviewer: '',
    location: '',
    remark: ''
  })

  // 面试评价表单
  const evaluationForm = ref({
    score: 0,
    professionalScore: 0,
    communicationScore: 0,
    comprehensiveScore: 0,
    comment: '',
    passed: false
  })

  // 可选面试阶段（根据岗位配置）
  const availableStages = ref([
    { label: '初试', value: 'initial' },
    { label: '复试', value: 'retest' },
    { label: '终试', value: 'final' }
  ])

  // 状态配置
  const STATUS_CONFIG: Record<string, { type: any; text: string }> = {
    new: { type: 'info', text: '新投递' },
    read: { type: '', text: '已读' },
    interested: { type: 'success', text: '感兴趣' },
    pending: { type: 'warning', text: '待定' },
    rejected: { type: 'danger', text: '不合适' },
    interviewing: { type: 'primary', text: '面试中' },
    hired: { type: 'success', text: '已录用' },
    talent_pool: { type: 'info', text: '人才库' }
  }

  const SCREEN_STATUS_CONFIG: Record<string, { type: any; text: string }> = {
    unread: { type: 'info', text: '未读' },
    read: { type: '', text: '已读' },
    interested: { type: 'success', text: '感兴趣' },
    pending: { type: 'warning', text: '待定' },
    rejected: { type: 'danger', text: '不合适' }
  }

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { type: 'info', text: '未知' }
  }

  const getScreenStatusConfig = (status: string) => {
    return SCREEN_STATUS_CONFIG[status] || { type: 'info', text: '未知' }
  }

  // 获取当前阶段索引
  const getCurrentStageIndex = (row: any) => {
    return row.currentStageIndex !== undefined ? row.currentStageIndex + 1 : 0
  }

  // 获取当前阶段名称
  const getCurrentStageName = (row: any) => {
    if (!row.interviewStages || row.currentStageIndex === undefined) return '未开始'
    const stage = row.interviewStages[row.currentStageIndex]
    return stage ? stage.name : '未开始'
  }

  // 获取阶段状态
  const getStageStatus = (currentIndex: number, index: number) => {
    if (currentIndex === undefined) return 'wait'
    if (index < currentIndex) return 'finish'
    if (index === currentIndex) return 'process'
    return 'wait'
  }

  // 表格列配置
  const columns = computed(() => [
    {
      type: 'selection',
      width: 55
    },
    {
      prop: 'name',
      label: '候选人',
      minWidth: 150,
      formatter: (row: any) => {
        return h('div', { class: 'candidate-info' }, [
          h('div', { class: 'candidate-name' }, row.name),
          h('div', { class: 'candidate-phone text-gray-400 text-sm' }, row.phone || '未填写')
        ])
      }
    },
    {
      prop: 'position',
      label: '应聘岗位',
      minWidth: 150
    },
    {
      prop: 'experience',
      label: '工作经验',
      minWidth: 120
    },
    {
      prop: 'education',
      label: '学历',
      minWidth: 100
    },
    {
      prop: 'status',
      label: '状态',
      minWidth: 100,
      slot: 'status'
    },
    {
      prop: 'screenStatus',
      label: '筛选状态',
      minWidth: 100,
      slot: 'screenStatus',
      visible: activeTab.value === 'inbox' || activeTab.value === 'screening'
    },
    {
      prop: 'interviewStage',
      label: '面试阶段',
      minWidth: 250,
      slot: 'interviewStage',
      visible: activeTab.value === 'interview'
    },
    {
      prop: 'tags',
      label: '标签',
      minWidth: 200,
      slot: 'tags'
    },
    {
      prop: 'applyTime',
      label: '投递时间',
      minWidth: 160,
      sortable: true
    },
    {
      prop: 'operation',
      label: '操作',
      width: 280,
      fixed: 'right',
      slot: 'operation'
    }
  ])

  // 获取数据
  const getData = async () => {
    loading.value = true
    try {
      // TODO: 调用实际API
      // const res = await fetchGetCandidateList({
      //   page: pagination.value.current,
      //   size: pagination.value.size,
      //   tab: activeTab.value,
      //   ...searchForm.value
      // })

      // 模拟数据
      setTimeout(() => {
        data.value = generateMockData()
        pagination.value.total = 50
        updateTabCounts()
      }, 500)
    } catch (error) {
      console.error('获取候选人列表失败:', error)
      ElMessage.error('获取候选人列表失败')
    } finally {
      loading.value = false
    }
  }

  // 生成模拟数据
  const generateMockData = () => {
    const mockData = [
      {
        id: 1,
        name: '张三',
        phone: '138****1234',
        email: 'zhangsan@example.com',
        position: '前端工程师',
        experience: '3-5年',
        education: '本科',
        city: '北京',
        status:
          activeTab.value === 'inbox'
            ? 'new'
            : activeTab.value === 'screening'
              ? 'interested'
              : 'interviewing',
        screenStatus: 'unread',
        applyTime: '2025-01-15 10:30:00',
        tags: ['React', 'Vue'],
        interviewStages: [
          { name: '初试', time: '2025-01-16 14:00:00', evaluation: '技术基础扎实', score: 85 },
          { name: '复试', time: '', evaluation: '', score: 0 }
        ],
        currentStageIndex: 0,
        remark: ''
      },
      {
        id: 2,
        name: '李四',
        phone: '139****5678',
        email: 'lisi@example.com',
        position: '后端工程师',
        experience: '5-10年',
        education: '硕士',
        city: '上海',
        status: 'interviewing',
        screenStatus: 'interested',
        applyTime: '2025-01-14 09:20:00',
        tags: ['Java', 'Spring Boot'],
        interviewStages: [
          { name: '初试', time: '2025-01-15 10:00:00', evaluation: '经验丰富', score: 90 },
          { name: '复试', time: '2025-01-17 15:00:00', evaluation: '', score: 0 },
          { name: '终试', time: '', evaluation: '', score: 0 }
        ],
        currentStageIndex: 1,
        remark: '候选人期望薪资较高'
      },
      {
        id: 3,
        name: '王五',
        phone: '136****9012',
        email: 'wangwu@example.com',
        position: '产品经理',
        experience: '3-5年',
        education: '本科',
        city: '深圳',
        status: 'pending',
        screenStatus: 'pending',
        applyTime: '2025-01-13 16:45:00',
        tags: ['B端产品'],
        interviewStages: [],
        currentStageIndex: -1,
        remark: ''
      }
    ]
    return mockData
  }

  // 更新标签页数量
  const updateTabCounts = () => {
    inboxCount.value = 15
    screeningCount.value = 8
    interviewCount.value = 12
    talentPoolCount.value = 25
  }

  // 搜索处理
  const handleSearch = async (params: any) => {
    await searchBarRef.value?.validate()
    Object.assign(searchForm.value, params)
    pagination.value.current = 1
    getData()
  }

  const handleReset = () => {
    searchForm.value = {
      keyword: '',
      position: '',
      status: '',
      dateRange: []
    }
    pagination.value.current = 1
    getData()
  }

  // 标签页切换
  const handleTabChange = (tabName: string) => {
    pagination.value.current = 1
    getData()
  }

  // 分页处理
  const handleSizeChange = (size: number) => {
    pagination.value.size = size
    pagination.value.current = 1
    getData()
  }

  const handleCurrentChange = (current: number) => {
    pagination.value.current = current
    getData()
  }

  // 刷新数据
  const refreshData = () => {
    getData()
  }

  // 选择变化
  const handleSelectionChange = (rows: any[]) => {
    selectedRows.value = rows
  }

  // 批量操作
  const handleBatchAction = () => {
    if (selectedRows.value.length === 0) {
      ElMessage.warning('请先选择候选人')
      return
    }
    ElMessage.info(`批量操作功能开发中，已选择 ${selectedRows.value.length} 人`)
  }

  // 导出数据
  const handleExportCandidates = () => {
    ElMessage.info('导出功能开发中')
  }

  // 筛选简历
  const handleScreenResume = (row: any) => {
    currentCandidate.value = row
    screenForm.value = {
      result: '',
      tags: [...(row.tags || [])],
      remark: row.remark || ''
    }
    screenDialogVisible.value = true
  }

  // 提交筛选结果
  const submitScreenResult = () => {
    if (!screenForm.value.result) {
      ElMessage.warning('请选择筛选结果')
      return
    }

    // TODO: 调用API保存筛选结果
    ElMessage.success('筛选完成')
    screenDialogVisible.value = false
    getData()
  }

  // 安排面试
  const handleArrangeInterview = (row: any) => {
    currentCandidate.value = row
    interviewForm.value = {
      stage: '',
      time: '',
      type: '',
      interviewer: '',
      location: '',
      remark: ''
    }
    interviewDialogVisible.value = true
  }

  // 提交面试安排
  const submitInterviewArrange = () => {
    if (!interviewForm.value.stage || !interviewForm.value.time || !interviewForm.value.type) {
      ElMessage.warning('请填写必填项')
      return
    }

    // TODO: 调用API发送面试邀请
    ElMessage.success('面试邀请已发送')
    interviewDialogVisible.value = false
    getData()
  }

  // 推进阶段
  const handleAdvanceStage = (row: any) => {
    currentCandidate.value = row
    evaluationForm.value = {
      score: 0,
      professionalScore: 0,
      communicationScore: 0,
      comprehensiveScore: 0,
      comment: '',
      passed: false
    }
    evaluationDialogVisible.value = true
  }

  // 提交评价
  const submitEvaluation = () => {
    if (!evaluationForm.value.comment) {
      ElMessage.warning('请填写面试评价')
      return
    }

    // TODO: 调用API保存评价并推进阶段
    ElMessage.success('评价提交成功')
    evaluationDialogVisible.value = false
    getData()
  }

  // 查看详情
  const handleViewDetail = (row: any) => {
    currentCandidate.value = row
    detailDrawerVisible.value = true
  }

  // 拒绝候选人
  const handleRejectCandidate = (row: any) => {
    ElMessageBox.confirm(`确定要将候选人"${row.name}"标记为不合适吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        // TODO: 调用API更新状态
        ElMessage.success('操作成功')
        getData()
      })
      .catch(() => {})
  }

  // 添加标签
  const handleAddTag = (row: any) => {
    ElMessageBox.prompt('请输入标签名称', '添加标签', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '标签不能为空'
    })
      .then(({ value }) => {
        if (!row.tags) row.tags = []
        if (!row.tags.includes(value)) {
          row.tags.push(value)
          // TODO: 调用API保存标签
          ElMessage.success('标签添加成功')
        } else {
          ElMessage.warning('标签已存在')
        }
      })
      .catch(() => {})
  }

  // 移除标签
  const handleRemoveTag = (row: any, tag: string) => {
    row.tags = row.tags.filter((t: string) => t !== tag)
    // TODO: 调用API保存标签
    ElMessage.success('标签已移除')
  }

  // 初始化
  onMounted(() => {
    getData()
  })
</script>

<style scoped lang="scss">
  .candidate-process-page {
    padding: 20px;

    .stage-steps {
      .stage-info {
        margin-top: 8px;
        text-align: center;

        .current-stage {
          font-size: 12px;
          color: var(--el-color-primary);
          font-weight: 500;
        }
      }
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      align-items: center;

      .add-tag-btn {
        padding: 0;
        font-size: 12px;
      }
    }

    .candidate-info {
      .candidate-name {
        font-weight: 500;
        color: var(--el-text-color-primary);
      }

      .candidate-phone {
        margin-top: 2px;
      }
    }

    .timeline-content {
      h4 {
        margin: 0 0 8px 0;
        font-size: 14px;
        color: var(--el-text-color-primary);
      }

      p {
        margin: 4px 0;
        font-size: 13px;
        color: var(--el-text-color-regular);
      }
    }

    .tag-display {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .remark-display {
      padding: 12px;
      background: var(--el-fill-color-light);
      border-radius: 4px;
      color: var(--el-text-color-regular);
      line-height: 1.6;
    }

    .screen-form,
    .interview-form,
    .evaluation-form {
      padding: 10px 0;
    }
  }
</style>
