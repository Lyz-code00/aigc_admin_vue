<template>
  <div class="file-preview-container">
    <!-- 加载状态 -->


    <!-- 文件预览内容（动态组件） -->
    <div class="preview-content">
      <component
        v-if="currentComponent"
        :is="currentComponent"
        :src="fileUrl"
        :width="width"
        :height="height"
        @rendered="onRendered"
        @error="onError"
      />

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

// 当前应使用的预览组件（根据扩展名直接选择）
const currentComponent = computed(() => {
  const ext = getFileExtension(props.src)
  if (ext === 'pdf') return VueOfficePdf
  if (ext === 'doc' || ext === 'docx') return VueOfficeDocx
  if (ext === 'xls' || ext === 'xlsx') return VueOfficeXlsx
  if (ext === 'ppt' || ext === 'pptx') return VueOfficePptx
  return null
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
}

// 渲染错误回调
const onError = (err: any) => {
  loading.value = false
  error.value = err?.message || '文件预览失败'
  emit('error', err)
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
  nextTick(() => {
    // 可在此处触发强制刷新逻辑
  })
}

// 监听文件URL变化
watch(() => props.src, (newUrl) => {
  if (newUrl) {
    loading.value = true
    error.value = ''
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
    max-height: 600px;
    overflow-y: auto;
    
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
      max-height: 400px;
    }
  }
}
</style>
