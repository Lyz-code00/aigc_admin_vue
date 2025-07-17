import request from '@/config/axios'

// 案例基础数据的接口
export interface CaseBaseVO {
  id: number // 案例ID
  name: string // 名称
  title: string // 标题
  type: string // 类型
  fileUrl: string // 文件路径
  categoryCode: string // 类别编码
  categoryName: string // 类别名称
  label: string // 标签
  parentId: number // 上级ID
  content: string // 内容
  createBy: string // 创建者
  createTime?: string // 创建时间(可选)
}

// Interface for page query parameters
export interface CaseBasePageReqVO {
  pageNo: number // 页码
  pageSize: number // 每页条数
  name?: string // 名称(可选)
  title?: string // 标题(可选)
  // ... 其他可选的查询参数
  type?: string
  fileUrl?: string
  categoryCode?: string
  categoryName?: string
  label?: string
  parentId?: number
  content?: string
  createTime?: string
}

// Interface for page response
export interface CaseBasePageVO {
  list: CaseBaseVO[] // 数据列表
  total: number // 总数
}

// API: Update case base
export const updateCaseBase = (data: CaseBaseVO) => {
  return request.put<boolean>({
    url: '/system/case-base/update',
    data
  })
}

// API: Create case base
export const createCaseBase = (data: CaseBaseVO) => {
  return request.post<number>({
    url: '/system/case-base/create',
    data
  })
}

// API: Get case base page
export const getCaseBasePage = (params: CaseBasePageReqVO) => {
  return request.get<CaseBasePageVO>({
    url: '/system/case-base/page',
    params
  })
}

// API: Get case base detail
export const getCaseBaseDetail = (id: number) => {
  return request.get<CaseBaseVO>({
    url: '/system/case-base/get',
    params: { id }
  })
}

// API: Delete case base
export const deleteCaseBase = (id: number) => {
  return request.delete<boolean>({
    url: '/system/case-base/delete',
    params: { id }
  })
}

// API: Batch delete case bases
export const deleteCaseBaseList = (ids: number[]) => {
  return request.delete<boolean>({
    url: '/system/case-base/delete-list',
    data: ids
  })
}
