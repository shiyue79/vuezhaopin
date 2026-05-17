import request from '@/utils/http'

export interface ApplicationSearchParams {
  page?: number
  size?: number
  keyword?: string
  position?: string
  status?: string
  startDate?: string
}

export interface InterviewStage {
  name: string
  time?: string
  data?: string
}

export interface ApplicationItem {
  id: number
  applicant_name: string
  applicant_phone: string | null
  applicant_email: string | null
  position_name: string
  experience: string | null
  education: string | null
  city: string | null
  status: string
  applyTime: string
  tags_list: string[]
  interview_stages: InterviewStage[]
  current_stage_index: number
  resume_url: string | null
  feedback: string | null
}

export interface ApplicationListResponse {
  applications: ApplicationItem[]
  pagination: {
    current: number
    current_page: number
    total: number
    total_pages?: number
  }
  counts: {
    pending: number
    viewed: number
    interviewing: number
    finalPass: number
    hired: number
    archived: number
  }
}

/**
 * 获取候选人申请列表
 * @param params 查询参数
 * @returns 申请列表数据
 */
export function fetchGetApplicationList(params: ApplicationSearchParams) {
  return request.get<ApplicationListResponse>({
    url: '/myApp/applications/list/',
    params
  })
}

/**
 * 更新候选人状态
 * @param id 申请人ID
 * @param status 新状态
 * @returns 响应结果
 */
export function fetchUpdateApplicationStatus(id: number, status: string) {
  return request.put<any>({
    url: '/myApp/applications/updateStatus/',
    data: { id, status }
  })
}

/**
 * 安排面试
 * @param id 申请人ID
 * @param stage 面试阶段
 * @param time 面试时间
 * @param data 面试安排详情
 * @returns 响应结果
 */
export function fetchArrangeInterview(id: number, stage: string, time: string, data: string) {
  return request.post<any>({
    url: '/myApp/applications/arrangeInterview/',
    data: { id, stage, time, data }
  })
}

/**
 * 提交面试评价
 * @param id 申请人ID
 * @param comment 评价内容
 * @param passed 是否通过
 * @returns 响应结果
 */
export function fetchSubmitEvaluation(id: number, comment: string, passed: boolean) {
  return request.post<any>({
    url: '/myApp/applications/submitEvaluation/',
    data: { id, comment, passed }
  })
}

/**
 * 录用候选人
 * @param id 申请人ID
 * @returns 响应结果
 */
export function fetchHireCandidate(id: number) {
  return request.post<any>({
    url: '/myApp/applications/hire/',
    data: { id }
  })
}

/**
 * 淘汰候选人
 * @param id 申请人ID
 * @param reason 淘汰原因
 * @returns 响应结果
 */
export function fetchRejectCandidate(id: number, reason: string) {
  return request.post<any>({
    url: '/myApp/applications/reject/',
    data: { id, reason }
  })
}

/**
 * 添加标签
 * @param id 申请人ID
 * @param tag 标签名称
 * @returns 响应结果
 */
export function fetchAddTag(id: number, tag: string) {
  return request.post<any>({
    url: '/myApp/applications/addTag/',
    data: { id, tag }
  })
}

/**
 * 移除标签
 * @param id 申请人ID
 * @param tag 标签名称
 * @returns 响应结果
 */
export function fetchRemoveTag(id: number, tag: string) {
  return request.post<any>({
    url: '/myApp/applications/removeTag/',
    data: { id, tag }
  })
}

/**
 * 批量操作
 * @param ids 申请人ID列表
 * @param action 操作类型
 * @returns 响应结果
 */
export function fetchBatchOperation(ids: number[], action: string) {
  return request.post<any>({
    url: '/myApp/applications/batchOperation/',
    data: { ids, action }
  })
}

/**
 * 导出候选人数据
 * @param params 查询参数
 * @returns 导出文件
 */
export function fetchExportApplications(params: ApplicationSearchParams) {
  return request.get<Blob>({
    url: '/myApp/applications/export/',
    params,
    responseType: 'blob'
  })
}