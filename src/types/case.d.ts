/** 案例信息 */
export interface CaseVO {
  id?: number
  title: string
  category: string
  tags: string
  content: string
  fileUrl?: string
  status: number
  creatorName?: string
  createTime?: string
  updateTime?: string
}

/** 案例类别 */
export interface CaseCategoryVO {
  value: string
  label: string
}

/** 案例查询参数 */
export interface CasePageReqVO extends PageParam {
  title?: string
  category?: string
  tags?: string
  status?: number
  createTime?: string[]
}

/** 案例文件上传参数 */
export interface CaseFileUploadReqVO {
  title: string
  category: string
  tags?: string
  fileUrl: string
} 