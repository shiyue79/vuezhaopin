import request from '@/utils/http'

export interface TalentSearchParams {
  page?: number
  size?: number
  keyword?: string
  experience?: string
  education?: string
  location?: string
}

export interface TalentItem {
  id: number
  username: string
  realName: string | null
  sex: string | null
  age: number | null
  mobile: string | null
  email: string | null
  education: string | null
  experience: string | null
  city: string | null
  work: string | null
  resume: string | null
  avatar?: string | null
  isOnline?: boolean
  lastActiveTime?: string
  advantages?: string[]
}

export interface MatchAnalysis {
  overallMatch: number
  experienceMatch: number
  educationMatch: number
  advantages: string[]
  suggestions: string[]
}

export interface TalentListResponse {
  talents: TalentItem[]
  pagination: {
    current: number
    current_page: number
    total: number
    total_pages?: number
  }
}

/**
 * 获取人才列表
 * @param params 查询参数
 * @returns 人才列表数据
 */
export function fetchGetTalentList(params: TalentSearchParams) {
  return request.get<TalentListResponse>({
    url: '/myApp/talents/list/',
    params
  })
}

/**
 * 获取推荐人才列表
 * @returns 推荐人才列表
 */
export function fetchGetRecommendedTalents() {
  return request.get<TalentItem[]>({
    url: '/myApp/talents/recommended/'
  })
}

/**
 * 获取候选人匹配分析
 * @param id 候选人ID
 * @returns 匹配分析报告
 */
export function fetchGetMatchAnalysis(id: number) {
  return request.get<MatchAnalysis>({
    url: `/myApp/talents/analysis/`,
    data: { id }
  })
}
