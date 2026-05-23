<template>
  <div class="job-history-page art-full-height">
    <!-- 搜索栏 -->
    <ArtSearchBar
      ref="searchBarRef"
      v-model="searchForm"
      :items="formItems"
      :is-expand="true"
      :show-expand="true"
      @search="handleSearch"
      @reset="handleReset"
    />

    <ElCard class="art-table-card job-list-card">
      <!-- 标签页切换 -->
      <ElTabs v-model="activeTab" @tab-change="handleTabChange" class="mb-4">
        <ElTabPane name="favorite">
          <template #label>
            <span class="tab-label">
              <ArtSvgIcon icon="ri:heart-fill" class="mr-1" />
              收藏岗位
            </span>
          </template>
        </ElTabPane>
        <ElTabPane name="history">
          <template #label>
            <span class="tab-label">
              <ArtSvgIcon icon="ri:history-line" class="mr-1" />
              浏览历史
            </span>
          </template>
        </ElTabPane>
      </ElTabs>

      <!-- 岗位列表 -->
      <div v-loading="loading" class="job-list-wrapper">
        <div v-for="job in data" :key="job.id" class="job-card" @click="handleViewDetail(job)">
          <div class="job-card-left">
            <!-- 岗位标题和薪资 -->
            <div class="job-header">
              <h3 class="job-title">
                {{ job.title }}
                <span v-if="job.urgency === 'high' || job.urgency === 'urgent'" class="urgent-tag">
                  急聘
                </span>
              </h3>
              <span class="job-salary">{{ job.salary }}</span>
            </div>

            <!-- 经验学历标签 -->
            <div class="job-tags">
              <ElTag size="small" effect="plain">{{ job.experience }}</ElTag>
              <ElTag size="small" effect="plain">{{ job.education }}</ElTag>
            </div>

            <!-- 公司信息 -->
            <div class="company-info">
              <div class="company-name">
                {{ job.company }}
              </div>
              <div class="company-details">
                <span>{{ job.industry }}</span>
                <span v-if="job.companySize">·</span>
                <span>{{ job.companySize }}</span>
              </div>
            </div>
          </div>

          <!-- 右侧操作按钮 -->
          <div class="job-card-right">
            <ElButton
              v-if="activeTab === 'favorite'"
              type="danger"
              icon="ri:heart-fill"
              size="small"
              @click.stop="handleUnfavorite(job)"
              v-ripple
            >
              取消收藏
            </ElButton>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <ElEmpty
        v-if="!loading && data.length === 0"
        :description="activeTab === 'favorite' ? '暂无收藏的岗位' : '暂无浏览历史'"
        class="mt-10"
      >
        <ElButton type="primary" @click="handleReset">
          {{ activeTab === 'favorite' ? '去浏览岗位' : '重置筛选条件' }}
        </ElButton>
      </ElEmpty>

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
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onActivated, onUnmounted } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    ElTag,
    ElButton,
    ElEmpty,
    ElPagination,
    ElMessage,
    ElTabs,
    ElTabPane
  } from 'element-plus'
  import { useTable } from '@/hooks/core/useTable'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import {
    fetchGetFavoriteJobs,
    fetchGetViewHistory,
    fetchUnfavoriteJob,
    fetchGetIndustryFlat,
    fetchGetEducationOptions,
    fetchGetExperienceOptions,
    type JobItem
  } from '@/api/job'

  defineOptions({ name: 'JobHistory' })

  const router = useRouter()
  const searchBarRef = ref()

  // 当前标签页
  const activeTab = ref('favorite')

  // 总数
  const favoriteTotal = ref(0)
  const historyTotal = ref(0)

  // 搜索表单
  const searchForm = ref({
    work: '',
    city: '',
    industry: '',
    education: '',
    experience: '',
    salaryMin: undefined as number | undefined,
    salaryMax: undefined as number | undefined,
    companySize: '',
    jobType: ''
  })

  const industryOptions = ref<any[]>([])
  const educationOptions = ref<any[]>([])
  const experienceOptions = ref<any[]>([])
  const companySizeOptions = ref([
    { label: '不限', value: '' },
    { label: '0-20人', value: '0-20' },
    { label: '20-99人', value: '20-99' },
    { label: '100-499人', value: '100-499' },
    { label: '500-999人', value: '500-999' },
    { label: '1000人以上', value: '1000+' }
  ])

  const jobTypeOptions = ref([
    { label: '全职', value: 'full-time' },
    { label: '兼职', value: 'part-time' },
    { label: '实习', value: 'internship' },
    { label: '远程', value: 'remote' }
  ])

  // 表单配置
  const formItems = computed(() => [
    {
      label: '岗位名称',
      key: 'work',
      type: 'input',
      placeholder: '请输入岗位名称',
      clearable: true
    },
    {
      label: '工作城市',
      key: 'city',
      type: 'input',
      placeholder: '请输入工作城市',
      clearable: true
    },
    {
      label: '岗位行业',
      key: 'industry',
      type: 'cascader',
      props: {
        placeholder: '请选择行业',
        options: industryOptions.value,
        clearable: true,
        props: {
          value: 'code',
          label: 'name',
          children: 'children',
          emitPath: false
        }
      }
    },
    {
      label: '学历要求',
      key: 'education',
      type: 'select',
      props: {
        placeholder: '请选择学历',
        options: educationOptions.value,
        clearable: true
      }
    },
    {
      label: '工作经验',
      key: 'experience',
      type: 'select',
      props: {
        placeholder: '请选择经验',
        options: experienceOptions.value,
        clearable: true
      }
    },
    {
      label: '薪资下限',
      key: 'salaryMin',
      type: 'number',
      props: {
        placeholder: '最低（K）',
        min: 0,
        controls: false,
        style: 'width: 100%'
      }
    },
    {
      label: '公司规模',
      key: 'companySize',
      type: 'select',
      props: {
        placeholder: '请选择公司规模',
        options: companySizeOptions.value,
        clearable: true
      }
    },
    {
      label: '工作性质',
      key: 'jobType',
      type: 'select',
      props: {
        placeholder: '请选择工作性质',
        options: jobTypeOptions.value,
        clearable: true
      }
    }
  ])

  // 显示数据类型
  interface JobHistoryItem {
    id: number
    title: string
    company: string
    companyId: number
    companySize: string
    industry: string
    city: string
    education: string
    experience: string
    salaryMin: number
    salaryMax: number
    salaryBonus: number
    salary: string
    jobType: string
    headcount: number
    tags: string[]
    staff: string
    staffId: number
    status: string
    urgency: string
    publishTime: string
    viewTime?: string
  }

  // API 函数映射
  const apiFnMap = {
    favorite: fetchGetFavoriteJobs,
    history: fetchGetViewHistory
  }

  // 调用后端API获取数据
  const fetchJobHistory = async (params: any) => {
    try {
      const apiFn = apiFnMap[activeTab.value as keyof typeof apiFnMap]
      const response = await apiFn(params)
      const jobList = (response.jobs || []).map((job: JobItem) => ({
        id: job.id,
        title: job.title,
        company: job.company,
        companyId: job.companyId,
        companySize: job.companySize,
        industry: job.industry,
        city: job.city,
        education: job.education,
        experience: job.experience,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryBonus: job.salaryBonus,
        salary: job.salary,
        jobType: job.jobType,
        headcount: job.headcount,
        tags: job.tags || [],
        staff: job.staff,
        staffId: job.staffId,
        status: job.status,
        urgency: job.urgency,
        publishTime: job.publishTime,
        viewTime: job.viewTime || ''
      }))

      // 更新总数
      if (activeTab.value === 'favorite') {
        favoriteTotal.value = response.pagination?.total_items || 0
      } else {
        historyTotal.value = response.pagination?.total_items || 0
      }

      return {
        list: jobList,
        total: response.pagination?.total_items || 0
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      return {
        list: [],
        total: 0
      }
    }
  }

  const {
    data,
    loading,
    pagination,
    getData,
    handleSizeChange,
    handleCurrentChange,
    replaceSearchParams
  } = useTable({
    core: {
      apiFn: fetchJobHistory,
      apiParams: {
        page: 1,
        size: 10
      }
    }
  })

  // 标签页切换
  const handleTabChange = (tabName: string) => {
    activeTab.value = tabName
    getData()
  }

  // 搜索处理
  const handleSearch = async (params: any) => {
    await searchBarRef.value?.validate()
    Object.assign(searchForm.value, params)

    const filteredParams: Record<string, any> = {}
    Object.keys(params).forEach((key) => {
      const value = params[key]
      if (value !== '' && value !== undefined && value !== null) {
        filteredParams[key] = value
      }
    })

    replaceSearchParams(filteredParams)
    getData()
  }

  const handleReset = () => {
    searchForm.value = {
      work: '',
      city: '',
      industry: '',
      education: '',
      experience: '',
      salaryMin: undefined,
      salaryMax: undefined,
      companySize: '',
      jobType: ''
    }
    getData()
  }

  // 查看详情
  const handleViewDetail = (row: JobHistoryItem) => {
    router.push({
      path: '/job/detail',
      query: { id: String(row.id) }
    })
  }

  // 联系招聘者
  const handleApply = (row: JobHistoryItem) => {
    sessionStorage.setItem(
      'chatTargetUser',
      JSON.stringify({
        id: row.staffId,
        username: row.staff,
        avatar: '',
        account: 'employer',
        online: true
      })
    )
    sessionStorage.setItem('from_job_page', 'true')
    router.push({ name: 'Chat' })
    ElMessage.success('已跳转到聊天页面')
  }

  // 取消收藏
  const handleUnfavorite = async (row: JobHistoryItem) => {
    try {
      await fetchUnfavoriteJob(row.id)
      ElMessage.success('已取消收藏')
      getData()
    } catch (error) {
      console.error('取消收藏失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }

  // 加载行业选项
  const loadIndustryOptions = async () => {
    try {
      const data = await fetchGetIndustryFlat()
      const processTreeData = (nodes: any[]): any[] => {
        return nodes.map((node) => ({
          ...node,
          children: node.children && node.children.length > 0 ? processTreeData(node.children) : []
        }))
      }

      if (Array.isArray(data)) {
        industryOptions.value = processTreeData(data)
      } else {
        industryOptions.value = []
      }
    } catch (error) {
      console.error('加载行业选项失败:', error)
    }
  }

  // 加载学历选项
  const loadEducationOptions = async () => {
    try {
      const data = await fetchGetEducationOptions()
      if (Array.isArray(data)) {
        educationOptions.value = data.map((item: string) => ({
          label: item,
          value: item
        }))
      }
    } catch (error) {
      console.error('加载学历选项失败:', error)
    }
  }

  // 加载经验选项
  const loadExperienceOptions = async () => {
    try {
      const data = await fetchGetExperienceOptions()
      if (Array.isArray(data)) {
        experienceOptions.value = data.map((item: string) => ({
          label: item,
          value: item
        }))
      }
    } catch (error) {
      console.error('加载经验选项失败:', error)
    }
  }

  // 组件挂载时加载选项
  onMounted(async () => {
    await Promise.all([loadIndustryOptions(), loadEducationOptions(), loadExperienceOptions()])
  })

  // 页面激活时刷新数据
  onActivated(() => {
    getData()
  })

  // 页面卸载时清空 sessionStorage
  onUnmounted(() => {
    sessionStorage.removeItem('chatTargetUser')
    sessionStorage.removeItem('from_job_page')
  })
</script>

<style scoped lang="scss">
  .job-history-page {
    background-color: var(--el-bg-color-page);

    :deep(.el-tabs__header) {
      margin-bottom: 0;
      border-bottom: none;
      padding-left: 16px;
    }

    :deep(.el-tabs__nav-wrap) {
      padding-left: 8px;
    }

    :deep(.el-tabs__content) {
      padding-top: 16px;
    }

    .tab-label {
      display: flex;
      align-items: center;
      font-size: 15px;
    }

    .job-list-card {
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

    .job-list-wrapper {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      min-height: 0;
      padding: 16px;

      .job-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        margin-bottom: 12px;
        background: var(--el-bg-color);
        border: 1px solid var(--el-border-color-lighter);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: var(--el-color-primary-light-7);
          transform: translateY(-2px);
        }

        .job-card-left {
          flex: 1;

          .job-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 12px;

            .job-title {
              margin: 0;
              font-size: 18px;
              font-weight: 600;
              color: var(--el-text-color-primary);

              .urgent-tag {
                display: inline-block;
                padding: 2px 8px;
                margin-left: 8px;
                font-size: 12px;
                font-weight: normal;
                color: #fff;
                background: #ff6b35;
                border-radius: 4px;
              }
            }

            .job-salary {
              font-size: 18px;
              font-weight: 600;
              color: #ff6b35;
            }
          }

          .job-tags {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
          }

          .company-info {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            color: var(--el-text-color-regular);

            .company-name {
              font-weight: 500;
            }

            .company-details {
              display: flex;
              gap: 4px;
              color: var(--el-text-color-secondary);
            }
          }
        }

        .job-card-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;

          .view-time {
            font-size: 12px;
            color: var(--el-text-color-secondary);
          }
        }
      }
    }

    .pagination-wrapper {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      padding: 16px;
      border-top: 1px solid var(--el-border-color-lighter);
      background: var(--el-bg-color);
    }
  }
</style>
