/**
 * AI实训任务
 * */
import request from '@/config/axios'

export interface  TrainingTaskVO {
  id: number
  name: string
  todoExamineSize?: number
  doneExamineSize?: number
  todoSubmitSize?: number
  doneSubmitSize?: number
  studentNo?: string
  classIds?: string // 使用逗号隔开id
  classNames?: string
  resourceId?: number
  resourceName?: string
  startTime?: Date
  endTime?: Date
  updateBy?: string

}

// 更新实训任务
export function updateTrainingTask(data: TrainingTaskVO) {
  return request.put({ url: '/ai/sln-task/update', data })
}

// 创建实训任务
export function createTrainingTask(data: TrainingTaskVO) {
  return request.post({ url: '/ai/sln-task/create', data })
}

// 获取实训任务分页
export function getTrainingTaskPage(params: any) {
  return request.get({ url: '/ai/sln-task/page', params })
}

// 获得实训任务详情
export function getTrainingTaskDetail(id: number) {
  return request.get({ url: '/ai/sln-task/get', params: { id } })
}

// 导出实训任务
export function exportTrainingTask(params: any) {
  return request.get({ url: '/ai/sln-task/export-excel', params, responseType: 'blob' })
}

// 删除实训任务
export function deleteTrainingTask(id: number) {
  return request.delete({ url: '/ai/sln-task/delete', params: { id } })
}

// 批量删除实训任务
export function deleteTrainingTaskList(ids: number[]) {
  return request.delete({ url: '/ai/sln-task/delete-list', data: { ids } })
}
