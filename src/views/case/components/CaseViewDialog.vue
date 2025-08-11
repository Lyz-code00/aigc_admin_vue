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
          <div v-else-if="caseData.pdfUrl" class="text-center">
            <IFrame v-if="isPdfFile" :src="caseData.pdfUrl" class="pdf-preview" />
            <el-button v-else type="primary" @click="downloadFile">下载文件查看</el-button>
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
import { DICT_TYPE } from '@/utils/dict'
import type { CaseBaseVO } from '@/api/AIGC/case/caseManagement'
import { formatDate } from '@/utils/formatTime'
import { IFrame } from '@/components/IFrame'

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
  pdfUrl: '', // 新增 pdfUrl 字段
  status: 0,
  createBy: '',
  createTime: ''
})

const categories = ref<any[]>([
  { value: 'ai-writing', label: 'AI写作' },
  { value: 'ai-image', label: 'AI绘画' },
  { value: 'ai-video', label: 'AI视频' },
  { value: 'ai-audio', label: 'AI音频' },
  { value: 'ai-code', label: 'AI编程' },
  { value: 'ai-analysis', label: 'AI分析' }
])

/** 获取类别标签 */
const getCategoryLabel = (value: string) => {
  const category = categories.value.find(item => item.value === value)
  return category ? category.label : value
}

/** 打开弹窗 */
const open = async (row: CaseBaseVO) => {
  dialogVisible.value = true
  loading.value = true
  try {
    // 处理标签数据
    const labelArray = row.label ? row.label.split('，').filter(Boolean) : []
    caseData.value = { ...row, labelArray, pdfUrl: row.pdfUrl } // 赋值 pdfUrl
  } finally {
    loading.value = false
  }
}

/** 下载文件 */
const downloadFile = () => {
  if (caseData.value.pdfUrl) {
    window.open(caseData.value.pdfUrl, '_blank')
  }
}

/** 判断是否为PDF文件 */
const isPdfFile = computed(() => {
  if (!caseData.value.pdfUrl) return false
  return caseData.value.pdfUrl.toLowerCase().endsWith('.pdf')
})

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

.pdf-preview {
  width: 100%;
  height: 600px;
  border: none;
}
</style>
