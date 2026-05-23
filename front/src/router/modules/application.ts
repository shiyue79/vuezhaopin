import { AppRouteRecord } from '@/types/router'

export const applicationRoutes: AppRouteRecord = {
  name: 'Application',
  path: '/application',
  component: '/index/index',
  meta: {
    title: 'menus.application.title',
    icon: 'ri:user-3-line',
    roles: ['R_USER']
  },
  children: [
    {
      path: 'list',
      name: 'ApplicationList',
      component: '/application/list',
      meta: {
        title: 'menus.application.list',
        keepAlive: true,
        roles: ['R_USER']
      }
    }
  ]
}
