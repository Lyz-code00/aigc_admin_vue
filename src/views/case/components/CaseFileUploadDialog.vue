<template>
  <Dialog v-model="dialogVisible" :title="isEdit ? '编辑本地文件案例' : '文件上传创建案例'" width="600px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
      v-loading="formLoading"
    >
      <el-form-item label="标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入案例标题" />
      </el-form-item>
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
      <el-form-item label="标签" prop="tags">
        <el-input v-model="formData.tags" placeholder="请输入标签，多个标签用逗号分隔" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-radio-group v-model="formData.type">
          <el-radio label="file">本地文件</el-radio>
          <el-radio label="online">在线文档</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="文件上传" prop="fileUrl">
        <UploadFile
          v-model="formData.fileUrl"
          :limit="1"
          :file-type="['doc', 'docx', 'pdf', 'txt', 'md']"
          :file-size="50"
          :is-show-tip="true"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中
const isEdit = ref(false) // 是否为编辑模式
const formData = ref({
  id: undefined as number | undefined,
  title: '',
  category: '',
  tags: '',
  type: 'file',
  fileUrl: ''
})
const formRules = reactive({
  title: [{ required: true, message: '案例标题不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '请选择类别', trigger: 'change' }],
  fileUrl: [{ required: true, message: '请上传文件', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const categories = ref<any[]>([
  { value: 'ai-writing', label: 'AI写作' },
  { value: 'ai-image', label: 'AI绘画' },
  { value: 'ai-video', label: 'AI视频' },
  { value: 'ai-audio', label: 'AI音频' },
  { value: 'ai-code', label: 'AI编程' },
  { value: 'ai-analysis', label: 'AI分析' }
]) // 类别列表

/** 打开弹窗（新增） */
const open = async () => {
  isEdit.value = false
  dialogVisible.value = true
  resetForm()
}

/** 打开弹窗（编辑） */
const openEdit = async (row: any) => {
  isEdit.value = true
  dialogVisible.value = true
  formData.value = {
    id: row.id,
    title: row.title,
    category: row.category,
    tags: row.tags,
    type: row.type,
    fileUrl: row.fileUrl
  }
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    if (isEdit.value) {
      message.success('案例更新成功')
    } else {
      message.success('案例创建成功')
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    title: '',
    category: '',
    tags: '',
    type: 'file',
    fileUrl: ''
  }
  formRef.value?.resetFields()
}

defineExpose({ open, openEdit }) // 提供 open 和 openEdit 方法，用于打开弹窗

// 定义事件
const emit = defineEmits(['success'])
</script>
