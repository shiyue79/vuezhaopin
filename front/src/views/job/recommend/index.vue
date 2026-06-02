<script setup lang="ts">
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElTag, ElButton, ElEmpty, ElMessage, ElSlider } from 'element-plus'
  import { fetchGetRecommendJobs, type RecommendJobItem } from '@/api/job'

  defineOptions({ name: 'JobRecommend' })

  const router = useRouter()
  const loading = ref(false)
  const recommendCount = ref(10)
  const data = ref<RecommendJobItem[]>([])

  // 获取推荐岗位列表
  const fetchRecommendJobs = async () => {
    loading.value = true
    try {
      const response = await fetchGetRecommendJobs({ limit: recommendCount.value })
      data.value = (response.jobs || []).map((job) => ({
        ...job,
        matchScore: job.recommendScore || 0
      }))
    } catch (error) {
      console.error('获取推荐岗位失败:', error)
      ElMessage.error('获取推荐岗位失败，请重试')
      data.value = []
    } finally {
      loading.value = false
    }
  }

  // 查看详情
  const handleViewDetail = (row: RecommendJobItem) => {
    router.push({
      path: '/job/detail',
      query: { id: String(row.id) }
    })
  }

  // 申请岗位（联系招聘者）
  const handleApply = (row: RecommendJobItem) => {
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

  // 收藏/取消收藏岗位
  const handleFavorite = async (row: RecommendJobItem) => {
    try {
      const { fetchFavoriteJob, fetchUnfavoriteJob } = await import('@/api/job')
      if (row.isFavorited) {
        await fetchUnfavoriteJob(row.id)
        row.isFavorited = false
        ElMessage.success('已取消收藏')
      } else {
        await fetchFavoriteJob(row.id)
        row.isFavorited = true
        ElMessage.success('收藏成功')
      }
    } catch (error) {
      console.error('收藏操作失败:', error)
      ElMessage.error('操作失败，请重试')
    }
  }

  // 处理推荐数量变化
  const handleCountChange = () => {
    fetchRecommendJobs()
  }

  // 获取匹配度颜色
  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return '#52c41a'
    if (score >= 70) return '#1890ff'
    if (score >= 50) return '#faad14'
    return '#f5222d'
  }

  // 组件挂载时加载数据
  onMounted(() => {
    fetchRecommendJobs()
  })
</script>

<template>
  <div class="recommend-page art-full-height">
    <ElCard class="art-table-card recommend-card">
      <!-- 推荐数量选择器 -->
      <div class="recommend-header">
        <div class="header-left">
          <span class="header-title">智能推荐岗位</span>
          <span class="header-subtitle">根据您的简历和偏好为您推荐</span>
        </div>
        <div class="header-right">
          <span class="count-label">推荐数量：</span>
          <ElSlider
            v-model="recommendCount"
            :min="5"
            :max="50"
            :step="5"
            :marks="{
              5: '5',
              10: '10',
              20: '20',
              30: '30',
              40: '40',
              50: '50'
            }"
            style="width: 300px"
            @change="handleCountChange"
          />
          <span class="count-value">{{ recommendCount }}个</span>
        </div>
      </div>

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

          <!-- 右侧招聘者信息和匹配度 -->
          <div class="job-card-right">
            <!-- 匹配度徽章 -->
            <div
              class="match-score-badge"
              :style="{ borderColor: getMatchScoreColor(job.matchScore) }"
            >
              <div class="score-value" :style="{ color: getMatchScoreColor(job.matchScore) }">
                {{ job.matchScore?.toFixed(4) }}%
              </div>
              <div class="score-label">匹配度</div>
            </div>

            <div class="recruiter-info">
              <div class="recruiter-name">{{ job.staff }}</div>
              <div class="recruiter-title">招聘者</div>
            </div>
            <div class="action-buttons">
              <ElButton
                :type="job.isFavorited ? 'danger' : 'default'"
                size="small"
                @click.stop="handleFavorite(job)"
                v-ripple
                class="favorite-btn"
              >
                <span v-if="job.isFavorited" class="heart-icon filled">❤️</span>
                <span v-else class="heart-icon">🤍</span>
              </ElButton>
              <ElButton type="warning" round size="small" @click.stop="handleApply(job)" v-ripple>
                聊一聊
              </ElButton>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <ElEmpty v-if="!loading && data.length === 0" description="暂无推荐岗位" class="mt-10">
        <ElButton type="primary" @click="fetchRecommendJobs">重新获取推荐</ElButton>
      </ElEmpty>
    </ElCard>
  </div>
</template>

<style scoped lang="scss">
  .recommend-page {
    background-color: var(--el-bg-color-page);

    .recommend-card {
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

    .recommend-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      background: var(--el-bg-color);
      border-bottom: 1px solid var(--el-border-color-lighter);

      .header-left {
        .header-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          margin-right: 12px;
        }

        .header-subtitle {
          font-size: 14px;
          color: var(--el-text-color-secondary);
        }
      }

      .header-right {
        display: flex;
        align-items: center;
        gap: 12px;

        .count-label {
          font-size: 14px;
          color: var(--el-text-color-regular);
        }

        .count-value {
          font-size: 14px;
          font-weight: 500;
          color: var(--el-color-primary);
          min-width: 50px;
        }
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
        position: relative;

        &:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          border-color: var(--el-color-primary-light-7);
          transform: translateY(-2px);
        }

        .job-card-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
          position: relative;

          .match-score-badge {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 8px 16px;
            background: var(--el-bg-color);
            border: 2px solid;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

            .score-value {
              font-size: 20px;
              font-weight: 700;
              line-height: 1;
            }

            .score-label {
              font-size: 12px;
              color: var(--el-text-color-secondary);
              margin-top: 4px;
            }
          }

          .recruiter-info {
            text-align: right;

            .recruiter-name {
              font-size: 14px;
              font-weight: 500;
              color: var(--el-text-color-primary);
            }

            .recruiter-title {
              font-size: 12px;
              color: var(--el-text-color-secondary);
            }
          }

          .action-buttons {
            display: flex;
            align-items: center;
            gap: 8px;

            .favorite-btn {
              padding: 6px 10px;
              border-radius: 20px;
              font-size: 16px;
              line-height: 1;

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
  }
</style>
