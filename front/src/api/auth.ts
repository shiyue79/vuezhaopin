import request from '@/utils/http'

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
