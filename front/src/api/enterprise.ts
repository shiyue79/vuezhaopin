import request from '@/utils/http'

/**
 * 企业认证参数
 */
export interface CertificationParams {
  enterpriseName: string
  creditCode: string
  legalPerson: string
  businessLicense: string | File

  [key: string]: any
}

/**
 * 企业信息参数
 */
export interface EnterpriseInfoParams {
  enterpriseName?: string
  enterpriseType?: string
  industry?: string
  scale?: string
  establishedDate?: string
  registeredCapital?: string
  address?: string
  introduction?: string
  website?: string
  email?: string
  phone?: string

  [key: string]: any
}

/**
 * 企业信息响应
 */
export interface EnterpriseInfo {
  id: number
  enterpriseName: string
  enterpriseType: string
  industry: string
  scale: string
  establishedDate: string
  registeredCapital: string
  address: string
  introduction: string
  website: string
  email: string
  phone: string
  creditCode: string
  legalPerson: string
  isCertified: boolean
  certificationStatus: string

  [key: string]: any
}

/**
 * 认证响应
 */
export interface CertificationResponse {
  success: boolean
  message: string
  data?: any
}

/**
 * 保存企业信息
 * @param data 企业信息表单数据
 * @returns 响应结果
 */
export function fetchSaveEnterpriseInfo(data: EnterpriseInfoParams | FormData) {
  const isFormData = data instanceof FormData

  return request.post<CertificationResponse>({
    url: '/myApp/employer/enterpriseInfo/',
    data: data,
    headers: isFormData
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' }
  })
}

/**
 * 获取企业信息
 * @returns 企业信息数据
 */
export function fetchGetEnterpriseInfo() {
  return request.get<EnterpriseInfo>({
    url: '/myApp/employer/enterpriseInfo/'
  })
}

/**
 * 提交企业认证
 * @param data 认证表单数据
 * @returns 响应结果
 */
export function fetchSubmitCertification(data: CertificationParams | FormData) {
  const isFormData = data instanceof FormData

  return request.post<CertificationResponse>({
    url: '/myApp/employer/submitCertification/',
    data: data,
    headers: isFormData
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' }
  })
}

/**
 * 更新企业信息
 * @param id 企业ID
 * @param data 企业信息表单数据
 * @returns 响应结果
 */
export function fetchUpdateEnterpriseInfo(data: EnterpriseInfoParams | FormData) {
  const isFormData = data instanceof FormData

  return request.put<CertificationResponse>({
    url: `/myApp/employer/saveEnterpriseInfo/`,
    data: data,
    headers: isFormData
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' }
  })
}
