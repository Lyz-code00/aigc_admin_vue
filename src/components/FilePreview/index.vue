<template>
  <div class="file-preview-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="10" animated />
    </div>

    <!-- 文件预览内容 -->
    <div v-else class="preview-content">
      <!-- PDF 文件预览 -->
      <div v-if="isPdfFile" class="pdf-preview">
        <VueOfficePdf
          :src="fileUrl"
          :width="width"
          :height="height"
          @rendered="onRendered"
          @error="onError"
        />
      </div>

      <!-- Word 文档预览 -->
      <div v-else-if="isWordFile" class="word-preview">
        <VueOfficeDocx
          :src="fileUrl"
          :width="width"
          :height="height"
          @rendered="onRendered"
          @error="onError"
        />
      </div>

      <!-- Excel 文件预览 -->
      <div v-else-if="isExcelFile" class="excel-preview">
        <VueOfficeXlsx
          :src="fileUrl"
          :width="width"
          :height="height"
          @rendered="onRendered"
          @error="onError"
        />
      </div>

      <!-- PPT 文件预览 -->
      <div v-else-if="isPptFile" class="ppt-preview">
        <VueOfficePptx
          :src="fileUrl"
          :width="width"
          :height="height"
          @rendered="onRendered"
          @error="onError"
        />
      </div>

      <!-- 不支持的文件类型 -->
      <div v-else class="unsupported-file">
        <el-empty description="暂不支持预览该文件类型">
          <template #image>
            <Icon icon="ep:document" size="60" />
          </template>
          <el-button type="primary" @click="downloadFile">
            <Icon icon="ep:download" />
            下载文件
          </el-button>
        </el-empty>
      </div>
    </div>

    <!-- 错误状态 -->
    <div v-if="error" class="error-container">
      <el-alert
        title="文件预览失败"
        :description="error"
        type="error"
        show-icon
        :closable="false"
      >
        <template #default>
          <div class="error-actions">
            <el-button type="primary" @click="retryPreview">重试</el-button>
            <el-button @click="downloadFile">下载文件</el-button>
          </div>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import VueOfficePdf from '@vue-office/pdf'
import VueOfficeDocx from '@vue-office/docx'
import VueOfficeXlsx from '@vue-office/excel'
import VueOfficePptx from '@vue-office/pptx'
import { Icon } from '@/components/Icon'

// 定义组件属性
const props = defineProps({
  // 文件URL
  src: {
    type: String,
    required: true
  },
  // 预览区域宽度
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 预览区域高度
  height: {
    type: [String, Number],
    default: '600px'
  },
  // 文件名（用于下载）
  fileName: {
    type: String,
    default: ''
  }
})

// 定义事件
const emit = defineEmits(['rendered', 'error', 'download'])

// 响应式数据
const loading = ref(true)
const error = ref('')
const fileUrl = computed(() => props.src)
const fileName = computed(() => props.fileName || getFileNameFromUrl(props.src))

// 文件类型判断
const isPdfFile = computed(() => {
  return isFileType(props.src, ['pdf'])
})

const isWordFile = computed(() => {
  return isFileType(props.src, ['doc', 'docx'])
})

const isExcelFile = computed(() => {
  return isFileType(props.src, ['xls', 'xlsx'])
})

const isPptFile = computed(() => {
  return isFileType(props.src, ['ppt', 'pptx'])
})

// 新增：综合判断出的文件类型
const detectedType = computed(() => {
  if (isPdfFile.value) return 'PDF'
  if (isWordFile.value) return 'Word'
  if (isExcelFile.value) return 'Excel'
  if (isPptFile.value) return 'PowerPoint'
  return '其他'
})

// 提取扩展名（最后一个 '.' 到 '?' 或结束位置之间）
const getFileExtension = (url: string): string => {
  if (!url) return ''
  const noHash = url.split('#')[0]
  const beforeQuery = noHash.split('?')[0]
  const lastSlash = beforeQuery.lastIndexOf('/')
  const filename = lastSlash >= 0 ? beforeQuery.substring(lastSlash + 1) : beforeQuery
  const lastDot = filename.lastIndexOf('.')
  if (lastDot < 0) return ''
  return filename.substring(lastDot + 1).toLowerCase()
}

// 标准化 URL（去除查询参数和 hash）
const getNormalizedUrl = (url: string): string => {
  if (!url) return ''
  const noHash = url.split('#')[0]
  return noHash.split('?')[0]
}

// 判断文件类型
const isFileType = (url: string, extensions: string[]): boolean => {
  if (!url) return false
  const ext = getFileExtension(url)
  return !!ext && extensions.includes(ext)
}

// 综合调试信息
const debugInfo = computed(() => {
  return {
    src: props.src,
    normalizedUrl: getNormalizedUrl(props.src),
    fileName: fileName.value,
    extension: getFileExtension(props.src),
    type: detectedType.value,
    width: props.width,
    height: props.height,
    isPdf: isPdfFile.value,
    isWord: isWordFile.value,
    isExcel: isExcelFile.value,
    isPpt: isPptFile.value
  }
})

// 从URL中获取文件名
const getFileNameFromUrl = (url: string): string => {
  if (!url) return ''
  try {
    const urlObj = new URL(url)
    const pathname = urlObj.pathname
    return pathname.substring(pathname.lastIndexOf('/') + 1) || '未知文件'
  } catch {
    const raw = url.substring(url.lastIndexOf('/') + 1)
    return raw.split('?')[0] || '未知文件'
  }
}

// 渲染成功回调
const onRendered = () => {
  loading.value = false
  error.value = ''
  emit('rendered')
  console.log('[FilePreview] 渲染成功', debugInfo.value)
}

// 渲染错误回调
const onError = (err: any) => {
  loading.value = false
  error.value = err?.message || '文件预览失败'
  emit('error', err)
  console.error('[FilePreview] 渲染失败', { ...debugInfo.value, error: error.value })
}

// 下载文件
const downloadFile = () => {
  if (fileUrl.value) {
    const link = document.createElement('a')
    link.href = fileUrl.value
    link.download = fileName.value
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    emit('download', { url: fileUrl.value, fileName: fileName.value })
  }
}

// 重试预览
const retryPreview = () => {
  loading.value = true
  error.value = ''
  // 强制重新渲染组件
  nextTick(() => {
    // 这里可以通过key的变化来强制重新渲染
  })
}

// 监听文件URL变化
watch(() => props.src, (newUrl) => {
  if (newUrl) {
    loading.value = true
    error.value = ''
    // 打印完整的调试信息
    console.group('[FilePreview] 预览信息')
    console.log('详情', debugInfo.value)
    console.table(debugInfo.value as any)
    console.groupEnd()
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
.file-preview-container {
  width: 100%;
  height: 100%;
  position: relative;

  .loading-container {
    padding: 20px;
  }

  .preview-content {
    width: 100%;
    height: 100%;

    .pdf-preview,
    .word-preview,
    .excel-preview,
    .ppt-preview {
      width: 100%;
      height: 100%;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      overflow: hidden;
    }

    .unsupported-file {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 400px;
      background-color: #fafafa;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
    }
  }

  .error-container {
    padding: 20px;

    .error-actions {
      margin-top: 16px;

      .el-button {
        margin-right: 12px;
      }
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .file-preview-container {
    .preview-content {
      .pdf-preview,
      .word-preview,
      .excel-preview,
      .ppt-preview {
        height: 400px;
      }
    }
  }
}
</style>
