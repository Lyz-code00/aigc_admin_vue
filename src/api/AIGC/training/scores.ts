/**
 * AI实训任务--用户分数记录
 */
import request from '@/config/axios'

export interface TrainingScoreVO {
  id: number
  slnTaskId: number
  userId?: number
  userName?: string
  aiScore?: number
  userSocre?: number
  studentNo?: string
  classId?: number
  className?: string
  resourceName?: string
  resourceId?: number
  type?: string
  content?: string
  submitTime?: Date
  createTime?: Date
  updateBy?: string
  status?: number
}

// 更新AI实训任务 用户分数记录
export function updateTrainingScoreApi(data: TrainingScoreVO) {
  return request.put({
    url: '/ai/sln-task-record/update',
    data
  })
}

// 创建AI实训任务 用户分数记录
export function createTrainingScoreApi(data: TrainingScoreVO) {
  return request.post({
    url: '/ai/sln-task-record/create',
    data
  })
}

// 获得AI实训任务 用户分数记录分页
export function getTrainingScorePageApi(params: any) {
  return request.get({
    url: '/ai/sln-task-record/page',
    params
  })
}

// 获得AI实训任务 用户分数记录详情
export function getTrainingScoreDetailApi(id: number) {
  return request.get({
    url: '/ai/sln-task-record/get',
    params: { id }
  })
}

// 导出AI实训任务 用户分数记录Excel
export function exportTrainingScoreExcelApi(params: any) {
  return request.get({
    url: '/ai/sln-task-record/export-excel',
    params,
    responseType: 'blob'
  })
}

// 删除AI实训任务 用户分数记录
export function deleteTrainingScoreApi(id: number) {
  return request.delete({
    url: '/ai/sln-task-record/delete',
    params: { id }
  })
}

// 批量删除AI实训任务 用户分数记录
export function deleteTrainingScoreListApi(ids: number[]) {
  return request.delete({
    url: '/ai/sln-task-record/delete-list',
    data: { ids }
  })
}
