import { AppRouteRecord } from '@/types/router'

export const candidateRoutes: AppRouteRecord = {
  name: 'Candidate',
  path: '/candidate',
  component: '/index/index',
  meta: {
    title: 'menus.candidate.title',
    icon: 'ri:user-3-line',
    roles: ['R_ADMIN']
  },
  children: [
    {
      path: 'list',
      name: 'CandidateList',
      component: '/candidate/list',
      meta: {
        title: 'menus.candidate.list',
        keepAlive: true,
        roles: ['R_ADMIN']
      }
    },
    {
      path: 'detail/:id',
      name: 'CandidateDetail',
      component: '/candidate/detail',
      meta: {
        title: 'menus.candidate.detail',
        isHide: true,
        keepAlive: true
      }
    }
  ]
}
