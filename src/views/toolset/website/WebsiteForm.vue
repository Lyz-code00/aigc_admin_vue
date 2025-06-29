<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="网站名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入网站名称" />
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryName">
        <el-select v-model="formData.categoryName" placeholder="请选择所属分类" class="!w-full">
          <el-option
            v-for="category in categoryOptions"
            :key="category.id"
            :label="category.name"
            :value="category.name"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="网站链接" prop="linkUrl">
        <el-input v-model="formData.linkUrl" placeholder="请输入网站链接" />
      </el-form-item>
      <el-form-item label="网站图片" prop="icon">
        <UploadImg
          v-model="formData.icon"
          :width="'120px'"
          :height="'120px'"
          :file-size="2"
          :show-delete="true"
          :disabled="formLoading"
        />
        <div class="text-xs text-gray-500 mt-1">支持 jpg、png、gif 格式，大小不超过 2MB</div>
      </el-form-item>
      <el-form-item label="网站简介" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入网站简介"
        />
      </el-form-item>
      <el-form-item label="排序" prop="sequence">
        <el-input-number v-model="formData.sequence" :min="0" :max="9999" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { CommonStatusEnum } from '@/utils/constants'
import { UploadImg } from '@/components/UploadFile'
import type { ToolCategoryVO } from '@/api/AIGC/toolset/category'
import { getToolWebApi, createToolWebApi, updateToolWebApi } from '@/api/AIGC/toolset/webSite'

defineOptions({ name: 'WebsiteForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

// 定义 props
const props = defineProps<{
  categoryOptions: ToolCategoryVO[] // 分类选项
}>()

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined as number | undefined,
  name: '',
  categoryCode: undefined as number | undefined,
  categoryName: '',
  linkUrl: '',
  icon: '',
  description: '',
  sequence: 0,
  status: CommonStatusEnum.ENABLE,
  createTime: ''
})
const formRules = reactive({
  name: [{ required: true, message: '网站名称不能为空', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '所属分类不能为空', trigger: 'change' }],
  linkUrl: [{ required: true, message: '网站链接不能为空', trigger: 'blur' }],
  sequence: [{ required: true, message: '排序不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const data = await getToolWebApi(id)
      formData.value = data
    } catch (error) {
      message.error('获取网站信息失败')
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = { ...formData.value }
    // 获取分类Code
    const category = props.categoryOptions.find((item) => item.name === data.categoryName)
    data.categoryCode = category ? category.id : undefined

    if (formType.value === 'create') {
      await createToolWebApi(data)
      message.success(t('common.createSuccess'))
    } else {
      await updateToolWebApi(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } catch (error) {
    message.error(formType.value === 'create' ? '创建失败' : '修改失败')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    categoryCode: undefined,
    categoryName: '',
    linkUrl: '',
    icon: '',
    description: '',
    sequence: 0,
    status: CommonStatusEnum.ENABLE,
    createTime: ''
  }
  if (formRef.value) {
    formRef.value.resetFields()
  }
}
</script>
