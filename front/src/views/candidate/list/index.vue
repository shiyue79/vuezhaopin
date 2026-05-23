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

    <ElCard class="art-table-card candidate-card">
      <!-- 表格头部 -->
      <div class="card-header-wrapper">
        <ArtTableHeader :loading="loading" @refresh="refreshData" :showColumnSetting="false" />

        <!-- 标签页切换 -->
        <ElTabs v-model="activeTab" @tab-change="handleTabChange" class="card-tabs">
          <ElTabPane name="pending">
            <template #label>
              <span class="pending-tab">待处理 ({{ pendingCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="viewed">
            <template #label>
              <span>已查看 ({{ viewedCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="interviewing">
            <template #label>
              <span>面试中 ({{ interviewingCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="finalPass">
            <template #label>
              <span>面试通过 ({{ finalPassCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="hired">
            <template #label>
              <span>已录用 ({{ hiredCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="archived">
            <template #label>
              <span>淘汰 ({{ archivedCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="rejected">
            <template #label>
              <span>被拒绝 ({{ rejectedCount }})</span>
            </template>
          </ElTabPane>
        </ElTabs>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper">
        <!-- 表格 -->
        <ArtTable :loading="loading" :data="data" :columns="columns" :show-table-header="true">
          <!-- 状态列 -->
          <template #status="{ row }">
            <ElTag :type="getStatusConfig(row.status).type" effect="light">
              {{ getStatusConfig(row.status).text }}
            </ElTag>
          </template>

          <!-- 面试阶段列 -->
          <template #interviewStage="{ row }">
            <div v-if="row.interview_stages && row.interview_stages.length > 0" class="stage-steps">
              <ElSteps :active="getCurrentStageIndex(row)" direction="horizontal" simple>
                <ElStep
                  v-for="(stage, index) in row.interview_stages"
                  :key="index"
                  :title="stage.name"
                  :status="getStageStatus(row.current_stage_index, index)"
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
                v-for="tag in row.tags_list"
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
              <ElButton link type="primary" @click="handleViewDetail(row)">查看</ElButton>

              <!-- 待处理/已查看 -->
              <template v-if="canArrangeInterview(row)">
                <ElButton link type="warning" @click="handleArrangeInterview(row)"
                  >安排面试
                </ElButton>
                <ElButton link type="danger" @click="handleArchive(row)">淘汰</ElButton>
              </template>

              <!-- 面试中 -->
              <template v-if="row.status === 'interviewing'">
                <ElButton link type="warning" @click="handleAdvanceStage(row)">面试评价</ElButton>
                <ElButton link type="danger" @click="handleArchive(row)">淘汰</ElButton>
              </template>

              <!-- 面试通过 -->
              <template v-if="canHire(row)">
                <ElButton link type="success" @click="handleHire(row)">录用</ElButton>
                <ElButton link type="warning" @click="handleArrangeNextRound(row)"
                  >推进阶段
                </ElButton>
                <ElButton link type="danger" @click="handleArchive(row)">淘汰</ElButton>
              </template>

              <!-- 已录用/淘汰/被拒绝 -->
              <template
                v-if="
                  row.status === 'hired' || row.status === 'archived' || row.status === 'rejected'
                "
              >
                <span class="text-gray-400">-</span>
              </template>
            </ElSpace>
          </template>
        </ArtTable>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <ElPagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </ElCard>

    <!-- 淘汰对话框 -->
    <ElDialog
      v-model="rejectDialogVisible"
      title="淘汰候选人"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="form-content">
        <ElForm :model="rejectForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.applicant_name }}</span>
          </ElFormItem>
          <ElFormItem label="淘汰原因">
            <ElInput
              v-model="rejectForm.reason"
              type="textarea"
              :rows="3"
              placeholder="请输入淘汰原因"
            />
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="rejectDialogVisible = false">取消</ElButton>
        <ElButton type="danger" @click="submitReject">确认淘汰</ElButton>
      </template>
    </ElDialog>

    <!-- 安排面试对话框 -->
    <ElDialog
      v-model="interviewDialogVisible"
      title="安排面试"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="form-content">
        <ElForm :model="interviewForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.applicant_name }}</span>
          </ElFormItem>
          <ElFormItem label="应聘岗位">
            <span>{{ currentCandidate.position_name }}</span>
          </ElFormItem>
          <ElFormItem label="当前阶段">
            <ElTag type="primary">{{ getCurrentStageName(currentCandidate) }}</ElTag>
          </ElFormItem>
          <ElFormItem label="面试阶段" required>
            <ElSelect
              v-model="interviewForm.stage"
              placeholder="请选择面试阶段"
              style="width: 100%"
            >
              <ElOption label="初试" value="initial" />
              <ElOption label="复试" value="retest" />
              <ElOption label="终试" value="final" />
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
          <ElFormItem label="面试安排">
            <ElInput
              v-model="interviewForm.data"
              type="textarea"
              :rows="4"
              placeholder="请输入面试安排详情（面试官、面试地点、联系方式等）"
            />
          </ElFormItem>
        </ElForm>
      </div>
      <template #footer>
        <ElButton @click="interviewDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitInterviewArrange">确定</ElButton>
      </template>
    </ElDialog>

    <!-- 面试评价对话框 -->
    <ElDialog
      v-model="evaluationDialogVisible"
      title="面试评价"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="currentCandidate" class="form-content">
        <ElForm :model="evaluationForm" label-width="100px">
          <ElFormItem label="候选人">
            <span>{{ currentCandidate.applicant_name }}</span>
          </ElFormItem>
          <ElFormItem label="当前阶段">
            <ElTag v-if="getCurrentStageName(currentCandidate)" type="primary">
              {{ getCurrentStageName(currentCandidate) }}
            </ElTag>
            <span v-else class="text-gray-400">未开始</span>
          </ElFormItem>
          <ElFormItem label="面试评价" required>
            <ElInput
              v-model="evaluationForm.comment"
              type="textarea"
              :rows="4"
              placeholder="请输入面试评价"
            />
          </ElFormItem>
          <ElFormItem label="是否通过" required>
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
        <!-- 基本信息 -->
        <ElCard class="mb-4">
          <template #header>
            <div class="card-header">
              <h3>基本信息</h3>
              <div class="header-actions">
                <ElTag :type="getStatusConfig(currentCandidate.status).type" size="large">
                  {{ getStatusConfig(currentCandidate.status).text }}
                </ElTag>
                <ElButton type="primary" size="small" @click="handleGoToChat(currentCandidate)">
                  <ArtSvgIcon icon="ri:message-line" class="mr-1" />
                  去沟通
                </ElButton>
              </div>
            </div>
          </template>
          <ElDescriptions :column="2" border>
            <ElDescriptionsItem label="姓名"
              >{{ currentCandidate.applicant_name }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="手机"
              >{{ currentCandidate.applicant_phone || '未填写' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="邮箱"
              >{{ currentCandidate.applicant_email || '未填写' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="工作经验"
              >{{ currentCandidate.experience || '未填写' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="学历"
              >{{ currentCandidate.education || '未填写' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="所在城市"
              >{{ currentCandidate.city || '未填写' }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="应聘岗位"
              >{{ currentCandidate.position_name }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="投递时间"
              >{{ currentCandidate.applyTime }}
            </ElDescriptionsItem>
          </ElDescriptions>
        </ElCard>

        <!-- 简历内容 -->
        <ElCard class="mb-4">
          <template #header>
            <div class="card-header">
              <h3>简历内容</h3>
              <ElButton
                v-if="currentCandidate.resume_url"
                type="primary"
                size="small"
                @click="downloadResume"
              >
                <ArtSvgIcon icon="ri:download-line" class="mr-1" />
                下载简历
              </ElButton>
            </div>
          </template>

          <div v-if="currentCandidate.resume_url" class="resume-viewer">
            <div v-if="isPdfResume" class="pdf-viewer">
              <iframe :src="previewResumeUrl" class="resume-frame" frameborder="0"></iframe>
            </div>
            <div v-else-if="isImageResume" class="image-viewer">
              <img :src="previewResumeUrl" alt="简历" class="resume-image" />
            </div>
            <div v-else-if="isWordResume" class="word-viewer">
              <div v-if="wordHtml" class="word-content" v-html="wordHtml"></div>
              <ElEmpty v-else description="Word 文档加载失败，请下载查看" />
            </div>
            <div v-else class="file-preview">
              <ElEmpty description="该文件类型暂不支持在线预览，请点击下载按钮查看" />
            </div>
          </div>
          <ElEmpty v-else description="该候选人暂未上传简历" />
        </ElCard>

        <!-- 面试流程 -->
        <ElCard class="mb-4">
          <template #header>
            <h3>面试流程</h3>
          </template>
          <div
            v-if="currentCandidate.interview_stages && currentCandidate.interview_stages.length > 0"
            class="interview-timeline"
          >
            <ElTimeline>
              <ElTimelineItem
                v-for="(stage, index) in currentCandidate.interview_stages"
                :key="index"
                placement="top"
                :type="index <= currentCandidate.current_stage_index ? 'primary' : 'info'"
              >
                <div class="timeline-content">
                  <div class="stage-header">
                    <h4>{{ stage.stage_display || stage.name }}</h4>
                    <ElTag
                      v-if="index === currentCandidate.current_stage_index"
                      type="primary"
                      size="small"
                    >
                      当前阶段
                    </ElTag>
                    <ElTag
                      v-else-if="index < currentCandidate.current_stage_index"
                      type="success"
                      size="small"
                    >
                      已完成
                    </ElTag>
                    <ElTag v-else type="info" size="small"> 未开始</ElTag>
                  </div>
                  <div v-if="stage.time" class="stage-time">
                    <ArtSvgIcon icon="ri:time-line" class="mr-1" />
                    {{ formatTime(stage.time) }}
                  </div>
                  <div v-if="stage.data" class="stage-detail">
                    <p class="whitespace-pre-line">{{ stage.data }}</p>
                  </div>
                  <div v-if="stage.comment" class="stage-feedback">
                    <strong>评价：</strong>{{ stage.comment }}
                  </div>
                </div>
              </ElTimelineItem>
            </ElTimeline>
          </div>
          <ElEmpty v-else description="暂无面试记录" />
        </ElCard>

        <!-- 标签 -->
        <ElCard class="mb-4">
          <template #header>
            <div class="card-header">
              <h3>标签</h3>
              <ElButton link type="primary" @click="handleAddTag(currentCandidate)"
                >+ 添加标签
              </ElButton>
            </div>
          </template>
          <div class="tag-display">
            <ElTag
              v-for="tag in currentCandidate.tags_list"
              :key="tag"
              class="mb-2"
              closable
              @close="handleRemoveTag(currentCandidate, tag)"
            >
              {{ tag }}
            </ElTag>
            <span
              v-if="!currentCandidate.tags_list || currentCandidate.tags_list.length === 0"
              class="text-gray-400"
            >
              暂无标签
            </span>
          </div>
        </ElCard>
      </div>
    </ElDrawer>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, h, onMounted, watch } from 'vue'
  import { useRouter } from 'vue-router'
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
    ElSelect,
    ElOption,
    ElRadio,
    ElRadioGroup,
    ElDatePicker,
    ElDescriptions,
    ElDescriptionsItem,
    ElCard,
    ElTimeline,
    ElTimelineItem,
    ElEmpty,
    ElDrawer,
    ElPagination
  } from 'element-plus'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import ArtTable from '@/components/core/tables/art-table/index.vue'
  import ArtTableHeader from '@/components/core/tables/art-table-header/index.vue'
  import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue'
  import {
    fetchGetApplicationList,
    fetchUpdateApplicationStatus,
    fetchArrangeInterview,
    fetchSubmitEvaluation,
    fetchHireCandidate,
    fetchRejectCandidate,
    fetchAddTag,
    fetchRemoveTag,
    fetchExportApplications,
    type ApplicationItem
  } from '@/api/application'
  import mammoth from 'mammoth'

  defineOptions({ name: 'CandidateProcess' })

  const router = useRouter()
  const searchBarRef = ref()
  const activeTab = ref('pending')

  // 搜索表单
  const searchForm = ref({
    keyword: '',
    position: '',
    dateRange: ''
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
      label: '投递时间',
      key: 'dateRange',
      type: 'date',
      props: {
        placeholder: '选择日期',
        valueFormat: 'YYYY-MM-DD',
        clearable: true
      }
    }
  ])

  // 数据状态
  const data = ref<ApplicationItem[]>([])
  const loading = ref(false)
  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  })

  // 各标签页数量
  const pendingCount = ref(0)
  const viewedCount = ref(0)
  const interviewingCount = ref(0)
  const finalPassCount = ref(0)
  const hiredCount = ref(0)
  const archivedCount = ref(0)
  const rejectedCount = ref(0)

  // 对话框状态
  const rejectDialogVisible = ref(false)
  const interviewDialogVisible = ref(false)
  const evaluationDialogVisible = ref(false)
  const detailDrawerVisible = ref(false)
  const currentCandidate = ref<any>(null)

  // Word 文档渲染后的 HTML
  const wordHtml = ref('')

  // 监听当前候选人变化，如果是 Word 文档则渲染
  watch(
    () => currentCandidate.value?.resume_url,
    async (newResume) => {
      if (newResume && isWordResume.value) {
        try {
          const response = await fetch(
            newResume.startsWith('http')
              ? newResume
              : `${import.meta.env.VITE_API_BASE_URL || window.location.origin}${newResume}`
          )
          const arrayBuffer = await response.arrayBuffer()
          const result = await mammoth.extractRawText({ arrayBuffer })
          wordHtml.value = result.value.replace(/\n/g, '<br>')
        } catch (error) {
          console.error('Word 文档渲染失败:', error)
          wordHtml.value = ''
        }
      }
    }
  )

  // 判断是否为 PDF 文件
  const isPdfResume = computed(() => {
    if (!currentCandidate.value?.resume_url) return false
    return currentCandidate.value.resume_url.toLowerCase().includes('.pdf')
  })

  // 判断是否为图片文件
  const isImageResume = computed(() => {
    if (!currentCandidate.value?.resume_url) return false
    const imgExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']
    const url = currentCandidate.value.resume_url.toLowerCase()
    return imgExts.some((ext) => url.includes(ext))
  })

  // 判断是否为 Word 文档
  const isWordResume = computed(() => {
    if (!currentCandidate.value?.resume_url) return false
    const wordExts = ['.doc', '.docx']
    const url = currentCandidate.value.resume_url.toLowerCase()
    return wordExts.some((ext) => url.includes(ext))
  })

  // 预览用的 URL
  const previewResumeUrl = computed(() => {
    if (!currentCandidate.value?.resume_url) return ''

    if (currentCandidate.value.resume_url.startsWith('http')) {
      if (isWordResume.value) {
        return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(currentCandidate.value.resume_url)}`
      }
      return currentCandidate.value.resume_url
    }

    const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin
    const fullUrl = `${baseUrl}${currentCandidate.value.resume_url}`

    if (isWordResume.value) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fullUrl)}`
    }

    return fullUrl
  })

  // 淘汰表单
  const rejectForm = ref({
    reason: ''
  })

  // 面试安排表单
  const interviewForm = ref({
    stage: '',
    time: '',
    data: ''
  })

  // 面试评价表单
  const evaluationForm = ref({
    comment: '',
    passed: undefined as boolean | undefined
  })

  // 状态配置
  const STATUS_CONFIG: Record<string, { type: any; text: string }> = {
    pending: { type: 'warning', text: '待处理' },
    viewed: { type: 'info', text: '已查看' },
    interviewing: { type: 'primary', text: '面试中' },
    finalPass: { type: 'success', text: '面试通过' },
    hired: { type: 'success', text: '已录用' },
    archived: { type: 'info', text: '淘汰' },
    rejected: { type: 'info', text: '被拒绝' }
  }

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { type: 'info', text: '未知' }
  }

  // 格式化时间显示
  const formatTime = (time: string) => {
    if (!time) return ''
    // 将 ISO 8601 格式中的 T 替换为空格，并截取到分钟
    return time.replace('T', ' ').substring(0, 16)
  }

  // 格式化投递时间
  const formatApplyTime = (time: string) => {
    if (!time) return ''
    const cleanTime = time.replace('T', ' ')
    return cleanTime
      .replace(/[+-]\d{2}:\d{2}$/, '')
      .replace(/Z$/, '')
      .substring(0, 19)
  }

  // 获取当前阶段索引
  const getCurrentStageIndex = (row: any) => {
    return row.current_stage_index !== undefined ? row.current_stage_index + 1 : 0
  }

  // 获取当前阶段名称
  const getCurrentStageName = (row: any) => {
    if (
      !row.interview_stages ||
      row.interview_stages.length === 0 ||
      row.current_stage_index === undefined ||
      row.current_stage_index < 0
    )
      return '未开始'
    const stage = row.interview_stages[row.current_stage_index]
    return stage ? stage.stage_display || stage.name || '未开始' : '未开始'
  }

  // 获取阶段状态
  const getStageStatus = (currentIndex: number, index: number) => {
    if (currentIndex === undefined || currentIndex < 0) return 'wait'
    if (index < currentIndex) return 'finish'
    if (index === currentIndex) return 'process'
    return 'wait'
  }

  // 表格列配置
  const columns = computed(() => {
    // 判断当前标签页是否显示面试阶段列
    const showInterviewStage =
      activeTab.value === 'pending' ||
      activeTab.value === 'viewed' ||
      activeTab.value === 'interviewing' ||
      activeTab.value === 'finalPass'

    return [
      {
        prop: 'applicant_name',
        label: '候选人',
        minWidth: 150,
        formatter: (row: any) => {
          return h('div', { class: 'candidate-info' }, [
            h('div', { class: 'candidate-name' }, row.applicant_name),
            h(
              'div',
              { class: 'candidate-phone text-gray-400 text-sm' },
              row.applicant_phone || '未填写'
            )
          ])
        }
      },
      {
        prop: 'position_name',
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
        useSlot: true,
        slotName: 'status'
      },
      ...(showInterviewStage
        ? [
            {
              prop: 'interviewStage',
              label: '面试阶段',
              minWidth: 250,
              useSlot: true,
              slotName: 'interviewStage'
            }
          ]
        : []),
      {
        prop: 'tags',
        label: '标签',
        minWidth: 200,
        useSlot: true,
        slotName: 'tags'
      },
      {
        prop: 'applyTime',
        label: '投递时间',
        minWidth: 160,
        sortable: true,
        formatter: (row: any) => {
          return formatApplyTime(row.applyTime)
        }
      },
      {
        prop: 'operation',
        label: '操作',
        width: 320,
        fixed: 'right',
        useSlot: true,
        slotName: 'operation'
      }
    ]
  })

  // 操作按钮显示控制
  const canArrangeInterview = (row: any) => {
    return row.status === 'pending' || row.status === 'viewed'
  }

  const canHire = (row: any) => {
    return row.status === 'finalPass'
  }

  // 获取数据
  const getData = async () => {
    loading.value = true
    try {
      const params: any = {
        page: pagination.value.current,
        size: pagination.value.size,
        keyword: searchForm.value.keyword,
        position: searchForm.value.position,
        status: activeTab.value
      }

      if (searchForm.value.dateRange) {
        params.startDate = searchForm.value.dateRange
      }

      const res = await fetchGetApplicationList(params)

      if (res) {
        data.value = res.applications || []
        pagination.value.total = res.pagination?.total || 0

        if (res.counts) {
          pendingCount.value = res.counts.pending || 0
          viewedCount.value = res.counts.viewed || 0
          interviewingCount.value = res.counts.interviewing || 0
          finalPassCount.value = res.counts.finalPass || 0
          hiredCount.value = res.counts.hired || 0
          archivedCount.value = res.counts.archived || 0
          rejectedCount.value = res.counts.rejected || 0
        }
      }
    } catch (error) {
      console.error('获取候选人列表失败:', error)
      ElMessage.error('获取候选人列表失败')
    } finally {
      loading.value = false
    }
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
      dateRange: ''
    }
    pagination.value.current = 1
    getData()
  }

  // 标签页切换
  const handleTabChange = (tabName: string | number) => {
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

  // 导出数据
  const handleExportCandidates = async () => {
    try {
      const params: any = {
        keyword: searchForm.value.keyword,
        position: searchForm.value.position,
        status: activeTab.value
      }

      if (searchForm.value.dateRange) {
        params.startDate = searchForm.value.dateRange
      }

      const res = await fetchExportApplications(params)

      const blob = new Blob([res as any], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `候选人列表_${new Date().getTime()}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)

      ElMessage.success('导出成功')
    } catch (error) {
      console.error('导出失败:', error)
      ElMessage.error('导出失败')
    }
  }

  // 查看详情
  const handleViewDetail = async (row: any) => {
    currentCandidate.value = row
    // 如果状态是待处理，自动标记为已查看
    if (row.status === 'pending') {
      try {
        await fetchUpdateApplicationStatus(row.id, 'viewed')
        row.status = 'viewed'
        getData()
      } catch (error) {
        console.error('更新状态失败:', error)
      }
    }
    detailDrawerVisible.value = true
  }

  // 安排面试
  const handleArrangeInterview = (row: any) => {
    currentCandidate.value = row
    interviewForm.value = {
      stage: '',
      time: '',
      data: ''
    }
    interviewDialogVisible.value = true
  }

  // 提交面试安排
  const submitInterviewArrange = async () => {
    if (!interviewForm.value.stage || !interviewForm.value.time) {
      ElMessage.warning('请填写面试阶段和时间')
      return
    }

    try {
      await fetchArrangeInterview(
        currentCandidate.value.id,
        interviewForm.value.stage,
        interviewForm.value.time,
        interviewForm.value.data
      )

      ElMessage.success('面试安排已保存')
      interviewDialogVisible.value = false
      getData()
    } catch (error) {
      console.error('安排面试失败:', error)
      ElMessage.error('安排面试失败')
    }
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
  const submitEvaluation = async () => {
    if (!evaluationForm.value.comment) {
      ElMessage.warning('请填写面试评价')
      return
    }

    if (evaluationForm.value.passed === undefined) {
      ElMessage.warning('请选择是否通过')
      return
    }

    try {
      await fetchSubmitEvaluation(
        currentCandidate.value.id,
        evaluationForm.value.comment,
        evaluationForm.value.passed
      )

      ElMessage.success('评价提交成功')
      evaluationDialogVisible.value = false
      getData()
    } catch (error) {
      console.error('提交评价失败:', error)
      ElMessage.error('提交评价失败')
    }
  }

  // 录用
  const handleHire = (row: any) => {
    ElMessageBox.confirm(`确定要录用候选人"${row.applicant_name}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
      .then(async () => {
        try {
          await fetchHireCandidate(row.id)
          ElMessage.success('录用成功')
          getData()
        } catch (error: any) {}
      })
      .catch(() => {})
  }

  // 推进阶段（面试通过后再安排下一轮）
  const handleArrangeNextRound = (row: any) => {
    currentCandidate.value = row
    interviewForm.value = {
      data: ''
    }
    interviewDialogVisible.value = true
  }

  // 淘汰（归档）
  const submitReject = async () => {
    if (!rejectForm.value.reason || rejectForm.value.reason.trim() === '') {
      ElMessage.warning('请填写淘汰原因')
      return
    }

    try {
      await fetchRejectCandidate(currentCandidate.value.id, rejectForm.value.reason)
      ElMessage.success('已归档')
      rejectDialogVisible.value = false
      getData()
    } catch (error) {
      console.error('淘汰失败:', error)
      ElMessage.error('淘汰失败')
    }
  }

  const handleArchive = (row: any) => {
    currentCandidate.value = row
    rejectForm.value = {
      reason: ''
    }
    rejectDialogVisible.value = true
  }

  // 添加标签
  const handleAddTag = (row: any) => {
    ElMessageBox.prompt('请输入标签名称', '添加标签', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '标签不能为空'
    })
      .then(async ({ value }) => {
        try {
          await fetchAddTag(row.id, value)
          if (!row.tags_list) row.tags_list = []
          if (!row.tags_list.includes(value)) {
            row.tags_list.push(value)
            ElMessage.success('标签添加成功')
          } else {
            ElMessage.warning('标签已存在')
          }
        } catch (error) {
          console.error('添加标签失败:', error)
          ElMessage.error('添加标签失败')
        }
      })
      .catch(() => {})
  }

  // 移除标签
  const handleRemoveTag = async (row: any, tag: string) => {
    try {
      await fetchRemoveTag(row.id, tag)
      row.tags_list = row.tags_list.filter((t: string) => t !== tag)
      ElMessage.success('标签已移除')
    } catch (error) {
      console.error('移除标签失败:', error)
      ElMessage.error('移除标签失败')
    }
  }

  // 下载简历
  const downloadResume = () => {
    if (currentCandidate.value?.resume_url) {
      const link = document.createElement('a')
      link.href = currentCandidate.value.resume_url
      link.download = `${currentCandidate.value.applicant_name}_简历`
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      ElMessage.success('开始下载简历')
    }
  }

  // 跳转到聊天页面
  const handleGoToChat = (row: any) => {
    // 将目标用户信息存储到 sessionStorage
    sessionStorage.setItem(
      'chatTargetUser',
      JSON.stringify({
        id: row.applicant_id,
        username: row.applicant_name,
        realname: row.applicant_name,
        avatar: row.applicant_avatar || '',
        account: 'user',
        online: row.is_online || false
      })
    )

    // 添加跳转标记
    sessionStorage.setItem('from_candidate_page', 'true')

    // 关闭详情抽屉
    detailDrawerVisible.value = false

    // 跳转到聊天页面
    router.push({ name: 'Chat' })
    ElMessage.success('已跳转到聊天页面')
  }

  // 初始化
  onMounted(() => {
    getData()
  })
</script>

<style scoped lang="scss">
  .candidate-process-page {
    padding: 20px;

    .candidate-card {
      display: flex;
      flex-direction: column;
      flex: 1;
      overflow: hidden;
      margin-top: 12px;

      :deep(.el-card__body) {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        padding: 0;
      }
    }

    .card-header-wrapper {
      flex-shrink: 0;
      padding: 16px 16px 0;
    }

    .card-tabs {
      margin-top: 12px;
    }

    .table-wrapper {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      min-height: 0;
      padding: 16px;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: var(--el-border-color);
        border-radius: 3px;

        &:hover {
          background: var(--el-border-color-darker);
        }
      }
    }

    .pending-tab {
      color: var(--el-color-warning);
      font-weight: 600;
    }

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
      .stage-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;

        h4 {
          margin: 0;
          font-size: 14px;
          color: var(--el-text-color-primary);
          font-weight: 600;
        }
      }

      .stage-time {
        display: flex;
        align-items: center;
        margin-bottom: 8px;
        font-size: 13px;
        color: var(--el-text-color-secondary);

        .mr-1 {
          margin-right: 4px;
        }
      }

      .stage-detail {
        padding: 12px;
        background: var(--el-fill-color-light);
        border-radius: 4px;

        p {
          margin: 0;
          font-size: 13px;
          color: var(--el-text-color-regular);
          line-height: 1.6;
        }
      }

      .stage-feedback {
        margin-top: 8px;
        padding: 8px 12px;
        background: var(--el-color-primary-light-9);
        border-left: 3px solid var(--el-color-primary);
        border-radius: 4px;
        font-size: 13px;
        color: var(--el-text-color-regular);
        line-height: 1.6;

        strong {
          color: var(--el-color-primary);
          font-weight: 600;
        }
      }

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

    .form-content {
      padding: 10px 0;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
    }

    .pagination-wrapper {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      padding: 12px 16px;
      border-top: 1px solid var(--el-border-color-lighter);
      background: var(--el-bg-color);
    }

    .resume-content {
      padding: 16px;
      background: var(--el-fill-color-light);
      border-radius: 4px;
      line-height: 1.8;
      color: var(--el-text-color-regular);
    }

    .resume-viewer {
      min-height: 400px;

      .pdf-viewer {
        width: 100%;
        height: 600px;

        .resume-frame {
          width: 100%;
          height: 100%;
          border: none;
        }
      }

      .image-viewer {
        text-align: center;

        .resume-image {
          max-width: 100%;
          max-height: 600px;
          object-fit: contain;
        }
      }

      .word-viewer {
        .word-content {
          padding: 16px;
          background: var(--el-fill-color-light);
          border-radius: 4px;
          line-height: 1.8;
          color: var(--el-text-color-regular);
          white-space: pre-wrap;
          word-wrap: break-word;
        }
      }

      .file-preview {
        text-align: center;
        padding: 40px 0;
      }
    }
  }
</style>
