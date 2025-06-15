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
      <el-form-item label="任务名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入任务名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="发布班级" prop="className">
        <el-select
          v-model="queryParams.className"
          class="!w-240px"
          clearable
          placeholder="请选择发布班级"
        >
          <el-option
            v-for="item in classOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          placeholder="请选择状态"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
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
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" label="任务编号" prop="id" width="80" />
      <el-table-column align="center" label="任务名称" prop="name" show-overflow-tooltip />
      <el-table-column align="center" label="实训资源" prop="resourceName" show-overflow-tooltip />
      <el-table-column align="center" label="发布班级" prop="classes" show-overflow-tooltip>
        <template #default="scope">
          <el-tag v-for="cls in scope.row.classes" :key="cls" class="mr-5px mb-5px">
            {{ cls }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="开始时间"
        prop="startTime"
        width="160"
      />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="结束时间"
        prop="endTime"
        width="160"
      />
      <el-table-column align="center" label="状态" prop="status" width="100">
        <template #default="scope">
          <el-tag
            :type="scope.row.status === 'pending' ? 'warning' : 
                  scope.row.status === 'in_progress' ? 'primary' : 
                  scope.row.status === 'completed' ? 'success' : 'info'"
          >
            {{ 
              scope.row.status === 'pending' ? '未开始' : 
              scope.row.status === 'in_progress' ? '进行中' : 
              scope.row.status === 'completed' ? '已完成' : '已取消'
            }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleView(scope.row.id)"
          >
            查看
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdate(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
          >
            删除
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

  <!-- 编辑弹窗 -->
  <el-dialog v-model="editVisible" :title="editTitle" width="500px">
    <el-form
      ref="editFormRef"
      v-loading="editLoading"
      :model="editForm"
      :rules="editRules"
      label-width="100px"
    >
      <el-form-item label="任务名称" prop="name">
        <el-input v-model="editForm.name" placeholder="请输入任务名称" />
      </el-form-item>
      <el-form-item label="发布班级" prop="classes">
        <el-select
          v-model="editForm.classes"
          multiple
          class="!w-full"
          placeholder="请选择发布班级"
        >
          <el-option
            v-for="item in classOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="实训时间" prop="trainingTime">
        <el-date-picker
          v-model="editForm.trainingTime"
          type="datetimerange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="editForm.status" class="!w-full" placeholder="请选择状态">
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="editLoading" type="primary" @click="submitEdit">确 定</el-button>
      <el-button @click="editVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'TrainingTask' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 实训任务表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  className: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 班级选项
const classOptions = [
  { value: '软件工程1班', label: '软件工程1班' },
  { value: '软件工程2班', label: '软件工程2班' },
  { value: '计算机科学1班', label: '计算机科学1班' },
  { value: '计算机科学2班', label: '计算机科学2班' },
  { value: '网络工程1班', label: '网络工程1班' }
]

// 状态选项
const statusOptions = [
  { value: 'pending', label: '未开始' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'canceled', label: '已取消' }
]

// 编辑弹窗
const editVisible = ref(false)
const editTitle = ref('')
const editLoading = ref(false)
const editForm = reactive({
  id: undefined,
  name: '',
  resourceId: undefined,
  resourceName: '',
  classes: [],
  trainingTime: [],
  status: ''
})
const editRules = reactive({
  name: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
  classes: [{ required: true, message: '发布班级不能为空', trigger: 'change' }],
  trainingTime: [{ required: true, message: '实训时间不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const editFormRef = ref()

// 模拟数据
const mockData = [
  {
    id: 1,
    name: 'Vue组件开发实训任务',
    resourceId: 1,
    resourceName: 'Vue组件开发实训',
    classes: ['软件工程1班', '软件工程2班'],
    startTime: '2024-06-01 10:00:00',
    endTime: '2024-06-10 18:00:00',
    status: 'pending'
  },
  {
    id: 2,
    name: 'React状态管理任务',
    resourceId: 2,
    resourceName: 'React状态管理',
    classes: ['计算机科学1班', '计算机科学2班'],
    startTime: '2024-05-20 09:00:00',
    endTime: '2024-05-25 17:00:00',
    status: 'in_progress'
  },
  {
    id: 3,
    name: 'UI设计基础任务',
    resourceId: 3,
    resourceName: 'UI设计基础',
    classes: ['网络工程1班'],
    startTime: '2024-05-10 14:00:00',
    endTime: '2024-05-15 16:00:00',
    status: 'completed'
  }
]

/** 查询实训任务列表 */
const getList = async () => {
  loading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 过滤数据
    const filteredData = mockData.filter(item => {
      const matchName = !queryParams.name || item.name.includes(queryParams.name)
      const matchClass = !queryParams.className || item.classes.includes(queryParams.className)
      const matchStatus = !queryParams.status || item.status === queryParams.status
      return matchName && matchClass && matchStatus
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

/** 查看按钮操作 */
const handleView = (id: number) => {
  message.info('查看实训任务：' + id)
}

/** 编辑按钮操作 */
const handleUpdate = (row: any) => {
  editTitle.value = '编辑实训任务'
  editForm.id = row.id
  editForm.name = row.name
  editForm.resourceId = row.resourceId
  editForm.resourceName = row.resourceName
  editForm.classes = [...row.classes]
  editForm.trainingTime = [new Date(row.startTime), new Date(row.endTime)]
  editForm.status = row.status
  editVisible.value = true
}

/** 提交编辑 */
const submitEdit = async () => {
  // 校验表单
  if (!editFormRef) return
  const valid = await editFormRef.value.validate()
  if (!valid) return
  
  // 提交请求
  editLoading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 更新本地数据
    const index = mockData.findIndex(item => item.id === editForm.id)
    if (index !== -1) {
      mockData[index].name = editForm.name
      mockData[index].classes = [...editForm.classes]
      mockData[index].startTime = editForm.trainingTime[0].toLocaleString()
      mockData[index].endTime = editForm.trainingTime[1].toLocaleString()
      mockData[index].status = editForm.status
    }
    
    message.success('修改成功')
    editVisible.value = false
    await getList()
  } finally {
    editLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 模拟删除操作
    const index = mockData.findIndex(item => item.id === id)
    if (index !== -1) {
      mockData.splice(index, 1)
    }
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

// 初始化
onMounted(() => {
  getList()
})
</script> 