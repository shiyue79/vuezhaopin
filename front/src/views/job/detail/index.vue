<template>
  <div class="job-detail-page">
    <div class="detail-container">
      <!-- 顶部信息区 -->
      <div class="job-header-section">
        <div class="job-header-content">
          <div class="job-basic-info">
            <div class="job-title-salary">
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

            <div class="action-buttons">
              <ElButton
                :type="isFavorited ? 'danger' : 'default'"
                size="large"
                @click="handleFavorite"
                v-ripple
              >
                <span v-if="isFavorited" class="heart-icon filled">❤️</span>
                <span v-else class="heart-icon">🤍</span>
                {{ isFavorited ? '已收藏' : '收藏' }}
              </ElButton>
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
            </div>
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

      <!-- 公司简介 -->
      <div class="company-section" v-if="jobDetail.companyDescription">
        <h2 class="section-title">公司简介</h2>
        <div class="company-header">
          <div class="company-name">{{ jobDetail.company }}</div>
          <div class="company-meta">
            <span class="meta-tag" v-if="jobDetail.companySize">
              <ArtSvgIcon icon="ri:team-line" />
              {{ jobDetail.companySize }}
            </span>
            <span class="meta-tag" v-if="jobDetail.companyLocation">
              <ArtSvgIcon icon="ri:map-pin-line" />
              {{ jobDetail.companyLocation }}
            </span>
          </div>
        </div>
        <div class="company-description">
          <p>{{ formattedCompanyDescription }}</p>
          <ElButton
            v-if="stripHtmlTags(jobDetail.companyDescription).length > 300"
            type="primary"
            link
            @click="showFullDescription = !showFullDescription"
          >
            {{ showFullDescription ? '收起' : '查看全部' }}
          </ElButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElTag, ElButton, ElMessage } from 'element-plus'
  import {
    fetchGetJobListDetail,
    fetchApplyForJob,
    fetchFavoriteJob,
    fetchUnfavoriteJob,
    type JobDetail
  } from '@/api/job'
  import meAvatar from '@imgs/avatar/avatar5.webp'

  defineOptions({ name: 'JobDetail' })

  const route = useRoute()
  const router = useRouter()

  const jobId = ref<number>(0)
  const jobDetail = ref<JobDetail>({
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
    companyDescription: '',
    recruiterAvatar: '',
    recruiterOnline: false,
    certified: false
  })

  const hasApplied = ref(false)
  const isFavorited = ref(false)
  const avatarError = ref(false)
  const showFullDescription = ref(false)

  // 获取 API 基础 URL
  const apiBaseUrl = import.meta.env.VITE_API_URL || ''

  // 获取完整头像 URL
  const getFullAvatarUrl = (avatarPath?: string | null): string => {
    if (!avatarPath) return ''
    // 如果已经是完整 URL（以 http 开头），直接返回
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
      return avatarPath
    }
    // 如果是相对路径，拼接 API 基础 URL
    const baseUrl = apiBaseUrl.replace(/\/$/, '') // 移除末尾的斜杠
    const path = avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`
    return `${baseUrl}${path}`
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

  // 移除HTML标签
  const stripHtmlTags = (html: string): string => {
    if (!html) return ''
    const tmp = document.createElement('div')
    tmp.innerHTML = html
    return tmp.textContent || tmp.innerText || ''
  }

  // 格式化公司简介（限制显示长度）
  const formattedCompanyDescription = computed(() => {
    const desc = stripHtmlTags(jobDetail.value.companyDescription)
    if (!desc) return ''
    if (showFullDescription.value) return desc
    return desc.length > 300 ? desc.substring(0, 300) + '...' : desc
  })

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
        title: data.title,
        company: data.company,
        companyId: data.companyId || 0,
        companySize: data.companySize || '',
        companyLocation: data.companyLocation || '',
        city: data.city,
        industry: data.industry,
        industryCode: data.industryCode || '',
        education: data.education,
        experience: data.experience,
        salaryMin: data.salaryMin,
        salaryMax: data.salaryMax,
        salaryBonus: data.salaryBonus || 0,
        salary: data.salary || `${data.salaryMin}-${data.salaryMax}k`,
        jobType: data.jobType || '',
        headcount: data.headcount || 0,
        description: data.description || '',
        tags: data.tags || [],
        staff: data.staff,
        staffId: data.staffId || 0,
        recruiterAvatar: data.recruiterAvatar || '',
        status: data.status,
        urgency: data.urgency,
        publishTime: data.publishTime || '',
        delete: data.delete || 0,
        companyDescription: data.companyDescription || '',
        isFavorited: data.isFavorited || false
      }

      // 检查是否已投递（可以从 sessionStorage 或后端获取）
      const appliedJobs = JSON.parse(sessionStorage.getItem('appliedJobs') || '[]')
      hasApplied.value = appliedJobs.includes(jobId.value)

      // 从岗位详情数据中获取收藏状态
      isFavorited.value = data.isFavorited || false
    } catch (error) {
      console.error('获取岗位详情失败:', error)
      ElMessage.error('获取岗位详情失败')
    }
  }

  // 收藏/取消收藏
  const handleFavorite = async () => {
    try {
      if (isFavorited.value) {
        await fetchUnfavoriteJob(jobId.value)
        isFavorited.value = false
        ElMessage.success('已取消收藏')
      } else {
        await fetchFavoriteJob(jobId.value)
        isFavorited.value = true
        ElMessage.success('收藏成功')
      }
    } catch (error) {
      console.error('收藏操作失败:', error)
      ElMessage.error('操作失败，请重试')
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
            justify-content: space-between;
            gap: 24px;
            margin-bottom: 16px;

            .job-title-salary {
              flex: 1;
              display: flex;
              align-items: center;
              gap: 24px;

              .job-title {
                margin: 0;
                font-size: 24px;
                font-weight: 600;
                color: var(--el-text-color-primary);
                display: flex;
                align-items: center;
                gap: 12px;
                white-space: nowrap;
              }

              .job-salary {
                font-size: 28px;
                font-weight: 600;
                color: #ff6b35;
                white-space: nowrap;
              }
            }

            .action-buttons {
              display: flex;
              gap: 12px;
              flex-shrink: 0;

              .heart-icon {
                display: inline-block;
                font-size: 18px;
                transition: all 0.3s ease;

                &.filled {
                  animation: heartBeat 0.3s ease;
                }
              }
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

        .company-header {
          margin-bottom: 16px;

          .company-name {
            font-size: 16px;
            font-weight: 600;
            color: var(--el-text-color-primary);
            margin-bottom: 12px;
          }

          .company-meta {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;

            .meta-tag {
              display: inline-flex;
              align-items: center;
              gap: 4px;
              padding: 4px 12px;
              background: var(--el-fill-color-light);
              border-radius: 4px;
              font-size: 13px;
              color: var(--el-text-color-regular);

              i {
                font-size: 14px;
              }
            }
          }
        }

        .company-description {
          line-height: 1.8;
          color: var(--el-text-color-regular);
          font-size: 14px;

          p {
            margin: 0;
            text-indent: 2em;
          }
        }
      }
    }
  }

  @keyframes heartBeat {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.3);
    }
    100% {
      transform: scale(1);
    }
  }
</style>
