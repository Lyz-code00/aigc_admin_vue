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
        <el-form-item label="学号" prop="studentNo">
          <el-input
            v-model="queryParams.studentNo"
            class="!w-200px"
            clearable
            placeholder="请输入学号"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="userName">
          <el-input
            v-model="queryParams.userName"
            class="!w-200px"
            clearable
            placeholder="请输入姓名"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="班级" prop="classId">
          <el-tree-select
            v-model="queryParams.classId"
            :data="classOptions"
            class="!w-300px"
            clearable
            placeholder="请选择班级"
            :props="{
              value: 'id',
              label: 'name',
              children: 'children'
            }"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            class="!w-200px"
            clearable
            placeholder="请选择状态"
          >
            <el-option
              v-for="item in getIntDictOptions(DICT_TYPE.TRAINING_TASK_EXAMINE_STATUS)"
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
          <el-button type="success" @click="exportScores">导出成绩</el-button>
        </el-form-item>
      </el-form>

      <div class="submission-list">
        <el-table
          v-loading="loading"
          :data="list"
          @selection-change="handleSelectionChange"
          ref="submissionTableRef"
        >
          <el-table-column align="center" type="selection" width="50" />
          <el-table-column align="center" label="学号" prop="studentNo" width="120" />
          <el-table-column align="center" label="姓名" prop="userName" width="100" />
          <el-table-column align="center" label="班级" prop="className" width="180" />
          <el-table-column
            :formatter="dateFormatter"
            align="center"
            label="提交时间"
            prop="submitTime"
            width="180"
          />
          <el-table-column align="center" label="提交文件" prop="content">
            <template #default="scope">
              <div v-if="scope.row.content" class="file-item">
                <el-link
                  :underline="false"
                  type="primary"
                  @click="handleDownload(scope.row.content)"
                >
                  <el-icon><Document /></el-icon>
                  {{ getFileName(scope.row.resourceName) }}
                </el-link>
              </div>
            </template>
          </el-table-column>

          <el-table-column align="center" label="AI评分" width="100">
            <template #default="scope">
              <span>{{ scope.row.aiScore ? scope.row.aiScore : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column align="center" label="人工评分" width="100">
            <template #default="scope">
              <span>{{ scope.row.userScore ? scope.row.userScore : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column align="center" label="状态" width="120" prop="status">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.TRAINING_TASK_EXAMINE_STATUS" :value="scope.row.status" />
            </template>
          </el-table-column>
          <el-table-column align="center" label="操作" width="120">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                @click="handleGradingClick(scope.row)"
              >
                评分
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <Pagination
          v-model:limit="queryParams.pageSize"
          v-model:page="queryParams.pageNo"
          :total="total"
          @pagination="getList"
        />
      </div>
    </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getSimpleDeptList } from '@/api/system/dept'
import { handleTree } from '@/utils/tree'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { getTrainingScorePageApi, exportTrainingScoreExcelApi } from '@/api/AIGC/training/scores'
import { dateFormatter } from '@/utils/formatTime'

const route = useRoute()
const router = useRouter()
const taskId = computed(() => route.query.id?.toString() || '')
const taskTitle = computed(() => route.query.name?.toString() || '')

const loading = ref(false)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  slnTaskId: taskId,
  studentNo: '',
  userName: '',
  classId: null,
  status: undefined
})

// 班级选项
const classOptions = ref<any[]>([])

// 获取班级数据
const getClassOption = async () => {
  try {
    const res = await getSimpleDeptList()
    classOptions.value = handleTree(res)
  } catch (error) {
    ElMessage.error('获取班级数据失败')
  }
}

// 获取列表数据
const getList = async () => {
  try {
    loading.value = true
    const res = await getTrainingScorePageApi(queryParams)
    list.value = res.list
    total.value = res.total
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 搜索
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

// 重置搜索
const resetQuery = () => {
  queryParams.studentNo = ''
  queryParams.userName = ''
  queryParams.classId = null
  queryParams.status = undefined
  queryParams.pageNo = 1
  getList()
}

// 前往评分页面
const goToGrading = (row: any) => {
  router.push({
    path: '/training/task/grading',
    query: {
     id: row.id,
    }
  })
}

const submissionTableRef = ref()
const selectedRows = ref([])

const handleSelectionChange = (val: any[]) => {
  selectedRows.value = val
}

// 导出成绩
const exportScores = async () => {
  try {
    const res = await exportTrainingScoreExcelApi(queryParams)
    if (!res) {
      ElMessage.error('导出失败：响应为空')
      return
    }

    // 创建下载链接并触发下载
    const fileName = `实训任务成绩-${new Date().getTime()}.xlsx`
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', fileName)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    ElMessage.success('导出成功')
  } catch (error: any) {
    console.error('导出错误:', error)
    ElMessage.error('导出失败')
  }
}

// 获取文件名
const getFileName = (url: string) => {
  if (!url) return ''
  return url.substring(url.lastIndexOf('/') + 1)
}

// 处理下载
const handleDownload = (url: string) => {
  const link = document.createElement('a')
  link.href = url
  link.download = getFileName(url)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 在 script setup 中添加处理函数
const handleGradingClick = (row: any) => {
  if (row.status === 0) {
    ElMessage.warning('学生未提交报告')
    return
  }
  goToGrading(row)
}

defineExpose({ exportScores })

onMounted(() => {
  getList()
  getClassOption()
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
      justify-content: center;
      margin-bottom: 8px;

      .el-link {
        margin-right: 12px;
      }
    }
  }
}
</style>
