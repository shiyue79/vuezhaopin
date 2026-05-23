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
      path: 'detail',
      name: 'JobDetail',
      component: '/job/detail',
      meta: {
        title: 'menus.job.detail',
        icon: 'ri:file-text-line',
        isHide: true,
        keepAlive: false
      }
    },
    {
      path: 'favorite',
      name: 'JobFavorite',
      component: '/job/favorite',
      meta: {
        title: 'menus.job.favorite',
        icon: 'ri:star-line',
        keepAlive: true
      }
    }
  ]
}
