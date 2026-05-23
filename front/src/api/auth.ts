import request from '@/utils/http'

// ==================== 登录注册相关接口 ====================

export interface RegisterAdminParams {
  username: string
  password: string
  companyId: number
  companyName: string
}

export interface RegisterUserParams {
  username: string
  password: string
}

export interface CreateCompanyParams {
  name: string
  industry: string
  scale: string
  address: string
}

export interface CompanyItem {
  id: number
  name: string
  industry?: string
  scale?: string
  address?: string
}

/**
 * 登录
 * @param params 登录参数
 * @returns 登录响应
 */
export function fetchLogin(params: Api.Auth.LoginParams) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/myApp/users/login/',
    params
  })
}

/**
 * 获取用户信息
 * @returns 用户信息
 */
export function fetchGetUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/myApp/users/info/'
  })
}

/**
 * 退出登录
 * @returns 响应结果
 */
export function fetchLogout() {
  return request.post({
    url: '/myApp/users/logout/'
  })
}

/**
 * 更新用户信息
 * @param params 用户信息参数
 * @returns 响应结果
 */
export function fetchUpdateUserInfo(data: FormData | Api.Auth.UpdateUserInfoParams) {
  const isFormData = data instanceof FormData

  return request.put({
    url: '/myApp/users/updateInfo/',
    data: data,
    headers: isFormData
      ? { 'Content-Type': 'multipart/form-data' }
      : { 'Content-Type': 'application/json' }
  })
}

/**
 * 修改密码
 * @param params 密码参数
 * @returns 响应结果
 */
export function fetchChangePassword(params: Api.Auth.ChangePasswordParams) {
  return request.post({
    url: '/myApp/users/changePassword/',
    data: params
  })
}

/**
 * 招聘者注册（企业管理员）
 * @param params 注册参数
 * @returns 注册结果
 */
export function fetchRegisterAdmin(params: RegisterAdminParams) {
  return request.post<any>({
    url: '/myApp/users/register_admin/',
    data: params
  })
}

/**
 * 求职者注册
 * @param params 注册参数
 * @returns 注册结果
 */
export function fetchRegisterUser(params: RegisterUserParams) {
  return request.post<any>({
    url: '/myApp/users/register_user/',
    data: params
  })
}

/**
 * 创建公司
 * @param params 公司信息
 * @returns 创建的公司信息
 */
export function fetchCreateCompany(params: CreateCompanyParams) {
  return request.post<CompanyItem>({
    url: '/myApp/users/create_company/',
    data: params
  })
}

/**
 * 搜索公司
 * @param keyword 搜索关键词
 * @returns 匹配的公司列表
 */
export function fetchSearchCompany(keyword: string) {
  return request.get<CompanyItem[]>({
    url: '/myApp/users/search_company/',
    params: { keyword }
  })
}
