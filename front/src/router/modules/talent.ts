import { AppRouteRecord } from '@/types/router'

export const talentRoutes: AppRouteRecord = {
  name: 'Talent',
  path: '/talent',
  component: '/index/index',
  meta: {
    title: 'menus.talent.title',
    icon: 'ri:user-3-line',
    roles: ['R_ADMIN']
  },
  children: [
    {
      path: 'list',
      name: 'TalentList',
      component: '/talent/list',
      meta: {
        title: 'menus.talent.list',
        keepAlive: true,
        roles: ['R_ADMIN']
      }
    }
  ]
}
