import request from "@/config/axios";

export interface generationVO {
  id?: number
  studentNo?: string
  userName?: string
  classId?: number
  className?: string
  type?: string
  status?: number
  inputContent?: string
  outputContent?: string
  consumeTime?: number
  updateBy?: string
  createTime?: Date
}

// 创建生成使用情况记录
export const createGenerationApi = (data: Partial<generationVO>) => {
  return request.post({ url: '/ai/generate-record/create', data })
}

// 获取生产情况使用记录分页
export const getGenerationPageApi = (params: any) => {
  return request.get({ url: '/ai/generate-record/page', params })
}

// 获取生成情况记录详情
export const getGenerationDetailApi = (id: number) => {
  return request.get({ url: '/ai/generate-record/get', params: { id } })
}

// 导出生成情况使用记录Excel
export const exportGenerationExcelApi = (params: any) => {
  return request.get({ url: '/ai/generate-record/export-excel', params, responseType: 'blob' })
}

// 删除生成情况使用记录
export const deleteGenerationApi = (id: number) => {
  return request.delete({ url: '/ai/generate-record/delete', params: { id } })
}

// 批量删除生成情况使用记录
export const batchDeleteGenerationApi = (ids: number[]) => {
  return request.post({ url: '/ai/generate-record/delete-list', data: ids })
}

// 更新生成情况使用记录
export const updateGenerationApi = (data: generationVO) => {
  return request.put({ url: '/ai/generate-record/update', data})
}
