<template>
  <div class="page-content flex !p-0 max-md:flex-col" :style="{ height: containerMinHeight }">
    <ElRow>
      <ElCol :span="12">
        <div class="grid-content ep-bg-purple" />
      </ElCol>
      <ElCol :span="12">
        <div class="grid-content ep-bg-purple-light" />
      </ElCol>
    </ElRow>
    <div
      class="box-border w-90 h-full p-5 border-r border-g-300 max-md:w-full max-md:h-42 max-md:border-r-0"
    >
      <div class="pb-5 max-md:!hidden">
        <div class="flex-c gap-3">
          <ElAvatar
            :size="50"
            :src="currentUser?.avatar || '@imgs/user/avatar.webp'"
            alt="头像"
            class="avatar"
          />
          <div>
            <div class="text-base font-medium">{{ currentUser?.username }}</div>
            <div class="mt-1 text-xs text-g-500">在线</div>
          </div>
        </div>
        <div class="mt-3">
          <ElInput v-model="searchQuery" placeholder="搜索联系人" prefix-icon="Search" clearable />
        </div>
        <ElDropdown trigger="click" placement="bottom-start">
          <span class="mt-5 c-p">
            排序方式
            <ElIcon class="el-icon--right">
              <arrow-down />
            </ElIcon>
          </span>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem @click="sortByTime">按时间排序</ElDropdownItem>
              <ElDropdownItem @click="sortByName">按名称排序</ElDropdownItem>
              <ElDropdownItem @click="markAllAsRead">全部标为已读</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>
      <ElScrollbar>
        <div
          v-for="item in filteredConversations"
          :key="item.user.id"
          class="flex-c p-3 c-p rounded-lg tad-200 hover:bg-active-color/30 mb-1"
          :class="{ 'bg-active-color': selectedConversation?.user.id === item.user.id }"
          @click="selectConversation(item)"
        >
          <div class="relative mr-3">
            <ElAvatar :size="40" :src="getFullAvatarUrl(item.user.avatar)">
              {{ (item.user.realname || item.user.username || '').charAt(0) }}
            </ElAvatar>
            <div
              class="absolute right-1 bottom-1 size-2 rounded-full"
              :class="item.user.online ? 'bg-success/100' : 'bg-error/100'"
            ></div>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex-cb mb-1">
              <span class="text-sm font-medium">{{ item.user.realname || item.user.username }}</span>
              <span class="text-xs text-g-600">{{
                formatTime(item.last_message?.create_time)
              }}</span>
            </div>
            <div class="flex-cb">
              <span
                class="overflow-hidden text-xs text-g-600 text-ellipsis whitespace-nowrap flex-1"
                >{{ item.last_message?.content || '暂无消息' }}</span
              >
              <ElBadge
                v-if="item.unread_count > 0"
                :value="item.unread_count"
                :max="99"
                class="ml-2"
              />
            </div>
          </div>
        </div>
      </ElScrollbar>
    </div>
    <div class="box-border flex-1 h-full max-md:h-[calc(70%-30px)]">
      <div class="flex-cb pt-4 px-4 pb-0 mb-5">
        <div>
          <span class="text-base font-medium">{{ selectedConversation?.user.realname || selectedConversation?.user.username }}</span>
          <div class="flex-c gap-1 mt-1.5">
            <div
              class="w-2 h-2 rounded-full"
              :class="selectedConversation?.user.online ? 'bg-success/100' : 'bg-danger/100'"
            ></div>
            <span class="text-xs text-g-600">{{
              selectedConversation?.user.online ? '在线' : '离线'
            }}</span>
          </div>
        </div>
      </div>
      <div class="flex flex-col h-[calc(100%-85px)]">
        <!-- 聊天消息区域 -->
        <div
          class="flex-1 py-7.5 px-4 overflow-y-auto border-t-d [&::-webkit-scrollbar]:!w-1"
          ref="messageContainer"
          v-loading="loading"
        >
          <template v-for="message in messages" :key="message.id">
            <div
              :class="[
                'flex gap-2 items-start w-full mb-7.5',
                isCurrentUserSender(message) ? 'flex-row-reverse' : 'flex-row justify-start'
              ]"
            >
              <ElAvatar
                :size="32"
                :src="
                  isCurrentUserSender(message)
                    ? currentUser.avatar
                    : getFullAvatarUrl(message.sender_info?.avatar)
                "
                class="flex-shrink-0"
              />
              <div
                class="flex flex-col max-w-[70%]"
                :class="isCurrentUserSender(message) ? 'items-end' : 'items-start'"
              >
                <div
                  class="flex gap-2 mb-1 text-xs"
                  :class="isCurrentUserSender(message) ? 'flex-row-reverse' : 'flex-row'"
                >
                  <span class="font-medium">
                    {{
                      isCurrentUserSender(message) ? '我' : message.sender_info?.realname || '对方'
                    }}
                  </span>
                  <span class="text-g-600">{{ formatMessageTime(message.create_time) }}</span>
                </div>
                <div
                  class="py-2.5 px-3.5 text-sm leading-[1.4] rounded-md"
                  :class="isCurrentUserSender(message) ? '!bg-theme/15' : '!bg-active-color'"
                  >{{ message.content }}
                </div>
              </div>
            </div>
          </template>
          <ElEmpty v-if="!loading && messages.length === 0" description="暂无消息" />
        </div>

        <!-- 聊天输入区域 -->
        <div class="p-4">
          <ElInput
            v-model="messageText"
            type="textarea"
            :rows="3"
            placeholder="输入消息"
            resize="none"
            @keyup.enter.prevent="sendMessage"
          >
            <template #append>
              <div class="flex gap-2 py-2">
                <ElButton :icon="Paperclip" circle plain />
                <ElButton :icon="Picture" circle plain />
                <ElButton type="primary" @click="sendMessage" v-ripple>发送</ElButton>
              </div>
            </template>
          </ElInput>
          <div class="flex-cb mt-3">
            <div class="flex-c">
              <ArtSvgIcon icon="ri:image-line" class="mr-5 c-p text-g-600 text-lg" />
              <ArtSvgIcon icon="ri:emotion-happy-line" class="mr-5 c-p text-g-600 text-lg" />
            </div>
            <ElButton type="primary" @click="sendMessage" v-ripple class="min-w-20">发送</ElButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { Picture, Paperclip, ArrowDown } from '@element-plus/icons-vue'
  import { mittBus } from '@/utils/sys'
  import meAvatar from '@/assets/images/avatar/avatar5.webp'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import {
    fetchGetConversations,
    fetchGetMessages,
    fetchSendMessage,
    fetchMarkAsRead,
    type ChatMessage,
    type Conversation
  } from '@/api/chat'
  import { useUserStore } from '@/store/modules/user'
  import { ElMessage } from 'element-plus'

  defineOptions({ name: 'TemplateChat' })

  const { containerMinHeight } = useAutoLayoutHeight()
  const userStore = useUserStore()

  // 获取 API 基础 URL
  const apiBaseUrl = import.meta.env.VITE_API_URL || ''

  // 处理头像 URL（如果是相对路径则拼接完整 URL）
  const getFullAvatarUrl = (avatarPath?: string | null): string => {
    if (!avatarPath) return meAvatar
    // 如果已经是完整 URL（以 http 开头），直接返回
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
      return avatarPath
    }
    // 如果是相对路径，拼接 API 基础 URL
    const baseUrl = apiBaseUrl.replace(/\/$/, '') // 移除末尾的斜杠
    const path = avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`
    return `${baseUrl}${path}`
  }

  // 当前用户信息
  const currentUser = computed(() => ({
    id: userStore.info?.userId || 0,
    username: userStore.info?.realName || userStore.info?.username || '当前用户',
    avatar: getFullAvatarUrl(userStore.info?.avatar),
    online: true
  }))

  const searchQuery = ref('')
  const isOnline = ref(true)
  const selectedConversation = ref<Conversation | null>(null)
  const messageText = ref('')
  const messageContainer = ref<HTMLElement | null>(null)
  const loading = ref(false)

  const currentUserType = computed(() => {
    const roles = userStore.info?.roles
    if (roles && roles.length > 0) {
      if (roles === 'R_USER') return 'user'
      else if (roles === 'R_ADMIN') return 'admin'
    }
    return 'user' // 默认类型
  })

  // 判断是否为当前用户发送的消息
  const isCurrentUserSender = (message: ChatMessage) => {
    return currentUserType.value === message.sender_type
  }

  // 对话列表（来自后端）
  const conversationsFromServer = ref<Conversation[]>([])

  // 模拟对话（用于新联系人）
  const mockConversation = ref<(Conversation & { isMock?: boolean }) | null>(null)

  // 消息列表
  const messages = ref<ChatMessage[]>([])

  // 合并后的对话列表（模拟对话 + 后端数据）
  const conversations = computed(() => {
    if (!mockConversation.value) return conversationsFromServer.value

    // 检查这个人才是否已存在于真实对话中
    const exists = conversationsFromServer.value.some(
      (c) => c.user.id === mockConversation.value?.user.id
    )

    if (exists) {
      // 如果已存在，说明已经有真实记录了
      return conversationsFromServer.value
    } else {
      // 如果不存在，将模拟对话添加到列表最前面
      return [mockConversation.value, ...conversationsFromServer.value]
    }
  })

  // 过滤后的对话列表
  const filteredConversations = computed(() => {
    if (!searchQuery.value) return conversations.value
    return conversations.value.filter((item) => {
      const displayName = item.user.realname || item.user.username || ''
      return displayName.toLowerCase().includes(searchQuery.value.toLowerCase())
    })
  })

  // 格式化时间显示
  const formatTime = (time?: string) => {
    if (!time) return ''
    const date = new Date(time)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    return date.toLocaleDateString()
  }

  // 格式化消息时间
  const formatMessageTime = (time: string) => {
    if (!time) return ''
    const date = new Date(time)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // 从 sessionStorage 恢复模拟对话
  const loadMockConversationFromStorage = () => {
    const stored = sessionStorage.getItem('chatTargetUser')
    if (stored) {
      try {
        const talent = JSON.parse(stored)
        // 创建模拟对话
        mockConversation.value = {
          user: {
            id: talent.id,
            username: talent.username,
            realname: talent.realname,
            account: talent.account,
            avatar: talent.avatar,
            online: talent.online
          },
          last_message: null,
          unread_count: 0,
          isMock: true
        }
      } catch (e) {
        console.error('解析人才信息失败', e)
      }
    }
  }

  // 获取对话列表
  const loadConversations = async () => {
    try {
      const data = await fetchGetConversations(currentUserType.value)
      conversationsFromServer.value = data || []
    } catch (error) {
      console.error('获取对话列表失败:', error)
    }
  }

  // 选择对话
  const selectConversation = async (conversation: Conversation & { isMock?: boolean }) => {
    selectedConversation.value = conversation

    // 标记为已读
    if (conversation.unread_count > 0 && !conversation.isMock) {
      try {
        await fetchMarkAsRead(String(conversation.user.id), currentUserType.value)
        conversation.unread_count = 0
      } catch (error) {
        console.error('标记已读失败:', error)
      }
    }

    // 如果是模拟对话，加载空消息
    if (conversation.isMock) {
      messages.value = []
    } else {
      // 加载真实消息
      await loadMessages(String(conversation.user.id), conversation.user.account)
    }
  }

  // 加载消息
  const loadMessages = async (userId: string, userType: string) => {
    loading.value = true
    try {
      const data = await fetchGetMessages(userId, userType)
      messages.value = data || []
      scrollToBottom()
    } catch (error) {
      console.error('获取消息失败:', error)
      ElMessage.error('获取消息失败')
    } finally {
      loading.value = false
    }
  }

  // 发送消息
  const sendMessage = async () => {
    const text = messageText.value.trim()

    if (!text) {
      ElMessage.warning('请输入消息内容')
      return
    }

    if (!selectedConversation.value) {
      ElMessage.warning('请先选择一个对话')
      return
    }

    try {
      const receiverType = selectedConversation.value.user.account
      const receiverId = String(selectedConversation.value.user.id)

      const message = await fetchSendMessage(receiverId, text, receiverType)

      // 添加到消息列表
      messages.value.push(message)
      messageText.value = ''
      scrollToBottom()

      // 如果当前是模拟对话
      if ((selectedConversation.value as any).isMock) {
        // 更新模拟对话的 last_message
        if (mockConversation.value) {
          mockConversation.value.last_message = message
          mockConversation.value.isMock = false
        }

        // 清除模拟对话，让它变成真实对话
        mockConversation.value = null

        // 触发重新加载对话列表
        await loadConversations()
      } else {
        // 正常更新真实对话
        const conv = conversationsFromServer.value.find(
          (c) => c.user.id === selectedConversation.value?.user.id
        )
        if (conv) {
          conv.last_message = message
        }
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      ElMessage.error('发送消息失败')
    }
  }

  // 滚动到底部
  const scrollToBottom = () => {
    setTimeout(() => {
      if (messageContainer.value) {
        messageContainer.value.scrollTop = messageContainer.value.scrollHeight
      }
    }, 100)
  }

  // 按时间排序
  const sortByTime = () => {
    conversationsFromServer.value.sort((a, b) => {
      const timeA = a.last_message?.create_time || ''
      const timeB = b.last_message?.create_time || ''
      return new Date(timeB).getTime() - new Date(timeA).getTime()
    })
  }

  // 按名称排序
  const sortByName = () => {
    conversationsFromServer.value.sort((a, b) => a.user.username.localeCompare(b.user.username))
  }

  // 全部标记为已读
  const markAllAsRead = async () => {
    try {
      for (const conv of conversationsFromServer.value) {
        if (conv.unread_count > 0) {
          await fetchMarkAsRead(String(conv.user.id), currentUserType.value)
          conv.unread_count = 0
        }
      }
      ElMessage.success('已全部标记为已读')
    } catch (error) {
      console.error('标记已读失败:', error)
      ElMessage.error('操作失败')
    }
  }

  // 定时轮询新消息
  let pollingTimer: number | null = null

  const startPolling = () => {
    pollingTimer = window.setInterval(async () => {
      if (selectedConversation.value) {
        try {
          const data = await fetchGetMessages(
            String(selectedConversation.value.user.id),
            selectedConversation.value.user.account
          )
          if (data && data.length > messages.value.length) {
            messages.value = data
            scrollToBottom()
          }
        } catch (error) {
          console.error('轮询消息失败:', error)
        }
      }

      // 同时更新对话列表
      await loadConversations()
    }, 3000) // 每3秒轮询一次
  }

  const stopPolling = () => {
    if (pollingTimer) {
      clearInterval(pollingTimer)
      pollingTimer = null
    }
  }

  onMounted(async () => {
    scrollToBottom()
    mittBus.on('openChat', () => {
      // 打开聊天窗口
    })

    // 0. 先检查是否有跳转标记，如果有则保存目标用户信息
    const fromJobPage = sessionStorage.getItem('from_job_page')
    const fromTalentPage = sessionStorage.getItem('from_talent_page')
    const fromApplicationPage = sessionStorage.getItem('from_application_page')
    const fromCandidatePage = sessionStorage.getItem('from_candidate_page')
    let targetUser = null

    if (
      fromJobPage === 'true' ||
      fromTalentPage === 'true' ||
      fromApplicationPage === 'true' ||
      fromCandidatePage === 'true'
    ) {
      const stored = sessionStorage.getItem('chatTargetUser')
      if (stored) {
        try {
          targetUser = JSON.parse(stored)
        } catch (e) {
          console.error('解析目标用户失败', e)
        }
      }
    }

    // 1. 从 sessionStorage 恢复模拟对话
    loadMockConversationFromStorage()

    // 2. 加载真实对话列表（等待完成）
    await loadConversations()

    // 3. 等待 DOM 更新
    await nextTick()

    // 4. 如果从岗位列表页面跳转过来，自动选中目标对话
    if (fromJobPage === 'true') {
      // 清除标记
      sessionStorage.removeItem('from_job_page')

      // 优先选中目标用户的对话
      if (targetUser) {
        const targetConv = conversationsFromServer.value.find((c) => c.user.id === targetUser.id)
        if (targetConv) {
          selectConversation(targetConv)
        } else if (mockConversation.value) {
          // 如果后端还没有这个对话，选中模拟对话
          selectConversation(mockConversation.value as any)
        } else if (conversations.value.length > 0) {
          selectConversation(conversations.value[0])
        }
      } else if (mockConversation.value) {
        selectConversation(mockConversation.value as any)
      } else if (conversations.value.length > 0) {
        selectConversation(conversations.value[0])
      }
    }
    // 5. 如果从人才管理页面跳转过来，自动选中模拟对话
    else if (fromTalentPage === 'true') {
      // 清除标记
      sessionStorage.removeItem('from_talent_page')

      // 优先选中模拟对话，如果没有则选中第一个
      if (mockConversation.value) {
        selectConversation(mockConversation.value as any)
      } else if (conversations.value.length > 0) {
        selectConversation(conversations.value[0])
      }
    }
    // 6. 如果从投递列表页面跳转过来，自动选中模拟对话
    else if (fromApplicationPage === 'true') {
      // 清除标记
      sessionStorage.removeItem('from_application_page')

      // 优先选中模拟对话，如果没有则选中第一个
      if (mockConversation.value) {
        selectConversation(mockConversation.value as any)
      } else if (conversations.value.length > 0) {
        selectConversation(conversations.value[0])
      }
    }
    // 7. 如果从候选人管理页面跳转过来，自动选中模拟对话
    else if (fromCandidatePage === 'true') {
      // 清除标记
      sessionStorage.removeItem('from_candidate_page')

      // 优先选中模拟对话，如果没有则选中第一个
      if (mockConversation.value) {
        selectConversation(mockConversation.value as any)
      } else if (conversations.value.length > 0) {
        selectConversation(conversations.value[0])
      }
    }

    // 8. 启动轮询
    startPolling()
  })

  // 处理 keep-alive 激活时的逻辑
  onActivated(async () => {
    // 0. 先检查是否有跳转标记
    const fromJobPage = sessionStorage.getItem('from_job_page')
    const fromTalentPage = sessionStorage.getItem('from_talent_page')
    const fromApplicationPage = sessionStorage.getItem('from_application_page')
    const fromCandidatePage = sessionStorage.getItem('from_candidate_page')
    let targetUser = null

    if (
      fromJobPage === 'true' ||
      fromTalentPage === 'true' ||
      fromApplicationPage === 'true' ||
      fromCandidatePage === 'true'
    ) {
      const stored = sessionStorage.getItem('chatTargetUser')
      if (stored) {
        try {
          targetUser = JSON.parse(stored)
        } catch (e) {
          console.error('解析目标用户失败', e)
        }
      }
    }

    // 从 sessionStorage 恢复模拟对话（每次激活时都读取）
    loadMockConversationFromStorage()

    await nextTick()

    // 如果从岗位列表页面跳转过来，重新选中
    if (fromJobPage === 'true') {
      sessionStorage.removeItem('from_job_page')

      if (targetUser) {
        const targetConv = conversationsFromServer.value.find((c) => c.user.id === targetUser.id)
        if (targetConv) {
          selectConversation(targetConv)
        } else if (mockConversation.value) {
          selectConversation(mockConversation.value as any)
        }
      }
    }
    // 如果从人才管理页面跳转过来，重新选中
    else if (fromTalentPage === 'true' && mockConversation.value) {
      sessionStorage.removeItem('from_talent_page')
      selectConversation(mockConversation.value as any)
    }
    // 如果从投递列表页面跳转过来，重新选中
    else if (fromApplicationPage === 'true' && mockConversation.value) {
      sessionStorage.removeItem('from_application_page')
      selectConversation(mockConversation.value as any)
    }
    // 如果从候选人管理页面跳转过来，重新选中
    else if (fromCandidatePage === 'true' && mockConversation.value) {
      sessionStorage.removeItem('from_candidate_page')
      selectConversation(mockConversation.value as any)
    }
  })

  onUnmounted(() => {
    stopPolling()
  })
</script>
