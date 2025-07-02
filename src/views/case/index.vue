<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入案例标题"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="类别" prop="category">
        <el-select v-model="queryParams.category" placeholder="选择类别" clearable class="!w-240px">
          <el-option
            v-for="category in categories"
            :key="category.value"
            :label="category.label"
            :value="category.value"
          />
        </el-select>
      </el-form-item>
  
      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="选择类型" clearable class="!w-240px">
          <el-option label="本地文件" value="file" />
          <el-option label="在线文档" value="online" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="状态" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
     
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-10px" /> 重置</el-button>
        <el-dropdown split-button type="primary" class="ml-5px"  @click="openForm('create')" @command="handleCommand">
          <Icon icon="ep:plus" /> 新增案例
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="file">文件上传</el-dropdown-item>
              <el-dropdown-item command="manual">手动编辑</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="标题" align="center" prop="title" min-width="200" />
      <el-table-column label="类别" align="center" prop="category" width="120">
        <template #default="scope">
          {{ getCategoryLabel(scope.row.category) }}
        </template>
      </el-table-column>
      <el-table-column label="类型" align="center" prop="type" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.type === 'file' ? 'warning' : 'success'" size="small">
            {{ scope.row.type === 'file' ? '本地文件' : '在线文档' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="标签" align="center" prop="tags" width="150">
        <template #default="scope">
          <el-tag
            v-for="tag in scope.row.tags?.split(',')"
            :key="tag"
            size="small"
            class="mr-1"
          >
            {{ tag }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上传人" align="center" prop="creatorName" width="120" />
      <el-table-column
        label="上传时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column label="状态" align="center" key="status" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="280">
        <template #default="scope">
          <div class="flex justify-center gap-1">
            <el-button
              type="primary"
              link
              size="small"
              @click="viewCase(scope.row)"
            >
              查看
            </el-button>
            <el-button
              type="info"
              link
              size="small"
              @click="editCase(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              size="small"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
            <el-button
              link
              size="small"
              :type="scope.row.status === 0 ? 'success' : 'warning'"
              @click="handleStatusChange(scope.row)"
            >
              {{ scope.row.status === 0 ? '启用' : '禁用' }}
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 文件上传弹窗 -->
  <CaseFileUploadDialog ref="fileUploadRef" @success="getList" />

  <!-- 案例查看弹窗 -->
  <CaseViewDialog ref="viewRef" />
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import CaseFileUploadDialog from './components/CaseFileUploadDialog.vue'
import CaseViewDialog from './components/CaseViewDialog.vue'

defineOptions({ name: 'CaseIndex' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter() // 路由

const loading = ref(false) // 列表的加载中
const list = ref<any[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const categories = ref<any[]>([
  { value: 'ai-writing', label: 'AI写作' },
  { value: 'ai-image', label: 'AI绘画' },
  { value: 'ai-video', label: 'AI视频' },
  { value: 'ai-audio', label: 'AI音频' },
  { value: 'ai-code', label: 'AI编程' },
  { value: 'ai-analysis', label: 'AI分析' }
]) // 类别列表

// 模拟数据
const mockData = [
  {
    id: 1,
    title: 'ChatGPT写作助手使用指南',
    category: 'ai-writing',
    tags: 'ChatGPT,写作,教程',
    type: 'file', // 本地文件
    status: 1,
    creatorName: '张三',
    createTime: '2024-01-15 10:30:00',
    content: '这是一个关于如何使用ChatGPT进行高效写作的详细指南...',
    fileUrl: 'https://example.com/files/chatgpt-guide.pdf'
  },
  {
    id: 2,
    title: 'Midjourney AI绘画实战案例',
    category: 'ai-image',
    tags: 'Midjourney,绘画,创意',
    type: 'online', // 在线文档
    status: 1,
    creatorName: '李四',
    createTime: '2024-01-14 14:20:00',
    content: '# Midjourney AI绘画实战案例\n\n通过实际案例展示如何使用Midjourney创作精美的AI绘画作品...\n\n## 基础操作\n\n1. 注册账号\n2. 学习提示词\n3. 开始创作',
    fileUrl: ''
  },
  {
    id: 3,
    title: 'Python自动化脚本开发',
    category: 'ai-code',
    tags: 'Python,自动化,脚本',
    type: 'file', // 本地文件
    status: 0,
    creatorName: '王五',
    createTime: '2024-01-13 09:15:00',
    content: '介绍如何使用Python开发各种自动化脚本来提高工作效率...',
    fileUrl: 'https://example.com/files/python-automation.docx'
  },
  {
    id: 4,
    title: 'AI数据分析最佳实践',
    category: 'ai-analysis',
    tags: 'AI,数据分析,机器学习',
    type: 'online', // 在线文档
    status: 1,
    creatorName: '赵六',
    createTime: '2024-01-12 16:45:00',
    content: '# AI数据分析最佳实践\n\n深入探讨AI在数据分析领域的应用和最佳实践方法...\n\n## 核心技术\n\n- 机器学习算法\n- 数据预处理\n- 特征工程',
    fileUrl: ''
  },
  {
    id: 5,
    title: 'AI音频处理技术详解',
    category: 'ai-audio',
    tags: 'AI,音频,处理技术',
    type: 'file', // 本地文件
    status: 1,
    creatorName: '孙七',
    createTime: '2024-01-11 11:30:00',
    content: '全面介绍AI音频处理技术的原理、应用和实现方法...',
    fileUrl: 'https://example.com/files/ai-audio-tech.pdf'
  }
]
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: '',
  category: '',
  tags: '',
  type: '',
  status: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const fileUploadRef = ref() // 文件上传弹窗
const viewRef = ref() // 查看弹窗

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟搜索过滤
    let filteredData = [...mockData]
    
    if (queryParams.title) {
      filteredData = filteredData.filter(item => 
        item.title.toLowerCase().includes(queryParams.title.toLowerCase())
      )
    }
    
    if (queryParams.category) {
      filteredData = filteredData.filter(item => item.category === queryParams.category)
    }
    
    if (queryParams.tags) {
      filteredData = filteredData.filter(item => 
        item.tags.toLowerCase().includes(queryParams.tags.toLowerCase())
      )
    }
    
    if (queryParams.type) {
      filteredData = filteredData.filter(item => item.type === queryParams.type)
    }
    
    if (queryParams.status !== undefined) {
      filteredData = filteredData.filter(item => item.status === queryParams.status)
    }
    
    // 模拟分页
    const startIndex = (queryParams.pageNo - 1) * queryParams.pageSize
    const endIndex = startIndex + queryParams.pageSize
    
    list.value = filteredData.slice(startIndex, endIndex)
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 模拟删除操作
    const index = mockData.findIndex(item => item.id === id)
    if (index > -1) {
      mockData.splice(index, 1)
      message.success('删除成功')
      // 刷新列表
      await getList()
    }
  } catch {}
}

/** 状态变更操作 */
const handleStatusChange = async (row: any) => {
  try {
    const newStatus = row.status === 0 ? 1 : 0
    // 模拟状态更新
    const mockItem = mockData.find(item => item.id === row.id)
    if (mockItem) {
      mockItem.status = newStatus
      row.status = newStatus
      message.success('状态更新成功')
    }
  } catch {}
}

/** 下拉菜单命令处理 */
const handleCommand = (command: string) => {
  if (command === 'file') {
    fileUploadRef.value.open()
  } else if (command === 'manual') {
    openForm('create')
  }
}

/** 添加/修改操作 */
const openForm = async (type: string, id?: number) => {
  if (type === 'create') {
    await push({ name: 'CaseCreate' })
  } else {
    await push({
      name: 'CaseUpdate',
      params: { id, type }
    })
  }
}

/** 查看案例 */
const viewCase = (row: any) => {
  viewRef.value.open(row)
}

/** 编辑案例 */
const editCase = (row: any) => {
  if (row.type === 'file') {
    // 本地文件类型，使用弹窗编辑
    fileUploadRef.value.openEdit(row)
  } else {
    // 在线文档类型，跳转到编辑页面
    push({
      name: 'CaseUpdate',
      params: { id: row.id }
    })
  }
}

/** 获取类别标签 */
const getCategoryLabel = (value: string) => {
  const category = categories.value.find(item => item.value === value)
  return category ? category.label : value
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script> 