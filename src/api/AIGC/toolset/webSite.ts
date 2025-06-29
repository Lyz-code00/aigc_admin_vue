import request from '@/config/axios'

export interface ToolWebVO {
  id: number
  name: string
  icon?: string
  linkUrl?: string
  sequence?: number
  status?: number
  createTime?: Date
  categoryCode?: string
  categoryName?: string
}

// 更新工具-网站 /ai/tool/update put请求
export const updateToolWebApi = (data: ToolWebVO) => {
  return request.put({ url: '/ai/tool/update', data })
}

// 创建工具-网站 /ai/tool/create post请求
export const createToolWebApi = (data: any) => {
  return request.post({ url: '/ai/tool/create', data })
}

// 获得工具-网站列表 /ai/tool/simple-list get请求
export const getToolWebListApi = () => {
  return request.get({ url: '/ai/tool/simple-list' })
}

// 获得工具-网站分页 /ai/tool/page get请求
export const getToolWebPageApi = (params: PageParam) => {
  return request.get({ url: '/ai/tool/page', params })
}

// 获得工具-网站 /ai/tool/get get请求
export const getToolWebApi = (id: number) => {
  return request.get({ url: '/ai/tool/get?id=' + id })
}

// 删除工具-网站 /ai/tool/delete delete请求
export const deleteToolWebApi = (id: number) => {
  return request.delete({ url: '/ai/tool/delete?id=' + id })
}
