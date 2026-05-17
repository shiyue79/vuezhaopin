import { AppRouteRecord } from '@/types/router'

export const manageRoutes: AppRouteRecord = {
  name: 'Manage',
  path: '/manage',
  component: '/index/index',
  meta: {
    title: 'menus.manage.title',
    icon: 'ri:menu-unfold-3-line',
    roles: ['R_ADMIN']
  },
  children: [
    {
      path: 'info',
      name: 'CompanyInfo',
      component: '/manage/info',
      meta: {
        title: 'menus.manage.info',
        icon: 'ri:list-unordered',
        keepAlive: true
      }
    },
    {
      path: 'position',
      name: 'Position',
      component: '/manage/position',
      meta: {
        title: 'menus.manage.position',
        icon: 'ri:file-text-line',
        keepAlive: true,
        authList: [
          { title: '新增', authMark: 'add' },
          { title: '编辑', authMark: 'edit' }
        ]
      }
    },
    {
      path: 'detail/:id',
      name: 'PositionDetail',
      component: '/manage/detail',
      meta: {
        title: 'menus.manage.positionDetail',
        isHide: true,
        keepAlive: true,
        activePath: '/manage/position'
      }
    },
    {
      path: 'publish',
      name: 'PositionPublish',
      component: '/manage/publish',
      meta: {
        title: 'menus.manage.positionPublish',
        icon: 'ri:telegram-2-line',
        isHide: true,
        keepAlive: true,
        activePath: '/manage/position'
      }
    }
  ]
}
