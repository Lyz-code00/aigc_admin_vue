<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
    <div class="mb-4">
      <div class="mb-2 text-sm text-gray-600">
        支持 .xlsx、.xls 格式文件，单次最多导入 1000 条数据
      </div>
      <el-alert
        title="导入说明"
        type="info"
        :closable="false"
        class="mb-4"
      >
        <template #default>
          <div class="text-sm">
            <p>1. 请先下载导入模板，按照模板格式填写学生信息</p>
            <p>2. 学号必须唯一，不能与系统中已有学号重复</p>
            <p>3. 手机号和邮箱格式需要正确</p>
            <p>4. 状态：0-禁用，1-启用</p>
            <p>5. 性别：1-男，2-女</p>
          </div>
        </template>
      </el-alert>
    </div>

    <el-form label-width="120px">
      <el-form-item label="所属班级：">
        <span class="text-blue-600 font-medium">{{ selectedClassName }}</span>
      </el-form-item>

      <el-form-item label="下载模板：">
        <el-button
          type="primary"
          plain
          @click="handleDownloadTemplate"
          :loading="downloadLoading"
        >
          <Icon icon="ep:download" class="mr-1" />
          下载导入模板
        </el-button>
      </el-form-item>

      <el-form-item label="选择文件：">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :action="uploadAction + '?updateSupport=' + updateSupport"
          :headers="uploadHeaders"
          :data="uploadData"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-progress="handleUploadProgress"
          :before-upload="beforeUpload"
          :auto-upload="false"
          accept=".xlsx,.xls"
          :limit="1"
          drag
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              <div class="mb-2">
                <el-checkbox v-model="updateSupport" />
                是否更新已经存在的学生数据
              </div>
              只能上传 xlsx/xls 文件，且不超过 10MB
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <el-form-item label="导入进度：" v-if="uploadProgress > 0">
        <el-progress
          :percentage="uploadProgress"
          :status="uploadProgress === 100 ? 'success' : undefined"
        />
      </el-form-item>
    </el-form>

    <!-- 导入结果 -->
    <div v-if="importResult" class="mt-4">
      <el-alert
        :title="`导入完成：成功 ${importResult.successCount} 条，失败 ${importResult.failureCount} 条`"
        :type="importResult.failureCount > 0 ? 'warning' : 'success'"
        :closable="false"
        class="mb-4"
      />

      <div v-if="importResult.failureList && importResult.failureList.length > 0">
        <div class="mb-2 font-medium">失败记录：</div>
        <el-table :data="importResult.failureList" size="small" max-height="200">
          <el-table-column prop="lineNum" label="行号" width="60" />
          <el-table-column prop="username" label="学号" width="100" />
          <el-table-column prop="nickname" label="姓名" width="80" />
          <el-table-column prop="failureReason" label="失败原因" show-overflow-tooltip />
        </el-table>
      </div>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button
        type="primary"
        @click="handleSubmitUpload"
        :loading="uploading"
        :disabled="!canSubmit"
      >
        确认导入
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { getAccessToken } from '@/utils/auth'
import * as UserApi from '@/api/system/user'
import * as DeptApi from '@/api/system/dept'
import { UploadFilled } from '@element-plus/icons-vue'
import download from '@/utils/download'

defineOptions({ name: 'StudentImportForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('导入学生')
const selectedClassId = ref<number>()
const selectedClassName = ref('')
const downloadLoading = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const fileList = ref([])
const uploadRef = ref()
const updateSupport = ref(0) // 是否更新已经存在的学生数据

// 计算属性：确认导入按钮是否可用
const canSubmit = computed(() => {
  return fileList.value.length > 0 && !uploading.value
})

// 导入结果
interface ImportResult {
  successCount: number
  failureCount: number
  failureList?: Array<{
    lineNum: number
    username: string
    nickname: string
    failureReason: string
  }>
}
const importResult = ref<ImportResult | null>(null)

// 上传配置
const uploadAction = import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/system/user/import'
const uploadHeaders = ref({
  Authorization: 'Bearer ' + getAccessToken()
})
const uploadData = ref({})

/** 打开弹窗 */
const open = async (classId: number) => {
  dialogVisible.value = true
  selectedClassId.value = classId
  selectedClassName.value = await getClassName(classId)
  uploadData.value = { deptId: classId }
  updateSupport.value = 0
  resetForm()
}

defineExpose({ open })

/** 获取班级名称 */
const getClassName = async (classId: number): Promise<string> => {
  try {
    const classInfo = await DeptApi.getDept(classId)
    return classInfo.name
  } catch {
    return '未知班级'
  }
}

/** 重置表单 */
const resetForm = () => {
  fileList.value = []
  uploadProgress.value = 0
  importResult.value = null
  uploading.value = false
}

/** 下载模板 */
const handleDownloadTemplate = async () => {
  try {
    downloadLoading.value = true
    const res = await UserApi.importUserTemplate()
    download.excel(res, '学生导入模版.xls')
    message.success('模板下载成功')
  } catch (error) {
    console.error('下载模板失败:', error)
    message.error('下载模板失败')
  } finally {
    downloadLoading.value = false
  }
}

/** 上传前检查 */
const beforeUpload = (file: any) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                  file.type === 'application/vnd.ms-excel'
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isExcel) {
    message.error('只能上传 Excel 文件!')
    return false
  }
  if (!isLt10M) {
    message.error('文件大小不能超过 10MB!')
    return false
  }

  // 重置结果
  importResult.value = null
  uploadProgress.value = 0

  return true
}

/** 提交上传 */
const handleSubmitUpload = () => {
  if (!canSubmit.value) {
    message.warning('请选择要上传的文件')
    return
  }
  uploading.value = true
  uploadRef.value?.submit()
}

/** 上传进度 */
const handleUploadProgress = (event: any) => {
  uploadProgress.value = Math.round((event.loaded / event.total) * 100)
}

/** 上传成功 */
const handleUploadSuccess = (response: any) => {
  uploading.value = false
  uploadProgress.value = 100

  if (response.code === 0) {
    importResult.value = response.data
    message.success('导入完成')
    emit('success')
  } else {
    message.error(response.msg || '导入失败')
  }
}

/** 上传失败 */
const handleUploadError = (error: any) => {
  uploading.value = false
  uploadProgress.value = 0
  console.error('上传失败:', error)
  message.error('上传失败，请检查网络连接')
}

/** 定义事件 */
const emit = defineEmits(['success'])
</script>
