import { AppRouteRecord } from '@/types/router'
import { systemRoutes } from './system'
import { exceptionRoutes } from './exception'
import { resultRoutes } from './result'
import { helpRoutes } from './help'
import { jobRoutes } from './job'
import { chartRoutes } from './chart'
import { manageRoutes } from './manage'
import { talentRoutes } from './talent'
import { candidateRoutes } from './candidate'
import { applicationRoutes } from './application'

/**
 * 导出所有模块化路由
 */
export const routeModules: AppRouteRecord[] = [
  systemRoutes,
  exceptionRoutes,
  resultRoutes,
  jobRoutes,
  chartRoutes,
  manageRoutes,
  talentRoutes,
  candidateRoutes,
  applicationRoutes,
  ...helpRoutes
]
