<template>
  <div class="talent-search-page art-full-height">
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
            <ElButton @click="handleBatchContact" v-ripple>
              <ArtSvgIcon icon="ri:message-line" class="mr-1" />
              批量联系
            </ElButton>
            <ElButton @click="handleExportTalents" v-ripple>
              <ArtSvgIcon icon="ri:download-line" class="mr-1" />
              导出简历
            </ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 人才卡片列表 -->
      <div
        v-loading="loading"
        class="talent-list-wrapper"
        :class="{
          'zebra-style': tableStore.isZebra,
          'border-style': tableStore.isBorder,
          [`table-size-${tableStore.tableSize}`]: true
        }"
      >
        <!-- 表头 -->
        <div class="table-header">
          <ElCheckbox v-model="selectAll" @change="handleSelectAll" />
          <span class="header-text">全选</span>
          <span class="selected-count" v-if="selectedTalents.length > 0">
            已选择 {{ selectedTalents.length }} 项
          </span>
        </div>

        <div
          v-for="(item, index) in data"
          :key="item.id"
          class="talent-card"
          :class="{ selected: selectedTalents.includes(item.id) }"
          @click="viewTalentDetail(item)"
        >
          <ElCheckbox
            :model-value="selectedTalents.includes(item.id)"
            @change="(val) => handleSelectTalent(item.id, val)"
            @click.stop
            class="card-checkbox"
          />

          <!-- 卡片头部 -->
          <div class="card-header">
            <div class="header-left">
              <div class="rank-badge">{{ index + 1 }}</div>
              <div class="avatar-wrapper">
                <img :src="item.avatar || '@imgs/user/avatar.webp'" alt="头像" class="avatar" />
                <div
                  class="online-status"
                  :class="item.isOnline ? 'online' : 'offline'"
                  :title="item.isOnline ? '在线' : getOfflineStatus(item)"
                ></div>
              </div>
              <div class="name-section">
                <h3 class="name">{{ item.realName || item.username }}</h3>
                <p class="position">{{ item.work || '未填写职位' }}</p>
              </div>
            </div>
            <div class="header-right">
              <ElTag :type="item.isOnline ? 'success' : 'info'" size="small" round effect="dark">
                {{ item.isOnline ? '在线' : getOfflineStatus(item) }}
              </ElTag>
            </div>
          </div>

          <!-- 卡片内容 -->
          <div class="card-body">
            <div class="info-grid">
              <div class="info-cell">
                <i class="ri-briefcase-line"></i>
                <span>{{ item.experience || '未填写' }}</span>
              </div>
              <div class="info-cell">
                <i class="ri-graduation-cap-line"></i>
                <span>{{ item.education || '未填写' }}</span>
              </div>
              <div class="info-cell">
                <i class="ri-map-pin-line"></i>
                <span>{{ item.city || '未填写' }}</span>
              </div>
              <div class="info-cell">
                <i class="ri-phone-line"></i>
                <span>{{ item.mobile || '未填写' }}</span>
              </div>
            </div>
          </div>

          <!-- 卡片底部 -->
          <div class="card-footer">
            <ElButton v-if="item.email" type="primary" size="default" class="contact-button">
              <ArtSvgIcon icon="ri:mail-line" class="mr-1" />
              邮件联系
            </ElButton>
            <ElButton v-if="item.mobile" type="success" size="default" class="contact-button">
              <ArtSvgIcon icon="ri:phone-line" class="mr-1" />
              电话联系
            </ElButton>
          </div>
        </div>

        <ElEmpty v-if="!loading && data.length === 0" description="暂无数据" />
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

      <ElDialog
        v-model="detailVisible"
        title="候选人详情"
        width="90%"
        class="talent-detail-dialog"
        :close-on-click-modal="false"
      >
        <div v-if="currentTalent" class="detail-content">
          <ElRow :gutter="20">
            <ElCol :span="6">
              <ElCard class="profile-card">
                <div class="profile-header">
                  <div class="avatar-wrapper-large">
                    <img
                      :src="currentTalent.avatar || '@imgs/user/avatar.webp'"
                      alt="头像"
                      class="avatar-large"
                    />
                    <div
                      class="online-status-large"
                      :class="currentTalent.isOnline ? 'online' : 'offline'"
                    ></div>
                  </div>
                  <h3>{{ currentTalent.realName || currentTalent.username }}</h3>
                  <p class="work-info">{{ currentTalent.work || '未填写职位' }}</p>
                  <div class="status-tag-wrapper">
                    <ElTag
                      :type="currentTalent.isOnline ? 'success' : 'info'"
                      size="small"
                      effect="dark"
                    >
                      {{ currentTalent.isOnline ? '在线' : getOfflineStatus(currentTalent) }}
                    </ElTag>
                  </div>
                </div>

                <div class="profile-info">
                  <div class="info-item">
                    <label>用户名：</label>
                    <span>{{ currentTalent.username }}</span>
                  </div>
                  <div class="info-item">
                    <label>性别：</label>
                    <span>{{ currentTalent.sex || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>年龄：</label>
                    <span>{{ currentTalent.age ? currentTalent.age + '岁' : '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>工作经验：</label>
                    <span>{{ currentTalent.experience || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>学历：</label>
                    <span>{{ currentTalent.education || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>所在城市：</label>
                    <span>{{ currentTalent.city || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>手机：</label>
                    <span>{{ currentTalent.mobile || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>邮箱：</label>
                    <span>{{ currentTalent.email || '未填写' }}</span>
                  </div>
                  <div class="info-item">
                    <label>最后活跃：</label>
                    <span>{{ formatLastActive(currentTalent) }}</span>
                  </div>
                </div>

                <div class="contact-actions">
                  <ElButton v-if="currentTalent.mobile" type="primary" class="action-btn">
                    <ArtSvgIcon icon="ri:phone-line" class="mr-1" />
                    电话联系
                  </ElButton>
                  <ElButton v-if="currentTalent.email" type="success" class="action-btn">
                    <ArtSvgIcon icon="ri:mail-line" class="mr-1" />
                    邮件联系
                  </ElButton>
                </div>
              </ElCard>
            </ElCol>

            <ElCol :span="18">
              <ElCard class="resume-card">
                <template #header>
                  <div class="card-header-title">
                    <h3>个人简历</h3>
                    <ElButton
                      v-if="currentTalent.resume"
                      type="primary"
                      size="small"
                      @click="downloadResume"
                    >
                      <ArtSvgIcon icon="ri:download-line" class="mr-1" />
                      下载简历
                    </ElButton>
                  </div>
                </template>

                <div v-if="currentTalent.resume" class="resume-viewer">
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
            </ElCol>
          </ElRow>
        </div>

        <template #footer>
          <ElButton @click="detailVisible = false">关闭</ElButton>
          <ElButton type="primary" @click="contactTalent">联系候选人</ElButton>
        </template>
      </ElDialog>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, watch, onUnmounted } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    ElTag,
    ElMessage,
    ElButton,
    ElSpace,
    ElRow,
    ElCol,
    ElDialog,
    ElEmpty,
    ElPagination,
    type CheckboxValueType
  } from 'element-plus'
  import ArtSearchBar from '@/components/core/forms/art-search-bar/index.vue'
  import { useTableStore } from '@/store/modules/table'
  import { fetchGetTalentList, type TalentItem, type TalentSearchParams } from '@/api/talent'
  import mammoth from 'mammoth'

  defineOptions({ name: 'TalentSearch' })

  const router = useRouter()
  const tableStore = useTableStore()
  const searchBarRef = ref()
  const detailVisible = ref(false)
  const currentTalent = ref<TalentItem | null>(null)
  const selectAll = ref(false)
  const selectedTalents = ref<number[]>([])
  // 搜索表单
  const searchForm = ref({
    keyword: '',
    experience: '',
    education: '',
    location: ''
  })

  // 工作经验选项
  const experienceOptions = ref([
    { label: '应届生', value: '应届生' },
    { label: '1年以下', value: '1年以下' },
    { label: '1-3年', value: '1-3年' },
    { label: '3-5年', value: '3-5年' },
    { label: '5-10年', value: '5-10年' },
    { label: '10年以上', value: '10年以上' }
  ])

  // 学历选项
  const educationOptions = ref([
    { label: '博士', value: '博士' },
    { label: '硕士', value: '硕士' },
    { label: '本科', value: '本科' },
    { label: '大专', value: '大专' },
    { label: '高中', value: '高中' }
  ])

  // 表单配置
  const formItems = computed(() => [
    {
      label: '关键词',
      key: 'keyword',
      type: 'input',
      placeholder: '请输入姓名/职位等关键词',
      clearable: true
    },
    {
      label: '工作经验',
      key: 'experience',
      type: 'select',
      props: {
        placeholder: '请选择',
        options: experienceOptions.value,
        clearable: true
      }
    },
    {
      label: '学历',
      key: 'education',
      type: 'select',
      props: {
        placeholder: '请选择',
        options: educationOptions.value,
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

  // 数据状态
  const data = ref<TalentItem[]>([])
  const loading = ref(false)
  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  })

  // Word 文档渲染后的 HTML
  const wordHtml = ref('')

  // 监听当前候选人变化，如果是 Word 文档则渲染
  watch(
    () => currentTalent.value?.resume,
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
          // 将换行符转换为 HTML 的 <br> 标签，保留段落格式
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
    if (!currentTalent.value?.resume) return false
    return currentTalent.value.resume.toLowerCase().includes('.pdf')
  })

  // 判断是否为图片文件
  const isImageResume = computed(() => {
    if (!currentTalent.value?.resume) return false
    const imgExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']
    const url = currentTalent.value.resume.toLowerCase()
    return imgExts.some((ext) => url.includes(ext))
  })

  // 判断是否为 Word 文档
  const isWordResume = computed(() => {
    if (!currentTalent.value?.resume) return false
    const wordExts = ['.doc', '.docx']
    const url = currentTalent.value.resume.toLowerCase()
    return wordExts.some((ext) => url.includes(ext))
  })

  // 预览用的 URL（不触发下载）
  const previewResumeUrl = computed(() => {
    if (!currentTalent.value?.resume) return ''

    // 如果是完整 URL，直接使用
    if (currentTalent.value.resume.startsWith('http')) {
      if (isWordResume.value) {
        return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(currentTalent.value.resume)}`
      }
      return currentTalent.value.resume
    }

    // 如果是相对路径，添加域名前缀
    const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin
    const fullUrl = `${baseUrl}${currentTalent.value.resume}`

    // Word 文档使用 Microsoft Office Online Viewer
    if (isWordResume.value) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fullUrl)}`
    }

    return fullUrl
  })

  const getData = async () => {
    loading.value = true
    try {
      // 构建请求参数
      const params: TalentSearchParams = {
        page: pagination.value.current,
        size: pagination.value.size,
        keyword: searchForm.value.keyword || undefined,
        experience: searchForm.value.experience || undefined,
        education: searchForm.value.education || undefined,
        location: searchForm.value.location || undefined
      }

      const res = await fetchGetTalentList(params)
      data.value = res.talents || []
      pagination.value.total = res.pagination?.total || 0
      pagination.value.current = res.pagination?.current || pagination.value.current
      pagination.value.size = res.pagination?.current_page || pagination.value.size
    } catch (error) {
      console.error('获取人才列表失败:', error)
      ElMessage.error('获取人才列表失败')
      data.value = []
      pagination.value.total = 0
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
      experience: '',
      education: '',
      location: ''
    }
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

  // 全选/取消全选
  const handleSelectAll = (val: CheckboxValueType) => {
    if (typeof val === 'boolean' && val) {
      selectedTalents.value = data.value.map((item) => item.id)
    } else {
      selectedTalents.value = []
    }
  }

  // 选择单个候选人
  const handleSelectTalent = (id: number, checked: CheckboxValueType) => {
    if (typeof checked === 'boolean' && checked) {
      if (!selectedTalents.value.includes(id)) {
        selectedTalents.value.push(id)
      }
    } else {
      selectedTalents.value = selectedTalents.value.filter((item) => item !== id)
    }
    selectAll.value = selectedTalents.value.length === data.value.length && data.value.length > 0
  }

  // 查看候选人详情
  const viewTalentDetail = async (row: TalentItem) => {
    currentTalent.value = row
    detailVisible.value = true
  }

  const getOfflineStatus = (talent: TalentItem): string => {
    if (talent.isOnline) return '在线'

    if (!talent.lastActiveTime) return '很久未活跃'

    try {
      const lastActive = new Date(talent.lastActiveTime)
      const now = new Date()
      const diffMs = now.getTime() - lastActive.getTime()
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

      if (diffDays === 0) return '今天活跃'
      if (diffDays === 1) return '1天前活跃'
      if (diffDays <= 7) return `${diffDays}天前活跃`
      if (diffDays <= 30) return '7天内活跃'
      if (diffDays <= 90) return '30天内活跃'
      return '超过30天未活跃'
    } catch (error) {
      return '很久未活跃'
    }
  }

  const formatLastActive = (talent: TalentItem): string => {
    if (talent.isOnline) return '当前在线'
    if (!talent.lastActiveTime) return '未知'

    try {
      const lastActive = new Date(talent.lastActiveTime)
      const now = new Date()
      const diffMs = now.getTime() - lastActive.getTime()
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

      if (diffHours < 1) return `${Math.floor(diffMs / (1000 * 60))}分钟前`
      if (diffHours < 24) return `${diffHours}小时前`
      if (diffDays === 1) return '昨天'
      if (diffDays < 7) return `${diffDays}天前`

      return lastActive.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return talent.lastActiveTime
    }
  }

  const downloadResume = () => {
    if (currentTalent.value?.resume) {
      const link = document.createElement('a')
      link.href = currentTalent.value.resume
      link.download = `${currentTalent.value.realName || currentTalent.value.username}_简历`
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      ElMessage.success('开始下载简历')
    }
  }

  // 联系候选人
  const contactTalent = () => {
    if (currentTalent.value) {
      // 将候选人信息存储到 sessionStorage
      sessionStorage.setItem(
        'chatTargetUser',
        JSON.stringify({
          id: currentTalent.value.id,
          username: currentTalent.value.realName || currentTalent.value.username,
          avatar: currentTalent.value.avatar,
          account: 'user',
          online: currentTalent.value.isOnline || false
        })
      )

      // 添加跳转标记
      sessionStorage.setItem('from_talent_page', 'true')

      // 跳转到聊天页面
      router.push({ name: 'Chat' })
      detailVisible.value = false
      ElMessage.success('已跳转到聊天页面')
    } else {
      ElMessage.warning('该候选人暂未填写联系方式')
    }
  }

  const handleBatchContact = () => {
    if (selectedTalents.value.length === 0) {
      ElMessage.warning('请先选择要联系的候选人')
      return
    }
    ElMessage.info(`批量联系功能开发中，已选择 ${selectedTalents.value.length} 人`)
  }

  // 导出简历
  const handleExportTalents = () => {
    ElMessage.info('导出简历功能开发中')
  }

  // 初始化
  getData()

  // 页面卸载时清空 sessionStorage
  onUnmounted(() => {
    // 清空可能遗留的目标用户信息
    sessionStorage.removeItem('chatTargetUser')
    sessionStorage.removeItem('from_talent_page')
  })
</script>

<style scoped lang="scss">
  .talent-search-page {
    background-color: var(--el-bg-color-page);

    .talent-list-wrapper {
      min-height: 400px;
      max-height: calc(100vh - 450px);
      overflow-y: auto;
      padding-right: 8px;
      margin-bottom: 20px;

      // 斑马纹样式
      &.zebra-style .talent-card:nth-child(even) {
        background: var(--el-fill-color-light);
      }

      // 边框样式
      &.border-style .talent-card {
        border-width: 2px;
      }

      &.table-size-compact .talent-card {
        padding: 12px;

        .card-header {
          padding-left: 24px;
        }

        .card-body {
          padding-left: 24px;
        }

        .card-footer {
          padding-left: 24px;
        }
      }

      &.table-size-loose .talent-card {
        padding: 28px;

        .card-header {
          padding-left: 40px;
        }

        .card-body {
          padding-left: 40px;
        }

        .card-footer {
          padding-left: 40px;
        }
      }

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

      .table-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        margin-bottom: 12px;
        background: var(--el-fill-color-light);
        border-radius: 8px;

        .header-text {
          font-size: 14px;
          color: var(--el-text-color-regular);
        }

        .selected-count {
          font-size: 14px;
          color: var(--el-color-primary);
          font-weight: 500;
        }
      }

      .talent-card {
        background: var(--el-bg-color);
        border: 1px solid var(--el-border-color-light);
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 16px;
        transition: all 0.3s ease;
        cursor: pointer;
        position: relative;

        &.selected {
          border-color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
        }

        &:hover {
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border-color: var(--el-color-primary-light-7);
          transform: translateY(-2px);
        }

        .card-checkbox {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 10;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--el-border-color-lighter);
          padding-left: 32px;

          .header-left {
            display: flex;
            align-items: center;
            gap: 16px;

            .rank-badge {
              width: 32px;
              height: 32px;
              display: flex;
              align-items: center;
              justify-content: center;
              background: linear-gradient(
                135deg,
                var(--el-color-primary),
                var(--el-color-primary-light-3)
              );
              color: white;
              border-radius: 50%;
              font-weight: 600;
              font-size: 14px;
              flex-shrink: 0;
            }

            .avatar-wrapper {
              position: relative;

              .avatar {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                object-fit: cover;
                border: 3px solid var(--el-border-color-lighter);
              }

              .online-status {
                position: absolute;
                bottom: 2px;
                right: 2px;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                border: 2px solid var(--el-bg-color);

                &.online {
                  background: #67c23a;
                  box-shadow: 0 0 4px rgba(103, 194, 58, 0.6);
                }

                &.offline {
                  background: #909399;
                }
              }
            }

            .name-section {
              .name {
                font-size: 18px;
                font-weight: 600;
                margin: 0 0 4px 0;
                color: var(--el-text-color-primary);
              }

              .position {
                font-size: 14px;
                color: var(--el-text-color-secondary);
                margin: 0;
              }
            }
          }

          .header-right {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 6px;
          }
        }

        .card-body {
          margin-bottom: 16px;
          padding-left: 32px;

          .info-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 12px;

            .info-cell {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 8px 12px;
              background: var(--el-fill-color-light);
              border-radius: 8px;
              font-size: 14px;
              color: var(--el-text-color-regular);

              i {
                font-size: 18px;
                color: var(--el-color-primary);
              }
            }
          }
        }

        .card-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding-top: 16px;
          padding-left: 32px;
          border-top: 1px solid var(--el-border-color-lighter);

          .contact-button {
            min-width: 120px;
          }
        }
      }
    }

    .pagination-wrapper {
      display: flex;
      justify-content: center;
      padding: 20px 0;
      border-top: 1px solid var(--el-border-color-lighter);
      background: var(--el-bg-color);
      position: sticky;
      bottom: 0;
      z-index: 10;
    }

    .talent-detail-dialog {
      :deep(.el-dialog__body) {
        padding: 20px;
      }

      .detail-content {
        .profile-card {
          .profile-header {
            text-align: center;
            margin-bottom: 20px;

            .avatar-wrapper-large {
              position: relative;
              display: inline-block;

              .avatar-large {
                width: 100px;
                height: 100px;
                border-radius: 50%;
                object-fit: cover;
                border: 4px solid var(--el-border-color-lighter);
                margin: 0 auto 12px;
                display: block;
              }

              .online-status-large {
                position: absolute;
                bottom: 8px;
                right: 8px;
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid var(--el-bg-color);

                &.online {
                  background: #67c23a;
                  box-shadow: 0 0 8px rgba(103, 194, 58, 0.6);
                }

                &.offline {
                  background: #909399;
                }
              }
            }

            h3 {
              margin: 0 0 8px 0;
              font-size: 18px;
              color: var(--el-text-color-primary);
            }

            .work-info {
              margin: 0 0 12px 0;
              color: var(--el-text-color-secondary);
              font-size: 14px;
            }

            .status-tag-wrapper {
              display: flex;
              justify-content: center;
            }
          }

          .profile-info {
            .info-item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;
              font-size: 14px;
              padding: 8px 0;
              border-bottom: 1px dashed var(--el-border-color-lighter);

              label {
                color: var(--el-text-color-secondary);
                min-width: 80px;
              }

              span {
                color: var(--el-text-color-primary);
                text-align: right;
              }
            }
          }

          .contact-actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-top: 20px;

            .action-btn {
              width: 100%;
            }
          }
        }

        .resume-card {
          :deep(.el-card__header) {
            padding: 16px 20px;
          }

          .card-header-title {
            display: flex;
            justify-content: space-between;
            align-items: center;

            h3 {
              margin: 0;
              font-size: 18px;
              color: var(--el-text-color-primary);
            }
          }

          .resume-viewer {
            height: calc(100vh - 300px);
            min-height: 500px;

            .pdf-viewer,
            .image-viewer {
              width: 100%;
              height: 100%;

              .resume-frame {
                width: 100%;
                height: 100%;
                border: none;
              }

              .resume-image {
                width: 100%;
                height: 100%;
                object-fit: contain;
                background: #f5f5f5;
              }
            }

            .word-viewer {
              height: 100%;
              overflow-y: auto;
              padding: 20px;
              background: var(--el-bg-color);

              .word-content {
                line-height: 1.8;
                font-size: 14px;
                color: var(--el-text-color-primary);
                white-space: pre-wrap;
                word-wrap: break-word;

                :deep(p) {
                  margin-bottom: 12px;
                  line-height: 1.8;
                }

                :deep(br) {
                  line-height: 1.6;
                }
              }
            }

            .file-preview {
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100%;
            }
          }
        }
      }
    }
  }
</style>
