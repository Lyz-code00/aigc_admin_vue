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
      <el-form-item label="所属分类" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择所属分类" class="!w-full">
          <el-option
            v-for="category in categoryOptions"
            :key="category.id"
            :label="category.name"
            :value="category.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="网站链接" prop="url">
        <el-input v-model="formData.url" placeholder="请输入网站链接" />
      </el-form-item>
      <el-form-item label="网站图片" prop="imageUrl">
        <UploadImg
          v-model="formData.imageUrl"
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
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" :max="9999" />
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

defineOptions({ name: 'WebsiteForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined as number | undefined,
  name: '',
  categoryId: undefined as number | undefined,
  categoryName: '',
  url: '',
  imageUrl: '',
  description: '',
  sort: 0,
  status: CommonStatusEnum.ENABLE,
  createTime: ''
})
const formRules = reactive({
  name: [{ required: true, message: '网站名称不能为空', trigger: 'blur' }],
  categoryId: [{ required: true, message: '所属分类不能为空', trigger: 'change' }],
  url: [{ required: true, message: '网站链接不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

// 分类选项
const categoryOptions = ref([
  { id: 1, name: '开发工具' },
  { id: 2, name: '设计工具' },
  { id: 3, name: '办公工具' },
  { id: 4, name: '学习资源' },
  { id: 5, name: '娱乐资源' }
])

// 模拟数据
const mockData = [
  {
    id: 1,
    name: 'GitHub',
    categoryId: 1,
    categoryName: '开发工具',
    url: 'https://github.com',
    imageUrl: 'https://github.githubassets.com/assets/github-logo-55c5b9a1fe52.png',
    description: 'GitHub是世界上最大的代码托管平台',
    sort: 1,
    status: 0,
    createTime: '2023-01-01 12:00:00'
  },
  {
    id: 2,
    name: 'Figma',
    categoryId: 2,
    categoryName: '设计工具',
    url: 'https://figma.com',
    imageUrl: 'https://static.figma.com/app/icon/1/favicon.svg',
    description: 'Figma是一款专业的在线UI设计工具',
    sort: 1,
    status: 0,
    createTime: '2023-01-02 12:00:00'
  },
  {
    id: 3,
    name: 'Microsoft Office',
    categoryId: 3,
    categoryName: '办公工具',
    url: 'https://www.office.com',
    imageUrl: 'https://c.s-microsoft.com/favicon.ico?v2',
    description: 'Microsoft Office是最常用的办公软件套件',
    sort: 1,
    status: 0,
    createTime: '2023-01-03 12:00:00'
  },
  {
    id: 4,
    name: '慕课网',
    categoryId: 4,
    categoryName: '学习资源',
    url: 'https://www.imooc.com',
    imageUrl: 'https://www.imooc.com/static/img/index/logo.png',
    description: '慕课网是IT技能学习平台',
    sort: 1,
    status: 0,
    createTime: '2023-01-04 12:00:00'
  },
  {
    id: 5,
    name: 'Bilibili',
    categoryId: 5,
    categoryName: '娱乐资源',
    url: 'https://www.bilibili.com',
    imageUrl: 'https://www.bilibili.com/favicon.ico',
    description: 'Bilibili是国内知名的视频弹幕网站',
    sort: 1,
    status: 0,
    createTime: '2023-01-05 12:00:00'
  }
]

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
      // 模拟API请求
      await new Promise(resolve => setTimeout(resolve, 500))
      const item = mockData.find(item => item.id === id)
      if (item) {
        formData.value = { ...item }
      }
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
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const data: any = { ...formData.value }
    // 获取分类名称
    const category = categoryOptions.value.find(item => item.id === data.categoryId)
    data.categoryName = category ? category.name : ''
    
    if (formType.value === 'create') {
      // 模拟创建操作
      const maxId = Math.max(...mockData.map(item => item.id), 0)
      data.id = maxId + 1
      data.createTime = new Date().toISOString().replace('T', ' ').substring(0, 19)
      mockData.push(data as any)
      message.success(t('common.createSuccess'))
    } else {
      // 模拟更新操作
      const index = mockData.findIndex(item => item.id === data.id)
      if (index !== -1) {
        Object.assign(mockData[index], data)
      }
      message.success(t('common.updateSuccess'))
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
    name: '',
    categoryId: undefined,
    categoryName: '',
    url: '',
    imageUrl: '',
    description: '',
    sort: 0,
    status: CommonStatusEnum.ENABLE,
    createTime: ''
  }
  formRef.value?.resetFields()
}
</script> 