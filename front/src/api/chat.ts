import request from '@/utils/http'

export interface ChatUser {
  id: number
  account: string
  username: string
  avatar: string | null
  online: boolean
}

export interface ChatMessage {
  id: number
  uuid: string
  user_id: string
  employer_id: string
  sender_type: string
  content: string
  type: string
  file_url: string | null
  create_time: string
  is_read: number
  sender_info?: ChatUser
  receiver_info?: ChatUser
}

export interface Conversation {
  user: ChatUser
  last_message: ChatMessage | null
  unread_count: number
}

/**
 * 获取对话列表
 * @param userType 用户类型（从登录者 account 获取）
 */
export function fetchGetConversations(userType: string) {
  return request.get<Conversation[]>({
    url: '/myApp/chat/conversations/',
    params: { userType }
  })
}

/**
 * 获取聊天记录
 * @param userId 对方用户ID
 * @param userType 对方用户类型
 */
export function fetchGetMessages(userId: string, userType: string) {
  return request.get<ChatMessage[]>({
    url: '/myApp/chat/messages/',
    params: { userId, userType }
  })
}

/**
 * 发送消息
 * @param receiver 接收者ID
 * @param content 消息内容
 * @param receiverType 接收者类型
 * @param type 消息类型（默认 text）
 * @param file_url 文件URL（可选）
 */
export function fetchSendMessage(
  receiver: string,
  content: string,
  receiverType: string,
  type: string = 'text',
  file_url: string = ''
) {
  return request.post<ChatMessage>({
    url: '/myApp/chat/send/',
    data: { receiver, content, receiverType, type, file_url }
  })
}

/**
 * 标记消息为已读
 * @param senderId 发送者ID
 * @param senderType 发送者类型
 */
export function fetchMarkAsRead(senderId: string, senderType: string) {
  return request.post<{ updated_count: number }>({
    url: '/myApp/chat/mark-read/',
    data: { senderId, senderType }
  })
}
