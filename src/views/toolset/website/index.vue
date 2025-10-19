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
      <el-form-item label="所属分类" prop="categoryCode">
        <el-select
          v-model="queryParams.categoryCode"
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
        <el-select v-model="queryParams.status" class="!w-240px" clearable placeholder="请选择状态">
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
          v-hasPermi="['*:*:*', 'toolset:website:create']"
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
      <el-table-column align="center" label="网站图片" prop="icon" width="120">
        <template #default="scope">
          <el-image
            v-if="scope.row.icon"
            :src="scope.row.icon"
            :preview-src-list="[scope.row.icon]"
            style="width: 60px; height: 60px"
            fit="cover"
            :preview-teleported="true"
          />
          <span v-else class="text-gray-400">暂无图片</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="排序" prop="sequence" />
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
            v-hasPermi="['*:*:*', 'toolset:website:edit']"
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
          >
            修改
          </el-button>
          <el-button
            v-hasPermi="['*:*:*', 'toolset:website:delete']"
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
  <WebsiteForm ref="formRef" :category-options="categoryOptions" @success="getList" />
</template>

<script lang="ts" setup>
import { getSimpleToolCategoryListApi, type ToolCategoryVO } from '@/api/AIGC/toolset/category'
import { getToolWebPageApi, deleteToolWebApi } from '@/api/AIGC/toolset/webSite'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import WebsiteForm from './WebsiteForm.vue'

defineOptions({ name: 'ToolSetWebsite' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 网站表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: '',
  categoryCode: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 分类选项
const categoryOptions = ref<ToolCategoryVO[]>([])

/** 获取分类列表 */
const getCategoryList = async () => {
  try {
    const response = await getSimpleToolCategoryListApi()
    categoryOptions.value = response
  } catch (error) {
    message.error('获取分类列表失败')
  }
}

/** 查询网站列表 */
const getList = async () => {
  loading.value = true
  try {
    const response = await getToolWebPageApi(queryParams)
    list.value = response.list
    total.value = response.total
  } catch (error) {
    message.error('获取网站列表失败')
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
    // 发起删除
    await deleteToolWebApi(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

// 初始化
onMounted(() => {
  getCategoryList() // 获取分类列表
  getList()
})
</script>
