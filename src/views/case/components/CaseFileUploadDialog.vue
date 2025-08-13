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
      <el-form-item label="类别" prop="categoryCode">
        <el-select v-model="formData.categoryCode" placeholder="选择类别" style="width: 100%">
          <el-option
            v-for="category in getIntDictOptions(DICT_TYPE.TRAINING_CASE_CATEGORY)"
            :key="category.value"
            :label="category.label"
            :value="String(category.value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="标签" prop="label">
        <el-input v-model="formData.label" placeholder="请输入标签，多个标签用逗号分隔" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="item in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="item.value"
            :label="item.value"
          >
            {{ item.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="文件上传" prop="fileUrl">
        <UploadFile
          v-model="formData.fileUrl"
          :limit="1"
          :file-type="['doc', 'docx', 'pdf', 'doc', 'ppt']"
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
import * as CaseApi from '@/api/AIGC/case/caseManagement'
import type { CaseBaseVO } from '@/api/AIGC/case/caseManagement'
import {DICT_TYPE, getIntDictOptions} from "@/utils/dict";

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中
const isEdit = ref(false) // 是否为编辑模式
const formData = ref<Partial<CaseBaseVO>>({
  id: undefined,
  title: '',
  categoryCode: '',
  categoryName: '',
  label: '',
  type: 1, // 本地文件类型
  fileUrl: '',
  status: 0 // 默认禁用状态
})
const formRules = reactive({
  title: [{ required: true, message: '案例标题不能为空', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '请选择类别', trigger: 'change' }],
  fileUrl: [{ required: true, message: '请上传文件', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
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
const openEdit = async (row: CaseBaseVO) => {
  isEdit.value = true
  dialogVisible.value = true
  formData.value = {
    id: row.id,
    title: row.title,
    categoryCode: row.categoryCode,
    categoryName: row.categoryName,
    label: row.label,
    type: row.type,
    fileUrl: row.fileUrl,
    status: row.status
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
    // 设置类别名称
    formData.value.categoryName = categories.value.find(
      item => item.value === formData.value.categoryCode
    )?.label

    if (isEdit.value) {
      await CaseApi.updateCaseBase(formData.value as CaseBaseVO)
      message.success('案例更新成功')
    } else {
      await CaseApi.createCaseBase(formData.value as CaseBaseVO)
      message.success('案例创建成功')
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } catch (error) {
    message.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    title: '',
    categoryCode: '',
    categoryName: '',
    label: '',
    type: 1,
    fileUrl: '',
    status: 0
  }
  formRef.value?.resetFields()
}

defineExpose({ open, openEdit }) // 提供 open 和 openEdit 方法，用于打开弹窗

// 定义事件
const emit = defineEmits(['success'])
</script>
