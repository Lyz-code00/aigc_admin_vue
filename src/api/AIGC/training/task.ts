/**
 * AI实训任务
 * */
import request from '@/config/axios'

export interface TrainingTaskVO {
  id: number
  title: string
  name: string
  classes: string
  startTime: Date
  endTime: Date
  content: string
  status: number
  todoExamineSize: number
  doneExamineSize: number
  todoSubmitSize: number
  doneSubmitSize: number
  resourceName: string
  className: string
}

// 更新实训任务
export function updateTrainingTaskApi(data: TrainingTaskVO) {
  return request.put({ url: '/ai/sln-task/update', data })
}

// 创建实训任务
export function createTrainingTaskApi(data: TrainingTaskVO) {
  return request.post({ url: '/ai/sln-task/create', data })
}

// 获取实训任务分页
export function getTrainingTaskPageApi(params: any) {
  return request.get({ url: '/ai/sln-task/page', params })
}

// 获得实训任务详情
export function getTrainingTaskDetailApi(id: number) {
  return request.get({ url: '/ai/sln-task/get', params: { id } })
}

// 导出实训任务
export function exportTrainingTaskApi(params: any) {
  return request.get({ url: '/ai/sln-task/export-excel', params, responseType: 'blob' })
}

// 删除实训任务
export function deleteTrainingTaskApi(id: number) {
  return request.delete({ url: '/ai/sln-task/delete', params: { id } })
}

// 批量删除实训任务
export function deleteTrainingTaskListApi(ids: number[]) {
  return request.delete({ url: '/ai/sln-task/delete-list', data: { ids } })
}
