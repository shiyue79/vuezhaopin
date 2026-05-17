import { AppRouteRecord } from '@/types/router'

export const chartRoutes: AppRouteRecord = {
  name: 'Chart',
  path: '/chart',
  component: '/index/index',
  meta: {
    title: 'menus.chart.title',
    icon: 'ri:pie-chart-line',
    roles: ['R_USER']
  },
  children: [
    {
      path: 'salary',
      name: 'Salary',
      component: '/chart/salary',
      meta: {
        title: 'menus.chart.salary',
        icon: 'ri:money-cny-circle-line',
        keepAlive: true
      }
    },
    {
      path: 'company',
      name: 'Company',
      component: '/chart/company',
      meta: {
        title: 'menus.chart.company',
        icon: 'ri:building-line',
        keepAlive: true
      }
    }
  ]
}
