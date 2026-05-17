<!-- 岗位列表页面 -->
<template>
  <div class="job-list-page art-full-height">
    <ElCard class="search-card mb-4">
      <ElForm :model="searchForm" inline>
        <div class="form-row">
          <ElFormItem label="意向岗位">
            <ElInput v-model="searchForm.work" placeholder="请输入意向岗位名称" clearable />
          </ElFormItem>
          <ElFormItem label="意向城市">
            <ElInput v-model="searchForm.city" placeholder="请输入意向城市" clearable />
          </ElFormItem>
          <ElFormItem label="最低薪资(k)">
            <ElInputNumber v-model="searchForm.salary" :min="0" placeholder="请输入" />
          </ElFormItem>
        </div>
        <div class="form-row">
          <ElFormItem label="学历">
            <ElSelect
              v-model="searchForm.education"
              placeholder="请选择"
              clearable
              class="wider-select"
            >
              <ElOption v-for="item in educationOptions" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="工作经验">
            <ElSelect
              v-model="searchForm.experience"
              placeholder="请选择"
              clearable
              class="wider-select"
            >
              <ElOption v-for="item in experienceOptions" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem>
            <ElSpace>
              <ElButton type="primary" @click="handleSearch">查询</ElButton>
              <ElButton @click="handleReset">重置</ElButton>
            </ElSpace>
          </ElFormItem>
        </div>
      </ElForm>
    </ElCard>

    <ElCard class="art-table-card">
      <div class="job-list-header mb-4">
        <h3 class="page-title">岗位列表</h3>
      </div>

      <div v-loading="loading" class="job-list">
        <div v-for="item in jobList" :key="item.id" class="job-item">
          <div class="job-header">
            <h4 class="job-title">{{ item.title }}</h4>
            <span class="job-salary">{{ item.salary }}</span>
          </div>
          <div class="job-info">
            <div class="info-row">
              <i class="ri-map-pin-line"></i>
              <span>{{ item.location }} {{ item.exp }} {{ item.edu }}</span>
            </div>
            <div class="info-row">
              <span class="keywords">{{ item.keyList }}</span>
            </div>
            <div class="info-row">
              <i class="ri-building-line"></i>
              <span>{{ item.company }}</span>
            </div>
            <div class="info-row tags">
              <ElTag size="small">{{ item.comSize }}</ElTag>
              <ElTag v-for="(tag, index) in item.comTag" :key="index" size="small">
                {{ tag }}
              </ElTag>
            </div>
          </div>
          <div class="job-action">
            <ElButton type="primary" @click="handleViewDetail(item.href)"> 查看详情</ElButton>
          </div>
        </div>

        <ElEmpty v-if="!loading && jobList.length === 0" description="暂无数据" />
      </div>

      <div v-if="total > 0" class="pagination-wrapper mt-4">
        <ElPagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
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
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchGetJobList, fetchGetEducationOptions, fetchGetExperienceOptions } from '@/api/job'
  import type { JobListParams, JobItem } from '@/api/job'

  defineOptions({ name: 'JobList' })

  const searchForm = reactive({
    work: '',
    city: '',
    education: '',
    experience: '',
    salary: undefined as number | undefined
  })

  const educationOptions = ref<string[]>([])
  const experienceOptions = ref<string[]>([])
  const jobList = ref<JobItem[]>([])
  const loading = ref(false)
  const total = ref(0)
  const currentPage = ref(1)
  const pageSize = ref(10)

  const getEducationOptions = async () => {
    try {
      const res = await fetchGetEducationOptions()
      educationOptions.value = res || []
    } catch (error) {
      console.error('获取学历选项失败:', error)
    }
  }

  const getExperienceOptions = async () => {
    try {
      const res = await fetchGetExperienceOptions()
      experienceOptions.value = res || []
    } catch (error) {
      console.error('获取工作经验选项失败:', error)
    }
  }

  const getJobList = async () => {
    loading.value = true
    try {
      const params: JobListParams = {
        page: currentPage.value,
        size: pageSize.value,
        ...searchForm
      }

      Object.keys(params).forEach((key) => {
        if (
          params[key as keyof JobListParams] === '' ||
          params[key as keyof JobListParams] === undefined
        ) {
          delete params[key as keyof JobListParams]
        }
      })

      const res = await fetchGetJobList(params)
      jobList.value = res.list || []
      total.value = res.total || 0
    } catch (error) {
      console.error('获取岗位列表失败:', error)
      ElMessage.error('获取岗位列表失败')
    } finally {
      loading.value = false
    }
  }

  const handleSearch = () => {
    currentPage.value = 1
    getJobList()
  }

  const handleReset = () => {
    searchForm.work = ''
    searchForm.city = ''
    searchForm.education = ''
    searchForm.experience = ''
    searchForm.salary = undefined
    handleSearch()
  }

  const handleSizeChange = (size: number) => {
    pageSize.value = size
    getJobList()
  }

  const handleCurrentChange = (page: number) => {
    currentPage.value = page
    getJobList()
  }

  const handleViewDetail = (href: string) => {
    window.open(href, '_blank')
  }

  onMounted(() => {
    getEducationOptions()
    getExperienceOptions()
    getJobList()
  })
</script>

<style scoped lang="scss">
  .job-list-page {
    padding: 20px;

    .search-card {
      margin-bottom: 16px;

      :deep(.el-form) {
        display: flex;
        flex-direction: column;
        gap: 16px;

        .form-row {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          align-items: flex-start;
        }

        .wider-select {
          width: 200px;
        }
      }
    }

    .job-list-header {
      .page-title {
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px 0;
        color: var(--el-text-color-primary);
      }

      .page-desc {
        font-size: 14px;
        color: var(--el-text-color-secondary);
        margin: 0;
      }
    }

    .job-list {
      min-height: 400px;

      .job-item {
        padding: 20px;
        margin-bottom: 16px;
        border: 1px solid var(--el-border-color-light);
        border-radius: 8px;
        transition: all 0.3s;

        &:hover {
          box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
          border-color: var(--el-color-primary);
        }

        .job-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;

          .job-title {
            font-size: 18px;
            font-weight: 600;
            margin: 0;
            color: var(--el-text-color-primary);
          }

          .job-salary {
            font-size: 18px;
            font-weight: 600;
            color: #409eff;
          }
        }

        .job-info {
          .info-row {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            font-size: 14px;
            color: var(--el-text-color-regular);

            i {
              font-size: 16px;
              color: var(--el-text-color-secondary);
            }

            .keywords {
              color: var(--el-text-color-secondary);
            }

            &.tags {
              flex-wrap: wrap;
              gap: 8px;
            }
          }
        }

        .job-action {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
        }
      }
    }

    .pagination-wrapper {
      display: flex;
      justify-content: center;
    }
  }
</style>
