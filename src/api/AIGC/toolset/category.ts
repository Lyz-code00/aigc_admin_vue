import request from '@/config/axios'

export interface ToolCategoryVO {
  id: number
  name: string
  code?: string
  description?: string
  sort?: number
  status?: number
  createTime?: Date
  updateTime?: Date
}

export interface CreateToolCategoryReq {
  name: string
  status: number
  sequence: number
}

// 获取工具分类分页列表
export const getToolCategoryPageApi = (params: PageParam) => {
  return request.get({ url: '/ai/toolCategory/page', params })
}

// 获取工具分类详情
export const getToolCategoryApi = (id: number) => {
  return request.get({ url: '/ai/toolCategory/get?id=' + id })
}

// 创建工具分类
export const createToolCategoryApi = (data: CreateToolCategoryReq) => {
  return request.post({ url: '/ai/toolCategory/create', data })
}

// 更新工具分类
export const updateToolCategoryApi = (data: ToolCategoryVO) => {
  return request.put({ url: '/ai/toolCategory/update', data })
}

// 删除工具分类
export const deleteToolCategoryApi = (id: number) => {
  return request.delete({ url: '/ai/toolCategory/delete?id=' + id })
}

// 获取工具分类列表
export const getSimpleToolCategoryListApi = (): Promise<ToolCategoryVO[]> => {
  return request.get({ url: '/ai/toolCategory/simple-list' })
}
