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
      <el-form-item label="学号" prop="studentId">
        <el-input
          v-model="queryParams.studentId"
          class="!w-240px"
          clearable
          placeholder="请输入学号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="学生姓名" prop="studentName">
        <el-input
          v-model="queryParams.studentName"
          class="!w-240px"
          clearable
          placeholder="请输入学生姓名"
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
      <el-form-item label="类型" prop="type">
        <el-select
          v-model="queryParams.type"
          class="!w-240px"
          clearable
          placeholder="请选择类型"
        >
          <el-option label="文本" value="text" />
          <el-option label="图片" value="image" />
          <el-option label="音频" value="audio" />
          <el-option label="视频" value="video" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          placeholder="请选择状态"
        >
          <el-option label="成功" :value="1" />
          <el-option label="失败" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          class="!w-240px"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
        />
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
      <el-table-column align="center" label="编号" prop="id" width="80" />
      <el-table-column align="center" label="学号" prop="studentId" width="100" />
      <el-table-column align="center" label="学生姓名" prop="studentName" width="100" />
      <el-table-column align="center" label="班级" prop="className" width="120" />
      <el-table-column align="center" label="类型" prop="type" width="80">
        <template #default="scope">
          <el-tag 
            :type="scope.row.type === 'text' ? '' : 
                  scope.row.type === 'image' ? 'success' : 
                  scope.row.type === 'audio' ? 'warning' : 'danger'"
          >
            {{ 
              scope.row.type === 'text' ? '文本' : 
              scope.row.type === 'image' ? '图片' : 
              scope.row.type === 'audio' ? '音频' : '视频' 
            }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="问题" prop="question" show-overflow-tooltip />
      <el-table-column align="center" label="回答" prop="answer" show-overflow-tooltip />
      <el-table-column align="center" label="耗时(秒)" prop="duration" width="100" />
      <el-table-column align="center" label="状态" prop="status" width="80">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
            {{ scope.row.status === 1 ? '成功' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="160"
      />
      <el-table-column align="center" label="操作" width="100">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDetail(scope.row.id)"
          >
            详情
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
  <el-dialog v-model="detailVisible" title="生成详情" width="700px">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="学号">{{ detailData.studentId }}</el-descriptions-item>
      <el-descriptions-item label="学生姓名">{{ detailData.studentName }}</el-descriptions-item>
      <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
      <el-descriptions-item label="类型">
        <el-tag 
          :type="detailData.type === 'text' ? '' : 
                detailData.type === 'image' ? 'success' : 
                detailData.type === 'audio' ? 'warning' : 'danger'"
        >
          {{ 
            detailData.type === 'text' ? '文本' : 
            detailData.type === 'image' ? '图片' : 
            detailData.type === 'audio' ? '音频' : '视频' 
          }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag :type="detailData.status === 1 ? 'success' : 'danger'">
          {{ detailData.status === 1 ? '成功' : '失败' }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="耗时">{{ detailData.duration }} 秒</el-descriptions-item>
    </el-descriptions>
    
    <el-divider content-position="center">生成内容</el-divider>
    
    <el-card class="box-card mb-3">
      <template #header>
        <div class="card-header">
          <span>问题</span>
        </div>
      </template>
      <div>{{ detailData.question }}</div>
    </el-card>
    
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>回答</span>
        </div>
      </template>
      <div v-if="detailData.type === 'text'">{{ detailData.answer }}</div>
      <div v-else-if="detailData.type === 'image' && detailData.imageUrl">
        <div class="mb-2">{{ detailData.answer }}</div>
        <el-image 
          :src="detailData.imageUrl" 
          :preview-src-list="[detailData.imageUrl]"
          style="max-width: 100%; max-height: 300px;"
        />
      </div>
      <div v-else-if="detailData.type === 'audio' && detailData.audioUrl">
        <div class="mb-2">{{ detailData.answer }}</div>
        <audio controls style="width: 100%">
          <source :src="detailData.audioUrl" type="audio/mpeg" />
          您的浏览器不支持音频元素。
        </audio>
      </div>
      <div v-else-if="detailData.type === 'video' && detailData.videoUrl">
        <div class="mb-2">{{ detailData.answer }}</div>
        <video controls style="width: 100%; max-height: 300px;">
          <source :src="detailData.videoUrl" type="video/mp4" />
          您的浏览器不支持视频元素。
        </video>
      </div>
      <div v-else>{{ detailData.answer }}</div>
    </el-card>
    
    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'

defineOptions({ name: 'GenerationStatus' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 生成情况表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  studentId: '',
  studentName: '',
  className: '',
  type: undefined,
  status: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref({})

// 模拟数据
const mockData = [
  {
    id: 1,
    studentId: '20210101',
    studentName: '张三',
    className: '软件工程1班',
    type: 'text',
    question: '什么是人工智能？',
    answer: '人工智能（Artificial Intelligence，简称AI）是计算机科学的一个分支，它研究如何使计算机系统执行通常需要人类智能才能完成的任务。',
    createTime: '2024-05-20 14:30:00',
    status: 1,
    duration: 1.2
  },
  {
    id: 2,
    studentId: '20210102',
    studentName: '李四',
    className: '软件工程1班',
    type: 'image',
    question: '生成一张宇宙星空的图片',
    answer: '已生成星空图片',
    imageUrl: 'https://via.placeholder.com/400x300',
    createTime: '2024-05-20 15:20:00',
    status: 1,
    duration: 3.5
  },
  {
    id: 3,
    studentId: '20210201',
    studentName: '王五',
    className: '软件工程1班',
    type: 'video',
    question: '生成一段海浪视频',
    answer: '已生成海浪视频',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    createTime: '2024-05-19 09:15:00',
    status: 1,
    duration: 8.2
  },
  {
    id: 4,
    studentId: '20210301',
    studentName: '赵六',
    className: '软件工程2班',
    type: 'audio',
    question: '生成一段钢琴音乐',
    answer: '已生成钢琴音乐',
    audioUrl: 'https://www.w3schools.com/html/horse.mp3',
    createTime: '2024-05-18 16:45:00',
    status: 0,
    duration: 5.7
  },
  {
    id: 5,
    studentId: '20210103',
    studentName: '钱七',
    className: '物联网1班',
    type: 'text',
    question: '什么是区块链技术？',
    answer: '区块链是一种分布式数据存储、点对点传输、共识机制、加密算法等计算机技术的新型应用模式。区块链是比特币的一个重要概念，它本质上是一个去中心化的数据库，同时作为比特币的底层技术。',
    createTime: '2024-05-17 10:30:00',
    status: 1,
    duration: 1.5
  },
  {
    id: 6,
    studentId: '20210104',
    studentName: '孙八',
    className: '物联网2班',
    type: 'image',
    question: '生成一张未来城市的图片',
    answer: '已生成未来城市图片',
    imageUrl: 'https://via.placeholder.com/400x300',
    createTime: '2024-05-16 11:20:00',
    status: 1,
    duration: 4.2
  }
]

/** 查询生成情况列表 */
const getList = async () => {
  loading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 过滤数据
    const filteredData = mockData.filter(item => {
      const matchStudentId = !queryParams.studentId || item.studentId.includes(queryParams.studentId)
      const matchStudentName = !queryParams.studentName || item.studentName.includes(queryParams.studentName)
      const matchClassName = !queryParams.className || item.className.includes(queryParams.className)
      const matchType = !queryParams.type || item.type === queryParams.type
      const matchStatus = queryParams.status === undefined || item.status === queryParams.status
      
      // 处理时间范围
      let matchTime = true
      if (queryParams.createTime && queryParams.createTime.length === 2) {
        const startTime = new Date(queryParams.createTime[0]).getTime()
        const endTime = new Date(queryParams.createTime[1]).getTime()
        const itemTime = new Date(item.createTime).getTime()
        matchTime = itemTime >= startTime && itemTime <= endTime
      }
      
      return matchStudentId && matchStudentName && matchClassName && matchType && matchStatus && matchTime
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

// 初始化
onMounted(() => {
  getList()
})
</script>

<style scoped>
.mb-3 {
  margin-bottom: 12px;
}
.mb-2 {
  margin-bottom: 8px;
}
</style> 