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
      <el-form-item label="资源类别" prop="typeCode">
        <el-select
          v-model="queryParams.typeCode"
          class="!w-240px"
          clearable
          placeholder="请选择资源类别"
        >
          <el-option
            v-for="item in categoryOptions"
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
          placeholder="请选择类型"
        >
          <el-option
            v-for="item in difficultyOptions"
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
          <el-option label="全部" value="" />
          <el-option label="未开始" value="pending" />
          <el-option label="进行中" value="processing" />
          <el-option label="已结束" value="completed" />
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


    <div v-loading="listLoading" class="task-list">
      <div v-for="(task, index) in pagedList" :key="index" class="task-item" @mouseenter="hoveredTaskId = task.id" @mouseleave="hoveredTaskId = null">
        <div class="task-main">
          <div class="task-header">
            <h3 class="task-title">{{ task.title }}</h3>
            <!-- 悬停时显示的操作链接 -->
            <div v-show="hoveredTaskId === task.id" class="task-actions">
              <span class="action-link edit-link" @click="handleEdit(task)">编辑</span>
              <span class="divider">|</span>
              <span
                class="action-link delete-link"
                :class="{ disabled: task.status !== 'pending' }"
                @click="handleDelete(task)"
              >删除</span>
            </div>
          </div>
          <div class="task-status-tags">
            <div class="status-tag">
              <span class="tag-label">待批</span>
              <el-tag type="warning" effect="plain" size="small">{{ task.submissions }}</el-tag>
            </div>
            <div class="status-tag">
              <span class="tag-label">已批</span>
              <el-tag type="success" effect="plain" size="small">{{ task.reviewedCount }}</el-tag>
            </div>
            <div class="status-tag">
              <span class="tag-label">已交</span>
              <el-tag type="primary" effect="plain" size="small">{{ task.submitted }}</el-tag>
            </div>
            <div class="status-tag">
              <span class="tag-label">未交</span>
              <el-tag type="danger" effect="plain" size="small">{{ task.notSubmitted }}</el-tag>
            </div>
          </div>
          <div class="task-info">
            <span class="task-classes"><i class="el-icon-user-solid"></i> {{ task.classes }}</span>
            <span class="task-resource"><i class="el-icon-link"></i> 使用资源: {{ task.resourceName || '-' }}</span>
            <span class="task-time"><i class="el-icon-time"></i> 作答时间: {{ task.startTime }} 至 {{ task.endTime }}</span>
          </div>
        </div>
        <div class="task-side">
          <el-button type="primary" class="review-btn" @click="handleReview(task)">批阅</el-button>
          <el-tag size="default" :type="statusFilter(task.status)" class="task-status-tag">{{ statusTextFilter(task.status) }}</el-tag>
        </div>
      </div>

      <div v-if="pagedList.length === 0" class="empty-list">
        <span>暂无实训任务</span>
      </div>
      <el-pagination
        v-if="filteredList.length > 0"
        class="mt-20px flex justify-center"
        background
        layout="prev, pager, next, jumper, total"
        :total="filteredList.length"
        :page-size="pageSize"
        v-model:current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>

    <el-dialog :title="dialogTitle" v-model:visible="dialogVisible" width="80%" :close-on-click-modal="false">
      <task-form
        ref="taskForm"
        :class-options="classOptions"
        :resource-list="resourceList"
        @close="dialogVisible = false"
        @refresh-list="getList"
      />
    </el-dialog>

    <el-dialog title="创建实训任务" v-model:visible="createTaskVisible" width="70%">
      <el-form ref="createForm" :model="createTaskForm" label-width="100px">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="createTaskForm.title" placeholder="请输入任务标题"/>
        </el-form-item>
        <el-form-item label="班级" prop="classes">
          <el-select v-model="createTaskForm.classes" multiple placeholder="请选择班级">
            <el-option
              v-for="item in classOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围" prop="timeRange">
          <el-date-picker
            v-model="createTaskForm.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="yyyy-MM-dd HH:mm"
            value-format="yyyy-MM-dd HH:mm:ss"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="任务详情" prop="content">
          <el-input
            v-model="createTaskForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入任务详情"
          />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            multiple
            :limit="5"
          >
            <el-button size="small" type="primary">点击上传</el-button>
            <template #tip>
              <div class="el-upload__tip">支持多种格式文件，单个文件不超过10MB</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createTaskVisible = false">取消</el-button>
        <el-button type="primary" @click="submitCreateTask">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑实训任务弹窗 -->
    <el-dialog title="编辑实训任务" v-model:visible="editTaskVisible" width="70%">
      <el-form ref="editForm" :model="editTaskForm" label-width="100px">
        <el-form-item label="任务标题" prop="title">
          <el-input v-model="editTaskForm.title" placeholder="请输入任务标题"/>
        </el-form-item>
        <el-form-item label="班级" prop="classes">
          <el-input v-model="editTaskForm.classes" disabled placeholder="班级信息"/>
        </el-form-item>
        <el-form-item label="作答时间" prop="timeRange" required>
          <el-date-picker
            v-model="editTaskForm.timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="yyyy-MM-dd HH:mm"
            value-format="yyyy-MM-dd HH:mm:ss"
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="任务详情" prop="content">
          <el-input
            v-model="editTaskForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入任务详情"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editTaskVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEditTask">确定</el-button>
      </template>
    </el-dialog>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getTrainingTaskPage } from '@/api/AIGC/training/task'

// 从系统字典获取资源类别选项
const categoryOptions = computed(() => [
  { value: '', label: '全部' },
  ...getStrDictOptions(DICT_TYPE.TRAINING_RESOURCE_CATEGORY)
])
const difficultyOptions = [
  { value: '', label: '全部' },
  { value: 'easy', label: '简单' },
  { value: 'medium', label: '中等' },
  { value: 'hard', label: '困难' }
]
const statusOptions = [
  { value: '', label: '全部' },
  { value: 'pending', label: '未开始' },
  { value: 'processing', label: '进行中' },
  { value: 'completed', label: '已结束' }
]
const classOptions = [
  { value: '', label: '全部班级' },
  { value: '高一1班', label: '高一1班' },
  { value: '高一2班', label: '高一2班' },
  { value: '高二1班', label: '高二1班' },
  { value: '高三1班', label: '高三1班' },
  { value: '高三2班', label: '高三2班' }
]

const queryFormRef = ref()
const queryParams = ref({
  name: '',
  typeCode: '',
  difficultyCode: '',
  status: '',
})

const list = [
  {
    id: 1,
    title: '实训任务一',
    name: '实训任务一',
    classes: '高一1班, 高一2班',
    startTime: '2024-06-01 08:00',
    endTime: '2024-06-10 18:00',
    status: 'pending',
    typeCode: 'text',
    difficultyCode: 'easy',
    resourceName: '资源A',
    submissions: 10,
    reviewedCount: 5,
    submitted: 15,
    notSubmitted: 5,
    content: '这是实训任务一的详细描述内容'
  },
  {
    id: 2,
    title: '实训任务二',
    name: '实训任务二',
    classes: '高二1班',
    startTime: '2024-06-05 09:00',
    endTime: '2024-06-15 17:00',
    status: 'processing',
    typeCode: 'video',
    difficultyCode: 'medium',
    resourceName: '资源B',
    submissions: 8,
    reviewedCount: 8,
    submitted: 16,
    notSubmitted: 2,
    content: '这是实训任务二的详细描述内容'
  },
  {
    id: 3,
    title: '实训任务三',
    name: '实训任务三',
    classes: '高三1班, 高三2班',
    startTime: '2024-06-10 10:00',
    endTime: '2024-06-20 16:00',
    status: 'completed',
    typeCode: 'image',
    difficultyCode: 'hard',
    resourceName: '资源C',
    submissions: 0,
    reviewedCount: 20,
    submitted: 20,
    notSubmitted: 0,
    content: '这是实训任务三的详细描述内容'
  }
]

// 添加API返回的数据列表
const apiTaskList = ref([])

const listLoading = ref(false)
const dialogTitle = ref('任务详情')
const dialogVisible = ref(false)
const createTaskVisible = ref(false)
const createTaskForm = ref({
  title: '',
  classes: [],
  timeRange: [],
  content: '',
})
const fileList = ref([])
const resourceList = ref([])

// 分页相关
const pageSize = ref(10)
const currentPage = ref(1)

const filteredList = computed(() => {
  let result = list
  if (queryParams.value.name) {
    result = result.filter(item => item.title.includes(queryParams.value.name))
  }
  if (queryParams.value.typeCode) {
    result = result.filter(item => item.typeCode === queryParams.value.typeCode)
  }
  if (queryParams.value.difficultyCode) {
    result = result.filter(item => item.difficultyCode === queryParams.value.difficultyCode)
  }
  if (queryParams.value.status) {
    result = result.filter(item => item.status === queryParams.value.status)
  }
  return result
})

const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredList.value.slice(start, start + pageSize.value)
})

function handleQuery() {
  currentPage.value = 1
}
function resetQuery() {
  queryParams.value = { name: '', typeCode: '', difficultyCode: '', status: '' }
  currentPage.value = 1
}
function handleCreate() {
  createTaskVisible.value = true
}
function handleReview(task: any) {
  // 跳转到批阅页面，并传递任务ID
  router.push({
    path: '/training/task/review',
    query: { id: task.id, title: task.title }
  })
}
async function getList() {
  try {
    listLoading.value = true
    const res = await getTrainingTaskPage({
      ...queryParams.value,
      pageNo: currentPage.value,
      pageSize: pageSize.value
    })
    // 将API返回的数据保存到apiTaskList中
    apiTaskList.value = res.data?.list || []
    console.log('API返回的任务列表：', apiTaskList.value)
  } catch (error) {
    console.error('获取任务列表失败：', error)
  } finally {
    listLoading.value = false
  }
}
function handleFileChange() {
  // 文件上传模拟
}
function submitCreateTask() {
  // 创建任务模拟
  createTaskVisible.value = false
}
function handlePageChange(page: number) {
  currentPage.value = page
}
// 状态颜色
function statusFilter(status: string) {
  if (status === 'pending') return 'warning'
  if (status === 'processing') return 'primary'
  if (status === 'completed') return 'success'
  return 'info'
}
// 状态文本
function statusTextFilter(status: string) {
  if (status === 'pending') return '未开始'
  if (status === 'processing') return '进行中'
  if (status === 'completed') return '已结束'
  return '未知'
}
function difficultyLabel(val: string) {
  const found = difficultyOptions.find(item => item.value === val)
  return found ? found.label : '-'
}

const router = useRouter()

const hoveredTaskId = ref<number | null>(null)
const editTaskVisible = ref(false)
const editTaskForm = ref({
  id: 0,
  title: '',
  classes: '',
  timeRange: [] as string[],
  content: '',
})

function handleEdit(task: any) {
  editTaskForm.value = {
    id: task.id,
    title: task.title,
    classes: task.classes,
    timeRange: [task.startTime, task.endTime],
    content: task.content || '',
  }
  editTaskVisible.value = true
}

function handleDelete(task: any) {
  if (task.status !== 'pending') {
    ElMessage.warning('只能删除未开始的实训任务')
    return
  }

  ElMessageBox.confirm(
    `确定要删除实训任务"${task.title}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 这里应该调用删除API
    const index = list.findIndex(item => item.id === task.id)
    if (index > -1) {
      list.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {
    // 用户取消删除
  })
}

function submitEditTask() {
  if (!editTaskForm.value.timeRange || editTaskForm.value.timeRange.length !== 2) {
    ElMessage.warning('请选择作答时间')
    return
  }

  // 这里应该调用编辑API
  const taskIndex = list.findIndex(item => item.id === editTaskForm.value.id)
  if (taskIndex > -1) {
    list[taskIndex].title = editTaskForm.value.title
    list[taskIndex].startTime = editTaskForm.value.timeRange[0]
    list[taskIndex].endTime = editTaskForm.value.timeRange[1]
    list[taskIndex].content = editTaskForm.value.content
  }

  ElMessage.success('编辑成功')
  editTaskVisible.value = false
}

// 在组件挂载时获取列表数据
onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>

.task-list {
  background-color: #f5f7fa;
  border-radius: 4px;
  padding: 10px;
  min-height: 400px;

  .task-item {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    background-color: #fff;
    border-radius: 4px;
    padding: 20px;
    margin-bottom: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .task-main {
      flex: 1;
      min-width: 0;
      margin-right: 32px;
    }
    .task-side {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 120px;
      justify-content: center;
      .review-btn {
        width:  80px;
        font-size: 16px;
        margin-bottom: 16px;
      }
      .task-status-tag {
        margin-top: 0;
      }
    }

    .task-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;

      .task-title {
        margin: 0;
        font-size: 18px;
        color: #303133;
        flex: 1;
      }

      .task-actions {
        display: flex;
        gap: 8px;
        transition: opacity 0.3s ease;
        align-items: center;

        .action-link {
          cursor: pointer;
          font-size: 14px;
          transition: color 0.3s ease;
          user-select: none;

          &.edit-link {
            color: #409eff;

            &:hover {
              color: #337ecc;
            }
          }

          &.delete-link {
            color: #f56c6c;

            &:hover {
              color: #dd6161;
            }

            &.disabled {
              color: #c0c4cc;
              cursor: not-allowed;

              &:hover {
                color: #c0c4cc;
              }
            }
          }
        }

        .divider {
          color: #dcdfe6;
          font-size: 12px;
          margin: 0 4px;
        }
      }
    }

    .task-status-tags {
      display: flex;
      margin-bottom: 16px;
      flex-wrap: wrap;

      .status-tag {
        display: flex;
        align-items: center;
        margin-right: 24px;
        margin-bottom: 8px;

        .tag-label {
          margin-right: 8px;
          color: #606266;
          font-size: 14px;
        }
      }
    }

    .task-info {
      display: flex;
      color: #909399;
      font-size: 14px;
      flex-wrap: wrap;

      .task-classes {
        margin-right: 24px;
        margin-bottom: 8px;

        i {
          margin-right: 4px;
        }
      }

      .task-time {
        margin-right: 24px;
        margin-bottom: 8px;

        i {
          margin-right: 4px;
        }
      }

      .task-status {
        margin-bottom: 8px;

        i {
          margin-right: 4px;
        }
      }
    }
  }

  .empty-list {
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 14px;
  }
}
</style>
