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

// 工具跳转记录统计
export const getToolRecordApi = (params: any) => {
  return request.get({
    url: '/ai/home/getPageRecordCount',
    params
  })
}

// 获取本周工具使用趋势
export const getToolTrendApi = (params: any) => {
  return request.get({
    url: '/ai/home/getToolUsedTrend',
    params
  })
}

// 热门工具排行
export const getHotToolRankApi = (params: any) => {
  return request.get({
    url: '/ai/home/getHotToolCount',
    params
  })
}

// 近7天活跃趋势
export const getToolSevenActiveTrendApi = (params: any) => {
  return request.get({
    url: '/ai/home/getToolSevenUsedTrend',
     params
  })
}

// 模型使用分布
export const getModelDistributionApi = (params: any) => {
  return request.get({
    url: '/ai/home/getModelCount',
     params
  })
}

// 周使用早中晚热力图
export const getWeekToolHeatMapApi = (params: any) => {
  return request.get({
    url: '/ai/home/getWeekHotCount',
     params
  })
}

