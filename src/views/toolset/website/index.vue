<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="80px"
    >
      <el-form-item label="网站名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入网站名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select
          v-model="queryParams.categoryId"
          class="!w-240px"
          clearable
          placeholder="请选择所属分类"
        >
          <el-option
            v-for="category in categoryOptions"
            :key="category.id"
            :label="category.name"
            :value="category.id"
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
        <el-button
          plain
          type="primary"
          @click="openForm('create')"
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
      <el-table-column align="center" label="编号" prop="id" />
      <el-table-column align="center" label="网站名称" prop="name" show-overflow-tooltip />
      <el-table-column align="center" label="所属分类" prop="categoryName" show-overflow-tooltip />
      <el-table-column align="center" label="网站链接" prop="url" show-overflow-tooltip>
        <template #default="scope">
          <el-link type="primary" :href="scope.row.url" target="_blank">{{ scope.row.url }}</el-link>
        </template>
      </el-table-column>
      <el-table-column align="center" label="网站图片" prop="imageUrl">
        <template #default="scope">
          <el-image
            v-if="scope.row.imageUrl"
            :src="scope.row.imageUrl"
            :preview-src-list="[scope.row.imageUrl]"
            style="width: 60px; height: 60px"
            fit="cover"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="排序" prop="sort" />
      <el-table-column align="center" label="状态" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="创建时间"
        prop="createTime"
        width="180"
      />
      <el-table-column align="center" label="操作" width="150">
        <template #default="scope">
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

  <!-- 表单弹窗：添加/修改 -->
  <WebsiteForm ref="formRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import WebsiteForm from './WebsiteForm.vue'

defineOptions({ name: 'ToolSetWebsite' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 网站表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  categoryId: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 分类选项
const categoryOptions = ref([
  { id: 1, name: '开发工具' },
  { id: 2, name: '设计工具' },
  { id: 3, name: '办公工具' },
  { id: 4, name: '学习资源' },
  { id: 5, name: '娱乐资源' }
])

// 模拟数据
const mockData = [
  {
    id: 1,
    name: 'GitHub',
    categoryId: 1,
    categoryName: '开发工具',
    url: 'https://github.com',
    imageUrl: 'https://github.githubassets.com/assets/github-logo-55c5b9a1fe52.png',
    description: 'GitHub是世界上最大的代码托管平台',
    sort: 1,
    status: 0,
    createTime: '2023-01-01 12:00:00'
  },
  {
    id: 2,
    name: 'Figma',
    categoryId: 2,
    categoryName: '设计工具',
    url: 'https://figma.com',
    imageUrl: 'https://static.figma.com/app/icon/1/favicon.svg',
    description: 'Figma是一款专业的在线UI设计工具',
    sort: 1,
    status: 0,
    createTime: '2023-01-02 12:00:00'
  },
  {
    id: 3,
    name: 'Microsoft Office',
    categoryId: 3,
    categoryName: '办公工具',
    url: 'https://www.office.com',
    imageUrl: 'https://c.s-microsoft.com/favicon.ico?v2',
    description: 'Microsoft Office是最常用的办公软件套件',
    sort: 1,
    status: 0,
    createTime: '2023-01-03 12:00:00'
  },
  {
    id: 4,
    name: '慕课网',
    categoryId: 4,
    categoryName: '学习资源',
    url: 'https://www.imooc.com',
    imageUrl: 'https://www.imooc.com/static/img/index/logo.png',
    description: '慕课网是IT技能学习平台',
    sort: 1,
    status: 0,
    createTime: '2023-01-04 12:00:00'
  },
  {
    id: 5,
    name: 'Bilibili',
    categoryId: 5,
    categoryName: '娱乐资源',
    url: 'https://www.bilibili.com',
    imageUrl: 'https://www.bilibili.com/favicon.ico',
    description: 'Bilibili是国内知名的视频弹幕网站',
    sort: 1,
    status: 0,
    createTime: '2023-01-05 12:00:00'
  }
]

/** 查询网站列表 */
const getList = async () => {
  loading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 过滤数据
    const filteredData = mockData.filter(item => {
      const matchName = !queryParams.name || item.name.includes(queryParams.name)
      const matchCategory = !queryParams.categoryId || item.categoryId === queryParams.categoryId
      const matchStatus = queryParams.status === undefined || item.status === queryParams.status
      return matchName && matchCategory && matchStatus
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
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