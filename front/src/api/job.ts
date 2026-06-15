import request from '@/utils/http'

export interface JobListParams {
  page?: number
  size?: number
  work?: string
  city?: string
  education?: string
  experience?: string
  salaryMin?: number
  companySize?: string
  jobType?: string
  industry?: string
}

export interface PositionParams {
  page?: number
  size?: number
  work?: string
  city?: string
  education?: string
  experience?: string
  salary?: number
}

export interface JobItem {
  id: number
  title: string
  company: string
  companyId: number
  companySize: string
  companyLocation: string
  city: string
  industry: string
  industryCode: string
  education: string
  experience: string
  salaryMin: number
  salaryMax: number
  salaryBonus: number
  salary: string
  jobType: string
  headcount: number
  description: string
  tags: string[]
  staff: string
  staffId: number
  status: string
  urgency: string
  publishTime: string
  delete: number
}

export interface JobDetail {
  id: number
  title: string
  company: string
  companyId: number
  companySize: string
  companyLocation: string
  companyDescription: string
  city: string
  industry: string
  industryCode: string
  education: string
  experience: string
  salaryMin: number
  salaryMax: number
  salaryBonus: number
  salary: string
  jobType: string
  headcount: number
  description: string
  tags: string[]
  staff: string
  staffId: number
  status: string
  urgency: string
  publishTime: string
  delete: number
  recruiterAvatar?: string
  recruiterOnline?: boolean
  certified?: boolean
  isFavorited?: boolean
  hasApplied?: boolean
}

export interface PositionItem {
  id: number
  name: string
  industry: string
  salaryMin: number
  salaryMax: number
  city: string
  exp: string
  edu: string
  num: number
  content: string
  tags: string[]
  company: string
  staff: string
  status: string
  urgency: string
  views: number
  applications: number
  favorites: number
  candidates: number
  time: string
}

export interface JobListResponse {
  jobs: JobItem[]
  pagination: {
    current: number
    current_page: number
    total: number
    total_pages?: number
  }
}

export interface PositionResponse {
  jobs: PositionItem[]
  pagination: {
    current: number
    current_page: number
    total: number
    total_pages?: number
  }
}

// 行业数据类型
export interface IndustryItem {
  code: string
  name: string
  parent_code: string | null
}

export interface IndustryTreeItem {
  code: string
  name: string
  children?: IndustryTreeItem[]
}

/**
 * 求职者获取岗位列表
 * @param params 查询参数
 * @returns 岗位列表数据
 */
export function fetchGetJobList(params: JobListParams) {
  return request.get<JobListResponse>({
    url: '/myApp/jobs/joblist/',
    params
  })
}

/**
 * 求职者获取岗位详情
 * @param id 岗位ID
 * @returns 岗位数据
 */
export function fetchGetJobListDetail(id: number) {
  return request.post<JobDetail>({
    url: '/myApp/jobs/jobDetail/',
    data: { id }
  })
}

/**
 * 获取学历选项
 * @returns 学历选项列表
 */
export function fetchGetEducationOptions() {
  return request.get<string[]>({
    url: '/myApp/jobs/eduOptions/'
  })
}

/**
 * 获取工作经验选项
 * @returns 工作经验选项列表
 */
export function fetchGetExperienceOptions() {
  return request.get<string[]>({
    url: '/myApp/jobs/expOptions/'
  })
}

/**
 * 创建岗位
 * @param data 岗位数据
 * @returns 响应结果
 */
export function fetchCreateJob(data: any) {
  return request.post<any>({
    url: '/myApp/jobs/create/',
    data
  })
}

/**
 * 更新岗位
 * @param data 岗位数据（包含id）
 * @returns 响应结果
 */
export function fetchUpdateJob(data: any) {
  return request.put<any>({
    url: '/myApp/jobs/update/',
    data
  })
}

/**
 * 招聘者获取岗位详情
 * @param id 岗位ID
 * @returns 岗位数据
 */
export function fetchGetJobDetail(id: number) {
  return request.post<PositionItem>({
    url: '/myApp/jobs/detail/',
    data: { id }
  })
}

/**
 * 招聘者获取岗位列表
 * @param params 查询参数
 * @returns 岗位列表数据
 */
export function fetchGetPositionList(params: PositionParams) {
  return request.get<PositionResponse>({
    url: '/myApp/jobs/positionList/',
    params
  })
}

/**
 * 切换岗位状态（上线/暂停）
 * @param id 岗位ID
 * @param status 新状态
 * @returns 响应结果
 */
export function fetchToggleJobStatus(id: number, status: string) {
  return request.put<any>({
    url: '/myApp/jobs/toggleStatus/',
    data: { id, status }
  })
}

/**
 * 切换岗位关闭状态
 * @param id 岗位ID
 * @param status 新状态
 * @returns 响应结果
 */
export function fetchToggleCloseStatus(id: number, status: string) {
  return request.put<any>({
    url: '/myApp/jobs/toggleClose/',
    data: { id, status }
  })
}

/**
 * 删除岗位
 * @param id 岗位ID
 * @returns 响应结果
 */
export function fetchDeleteJob(id: number) {
  return request.del<any>({
    url: '/myApp/jobs/delete/',
    data: { id }
  })
}

/**
 * 获取行业列表（树形结构）
 * @returns 行业树形数据
 */
export function fetchGetIndustryTree() {
  return request.get<IndustryTreeItem[]>({
    url: '/myApp/industry/tree/'
  })
}

/**
 * 获取行业列表
 * @returns
 */
export function fetchGetIndustryFlat() {
  return request.get<IndustryItem[]>({
    url: '/myApp/industry/tree/'
  })
}

/**
 * 投递岗位
 * @param jobId 岗位ID
 * @returns 响应结果
 */
export function fetchApplyForJob(jobId: number) {
  return request.post<any>({
    url: '/myApp/applications/apply/',
    data: { id: jobId }
  })
}

/**
 * 收藏岗位
 * @param jobId 岗位ID
 * @returns 响应结果
 */
export function fetchFavoriteJob(jobId: number) {
  return request.post<any>({
    url: '/myApp/jobs/favorite/',
    data: { id: jobId }
  })
}

/**
 * 取消收藏岗位
 * @param jobId 岗位ID
 * @returns 响应结果
 */
export function fetchUnfavoriteJob(jobId: number) {
  return request.post<any>({
    url: '/myApp/jobs/unfavorite/',
    data: { id: jobId }
  })
}

/**
 * 获取收藏岗位列表
 * @param params 查询参数
 * @returns 收藏岗位列表
 */
export function fetchGetFavoriteJobs(params: JobListParams) {
  return request.get<JobListResponse>({
    url: '/myApp/jobs/favoriteList/',
    params
  })
}

/**
 * 获取浏览历史列表
 * @param params 查询参数
 * @returns 浏览历史列表
 */
export function fetchGetViewHistory(params: JobListParams) {
  return request.get<JobListResponse>({
    url: '/myApp/jobs/viewHistory/',
    params
  })
}

export interface RecommendJobParams {
  limit?: number
}

export interface RecommendJobItem extends JobItem {
  matchScore: number
}

export interface RecommendJobResponse {
  jobs: RecommendJobItem[]
  total: number
}

/**
 * 获取智能推荐岗位列表
 * @param params 查询参数（包含推荐数量）
 * @returns 推荐岗位列表数据
 */
export function fetchGetRecommendJobs(params: RecommendJobParams) {
  return request.get<RecommendJobResponse>({
    url: '/myApp/jobs/recommend/',
    params
  })
}
