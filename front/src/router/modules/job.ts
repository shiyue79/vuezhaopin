import { AppRouteRecord } from '@/types/router'

export const jobRoutes: AppRouteRecord = {
  name: 'Job',
  path: '/job',
  component: '/index/index',
  meta: {
    title: 'menus.job.title',
    icon: 'ri:briefcase-line',
    roles: ['R_USER']
  },
  children: [
    {
      path: 'list',
      name: 'JobList',
      component: '/job/list',
      meta: {
        title: 'menus.job.list',
        icon: 'ri:list-unordered',
        keepAlive: true
      }
    },
    {
      path: 'recommend',
      name: 'Recommend',
      component: '/job/recommend',
      meta: {
        title: 'menus.job.recommend',
        icon: 'ri:star-line',
        keepAlive: true
      }
    },
    {
      path: 'enterprise',
      name: 'Enterprise',
      component: '/job/enterprise',
      meta: {
        title: 'menus.job.enterprise',
        icon: 'ri:building-4-line',
        keepAlive: true
      }
    },
    {
      path: 'detail',
      name: 'JobDetail',
      component: '/job/detail',
      meta: {
        title: 'menus.job.detail',
        icon: 'ri:file-text-line',
        isHide: true,
        keepAlive: false
      }
    }
  ]
}
