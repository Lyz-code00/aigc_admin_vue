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
  <el-dialog
    v-model="publishVisible"
    title="发布实训任务"
    width="500px"
    @close="handleClosePublish"
  >
    <el-form
      ref="publishFormRef"
      v-loading="publishLoading"
      :model="publishForm"
      :rules="publishRules"
      label-width="100px"
    >
      <el-form-item label="任务名称" prop="name">
        <el-input v-model="publishForm.name" placeholder="请输入任务名称" />
      </el-form-item>
      <el-form-item label="发布班级" prop="classIds">
        <el-tree-select
          v-model="publishForm.classIds"
          :data="classOptions"
          multiple
          class="!w-full"
          placeholder="请选择发布班级"
          :props="{
            value: 'id',
            label: 'name',
            children: 'children'
          }"
          @change="handleClassChange"
        />
      </el-form-item>
      <el-form-item label="实训时间" prop="trainingTime">
        <el-date-picker
          v-model="publishForm.trainingTime"
          type="datetimerange"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-full"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          @change="handleTimeChange"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="publishLoading" type="primary" @click="submitPublish">确 定</el-button>
      <el-button @click="handleClosePublish">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import { useRouter } from 'vue-router'
import {DICT_TYPE, getStrDictOptions} from "@/utils/dict";
import { getResourcePageApi, deleteResourceApi, publishResourceApi } from '@/api/AIGC/training/resource'
import {getSimpleDeptList} from "@/api/system/dept"
import { handleTree } from '@/utils/tree'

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
const classOptions = ref<any[]>([])

// 获取班级数据
const getClassOptions = async () => {
  try {
    const res = await getSimpleDeptList()
    // 转换为树形结构
    const treeData = handleTree(res)
    classOptions.value = treeData
  } catch (error) {
    message.error('获取班级数据失败')
  }
}

// 发布弹窗
const publishVisible = ref(false)
const publishLoading = ref(false)
const publishForm = reactive({
  id: undefined as number | undefined,
  name: '',
  classIds: [] as number[],
  className: [] as string[],
  trainingTime: [] as string[],
  startTime: '',
  endTime: ''
})
const publishRules = reactive({
  name: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
  classIds: [{ required: true, message: '发布班级不能为空', trigger: 'change' }],
  trainingTime: [{ required: true, message: '实训时间不能为空', trigger: 'change' }]
})
const publishFormRef = ref()

// 处理班级选择变化
const handleClassChange = (values: number[]) => {
  publishForm.classIds = values
  // 根据选中的ID查找对应的班级名称
  publishForm.className = values.map(id => {
    const findNodeName = (nodes: any[]): string => {
      for (const node of nodes) {
        if (node.id === id) return node.name
        if (node.children) {
          const name = findNodeName(node.children)
          if (name) return name
        }
      }
      return ''
    }
    return findNodeName(classOptions.value)
  }).filter(name => name) // 过滤掉空值
}

// 处理时间变化
const handleTimeChange = (times: [string, string]) => {
  if (times) {
    publishForm.startTime = times[0]
    publishForm.endTime = times[1]
  } else {
    publishForm.startTime = ''
    publishForm.endTime = ''
  }
}

// 重置发布表单
const resetPublishForm = () => {
  publishForm.id = undefined
  publishForm.name = ''
  publishForm.classIds = []
  publishForm.className = []
  publishForm.trainingTime = []
  publishForm.startTime = ''
  publishForm.endTime = ''
  // 重置表单的校验结果
  if (publishFormRef.value) {
    publishFormRef.value.resetFields()
  }
}

// 关闭弹窗
const handleClosePublish = () => {
  publishVisible.value = false
  resetPublishForm()
}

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
  publishForm.id = id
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
    // 准备提交的数据
    const submitData = {
      id: publishForm.id,
      name: publishForm.name,
      classIds: publishForm.classIds.join(','),
      className: publishForm.className.join(','),
      startTime: publishForm.startTime,
      endTime: publishForm.endTime,
      status: 1
    }

    // 调用发布接口
    await publishResourceApi(submitData)
    message.success('发布成功')
    handleClosePublish()
    // 刷新列表
    await getList()
  } catch (error) {
    message.error('发布失败：' + error.message)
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
  getClassOptions() // 获取班级数据
})
</script>
