import request from '@/utils/http'

/**
 * 薪资统计数据
 */
export interface SalaryStat {
  count: number
  minSalaries: number
  avg: number
  maxSalaries: number
}

/**
 * 薪资数据响应
 */
export interface SalaryDataResponse {
  barData: Record<string, Record<string, SalaryStat>>
  educations: string[]
  workExp: string[]
  lineData: string[]
  lineDa: string[]
  bonusData: Array<{ name: string; value: number }>
  BonusData?: Array<{ name: string; value: number }>
  keyCloudUrl?: string
}

/**
 * 公司位置数据项
 */
export interface CompanyLocationItem {
  name: string
  value: number
}

/**
 * 公司规模数据响应
 */
export interface CompanyDataResponse {
  pieData: Array<{ name: string; value: number }>
  companySizes: string[]
  lineData: number[]
}

/**
 * 获取薪资统计数据
 * @returns 薪资统计数据
 */
export function fetchGetSalaryData() {
  return request.get<SalaryDataResponse>({
    url: '/myApp/jobs/salary/'
  })
}

/**
 * 获取企业统计数据
 * @returns 企业统计数据
 */
export function fetchGetCompanyData() {
  return request.get<CompanyDataResponse>({
    url: '/myApp/jobs/company/'
  })
}
