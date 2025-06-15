<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="queryParams.username"
          class="!w-240px"
          clearable
          placeholder="请输入用户名"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="学号" prop="studentId">
        <el-input
          v-model="queryParams.studentId"
          class="!w-240px"
          clearable
          placeholder="请输入学号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="班级" prop="className">
        <el-input
          v-model="queryParams.className"
          class="!w-240px"
          clearable
          placeholder="请输入班级"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          placeholder="请选择状态"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon class="mr-5px" icon="ep:search" />
          搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon class="mr-5px" icon="ep:refresh" />
          重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div class="mb-10px">
      <el-button
        type="danger"
        plain
        :disabled="selectedIds.length === 0"
        @click="handleBatchReset"
      >
        <Icon class="mr-5px" icon="ep:refresh" />
        批量重置
      </el-button>
    </div>
    <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" />
      <el-table-column align="center" label="编号" prop="id" />
      <el-table-column align="center" label="用户名" prop="username" show-overflow-tooltip />
      <el-table-column align="center" label="学号" prop="studentId" show-overflow-tooltip />
      <el-table-column align="center" label="班级" prop="className" show-overflow-tooltip />
      <el-table-column align="center" label="文本使用量" min-width="120">
        <template #default="scope">
          <el-progress 
            :percentage="(scope.row.textUsage / scope.row.textTotal) * 100" 
            :format="() => `${scope.row.textUsage}/${scope.row.textTotal}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="图片使用量" min-width="120">
        <template #default="scope">
          <el-progress 
            :percentage="(scope.row.imageUsage / scope.row.imageTotal) * 100" 
            :format="() => `${scope.row.imageUsage}/${scope.row.imageTotal}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="音频使用量" min-width="120">
        <template #default="scope">
          <el-progress 
            :percentage="(scope.row.audioUsage / scope.row.audioTotal) * 100" 
            :format="() => `${scope.row.audioUsage}/${scope.row.audioTotal}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="视频使用量" min-width="120">
        <template #default="scope">
          <el-progress 
            :percentage="(scope.row.videoUsage / scope.row.videoTotal) * 100" 
            :format="() => `${scope.row.videoUsage}/${scope.row.videoTotal}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="状态" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="最后使用时间"
        prop="lastUsedTime"
        width="180"
      />
      <el-table-column align="center" label="操作" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDetail(scope.row.id)"
          >
            详情
          </el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            修改
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleReset(scope.row.id)"
          >
            重置
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <el-dialog v-model="detailVisible" title="使用详情" width="600px">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="用户名">{{ detailData.username }}</el-descriptions-item>
      <el-descriptions-item label="学号">{{ detailData.studentId }}</el-descriptions-item>
      <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData.status" />
      </el-descriptions-item>
      <el-descriptions-item label="最后使用时间">{{ detailData.lastUsedTime }}</el-descriptions-item>
    </el-descriptions>
    
    <el-divider content-position="center">使用量详情</el-divider>
    
    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>文本使用量</span>
            </div>
          </template>
          <el-progress 
            :percentage="detailData.textUsage ? (detailData.textUsage / detailData.textTotal) * 100 : 0" 
            :format="() => detailData.textUsage ? `${detailData.textUsage}/${detailData.textTotal}` : '0/0'"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>图片使用量</span>
            </div>
          </template>
          <el-progress 
            :percentage="detailData.imageUsage ? (detailData.imageUsage / detailData.imageTotal) * 100 : 0" 
            :format="() => detailData.imageUsage ? `${detailData.imageUsage}/${detailData.imageTotal}` : '0/0'"
          />
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="mt-3">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>音频使用量</span>
            </div>
          </template>
          <el-progress 
            :percentage="detailData.audioUsage ? (detailData.audioUsage / detailData.audioTotal) * 100 : 0" 
            :format="() => detailData.audioUsage ? `${detailData.audioUsage}/${detailData.audioTotal}` : '0/0'"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>视频使用量</span>
            </div>
          </template>
          <el-progress 
            :percentage="detailData.videoUsage ? (detailData.videoUsage / detailData.videoTotal) * 100 : 0" 
            :format="() => detailData.videoUsage ? `${detailData.videoUsage}/${detailData.videoTotal}` : '0/0'"
          />
        </el-card>
      </el-col>
    </el-row>
    
    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>

  <!-- 表单弹窗：修改 -->
  <el-dialog v-model="formVisible" :title="formTitle" width="500px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="用户名">
        <el-input v-model="formData.username" disabled />
      </el-form-item>
      <el-form-item label="学号">
        <el-input v-model="formData.studentId" disabled />
      </el-form-item>
      <el-form-item label="班级">
        <el-input v-model="formData.className" disabled />
      </el-form-item>
      <el-form-item label="文本使用量" prop="textUsage">
        <el-input-number v-model="formData.textUsage" :min="0" :max="formData.textTotal" />
        <span class="ml-2">/ {{ formData.textTotal }}</span>
      </el-form-item>
      <el-form-item label="图片使用量" prop="imageUsage">
        <el-input-number v-model="formData.imageUsage" :min="0" :max="formData.imageTotal" />
        <span class="ml-2">/ {{ formData.imageTotal }}</span>
      </el-form-item>
      <el-form-item label="音频使用量" prop="audioUsage">
        <el-input-number v-model="formData.audioUsage" :min="0" :max="formData.audioTotal" />
        <span class="ml-2">/ {{ formData.audioTotal }}</span>
      </el-form-item>
      <el-form-item label="视频使用量" prop="videoUsage">
        <el-input-number v-model="formData.videoUsage" :min="0" :max="formData.videoTotal" />
        <span class="ml-2">/ {{ formData.videoTotal }}</span>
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
      <el-button @click="formVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'UsageManagement' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 使用管理表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  username: '',
  studentId: '',
  className: '',
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 表单弹窗
const formVisible = ref(false)
const formTitle = ref('')
const formLoading = ref(false)
const formData = ref({
  id: undefined,
  username: '',
  studentId: '',
  className: '',
  textUsage: 0,
  textTotal: 50,
  imageUsage: 0,
  imageTotal: 30,
  audioUsage: 0,
  audioTotal: 20,
  videoUsage: 0,
  videoTotal: 10,
  status: 0,
  lastUsedTime: ''
})
const formRules = reactive({
  textUsage: [{ required: true, message: '文本使用量不能为空', trigger: 'blur' }],
  imageUsage: [{ required: true, message: '图片使用量不能为空', trigger: 'blur' }],
  audioUsage: [{ required: true, message: '音频使用量不能为空', trigger: 'blur' }],
  videoUsage: [{ required: true, message: '视频使用量不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const formRef = ref()

// 选中数据
const selectedIds = ref([])

// 模拟数据
const mockData = [
  {
    id: 1,
    username: '张三',
    studentId: '20210101',
    className: '软件工程1班',
    textUsage: 35,
    textTotal: 50,
    imageUsage: 18,
    imageTotal: 30,
    audioUsage: 5,
    audioTotal: 20,
    videoUsage: 2,
    videoTotal: 10,
    status: 0,
    lastUsedTime: '2024-03-20 14:30:00'
  },
  {
    id: 2,
    username: '李四',
    studentId: '20210102',
    className: '软件工程1班',
    textUsage: 28,
    textTotal: 50,
    imageUsage: 22,
    imageTotal: 30,
    audioUsage: 8,
    audioTotal: 20,
    videoUsage: 4,
    videoTotal: 10,
    status: 0,
    lastUsedTime: '2024-03-21 09:15:00'
  },
  {
    id: 3,
    username: '王五',
    studentId: '20210201',
    className: '软件工程2班',
    textUsage: 42,
    textTotal: 50,
    imageUsage: 25,
    imageTotal: 30,
    audioUsage: 12,
    audioTotal: 20,
    videoUsage: 7,
    videoTotal: 10,
    status: 0,
    lastUsedTime: '2024-03-19 16:45:00'
  }
]

/** 查询使用管理列表 */
const getList = async () => {
  loading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 过滤数据
    const filteredData = mockData.filter(item => {
      const matchUsername = !queryParams.username || item.username.includes(queryParams.username)
      const matchStudentId = !queryParams.studentId || item.studentId.includes(queryParams.studentId)
      const matchClassName = !queryParams.className || item.className.includes(queryParams.className)
      const matchStatus = queryParams.status === undefined || item.status === queryParams.status
      return matchUsername && matchStudentId && matchClassName && matchStatus
    })
    
    list.value = filteredData
    total.value = filteredData.length
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 查看详情 */
const handleDetail = (id: number) => {
  const item = mockData.find(item => item.id === id)
  if (item) {
    detailData.value = { ...item }
    detailVisible.value = true
  }
}

/** 表格多选框选中数据 */
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id)
}

/** 打开修改表单 */
const openForm = (type: string, id?: number) => {
  formVisible.value = true
  formTitle.value = '修改使用量'
  formLoading.value = true
  
  try {
    // 获取数据
    const item = mockData.find(item => item.id === id)
    if (item) {
      formData.value = { ...item }
    }
  } finally {
    formLoading.value = false
  }
}

/** 提交表单 */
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
    
    // 更新数据
    const index = mockData.findIndex(item => item.id === formData.value.id)
    if (index !== -1) {
      mockData[index] = { 
        ...mockData[index], 
        textUsage: formData.value.textUsage,
        imageUsage: formData.value.imageUsage,
        audioUsage: formData.value.audioUsage,
        videoUsage: formData.value.videoUsage,
        status: formData.value.status,
        lastUsedTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      }
    }
    
    message.success('修改成功')
    formVisible.value = false
    // 刷新列表
    await getList()
  } finally {
    formLoading.value = false
  }
}

/** 重置使用量 */
const handleReset = async (id: number) => {
  try {
    // 删除的二次确认
    await message.confirm('确定要重置该用户的使用量吗？', '警告')
    // 模拟重置操作
    const index = mockData.findIndex(item => item.id === id)
    if (index !== -1) {
      mockData[index] = { 
        ...mockData[index],
        textUsage: 0,
        imageUsage: 0,
        audioUsage: 0,
        videoUsage: 0,
        lastUsedTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      }
    }
    message.success('重置成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 批量重置使用量 */
const handleBatchReset = async () => {
  if (selectedIds.value.length === 0) {
    message.warning('请至少选择一条记录')
    return
  }
  
  try {
    // 删除的二次确认
    await message.confirm(`确定要重置选中的 ${selectedIds.value.length} 条记录吗？`, '警告')
    // 模拟批量重置操作
    for (const id of selectedIds.value) {
      const index = mockData.findIndex(item => item.id === id)
      if (index !== -1) {
        mockData[index] = { 
          ...mockData[index],
          textUsage: 0,
          imageUsage: 0,
          audioUsage: 0,
          videoUsage: 0,
          lastUsedTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
        }
      }
    }
    message.success('批量重置成功')
    // 刷新列表
    await getList()
  } catch {}
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style scoped>
.mt-3 {
  margin-top: 12px;
}
.mb-10px {
  margin-bottom: 10px;
}
.ml-2 {
  margin-left: 8px;
}
</style> 