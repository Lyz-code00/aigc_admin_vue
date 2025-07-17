<template>
  <ContentWrap>
    <div class="mb-4">
      <el-card class="!border-none">
        <div class="flex items-center justify-between">
          <span class="text-lg font-medium">新增案例</span>
        </div>
      </el-card>
    </div>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="案例标题" prop="title">
            <el-input v-model="formData.title" placeholder="请输入案例标题" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="类别" prop="category">
            <el-select v-model="formData.category" placeholder="选择类别" style="width: 100%">
              <el-option
                v-for="category in categories"
                :key="category.value"
                :label="category.label"
                :value="category.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="标签" prop="tags">
            <el-input v-model="formData.tags" placeholder="请输入标签，多个标签用逗号分隔" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="类型" prop="type">
            <el-radio-group v-model="formData.type">
              <el-radio label="file">本地文件</el-radio>
              <el-radio label="online">在线文档</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" v-if="formData.type === 'file'">
        <el-col :span="24">
          <el-form-item label="上传文件" prop="fileUrl">
            <el-upload
              class="upload-demo"
              drag
              action="/api/file/upload"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
            >
              <Icon icon="ep:upload-filled" class="el-icon--upload" />
              <div class="el-upload__text"> 将文件拖到此处，或<em>点击上传</em> </div>
              <template #tip>
                <div class="el-upload__tip text-gray-400">
                  支持 doc, docx, pdf, txt 格式文件，单个文件不超过10MB
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="案例内容" prop="content" v-if="formData.type === 'online'">
        <Editor v-model="formData.content" height="500px" />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :label="0">禁用</el-radio>
              <el-radio :label="1">启用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item>
        <el-button type="primary" @click="submitForm" :loading="formLoading">提交</el-button>
        <el-button @click="goBack">返回</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
defineOptions({ name: 'CaseCreate' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const { push } = useRouter() // 路由

const formLoading = ref(false) // 表单的加载中
const categories = ref<any[]>([
  { value: 'ai-writing', label: 'AI写作' },
  { value: 'ai-image', label: 'AI绘画' },
  { value: 'ai-video', label: 'AI视频' },
  { value: 'ai-audio', label: 'AI音频' },
  { value: 'ai-code', label: 'AI编程' },
  { value: 'ai-analysis', label: 'AI分析' }
]) // 类别列表

const formData = ref({
  title: '',
  category: '',
  tags: '',
  type: 'online',
  content: '',
  fileUrl: '',
  status: 1
})

const formRules = reactive({
  title: [{ required: true, message: '案例标题不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '请选择类别', trigger: 'change' }],
  content: [{ required: true, message: '案例内容不能为空', trigger: 'blur' }],
  fileUrl: [{ required: true, message: '请上传案例文件', trigger: 'change' }]
})

const formRef = ref() // 表单 Ref

// 文件上传相关方法
const handleUploadSuccess = (response: any) => {
  formData.value.fileUrl = response.data
  message.success('文件上传成功')
}

const handleUploadError = () => {
  message.error('文件上传失败')
}

const beforeUpload = (file: File) => {
  const isValidType = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ].includes(file.type)
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isValidType) {
    message.error('只能上传 doc, docx, pdf, txt 格式的文件!')
    return false
  }
  if (!isLt10M) {
    message.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  const valid = await formRef.value.validate()
  if (!valid) return

  // 提交请求
  formLoading.value = true
  try {
    // TODO: 调用创建案例API
    await new Promise((resolve) => setTimeout(resolve, 1000))
    message.success('案例创建成功')
    goBack()
  } catch (error) {
    message.error('案例创建失败')
  } finally {
    formLoading.value = false
  }
}

/** 返回列表页 */
const goBack = () => {
  push({ name: 'CaseIndex' })
}
</script>

<style scoped>
.upload-demo {
  width: 100%;
}

:deep(.el-upload) {
  width: 100%;
}

:deep(.el-upload-dragger) {
  width: 100%;
}

.el-icon--upload {
  font-size: 48px;
  color: var(--el-color-primary);
  margin-bottom: 10px;
}

.el-upload__text {
  color: var(--el-text-color-regular);
  font-size: 14px;
  text-align: center;
  em {
    color: var(--el-color-primary);
    font-style: normal;
  }
}
</style>
