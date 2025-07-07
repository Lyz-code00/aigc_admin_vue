/**
 * AI实训资源 ---- 步骤
 * */
import request from "@/config/axios"

export interface TrainingStepVO {

}

// 更新AI实训资源-步骤
export function updateTrainingStepApi(data: TrainingStepVO) {
  return request.put({
    url: '/ai/sln-resource-step/update',
    data
  })
}

// 创建AI实训资源-步骤
export function createTrainingStepApi(data: TrainingStepVO) {
  return request.post({
    url: '/ai/sln-resource-step/create',
    data
  })
}

// 获取AI实训资源-步骤分页
export function getTrainingStepPageApi(params: any) {
  return request.get({
    url: '/ai/sln-resource-step/page',
    params
  })
}

// 获得AI实训资源-步骤
export function getTrainingStepDetailApi(id: number) {
  return request.get({
    url: '/ai/sln-resource-step/get',
    params: { id }
  })
}

// 删除AI实训资源-步骤
export function deleteTrainingStepApi(id: number) {
  return request.delete({
    url: '/ai/sln-resource-step/delete',
    params: { id }
  })
}

// 批量删除AI实训资源-步骤
export function deleteTrainingStepListApi(ids: number[]) {
  return request.delete({
    url: '/ai/sln-resource-step/delete-list',
    data: ids
  })
}

