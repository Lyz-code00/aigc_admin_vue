/**
 * AI实训资源
 * */
import request from "@/config/axios"

export interface resourceVO {
  id?: number
  name: string
  content?: string
  classIds?: number
  classNames?: string
  startTime?: Date
  endTime?: Date
  typeCode?: number
  typeName?: string
  difficultyCode?: number
  difficultyName?: string
  stepSize?: number
  aiCorrect?: boolean
  createTime?: Date
  updateBy?: string
  status?: number
  resourceStepList?: any
}

// 更新AI实训资源 /ai/sln-resource/update PUT
export function updateResourceApi(data: any) {
  return request.put({
    url: '/ai/sln-resource/update',
    data
  })
}

// 发布AI实训资源（只传入发布班级及状态值 0 未发布 1 已发布）
export function publishResourceApi(id: number, status: number) {
  return request.put({ url: '/ai/sln-resource/release', params: { id, status }})
}

// 创建AI实训资源 /ai/sln-resource/create POST
export function createResourceApi(data: resourceVO) {
  return request.post({
    url: '/ai/sln-resource/create',
    data
  })
}

// 获得AI实训资源分页 /ai/sln-resource/page GET
export function getResourcePageApi(params: any) {
  return request.get({
    url: '/ai/sln-resource/page',
    params
  })
}

// 获得AI实训资源详情 /ai/sln-resource/get GET
export function getResourceDetailApi(id: number) {
  return request.get({
    url: '/ai/sln-resource/get',
    params: { id }
  })
}

// 导出AI实训资源Excel /ai/sln-resource/export-excel GET
export function exportResourceExcelApi(params: any) {
  return request.get({
    url: '/ai/sln-resource/export-excel',
    params,
    responseType: 'blob'
  })
}

// 删除AI实训资源 /ai/sln-resource/delete DELETE
export function deleteResourceApi(id: number) {
  return request.delete({
    url: '/ai/sln-resource/delete',
    params: { id }
  })
}

// 批量删除AI实训资源 /ai/sln-resource/delete-list DELETE
export function deleteResourceListApi(ids: number[]) {
  return request.delete({
    url: '/ai/sln-resource/delete-list',
    data: ids
  })
}

