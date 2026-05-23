<template>
  <div class="position-manage-page art-full-height">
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
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton @click="handleCreateJob" v-ripple>
              <ArtSvgIcon icon="ri:add-line" class="mr-1" />
              发布岗位
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ref, h, computed, onMounted, onActivated } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElTag, ElMessageBox, ElMessage, ElButton, ElSpace } from 'element-plus'
  import { useTable } from '@/hooks/core/useTable'
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import {
    fetchGetPositionList,
    fetchGetIndustryFlat,
    fetchToggleJobStatus,
    fetchToggleCloseStatus,
    fetchDeleteJob
  } from '@/api/job'

  defineOptions({ name: 'PositionManage' })

  const router = useRouter()
  const searchBarRef = ref()

  // 岗位状态配置
  const JOB_STATUS_CONFIG = {
    active: { type: 'success' as const, text: '招聘中' },
    paused: { type: 'warning' as const, text: '已暂停' },
    closed: { type: 'info' as const, text: '已关闭' },
    urgent: { type: 'danger' as const, text: '紧急' }
  } as const

  // 紧急程度配置
  const URGENCY_CONFIG = {
    low: { type: 'info' as const, text: '普通', color: '#909399' },
    medium: { type: '' as const, text: '一般', color: '#409EFF' },
    high: { type: 'warning' as const, text: '紧急', color: '#E6A23C' },
    urgent: { type: 'danger' as const, text: '非常紧急', color: '#F56C6C' }
  } as const

  /**
   * 获取岗位状态配置
   */
  const getJobStatusConfig = (status: string) => {
    return (
      JOB_STATUS_CONFIG[status as keyof typeof JOB_STATUS_CONFIG] || {
        type: 'info' as const,
        text: '未知'
      }
    )
  }

  /**
   * 获取紧急程度配置
   */
  const getUrgencyConfig = (urgency: string) => {
    return (
      URGENCY_CONFIG[urgency as keyof typeof URGENCY_CONFIG] || {
        type: 'info' as const,
        text: '未知',
        color: '#909399'
      }
    )
  }

  // 搜索表单
  const searchForm = ref({
    jobName: '',
    industry: '',
    industryPath: [], // 用于级联选择器
    status: '',
    location: ''
  })

  const industryOptions = ref<any[]>([])

  // 状态选项
  const statusOptions = ref([
    { label: '招聘中', value: 'active' },
    { label: '已暂停', value: 'paused' },
    { label: '已关闭', value: 'closed' }
  ])

  // 表单配置
  const formItems = computed(() => [
    {
      label: '岗位名称',
      key: 'jobName',
      type: 'input',
      placeholder: '请输入岗位名称',
      clearable: true
    },
    {
      label: '岗位行业',
      key: 'industryPath',
      type: 'cascader',
      props: {
        placeholder: '请选择行业',
        options: industryOptions.value,
        clearable: true,
        props: {
          value: 'code',
          label: 'name',
          children: 'children',
          emitPath: false // 只返回最后一级的值
        }
      }
    },
    {
      label: '工作状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择状态',
        options: statusOptions.value,
        clearable: true
      }
    },
    {
      label: '工作地点',
      key: 'location',
      type: 'input',
      placeholder: '请输入工作地点',
      clearable: true
    }
  ])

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
      } else {
        console.warn('行业数据格式不正确，期望数组格式:', data)
        industryOptions.value = []
      }
    } catch (error) {
      console.error('加载行业选项失败:', error)
      ElMessage.error('加载行业选项失败')
    }
  }

  // 岗位数据类型
  interface JobItem {
    id: number
    jobName: string
    industry: string
    salaryRange: string
    location: string
    headcount: number
    urgency: string
    status: string
    views: number
    applications: number
    favorites: number
    candidates: number
    publishDate: string
    description: string
  }

  // 调用后端API获取岗位列表
  const fetchJobList = async (params: any) => {
    try {
      const response = await fetchGetPositionList(params)
      const jobList = (response.jobs || []).map((job: any) => ({
        id: job.id,
        jobName: job.name || job.jobName,
        industry: job.industry,
        salaryRange: job.salaryRange || `${job.salaryMin}-${job.salaryMax}K`,
        location: job.city,
        headcount: job.num,
        urgency: job.urgency,
        status: job.status,
        views: job.views || 0,
        applications: job.applications || 0,
        favorites: job.favorites || 0,
        candidates: job.candidates || 0,
        publishDate: job.time,
        description: job.content
      }))

      return {
        list: jobList,
        total: response.pagination?.total_items || 0
      }
    } catch (error) {
      console.error('获取岗位列表失败:', error)
      return {
        list: [],
        total: 0
      }
    }
  }

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    core: {
      apiFn: fetchJobList,
      apiParams: {
        current: 1,
        size: 10,
        ...searchForm.value
      },
      columnsFactory: () => [
        { type: 'selection' },
        { type: 'index', width: 60, label: '序号' },
        {
          prop: 'jobName',
          label: '岗位名称',
          width: 180,
          formatter: (row: JobItem) => {
            return h('div', { class: 'flex flex-col' }, [
              h('p', { class: 'font-medium' }, row.jobName),
              h('p', { class: 'text-xs text-g-500 mt-1' }, row.industry)
            ])
          }
        },
        {
          prop: 'salaryRange',
          label: '薪资范围',
          width: 120,
          formatter: (row: JobItem) => {
            return h('span', { class: 'text-theme font-medium' }, row.salaryRange)
          }
        },
        { prop: 'location', label: '工作地点', width: 100 },
        { prop: 'headcount', label: '招聘人数', width: 100 },
        {
          prop: 'urgency',
          label: '紧急程度',
          width: 100,
          formatter: (row: JobItem) => {
            const config = getUrgencyConfig(row.urgency)
            return h('span', { style: `color: ${config.color}` }, config.text)
          }
        },
        {
          prop: 'status',
          label: '状态',
          width: 100,
          formatter: (row: JobItem) => {
            const statusConfig = getJobStatusConfig(row.status)
            return h(ElTag, { type: statusConfig.type }, () => statusConfig.text)
          }
        },
        {
          prop: 'stats',
          label: '数据统计',
          width: 200,
          formatter: (row: JobItem) => {
            return h('div', { class: 'flex flex-col gap-1 text-xs' }, [
              h('div', { class: 'flex justify-between' }, [
                h('span', { class: 'text-g-500' }, '浏览:'),
                h('span', { class: 'font-medium' }, row.views)
              ]),
              h('div', { class: 'flex justify-between' }, [
                h('span', { class: 'text-g-500' }, '投递:'),
                h('span', { class: 'font-medium text-theme' }, row.applications)
              ]),
              h('div', { class: 'flex justify-between' }, [
                h('span', { class: 'text-g-500' }, '收藏:'),
                h('span', { class: 'font-medium' }, row.favorites)
              ])
            ])
          }
        },
        {
          prop: 'candidates',
          label: '优质候选人',
          width: 120,
          formatter: (row: JobItem) => {
            return h('span', { class: 'text-success font-medium' }, row.candidates)
          }
        },
        {
          prop: 'publishDate',
          label: '发布日期',
          width: 120
        },
        {
          prop: 'operation',
          label: '操作',
          width: 250,
          fixed: 'right',
          formatter: (row: JobItem) =>
            h('div', { class: 'flex gap-2' }, [
              h(ArtButtonTable, {
                type: 'edit',
                onClick: () => handleEditJob(row)
              }),
              row.status !== 'closed'
                ? h(
                    ElButton,
                    {
                      type: row.status === 'active' ? 'warning' : 'success',
                      size: 'small',
                      text: true,
                      onClick: () => toggleJobStatus(row)
                    },
                    () => (row.status === 'active' ? '暂停' : '上线')
                  )
                : h('span', { class: 'text-g-400 text-sm' }, '-'),
              h(
                ElButton,
                {
                  type: row.status === 'closed' ? 'success' : 'danger',
                  size: 'small',
                  text: true,
                  onClick: () => toggleCloseStatus(row)
                },
                () => (row.status === 'closed' ? '重新打开' : '关闭')
              ),
              h(ArtButtonTable, {
                type: 'delete',
                onClick: () => deleteJob(row)
              })
            ])
        }
      ]
    }
  })

  // 搜索处理
  const handleSearch = async (params: any) => {
    await searchBarRef.value?.validate()
    Object.assign(searchForm.value, params)
    getData()
  }

  const handleReset = () => {
    resetSearchParams()
  }

  // 发布岗位
  const handleCreateJob = () => {
    router.push('/manage/publish')
  }

  // 编辑岗位
  const handleEditJob = (row: JobItem) => {
    router.push({
      path: '/manage/publish',
      query: { id: String(row.id) }
    })
  }

  // 切换岗位状态（上线/暂停）
  const toggleJobStatus = async (row: JobItem) => {
    const action = row.status === 'active' ? '暂停' : '重新上线'
    const newStatus = row.status === 'active' ? 'paused' : 'active'

    try {
      await ElMessageBox.confirm(`确定要${action}该岗位吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      // 调用后端API
      await fetchToggleJobStatus(row.id, newStatus)

      ElMessage.success(`${action}成功`)
      refreshData()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || `${action}失败，请稍后重试`)
      }
    }
  }

  // 切换关闭状态（关闭/重新打开）
  const toggleCloseStatus = async (row: JobItem) => {
    const action = row.status === 'closed' ? '重新打开' : '关闭'
    const newStatus = row.status === 'closed' ? 'active' : 'closed'
    const confirmText =
      row.status === 'closed'
        ? `确定要重新打开岗位"${row.jobName}"吗？`
        : `确定要关闭岗位"${row.jobName}"吗？关闭后将不再展示给求职者。`

    try {
      await ElMessageBox.confirm(confirmText, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      // 调用后端API
      await fetchToggleCloseStatus(row.id, newStatus)

      ElMessage.success(`${action}成功`)
      refreshData()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || `${action}失败，请稍后重试`)
      }
    }
  }

  // 删除岗位
  const deleteJob = async (row: JobItem) => {
    try {
      await ElMessageBox.confirm(`确定要删除岗位"${row.jobName}"吗？`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      // 调用后端API
      await fetchDeleteJob(row.id)

      ElMessage.success('删除成功')
      refreshData()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '删除失败，请稍后重试')
      }
    }
  }

  // 组件挂载时加载行业选项
  onMounted(() => {
    loadIndustryOptions()
  })

  // 页面激活时刷新数据（从编辑页面返回时）
  onActivated(() => {
    getData()
  })
</script>

<style scoped>
  .position-manage-page {
    background-color: var(--el-bg-color-page);
  }
</style>
