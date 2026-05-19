<template>
  <div class="job-detail-page">
    <div class="detail-container">
      <!-- 顶部信息区 -->
      <div class="job-header-section">
        <div class="job-header-content">
          <div class="job-basic-info">
            <h1 class="job-title">
              {{ jobDetail.title }}
              <ElTag
                v-if="jobDetail.urgency === 'high' || jobDetail.urgency === 'urgent'"
                type="danger"
                size="small"
              >
                急聘
              </ElTag>
            </h1>
            <div class="job-salary">{{ jobDetail.salary }}</div>
          </div>

          <div class="job-meta-info">
            <span class="meta-item">
              <ArtSvgIcon icon="ri:map-pin-line" />
              {{ jobDetail.city }}
            </span>
            <span class="meta-divider">|</span>
            <span class="meta-item">
              <ArtSvgIcon icon="ri:time-line" />
              {{ jobDetail.experience }}
            </span>
            <span class="meta-divider">|</span>
            <span class="meta-item">
              <ArtSvgIcon icon="ri:graduation-cap-line" />
              {{ jobDetail.education }}
            </span>
            <span class="meta-divider">|</span>
            <span class="meta-item">
              <ArtSvgIcon icon="ri:user-line" />
              招{{ jobDetail.headcount }}人
            </span>
            <span class="meta-divider">|</span>
            <span class="meta-item">
              <ArtSvgIcon icon="ri:calendar-line" />
              {{ formatDate(jobDetail.publishTime) }}更新
            </span>
          </div>

          <!-- 福利标签 -->
          <div class="job-tags" v-if="jobDetail.tags && jobDetail.tags.length > 0">
            <ElTag
              v-for="tag in jobDetail.tags"
              :key="tag"
              type="info"
              effect="plain"
              size="default"
              class="welfare-tag"
            >
              {{ tag }}
            </ElTag>
          </div>

          <!-- 投递按钮 -->
          <div class="action-buttons">
            <ElButton
              type="warning"
              size="large"
              :disabled="hasApplied"
              @click="handleApply"
              v-ripple
            >
              <ArtSvgIcon icon="ri:send-plane-line" class="mr-1" />
              {{ hasApplied ? '已投递' : '投递' }}
            </ElButton>
            <ElButton size="large" @click="handleChat" v-ripple>
              <ArtSvgIcon icon="ri:message-line" class="mr-1" />
              聊一聊
            </ElButton>
          </div>
        </div>

        <!-- 招聘者信息卡片 -->
        <div class="recruiter-card">
          <div class="recruiter-avatar">
            <img
              :src="getFullAvatarUrl(jobDetail.recruiterAvatar)"
              :alt="jobDetail.staff"
              @error="handleAvatarError"
            />
          </div>
          <div class="recruiter-info">
            <div class="recruiter-name">
              {{ jobDetail.staff }}
              <span class="certified-badge" v-if="jobDetail.certified">已认证</span>
            </div>
            <div class="recruiter-position">经理 · {{ jobDetail.company }}</div>
            <div class="recruiter-status">
              <span :class="jobDetail.recruiterOnline ? 'online' : 'offline'">
                {{ jobDetail.recruiterOnline ? '在线' : '离线' }}
              </span>
            </div>
          </div>
          <ElButton type="warning" round @click="handleChat" v-ripple> 聊一聊</ElButton>
        </div>
      </div>

      <!-- 职位介绍 -->
      <div class="job-description-section">
        <h2 class="section-title">职位介绍</h2>
        <div class="description-content" v-html="formatDescription(jobDetail.description)"></div>
      </div>

      <!-- 其他信息 -->
      <div class="other-info-section" v-if="jobDetail.industry">
        <h2 class="section-title">其他信息</h2>
        <div class="info-item">
          <span class="info-label">行业要求：</span>
          <span class="info-value">{{ jobDetail.industry }}</span>
        </div>
      </div>

      <!-- 公司简介 -->
      <div class="company-section" v-if="jobDetail.companyDescription">
        <h2 class="section-title">公司简介</h2>
        <div class="company-content">
          <p>{{ jobDetail.companyDescription }}</p>
          <ElButton type="primary" link v-if="jobDetail.companyDescription.length > 200">
            查看全部
          </ElButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElTag, ElButton, ElMessage } from 'element-plus'
  import { fetchGetJobListDetail, fetchApplyForJob, type JobItem } from '@/api/job'

  defineOptions({ name: 'JobDetail' })

  const route = useRoute()
  const router = useRouter()

  const jobId = ref<number>(0)
  const jobDetail = ref<JobItem>({
    id: 0,
    title: '',
    company: '',
    companyId: 0,
    companySize: '',
    companyLocation: '',
    city: '',
    industry: '',
    industryCode: '',
    education: '',
    experience: '',
    salaryMin: 0,
    salaryMax: 0,
    salaryBonus: 0,
    salary: '',
    jobType: '',
    headcount: 0,
    description: '',
    tags: [],
    staff: '',
    staffId: 0,
    status: '',
    urgency: '',
    publishTime: '',
    delete: 0,
    keyList: '',
    companyDescription: '',
    recruiterAvatar: '',
    recruiterOnline: false,
    certified: false
  })

  const hasApplied = ref(false)
  const avatarError = ref(false)

  // 获取完整头像 URL
  const getFullAvatarUrl = (avatarPath?: string): string => {
    if (!avatarPath || avatarError.value) return ''
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
      return avatarPath
    }
    const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin
    return `${baseUrl}${avatarPath.startsWith('/') ? avatarPath : '/' + avatarPath}`
  }

  // 处理头像加载错误
  const handleAvatarError = () => {
    avatarError.value = true
  }

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const month = date.getMonth() + 1
    const day = date.getDate()
    return `${month}月${day}日`
  }

  // 格式化职位描述
  const formatDescription = (desc: string) => {
    if (!desc) return ''
    return desc.replace(/\n/g, '<br>')
  }

  // 加载岗位详情
  const loadJobDetail = async () => {
    const id = route.query.id as string
    if (!id) {
      ElMessage.error('岗位ID不能为空')
      router.back()
      return
    }

    jobId.value = parseInt(id)

    try {
      const data = await fetchGetJobListDetail(jobId.value)
      jobDetail.value = {
        id: data.id,
        title: data.title || data.name,
        company: data.company,
        companyId: data.companyId || 0,
        companySize: data.companySize || '',
        companyLocation: data.companyLocation || '',
        city: data.city,
        industry: data.industry,
        industryCode: data.industryCode || '',
        education: data.education || data.edu,
        experience: data.experience || data.exp,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        salaryBonus: data.salaryBonus || 0,
        salary: data.salary || `${data.salaryMin}-${data.salaryMax}k`,
        jobType: data.jobType || '',
        headcount: data.headcount || data.num || 0,
        description: data.description || data.content || '',
        tags: data.tags || [],
        staff: data.staff,
        staffId: data.staffId || 0,
        status: data.status,
        urgency: data.urgency,
        publishTime: data.publishTime || data.time || '',
        delete: data.delete || 0,
        keyList: data.keyList || '',
        companyDescription: data.companyDescription || '',
        recruiterAvatar: data.recruiterAvatar || '',
        recruiterOnline: data.recruiterOnline || false,
        certified: data.certified || false
      }

      // 检查是否已投递（可以从 sessionStorage 或后端获取）
      const appliedJobs = JSON.parse(sessionStorage.getItem('appliedJobs') || '[]')
      hasApplied.value = appliedJobs.includes(jobId.value)
    } catch (error) {
      console.error('获取岗位详情失败:', error)
      ElMessage.error('获取岗位详情失败')
    }
  }

  // 投递简历
  const handleApply = async () => {
    try {
      await fetchApplyForJob(jobId.value)
      hasApplied.value = true

      // 记录已投递的岗位
      const appliedJobs = JSON.parse(sessionStorage.getItem('appliedJobs') || '[]')
      if (!appliedJobs.includes(jobId.value)) {
        appliedJobs.push(jobId.value)
        sessionStorage.setItem('appliedJobs', JSON.stringify(appliedJobs))
      }

      ElMessage.success('投递成功')
    } catch (error) {
      console.error('投递失败:', error)
      ElMessage.error('投递失败')
    }
  }

  // 聊一聊
  const handleChat = () => {
    sessionStorage.setItem(
      'chatTargetUser',
      JSON.stringify({
        id: jobDetail.value.staffId,
        username: jobDetail.value.staff,
        avatar: jobDetail.value.recruiterAvatar || '',
        account: 'admin',
        online: jobDetail.value.recruiterOnline || false
      })
    )
    sessionStorage.setItem('from_job_page', 'true')
    router.push({ name: 'Chat' })
  }

  onMounted(() => {
    loadJobDetail()
  })
</script>

<style scoped lang="scss">
  .job-detail-page {
    background-color: var(--el-bg-color-page);
    padding: 20px;

    .detail-container {
      max-width: 1200px;
      margin: 0 auto;

      .job-header-section {
        background: var(--el-bg-color);
        border-radius: 8px;
        padding: 24px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        .job-header-content {
          .job-basic-info {
            display: flex;
            align-items: center;
            gap: 24px;
            margin-bottom: 16px;

            .job-title {
              margin: 0;
              font-size: 24px;
              font-weight: 600;
              color: var(--el-text-color-primary);
              display: flex;
              align-items: center;
              gap: 12px;
            }

            .job-salary {
              font-size: 28px;
              font-weight: 600;
              color: #ff6b35;
            }
          }

          .job-meta-info {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 16px;
            color: var(--el-text-color-regular);
            font-size: 14px;

            .meta-item {
              display: flex;
              align-items: center;
              gap: 4px;

              i {
                font-size: 16px;
              }
            }

            .meta-divider {
              color: var(--el-border-color);
            }
          }

          .job-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-bottom: 20px;

            .welfare-tag {
              background: var(--el-fill-color-light);
              border-color: var(--el-border-color-lighter);
            }
          }

          .action-buttons {
            display: flex;
            gap: 12px;
          }
        }

        .recruiter-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
          margin-top: 20px;
          background: var(--el-fill-color-lighter);
          border-radius: 8px;

          .recruiter-avatar {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            overflow: hidden;
            flex-shrink: 0;

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
          }

          .recruiter-info {
            flex: 1;

            .recruiter-name {
              font-size: 16px;
              font-weight: 600;
              color: var(--el-text-color-primary);
              margin-bottom: 4px;

              .certified-badge {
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

            .recruiter-position {
              font-size: 14px;
              color: var(--el-text-color-regular);
              margin-bottom: 4px;
            }

            .recruiter-status {
              font-size: 12px;

              .online {
                color: var(--el-color-success);
              }

              .offline {
                color: var(--el-text-color-placeholder);
              }
            }
          }
        }
      }

      .job-description-section,
      .other-info-section,
      .company-section {
        background: var(--el-bg-color);
        border-radius: 8px;
        padding: 24px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

        .section-title {
          margin: 0 0 20px;
          font-size: 18px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          padding-bottom: 12px;
          border-bottom: 1px solid var(--el-border-color-lighter);
        }

        .description-content {
          line-height: 1.8;
          color: var(--el-text-color-regular);
          font-size: 14px;
        }

        .info-item {
          display: flex;
          gap: 8px;
          font-size: 14px;

          .info-label {
            color: var(--el-text-color-secondary);
          }

          .info-value {
            color: var(--el-text-color-regular);
          }
        }

        .company-content {
          line-height: 1.8;
          color: var(--el-text-color-regular);
          font-size: 14px;
        }
      }
    }
  }
</style>
