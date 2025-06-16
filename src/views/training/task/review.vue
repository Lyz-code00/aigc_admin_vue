<template>
  <ContentWrap>
    <div class="review-page">
      <div class="page-header">
        <el-page-header @back="goBack" :title="taskTitle">
          <template #content>
            <span class="page-title">实训任务批阅</span>
          </template>
        </el-page-header>
      </div>

      <!-- 搜索工作栏 -->
      <el-form
        ref="queryFormRef"
        :inline="true"
        :model="queryParams"
        class="mb-15px"
        label-width="68px"
      >
        <el-form-item label="学号" prop="studentId">
          <el-input
            v-model="queryParams.studentId"
            class="!w-200px"
            clearable
            placeholder="请输入学号"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="queryParams.name"
            class="!w-200px"
            clearable
            placeholder="请输入姓名"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="班级" prop="className">
          <el-select
            v-model="queryParams.className"
            class="!w-200px"
            clearable
            placeholder="请选择班级"
          >
            <el-option label="全部" value="" />
            <el-option label="软件工程4班" value="软件工程4班" />
            <el-option label="软件工程5班" value="软件工程5班" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="reviewedStatus">
          <el-select
            v-model="queryParams.reviewedStatus"
            class="!w-200px"
            clearable
            placeholder="请选择状态"
          >
            <el-option label="全部" value="" />
            <el-option label="已批阅" value="reviewed" />
            <el-option label="未批阅" value="unreviewed" />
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
          <el-button type="success" @click="exportScores">导出成绩</el-button>

        </el-form-item>
      </el-form>

      <div class="submission-list">
        <el-table
          v-loading="loading"
          :data="filteredSubmissionList"
          @selection-change="handleSelectionChange"
          ref="submissionTableRef"
        >
          <el-table-column type="selection" width="50" />
          <el-table-column label="学号" prop="studentId" width="120" />
          <el-table-column label="姓名" prop="name" width="100" />
          <el-table-column label="班级" prop="className" width="120" />
          <el-table-column label="提交时间" prop="submitTime" width="180" />
          <el-table-column label="提交文件">
            <template #default="scope">
              <div v-for="(file, index) in scope.row.files" :key="index" class="file-item">
                <el-link :underline="false" type="primary" @click="previewFile(file)">
                  <el-icon><Document /></el-icon>
                  {{ file.name }}
                </el-link>
              </div>
            </template>
          </el-table-column>
      
      
          <el-table-column label="AI评分" width="100">
            <template #default="scope">
              <span v-if="scope.row.aiScore">{{ scope.row.aiScore }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="人工评分" width="100">
            <template #default="scope">
              <span v-if="scope.row.reviewed">{{ scope.row.score }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.reviewed ? 'success' : 'warning'">
                {{ scope.row.reviewed ? '已批阅' : '未批阅' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="goToGrading(scope.row)"
              >
                {{ scope.row.reviewed ? '查看' : '评分' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <Pagination
      v-model:limit="queryParams.pageSize"
      v-model:page="queryParams.pageNo"
      :total="total"
      @pagination="getSubmissionList"
    />
      </div>
    </div>
  </ContentWrap>


</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, defineExpose } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const taskId = computed(() => route.query.id?.toString() || '')
const taskTitle = computed(() => route.query.title?.toString() || '')

const loading = ref(false)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  taskId: taskId,
  studentId: '',
  name: '',
  className: '',
  reviewedStatus: ''
})

interface FileItem {
  id: number;
  name: string;
  url: string;
}

interface StudentSubmission {
  id: number;
  studentId: string;
  name: string;
  className: string;
  classId: number;
  submitTime: string;
  files: FileItem[];
  score: number | null;
  aiScore?: number | null;
  reviewed: boolean;
  comment?: string;
}

// 模拟数据
const submissionList = ref<StudentSubmission[]>([
  {
    id: 1,
    studentId: '2024309445',
    name: '赖州泉',
    className: '软件工程4班',
    classId: 1,
    submitTime: '2024-05-25 15:30:42',
    files: [
      { id: 1, name: '《文生图》 实验报告4-2024309445-赖州泉.docx', url: '#' }
    ],
    score: null,
    aiScore: 85,
    reviewed: false
  },
  {
    id: 2,
    studentId: '2024309446',
    name: '张三',
    className: '软件工程4班',
    classId: 1,
    submitTime: '2024-05-25 14:22:10',
    files: [
      { id: 2, name: '《文生图》 实验报告4-2024309446-张三.docx', url: '#' }
    ],
    score: null,
    aiScore: 92,
    reviewed: false
  },
  {
    id: 3,
    studentId: '2024309447',
    name: '李四',
    className: '软件工程4班',
    classId: 1,
    submitTime: '2024-05-24 23:59:59',
    files: [
      { id: 3, name: '《文生图》 实验报告4-2024309447-李四.docx', url: '#' }
    ],
    score: 85,
    aiScore: 88,
    reviewed: true
  },
  {
    id: 4,
    studentId: '2024309448',
    name: '王五',
    className: '软件工程5班',
    classId: 2,
    submitTime: '2024-05-25 10:15:30',
    files: [
      { id: 4, name: '《文生图》 实验报告4-2024309448-王五.docx', url: '#' }
    ],
    score: null,
    aiScore: 78,
    reviewed: false
  }
])

// 过滤后的提交列表
const filteredSubmissionList = computed(() => {
  let result = submissionList.value

  if (queryParams.studentId) {
    result = result.filter(item => item.studentId.includes(queryParams.studentId))
  }
  if (queryParams.name) {
    result = result.filter(item => item.name.includes(queryParams.name))
  }
  if (queryParams.className) {
    result = result.filter(item => item.className === queryParams.className)
  }
  if (queryParams.reviewedStatus) {
    const isReviewed = queryParams.reviewedStatus === 'reviewed'
    result = result.filter(item => item.reviewed === isReviewed)
  }

  return result
})

// 设置总数
const total = computed(() => filteredSubmissionList.value.length)

// 当前评阅的学生
const currentStudent = ref<StudentSubmission>({
  id: 0,
  studentId: '',
  name: '',
  className: '',
  classId: 0,
  submitTime: '',
  files: [],
  score: null,
  reviewed: false
})

// 评阅表单
const reviewForm = reactive({
  score: 0,
  comment: ''
})

// 评阅对话框
const reviewDialogVisible = ref(false)
const reviewDialogTitle = computed(() => 
  currentStudent.value.reviewed ? '查看' : '评分'
)

// 返回上一页
function goBack() {
  router.back()
}

// 搜索
function handleQuery() {
  queryParams.pageNo = 1
}

// 重置搜索
function resetQuery() {
  queryParams.studentId = ''
  queryParams.name = ''
  queryParams.className = ''
  queryParams.reviewedStatus = ''
  queryParams.pageNo = 1
}

// 获取提交列表
function getSubmissionList() {
  loading.value = true
  
  // 这里应该调用实际的API
  // 模拟异步请求
  setTimeout(() => {
    loading.value = false
  }, 500)
}

// 处理分页变化
function handlePageChange(page: number) {
  queryParams.pageNo = page
}

// 前往评分页面
function goToGrading(student: StudentSubmission) {
  router.push({
    path: '/training/task/grading',
    query: {
      taskId: taskId.value,
      taskTitle: taskTitle.value,
      studentId: student.id
    }
  })
}

// 预览文件
function previewFile(file: FileItem) {
  // 实际应该打开文件预览功能
  ElMessage.info('预览文件: ' + file.name)
}

// 下载文件
function downloadFile(file: FileItem) {
  // 实际应该调用下载API
  ElMessage.success('开始下载: ' + file.name)
}

// 提交评阅
function submitReview() {
  // 验证分数
  if (reviewForm.score < 0 || reviewForm.score > 100) {
    ElMessage.error('请输入0-100之间的分数')
    return
  }

  // 在实际应用中，这里应该调用API保存评阅结果
  ElMessageBox.confirm('确认提交评阅结果?', '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟保存成功
    // 更新本地数据
    const index = submissionList.value.findIndex(item => item.id === currentStudent.value.id)
    if (index !== -1) {
      submissionList.value[index].score = reviewForm.score
      submissionList.value[index].reviewed = true
    }

    ElMessage.success('评阅成功')
    reviewDialogVisible.value = false
  }).catch(() => {})
}

// 导出csv辅助
function exportToCsv(filename: string, rows: any[]) {
  if (!rows || !rows.length) return
  const separator = ','
  const keys = Object.keys(rows[0])
  const csvContent = [
    keys.join(separator),
    ...rows.map(row => keys.map(k => `"${(row[k] ?? '').toString().replace(/"/g, '""')}"`).join(separator))
  ].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

const submissionTableRef = ref()
const selectedRows = ref<StudentSubmission[]>([])

function handleSelectionChange(val: any[]) {
  selectedRows.value = val
}

// 导出成绩按钮事件
function exportScores() {
  // 优先导出勾选的行，否则导出全部
  const exportList = selectedRows.value.length > 0 ? selectedRows.value : filteredSubmissionList.value
  const data = exportList.map(item => ({
    学号: item.studentId,
    姓名: item.name,
    班级: item.className,
    人工评分: item.score ?? '',
    AI评分: item.aiScore ?? '',
    评语: item.comment ?? ''
  }))
  exportToCsv('成绩导出.csv', data)
  ElMessage.success('成绩已导出')
}
defineExpose({ exportScores })

onMounted(() => {
  getSubmissionList()
})
</script>

<style lang="scss" scoped>
.review-page {
  background-color: #fff;
  border-radius: 4px;
  
  .page-header {
    padding: 16px 0;
    margin-bottom: 16px;
    border-bottom: 1px solid #ebeef5;
    
    .page-title {
      font-size: 20px;
      font-weight: 500;
      color: #303133;
    }
  }
  
  .submission-list {
    
    .file-item {
      display: flex;
      align-items: center;
      margin-bottom: 8px;
      
      .el-link {
        margin-right: 12px;
      }
    }
  }
}

.review-dialog-content {
  .student-info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 24px;
    
    .info-item {
      display: flex;
      align-items: center;
      
      .label {
        color: #606266;
        width: 80px;
      }
      
      .value {
        font-weight: 500;
      }
    }
  }
  
  .submission-files {
    margin-bottom: 24px;
    
    h4 {
      margin-top: 0;
      margin-bottom: 16px;
      color: #303133;
    }
    
    .file-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding: 8px 12px;
      background-color: #f5f7fa;
      border-radius: 4px;
    }
  }
}
</style> 