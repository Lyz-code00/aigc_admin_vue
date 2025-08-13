<template>
  <Dialog v-model="dialogVisible" title="案例详情" width="800px">
    <div v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="标题">{{ caseData.title }}</el-descriptions-item>
        <el-descriptions-item label="类别"><dict-tag :type="DICT_TYPE.TRAINING_CASE_CATEGORY" :value="caseData.categoryCode" /></el-descriptions-item>
        <el-descriptions-item label="标签">
          <el-tag
            v-for="label in caseData.labelArray"
            :key="label"
            size="small"
            class="mr-1"
          >
            {{ label }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="caseData.status" />
        </el-descriptions-item>
        <el-descriptions-item label="上传人">{{ caseData.createBy }}</el-descriptions-item>
        <el-descriptions-item label="上传时间">{{ formatDate(caseData.createTime) }}</el-descriptions-item>
      </el-descriptions>

      <div class="mt-4">
        <h4>案例内容：</h4>
        <div class="content-area">
          <div v-if="caseData.content" class="content-text" v-html="caseData.content"></div>
          <div v-else-if="caseData.fileUrl" class="text-center">
            <FilePreview
              :src="caseData.fileUrl"
              :file-name="caseData.title"
              width="100%"
              height="600px"
              @rendered="onFileRendered"
              @error="onFileError"
              @download="onFileDownload"
            />
          </div>
          <div v-else class="text-gray-500">
            暂无内容
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import type { CaseBaseVO } from '@/api/AIGC/case/caseManagement'
import { formatDate } from '@/utils/formatTime'


const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 加载中
const caseData = ref<Partial<CaseBaseVO>>({
  id: undefined,
  title: '',
  categoryCode: '',
  categoryName: '',
  label: '',
  labelArray: [],
  type: '',
  content: '',
  fileUrl: '',
  pdfUrl: '',
  status: 0,
  createBy: '',
  createTime: ''
})

// 提取扩展名（最后一个 '.' 到 '?' 或结束位置之间）
const getFileExtension = (url: string): string => {
  if (!url) return ''
  const noHash = url.split('#')[0]
  const beforeQuery = noHash.split('?')[0]
  const lastDot = beforeQuery.lastIndexOf('.')
  if (lastDot < 0) return ''
  return beforeQuery.substring(lastDot + 1).toLowerCase()
}

const detectTypeByExtension = (ext: string): string => {
  if (!ext) return '其他'
  if (['pdf'].includes(ext)) return 'PDF'
  if (['doc', 'docx'].includes(ext)) return 'Word'
  if (['xls', 'xlsx'].includes(ext)) return 'Excel'
  if (['ppt', 'pptx'].includes(ext)) return 'PowerPoint'
  return '其他'
}

const previewInfo = computed(() => {
  const src = caseData.value.pdfUrl || caseData.value.fileUrl || ''
  const fileName = caseData.value.title || ''
  const extension = getFileExtension(src)
  const type = detectTypeByExtension(extension)
  return { src, fileName, extension, type }
})

watch([dialogVisible, previewInfo], ([visible]) => {
  if (visible && previewInfo.value.src) {
    console.group('[CaseViewDialog] 传入 FilePreview 信息')
    console.log('props', previewInfo.value)
    console.groupEnd()
  }
}, { immediate: true, deep: true })

/** 打开弹窗 */
const open = async (row: CaseBaseVO) => {
  dialogVisible.value = true
  loading.value = true
  try {
    // 处理标签数据
    const labelArray = row.label ? row.label.split('，').filter(Boolean) : []
    // 计算类别名称
    const dictOptions = getIntDictOptions(DICT_TYPE.TRAINING_CASE_CATEGORY)
    const categoryName = dictOptions.find(item => String(item.value) === String(row.categoryCode))?.label || ''
    caseData.value = { ...row, labelArray, fileUrl: row.fileUrl, pdfUrl: row.pdfUrl, categoryName }
  } finally {
    loading.value = false
  }
}

/** 文件渲染成功回调 */
const onFileRendered = () => {
  console.log('文件预览成功', previewInfo.value)
}

/** 文件渲染错误回调 */
const onFileError = (error: any) => {
  console.error('文件预览失败:', error, previewInfo.value)
}

/** 文件下载回调 */
const onFileDownload = (data: { url: string; fileName: string }) => {
  console.log('文件下载:', data, previewInfo.value)
}

defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>

<style scoped>
.content-area {
  padding: 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fafafa;
}

.content-text {
  max-height: 400px;
  overflow-y: auto;
}

:deep(.content-text img) {
  max-width: 100%;
  height: auto;
}
:deep(.docx-wrapper) {
  background: none;
}
:deep(.docx) {
  background: none !important;
  box-shadow: none !important;
}
</style>
