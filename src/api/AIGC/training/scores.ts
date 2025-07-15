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

// 获得AI实训任务 用户分数记录分页-获取任务下的回答列表
export function getTrainingScorePageApi(params: any) {
  return request.get({
    url: '/ai/sln-task-record/page',
    params
  })
}

// 导出AI实训任务 用户分数记录Excel-导出成绩
export function exportTrainingScoreExcelApi(params: any) {
  return request.download({
    url: '/ai/sln-task-record/export-excel',
    params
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


/**
 * 任务审批-评分相关接口
 * */
// 获取实训任务学生答题信息 /ai/sln-task-record/getStudentTask get
export function getStudentTaskApi(params: any) {
  return request.get({
    url: '/ai/sln-task-record/getStudentTask',
    params
  })
}

// 获取实训任务 学生分数记录 /ai/sln-task-record/get get
export function getStudentScoreApi(params: any) {
  return request.get({
    url: '/ai/sln-task-record/get',
    params
  })
}

//  更新实训任务 学生分数记录 /ai/sln-task-record/update put
export function updateStudentScoreApi(data: any) {
  return request.put({
    url: '/ai/sln-task-record/update',
    data
  })
}
