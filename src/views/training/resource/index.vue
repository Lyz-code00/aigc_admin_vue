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
      <el-form-item label="资源名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入资源名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="资源类别" prop="typeCode">
        <el-select
          v-model="queryParams.typeCode"
          class="!w-240px"
          clearable
          placeholder="请选择资源类别"
        >
          <el-option
            v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_RESOURCE_CATEGORY)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="难度" prop="difficultyCode">
        <el-select
          v-model="queryParams.difficultyCode"
          class="!w-240px"
          clearable
          placeholder="请选择难度"
        >
          <el-option
            v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_TASK_DIFFICULTY)"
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
        <el-button
          type="primary"
          plain
          @click="handleCreate"
        >
          <Icon class="mr-5px" icon="ep:plus" />
          新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column align="center" label="编号" prop="id" width="80" />
      <el-table-column align="center" label="资源名称" prop="name" show-overflow-tooltip />
      <el-table-column align="center" label="资源类别" prop="typeCode" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="scope.row.typeCode" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="难度" prop="difficultyCode" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TRAINING_TASK_DIFFICULTY" :value="scope.row.difficultyCode" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="步骤数" prop="stepSize" width="80" />
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="260"
      />
      <el-table-column align="center" label="操作" width="280">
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
            type="warning"
            @click="handleEdit(scope.row.id)"
          >
            编辑
          </el-button>
          <el-button
            link
            type="success"
            @click="handlePublish(scope.row.id)"
          >
            发布
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row)"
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

  <!-- 发布弹窗 -->
  <el-dialog v-model="publishVisible" title="发布实训任务" width="500px">
    <el-form
      ref="publishFormRef"
      v-loading="publishLoading"
      :model="publishForm"
      :rules="publishRules"
      label-width="100px"
    >
      <el-form-item label="任务名称" prop="taskName">
        <el-input v-model="publishForm.taskName" placeholder="请输入任务名称" />
      </el-form-item>
      <el-form-item label="发布班级" prop="classes">
        <el-select
          v-model="publishForm.classes"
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
          v-model="publishForm.trainingTime"
          type="datetimerange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-full"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="publishLoading" type="primary" @click="submitPublish">确 定</el-button>
      <el-button @click="publishVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { useRouter } from 'vue-router'
import {DICT_TYPE, getStrDictOptions} from "@/utils/dict";
import { getResourcePageApi, deleteResourceApi } from '@/api/AIGC/training/resource'

defineOptions({ name: 'TrainingResource' })

const router = useRouter()
const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 实训资源表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  typeCode: undefined,
  difficultyCode: undefined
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

// 发布弹窗
const publishVisible = ref(false)
const publishLoading = ref(false)
const publishForm = reactive({
  resourceId: undefined as number | undefined,
  taskName: '',
  classes: [] as string[],
  trainingTime: [] as any[]
})
const publishRules = reactive({
  taskName: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
  classes: [{ required: true, message: '发布班级不能为空', trigger: 'change' }],
  trainingTime: [{ required: true, message: '实训时间不能为空', trigger: 'change' }]
})
const publishFormRef = ref()

/** 查询实训资源列表 */
const getList = async () => {
  loading.value = true
  try {
    const res = await getResourcePageApi(queryParams)
    list.value = res.list
    total.value = res.total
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

/** 新增按钮操作 */
const handleCreate = () => {
  router.push('/training/resource/create')
}

/** 查看按钮操作 */
const handleView = (id: number) => {
  router.push(`/training/resource/view/${id}`)
}

/** 编辑按钮操作 */
const handleEdit = (id: number) => {
  router.push(`/training/resource/create?id=${id}`)
}

/** 发布按钮操作 */
const handlePublish = (id: number) => {
  publishForm.resourceId = id
  // 这里如需获取详情可调用 getResourceDetailApi
  publishForm.taskName = ''
  publishForm.classes = []
  publishForm.trainingTime = []
  publishVisible.value = true
}

/** 提交发布 */
const submitPublish = async () => {
  // 校验表单
  if (!publishFormRef) return
  const valid = await publishFormRef.value.validate()
  if (!valid) return

  // 提交请求
  publishLoading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 1000))

    message.success('发布成功')
    publishVisible.value = false
  } finally {
    publishLoading.value = false
  }
}

/** 删除按钮操作 */
const handleDelete = async (row: object) => {
  try {
    await message.delConfirm('确定要删除【' + row.name + '】资源吗？')
    // 模拟删除操作
    await deleteResourceApi(row.id)
    message.success('删除'+ row.name + '成功')
    await getList()
  } catch {
    message.error('删除'+ row.name + '失败或取消')
  }
}

// 初始化
onMounted(() => {
  getList()
})
</script>
