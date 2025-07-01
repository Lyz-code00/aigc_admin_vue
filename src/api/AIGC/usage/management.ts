import request from '@/config/axios'

export interface managementVO {
  id: number
  userId?: number
  userName: string
  studentNo?: number
  className?: string
  imageSize?: number
  imageUsedSize?: number
  videoSize?: number
  videoUsedSize?: number
  musicSize?: number
  musicUsedSize?: number
  textSize?: number
  textUsedSize?: number
  updateBy?: string
  lastTime?: Date
}

// 获得使用情况详情
export const getManagementDetailApi = (id: number) => {
  return request.get({ url: '/ai/token-manage/get', params: { id } })
}

// 获得使用情况分页
export const getManagementPageApi = (params: any) => {
  return request.get({ url: '/ai/token-manage/page', params })
}

// 更新使用情况
export const updateManagementApi = (data: managementVO) => {
  return request.put({ url: '/ai/token-manage/update', data })
}

// 删除使用情况
export const deleteManagementApi = (id: number) => {
  return request.delete({ url: '/ai/token-manage/delete', params: { id } })
}

// 重置/批量重置使用情况
export const resetManagementApi = (ids: number | number[]) => {
  return request.put({
    url: '/ai/token-manage/reset',
    data: Array.isArray(ids) ? { ids } : { id: ids }
  })
}
