import request from '@/config/axios'

// 获取Token使用趋势
export const getTokenTrendApi = (params: any) => {
  return request.get({
    url: '/ai/home/getTokenUsedTrend',
    params
  })
}

// 获取多模态Token使用详情
export const getTokenDetailApi = (params: any) => {
  return request.get({
    url: '/ai/home/getTokenTypeCount',
    params
  })
}

// 获取Token数量监控
export const getTokenMonitorApi = (params: any) => {
  return request.get({
    url: '/ai/home/getTokenCount',
    params
  })
}

// 获取顶部数据统计数量
export const getCountApi = (params: any) => {
  return request.get({
    url: '/ai/home/getStatisticsCount',
    params
  })
}
