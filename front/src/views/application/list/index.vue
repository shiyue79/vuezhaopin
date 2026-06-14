<template>
  <div class="application-list-page art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      ref="searchBarRef"
      v-model="searchForm"
      :items="formItems"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard class="art-table-card application-card">
      <!-- 表格头部 -->
      <div class="card-header-wrapper">
        <ArtTableHeader :loading="loading" @refresh="refreshData" :showColumnSetting="false">
          <template #left>
            <ElSpace wrap>
              <ElButton @click="handleRefresh" v-ripple>
                <ArtSvgIcon icon="ri:refresh-line" class="mr-1" />
                刷新数据
              </ElButton>
            </ElSpace>
          </template>
        </ArtTableHeader>

        <!-- 标签页切换 -->
        <ElTabs v-model="activeTab" @tab-change="handleTabChange" class="card-tabs">
          <ElTabPane name="all">
            <template #label>
              <span>全部投递 ({{ totalCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="viewed">
            <template #label>
              <span>被查看 ({{ viewedCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="interviewing">
            <template #label>
              <span>面试中 ({{ interviewCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="finalPass">
            <template #label>
              <span>面试通过 ({{ passedCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="hired">
            <template #label>
              <span>已录用 ({{ hiredCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="rejected">
            <template #label>
              <span>不合适 ({{ rejectedCount }})</span>
            </template>
          </ElTabPane>
          <ElTabPane name="archived">
            <template #label>
              <span>被淘汰 ({{ archivedCount }})</span>
            </template>
          </ElTabPane>
        </ElTabs>
      </div>

      <!-- 表格容器 -->
      <div class="table-wrapper">
        <!-- 表格 -->
        <ArtTable :loading="loading" :data="data" :columns="columns" :show-table-header="false">
          <!-- 岗位信息列 -->
          <template #jobInfo="{ row }">
            <div class="job-info">
              <div class="job-title">{{ row.job_title || row.position_name }}</div>
              <div class="company-name text-gray-500 text-sm">
                {{ row.company_name || row.applicant_name }}
              </div>
            </div>
          </template>

          <!-- 状态列 -->
          <template #status="{ row }">
            <ElTag :type="getStatusConfig(row.status).type" effect="light">
              {{ getStatusConfig(row.status).text }}
            </ElTag>
          </template>

          <!-- 投递时间列 -->
          <template #applyTime="{ row }">
            <div class="time-cell">
              <ArtSvgIcon icon="ri:time-line" class="mr-1" />
              {{ formatApplyTime(row.apply_time || row.applyTime) }}
            </div>
          </template>

          <!-- 进度列 -->
          <template #progress="{ row }">
            <div class="progress-cell">
              <template v-if="row.interview_stages && row.interview_stages.length > 0">
                <div class="stage-steps">
                  <ElSteps :active="getCurrentStageIndex(row)" direction="horizontal" simple>
                    <ElStep
                      v-for="(stage, index) in row.interview_stages"
                      :key="index"
                      :title="stage.stage_display || stage.name || '未命名'"
                      :status="getStageStatus(row.current_stage_index, index)"
                    />
                  </ElSteps>
                  <div class="stage-info">
                    <span class="current-stage">{{ getCurrentStageName(row) }}</span>
                  </div>
                </div>
              </template>
              <span v-else class="text-gray-400">暂无进度</span>
            </div>
          </template>

          <!-- 操作列 -->
          <template #operation="{ row }">
            <ElSpace wrap>
              <ElButton link type="primary" @click="handleViewDetail(row)">查看详情</ElButton>

              <!-- 已查看状态：可以进入聊天 -->
              <ElButton
                v-if="row.status === 'viewed'"
                link
                type="warning"
                @click="handleGoToChat(row)"
              >
                去沟通
              </ElButton>

              <!-- 面试邀请状态：默认接受，可拒绝 -->
              <template v-if="row.status === 'interviewing'">
                <ElButton link type="success" @click="handleGoToChat(row)"> 去沟通</ElButton>
                <ElButton link type="danger" @click="handleRejectInterview(row)">
                  拒绝面试
                </ElButton>
              </template>

              <!-- 已录用：可以拒绝录用 -->
              <template v-if="row.status === 'hired'">
                <ElButton link type="success" @click="handleGoToChat(row)"> 去沟通</ElButton>
                <ElButton link type="danger" @click="handleRejectOffer(row)"> 拒绝录用</ElButton>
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

    <!-- 投递详情对话框 -->
    <ElDialog
      v-model="detailDialogVisible"
      title="投递详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="currentApplication" class="detail-content">
        <!-- 基本信息 -->
        <ElDescriptions :column="2" border class="mb-4">
          <ElDescriptionsItem label="应聘岗位">
            {{ currentApplication.job_title || currentApplication.position_name }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="公司名称">
            {{ currentApplication.company_name }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="投递状态">
            <ElTag :type="getStatusConfig(currentApplication.status).type">
              {{ getStatusConfig(currentApplication.status).text }}
            </ElTag>
          </ElDescriptionsItem>
          <ElDescriptionsItem label="投递时间">
            {{ formatApplyTime(currentApplication.apply_time || currentApplication.applyTime) }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="期望薪资">
            {{ currentApplication.salary || '面议' }}
          </ElDescriptionsItem>
          <ElDescriptionsItem label="工作地点">
            {{ currentApplication.job_location }}
          </ElDescriptionsItem>
        </ElDescriptions>

        <!-- 面试流程时间线 -->
        <div class="progress-timeline">
          <h4 class="section-title">投递进度</h4>
          <div
            v-if="
              currentApplication.interview_stages && currentApplication.interview_stages.length > 0
            "
            class="interview-timeline"
          >
            <ElTimeline>
              <ElTimelineItem
                v-for="(stage, index) in currentApplication.interview_stages"
                :key="index"
                placement="top"
                :type="index <= (currentApplication.current_stage_index ?? -1) ? 'primary' : 'info'"
              >
                <div class="timeline-content">
                  <div class="stage-header">
                    <h4>{{ stage.stage_display || stage.name }}</h4>
                    <ElTag
                      v-if="index === currentApplication.current_stage_index"
                      type="primary"
                      size="small"
                    >
                      当前阶段
                    </ElTag>
                    <ElTag
                      v-else-if="index < (currentApplication.current_stage_index ?? -1)"
                      type="success"
                      size="small"
                    >
                      已完成
                    </ElTag>
                    <ElTag v-else type="info" size="small">未开始</ElTag>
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
          <ElEmpty v-else description="暂无进度记录" />
        </div>

        <!-- 面试信息（如果有） -->
        <div v-if="currentApplication.interview_info" class="interview-info mt-4">
          <h4 class="section-title">面试信息</h4>
          <ElDescriptions :column="2" border>
            <ElDescriptionsItem label="面试时间">
              {{ formatInterviewTime(currentApplication.interview_info.time) }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="面试地点">
              {{ currentApplication.interview_info.location }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="联系人">
              {{ currentApplication.interview_info.contact }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="联系电话">
              {{ currentApplication.interview_info.phone }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="面试备注" :span="2">
              {{ currentApplication.interview_info.remark || '无' }}
            </ElDescriptionsItem>
          </ElDescriptions>
        </div>

        <!-- 拒绝原因（如果不合适） -->
        <div
          v-if="currentApplication.status === 'rejected' && currentApplication.reject_reason"
          class="reject-reason mt-4"
        >
          <h4 class="section-title">不合适原因</h4>
          <ElAlert type="warning" :closable="false" show-icon>
            {{ currentApplication.reject_reason }}
          </ElAlert>
        </div>
      </div>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    ElTag,
    ElMessage,
    ElMessageBox,
    ElButton,
    ElSpace,
    ElTabs,
    ElTabPane,
    ElCard,
    ElDialog,
    ElDescriptions,
    ElDescriptionsItem,
    ElTimeline,
    ElTimelineItem,
    ElEmpty,
    ElAlert,
    ElSteps,
    ElStep,
    ElPagination
  } from 'element-plus'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import ArtTable from '@/components/core/tables/art-table/index.vue'
  import ArtTableHeader from '@/components/core/tables/art-table-header/index.vue'
  import ArtSvgIcon from '@/components/core/base/art-svg-icon/index.vue'
  import {
    fetchList,
    fetchRejectInterview,
    fetchRejectHired,
    type ApplicantApplicationItem
  } from '@/api/application'

  defineOptions({ name: 'ApplicationList' })

  const router = useRouter()
  const searchBarRef = ref()
  const activeTab = ref('all')

  // 搜索表单
  const searchForm = ref({
    keyword: '',
    status: '',
    dateRange: ''
  })

  // 表单配置
  const formItems = computed(() => [
    {
      label: '关键词',
      key: 'keyword',
      type: 'input',
      placeholder: '请输入岗位/公司名称',
      clearable: true
    },
    {
      label: '投递状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择状态',
        options: [
          { label: '已投递', value: 'pending' },
          { label: '被查看', value: 'viewed' },
          { label: '面试中', value: 'interviewing' },
          { label: '面试通过', value: 'finalPass' },
          { label: '不合适', value: 'rejected' },
          { label: '被淘汰', value: 'archived' }
        ],
        clearable: true
      }
    },
    {
      label: '投递时间',
      key: 'dateRange',
      type: 'date',
      props: {
        placeholder: '选择日期范围',
        valueFormat: 'YYYY-MM-DD',
        clearable: true
      }
    }
  ])

  // 数据状态
  const data = ref<ApplicantApplicationItem[]>([])
  const loading = ref(false)
  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  })

  // 各状态数量
  const totalCount = ref(0)
  const viewedCount = ref(0)
  const interviewCount = ref(0)
  const passedCount = ref(0)
  const hiredCount = ref(0)
  const rejectedCount = ref(0)
  const archivedCount = ref(0)

  // 对话框状态
  const detailDialogVisible = ref(false)
  const currentApplication = ref<ApplicantApplicationItem | null>(null)

  // 状态配置
  const STATUS_CONFIG: Record<string, { type: any; text: string }> = {
    pending: { type: 'warning', text: '待处理' },
    viewed: { type: 'info', text: '已查看' },
    interviewing: { type: 'primary', text: '面试中' },
    finalPass: { type: 'success', text: '面试通过' },
    hired: { type: 'success', text: '已录用' },
    archived: { type: 'info', text: '淘汰' },
    rejected: { type: 'info', text: '已拒绝' }
  }
  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { type: 'info', text: '未知' }
  }

  // 获取当前阶段索引
  const getCurrentStageIndex = (row: any) => {
    if (row.current_stage_index === undefined || row.current_stage_index === null) {
      return 0
    }
    return row.current_stage_index + 1
  }

  // 获取当前阶段名称
  const getCurrentStageName = (row: any) => {
    if (!row.interview_stages || row.interview_stages.length === 0) return '未开始'

    const currentIndex = row.current_stage_index ?? 0
    if (currentIndex < 0 || currentIndex >= row.interview_stages.length) {
      return '未开始'
    }

    const stage = row.interview_stages[currentIndex]
    if (!stage) return '未开始'

    return stage.stage_display || stage.name || '未开始'
  }

  // 获取阶段状态
  const getStageStatus = (currentIndex: number | undefined, index: number) => {
    if (currentIndex === undefined || currentIndex < 0) return 'wait'
    if (index < currentIndex) return 'finish'
    if (index === currentIndex) return 'process'
    return 'wait'
  }

  // 格式化投递时间
  const formatApplyTime = (time: string) => {
    if (!time) return ''
    return time.replace('T', ' ').substring(0, 19)
  }

  // 格式化时间显示
  const formatTime = (time: string) => {
    if (!time) return ''
    return time.replace('T', ' ').substring(0, 16)
  }

  // 格式化面试时间
  const formatInterviewTime = (time: string) => {
    if (!time) return ''
    return time.replace('T', ' ').substring(0, 16)
  }

  // 表格列配置
  const columns = computed(() => [
    {
      prop: 'jobInfo',
      label: '岗位信息',
      minWidth: 200,
      useSlot: true,
      slotName: 'jobInfo'
    },
    {
      prop: 'status',
      label: '投递状态',
      minWidth: 100,
      useSlot: true,
      slotName: 'status'
    },
    {
      prop: 'applyTime',
      label: '投递时间',
      minWidth: 160,
      sortable: true,
      useSlot: true,
      slotName: 'applyTime'
    },
    {
      prop: 'progress',
      label: '投递进度',
      minWidth: 300,
      useSlot: true,
      slotName: 'progress'
    },
    {
      prop: 'operation',
      label: '操作',
      width: 280,
      fixed: 'right',
      useSlot: true,
      slotName: 'operation'
    }
  ])

  // 获取数据
  const getData = async () => {
    loading.value = true
    try {
      const params: any = {
        page: pagination.value.current,
        size: pagination.value.size,
        keyword: searchForm.value.keyword,
        status: activeTab.value === 'all' ? '' : activeTab.value
      }

      if (searchForm.value.dateRange) {
        params.startDate = searchForm.value.dateRange
      }

      const res = await fetchList(params)

      if (res) {
        data.value = res.applications || []
        pagination.value.total = res.pagination?.total || 0

        if (res.counts) {
          totalCount.value = res.counts.totalCount || 0
          viewedCount.value = res.counts.viewed || 0
          interviewCount.value = res.counts.interviewing || 0
          passedCount.value = res.counts.finalPass || 0
          hiredCount.value = res.counts.hired || 0
          rejectedCount.value = res.counts.rejected || 0
          archivedCount.value = res.counts.archived || 0
        }
      }
    } catch (error) {
      console.error('获取投递列表失败:', error)
      ElMessage.error('获取投递列表失败')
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

  // 查看详情
  const handleViewDetail = (row: ApplicantApplicationItem) => {
    currentApplication.value = row
    detailDialogVisible.value = true
  }

  // 跳转到聊天页面
  const handleGoToChat = (row: ApplicantApplicationItem) => {
    // 将目标用户信息存储到 sessionStorage
    sessionStorage.setItem(
      'chatTargetUser',
      JSON.stringify({
        id: row.staffId,
        username: row.manager_name,
        avatar: '',
        account: 'admin',
        online: false
      })
    )

    // 添加跳转标记
    sessionStorage.setItem('from_application_page', 'true')

    // 跳转到聊天页面
    router.push({ name: 'Chat' })
    ElMessage.success('已跳转到聊天页面')
  }

  // 拒绝面试
  const handleRejectInterview = (row: ApplicantApplicationItem) => {
    ElMessageBox.confirm(`确定要拒绝"${row.company_name}"的面试邀请吗？`, '确认拒绝', {
      confirmButtonText: '确定拒绝',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        try {
          await fetchRejectInterview(row.id)

          ElMessage.success('已拒绝面试邀请')
          getData()
        } catch (error) {
          console.error('拒绝面试失败:', error)
          ElMessage.error('拒绝面试失败')
        }
      })
      .catch(() => {})
  }

  // 拒绝录用
  const handleRejectOffer = (row: ApplicantApplicationItem) => {
    ElMessageBox.confirm(`确定要拒绝"${row.company_name}"的录用通知吗？`, '确认拒绝', {
      confirmButtonText: '确定拒绝',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        try {
          await fetchRejectHired(row.id)

          ElMessage.success('已拒绝录用')
          getData()
        } catch (error) {
          console.error('拒绝录用失败:', error)
          ElMessage.error('拒绝录用失败')
        }
      })
      .catch(() => {})
  }
  // 刷新数据
  const handleRefresh = () => {
    getData()
  }

  // 初始化
  onMounted(() => {
    getData()
  })
</script>

<style scoped lang="scss">
  .application-list-page {
    padding: 20px;

    .application-card {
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

    .pagination-wrapper {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      padding: 12px 16px;
      border-top: 1px solid var(--el-border-color-lighter);
      background: var(--el-bg-color);
    }

    .job-info {
      .job-title {
        font-weight: 500;
        color: var(--el-text-color-primary);
        margin-bottom: 4px;
      }

      .company-name {
        font-size: 12px;
      }
    }

    .time-cell {
      display: flex;
      align-items: center;
      color: var(--el-text-color-regular);
    }

    .progress-cell {
      max-height: 200px;
      overflow-y: auto;

      .stage-steps {
        .stage-info {
          margin-top: 8px;
          font-size: 12px;
          color: var(--el-text-color-secondary);

          .current-stage {
            font-weight: 500;
            color: var(--el-color-primary);
          }
        }
      }
    }

    .detail-content {
      .section-title {
        margin: 20px 0 12px;
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        border-bottom: 2px solid var(--el-color-primary);
        padding-bottom: 8px;
      }

      .progress-timeline {
        max-height: 300px;
        overflow-y: auto;

        .interview-timeline {
          .timeline-content {
            .stage-header {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 8px;

              h4 {
                margin: 0;
                font-size: 14px;
                font-weight: 500;
                color: var(--el-text-color-primary);
              }
            }

            .stage-time {
              display: flex;
              align-items: center;
              font-size: 12px;
              color: var(--el-text-color-secondary);
              margin-bottom: 8px;
            }

            .stage-detail {
              font-size: 13px;
              color: var(--el-text-color-regular);
              line-height: 1.6;
              padding: 8px;
              background: var(--el-fill-color-light);
              border-radius: 4px;
              margin-bottom: 8px;

              p {
                margin: 0;
              }
            }

            .stage-feedback {
              font-size: 13px;
              color: var(--el-text-color-regular);
              padding: 8px;
              background: var(--el-color-primary-light-9);
              border-left: 3px solid var(--el-color-primary);
              border-radius: 4px;

              strong {
                color: var(--el-color-primary);
              }
            }
          }
        }
      }

      .interview-info,
      .reject-reason {
        padding-top: 16px;
      }
    }

    .form-content {
      padding: 10px 0;
    }

    .pagination-wrapper {
      display: flex;
      justify-content: center;
      padding: 20px 0 0;
      margin-top: 16px;
      border-top: 1px solid var(--el-border-color-lighter);
    }
  }
</style>
