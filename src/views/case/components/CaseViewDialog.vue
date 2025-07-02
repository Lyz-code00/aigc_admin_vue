<template>
  <Dialog v-model="dialogVisible" title="案例详情" width="800px">
    <div v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="标题">{{ caseData.title }}</el-descriptions-item>
        <el-descriptions-item label="类别">{{ caseData.category }}</el-descriptions-item>
        <el-descriptions-item label="标签">
          <el-tag
            v-for="tag in caseData.tags?.split(',')"
            :key="tag"
            size="small"
            class="mr-1"
          >
            {{ tag }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="caseData.status" />
        </el-descriptions-item>
        <el-descriptions-item label="上传人">{{ caseData.creatorName }}</el-descriptions-item>
        <el-descriptions-item label="上传时间">{{ caseData.createTime }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="mt-4">
        <h4>案例内容：</h4>
        <div class="content-area">

          <div v-if="caseData.content" class="content-text">
            <MarkdownView :content="caseData.content" />
          </div>
          <div v-else class="text-gray-500">
            暂无内容预览，请下载文件查看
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

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 加载中
const caseData = ref({
  title: '',
  category: '',
  tags: '',
  status: 0,
  creatorName: '',
  createTime: '',
  fileUrl: '',
  content: ''
})

/** 打开弹窗 */
const open = async (row: any) => {
  dialogVisible.value = true
  loading.value = true
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    // 直接使用传入的行数据
    caseData.value = { ...row }
  } finally {
    loading.value = false
  }
}

/** 下载文件 */
const downloadFile = () => {
  if (caseData.value.fileUrl) {
    window.open(caseData.value.fileUrl, '_blank')
  }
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
</style> 