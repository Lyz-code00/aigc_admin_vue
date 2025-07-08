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
          placeholder="请选择类型"
        >
          <el-option
            v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_TASK_DIFFICULTY)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择状态">
          <el-option
            v-for="item in getIntDictOptions(DICT_TYPE.TRAINING_TASK_STATUS)"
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

  <div v-loading="listLoading" class="task-list">
    <div
      v-for="(task, index) in list"
      :key="index"
      class="task-item"
      @mouseenter="hoveredTaskId = task.id"
      @mouseleave="hoveredTaskId = null"
    >
      <div class="task-main">
        <div class="task-header">
          <h3 class="task-title">{{ task.name }}</h3>
          <!-- 悬停时显示的操作链接 -->
          <div v-show="hoveredTaskId === task.id" class="task-actions">
            <span class="action-link edit-link" @click="handleEdit(task)">编辑</span>
            <span class="divider">|</span>
            <span
              class="action-link delete-link"
              :class="{ disabled: task.status !== 0 }"
              @click="handleDelete(task)"
            >
              删除
            </span>
          </div>
        </div>
        <div class="task-status-tags">
          <div class="status-tag">
            <span class="tag-label">待批</span>
            <el-tag type="warning" effect="plain" size="small">{{ task.todoExamineSize }}</el-tag>
          </div>
          <div class="status-tag">
            <span class="tag-label">已批</span>
            <el-tag type="success" effect="plain" size="small">{{ task.doneExamineSize }}</el-tag>
          </div>
          <div class="status-tag">
            <span class="tag-label">已交</span>
            <el-tag type="primary" effect="plain" size="small">{{ task.doneSubmitSize }}</el-tag>
          </div>
          <div class="status-tag">
            <span class="tag-label">未交</span>
            <el-tag type="danger" effect="plain" size="small">{{ task.todoSubmitSize }}</el-tag>
          </div>
        </div>
        <div class="task-info">
          <span class="task-classes"><i class="el-icon-user-solid"></i> {{ task.className }}</span>
          <span class="task-resource">
            <i class="el-icon-link"></i> 使用资源: {{ task.resourceName || '-' }}
          </span>
          <span class="task-time">
            <i class="el-icon-time"></i> 作答时间: {{ formatDate(task.startTime) }} 至
            {{ formatDate(task.endTime) }}
          </span>
        </div>
      </div>
      <div class="task-side">
        <el-button type="primary" class="review-btn" @click="handleReview(task)">批阅</el-button>
        <dict-tag :type="DICT_TYPE.TRAINING_TASK_STATUS" :value="task.status" />
      </div>
    </div>

    <div v-if="list.length === 0" class="empty-list">
      <span>暂无实训任务</span>
    </div>
    <el-pagination
      v-if="list.length > 0"
      class="mt-20px flex justify-center"
      background
      layout="prev, pager, next, jumper, total"
      :total="total"
      :page-size="pageSize"
      v-model:current-page="currentPage"
      @current-change="handlePageChange"
    />
  </div>

  <el-dialog
    :title="dialogTitle"
    v-model="dialogVisible"
    width="500px"
    :close-on-click-modal="false"
    @close="handleDialogClose"
  >
    <el-form ref="editFormRef" :model="editTaskForm" label-width="100px">
      <el-form-item label="任务标题" prop="title">
        <el-input v-model="editTaskForm.title" placeholder="请输入任务标题" />
      </el-form-item>
      <el-form-item label="班级" prop="classes">
        <el-input v-model="editTaskForm.classes" disabled placeholder="班级信息" />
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
          style="width: 100%"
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
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitEditTask">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { DICT_TYPE, getIntDictOptions, getStrDictOptions } from '@/utils/dict'
import { ElMessageBox, ElMessage } from 'element-plus'
import {getTrainingTaskPageApi, TrainingTaskVO, deleteTrainingTaskApi} from '@/api/AIGC/training/task'
import {formatDate} from "@/utils/formatTime";

const queryFormRef = ref()
const queryParams = ref({
  name: '',
  typeCode: '',
  difficultyCode: '',
  status: ''
})

// 删除不需要的pagedList计算属性
const list = ref<TrainingTaskVO[]>([])
const total = ref(0)

const listLoading = ref(false)
const dialogTitle = ref('编辑任务')
const dialogVisible = ref(false)

// 分页相关
const pageSize = ref(10)
const currentPage = ref(1)

function handleQuery() {
  currentPage.value = 1
  getList()
}
function resetQuery() {
  queryParams.value = { name: '', typeCode: '', difficultyCode: '', status: '' }
  currentPage.value = 1
  getList()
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
    const res = await getTrainingTaskPageApi({
      ...queryParams.value,
      pageNo: currentPage.value,
      pageSize: pageSize.value
    })
    // 将API返回的数据保存到list中
    list.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取任务列表失败：', error)
  } finally {
    listLoading.value = false
  }
}
function handleFileChange() {
  // 文件上传模拟
}
function handlePageChange(page: number) {
  currentPage.value = page
  getList()
}

const router = useRouter()

const hoveredTaskId = ref<number | null>(null)
const editFormRef = ref()
const editTaskForm = ref({
  id: 0,
  title: '',
  classes: '',
  timeRange: [] as string[],
  content: ''
})

function resetForm() {
  editTaskForm.value = {
    id: 0,
    title: '',
    classes: '',
    timeRange: [],
    content: ''
  }
  editFormRef.value?.resetFields()
}

function handleDialogClose() {
  resetForm()
}

function handleEdit(task: any) {
  dialogTitle.value = '编辑任务'
  editTaskForm.value = {
    id: task.id,
    title: task.name,
    classes: task.className,
    timeRange: task.startTime && task.endTime ? [task.startTime, task.endTime] : [],
    content: task.content || ''
  }
  dialogVisible.value = true
}

function handleDelete(task: any) {
  if (task.status !== 0) {
    ElMessage.warning('只能删除未开始的实训任务')
    return
  }

  ElMessageBox.confirm(`确定要删除实训任务"${task.name}"吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  })
    .then(async () => {
      try {
        await deleteTrainingTaskApi(task.id)
        ElMessage.success('删除成功')
        // 重新获取列表数据
        getList()
      } catch (error) {
        console.error('删除失败：', error)
        ElMessage.error('删除失败')
      }
    })
    .catch(() => {
      // 用户取消删除
    })
}

function submitEditTask() {
  if (!editTaskForm.value.timeRange || editTaskForm.value.timeRange.length !== 2) {
    ElMessage.warning('请选择作答时间')
    return
  }

  // 这里应该调用编辑API
  const taskIndex = list.value.findIndex((item) => item.id === editTaskForm.value.id)
  if (taskIndex > -1) {
    list.value[taskIndex].name = editTaskForm.value.title
    list.value[taskIndex].startTime = new Date(editTaskForm.value.timeRange[0]).getTime()
    list.value[taskIndex].endTime = new Date(editTaskForm.value.timeRange[1]).getTime()
    list.value[taskIndex].content = editTaskForm.value.content
  }

  ElMessage.success('编辑成功')
  dialogVisible.value = false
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
        width: 80px;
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
