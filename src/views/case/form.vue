<template>
  <ContentWrap>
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

      </el-row>
      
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

      <el-form-item label="案例内容" prop="content">
        <Editor v-model="formData.content" height="500px" />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="submitForm" :loading="formLoading">
          {{ formData.id ? '更新' : '创建' }}
        </el-button>
        <el-button @click="goBack">返回</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
defineOptions({ name: 'CaseForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const { currentRoute, push } = useRouter() // 路由
const { params } = currentRoute.value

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
  id: undefined as number | undefined,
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
  content: [{ required: true, message: '案例内容不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 获取案例详情 */
const getCase = async (id: number) => {
  try {
    // 模拟获取案例详情
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟数据 - 根据ID返回不同的案例数据
    const mockCaseData = {
      id: id,
      title: `案例标题 ${id}`,
      category: 'ai-writing',
      tags: 'AI,写作,教程',
      type: 'online',
      content: `# 案例标题 ${id}\n\n这是案例 ${id} 的详细内容，包含了丰富的信息和实用的技巧...\n\n## 主要特点\n\n- 功能强大\n- 使用简单\n- 效果显著`,
      fileUrl: '',
      status: 1
    }
    
    formData.value = mockCaseData
  } catch {}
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
    
    if (formData.value.id) {
      message.success('案例更新成功')
    } else {
      message.success('案例创建成功')
    }
    goBack()
  } finally {
    formLoading.value = false
  }
}

/** 返回 */
const goBack = () => {
  push({ name: 'CaseIndex' })
}

/** 初始化 **/
onMounted(async () => {
  if (params.id) {
    await getCase(parseInt(params.id as string))
  }
})
</script> 
<style>
.border-solid {
    border-style: solid;
    color: #999;
}
</style>