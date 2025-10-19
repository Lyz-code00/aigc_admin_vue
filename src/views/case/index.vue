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
      <el-form-item label="类别" prop="categoryCode">
        <el-select
          v-model="queryParams.categoryCode"
          placeholder="选择类别"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="category in getIntDictOptions(DICT_TYPE.TRAINING_CASE_CATEGORY)"
            :key="category.value"
            :label="category.label"
            :value="category.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="类型" prop="type">
        <el-select v-model="queryParams.type" placeholder="选择类型" clearable class="!w-240px">
          <el-option label="本地文件" :value="1" />
          <el-option label="在线文档" :value="2" />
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
        <el-dropdown
          v-hasPermi="['*:*:*', 'case:management:create']"
          split-button
          type="primary"
          class="ml-5px"
          @click="openForm('create')"
          @command="handleCommand"
        >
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
      <el-table-column label="类别" align="center" prop="categoryCode" width="120">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TRAINING_CASE_CATEGORY" :value="scope.row.categoryCode" />
        </template>
      </el-table-column>
      <el-table-column label="类型" align="center" prop="type" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.type === '1' ? 'warning' : 'success'" size="small">
            {{ scope.row.type === '1' ? '本地文件' : '在线文档' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="标签" align="center" prop="label" width="150">
        <template #default="scope">
          <el-tag v-for="label in scope.row.labelArray" :key="label" size="small" class="mr-1">
            {{ label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上传人" align="center" prop="createBy" width="120" />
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
              v-hasPermi="['*:*:*', 'case:management:view']"
              type="primary"
              link
              size="small"
              @click="viewCase(scope.row)"
            >
              查看
            </el-button>
            <el-button
              v-hasPermi="['*:*:*', 'case:management:edit']"
              type="info"
              link
              size="small"
              @click="editCase(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPermi="['*:*:*', 'case:management:delete']"
              link
              type="danger"
              size="small"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
            <el-button
              v-hasPermi="['*:*:*', 'case:management:status']"
              link
              size="small"
              :type="scope.row.status === 1 ? 'success' : 'warning'"
              @click="handleStatusChange(scope.row)"
            >
              {{ scope.row.status === 1 ? '启用' : '禁用' }}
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
import * as CaseApi from '@/api/AIGC/case/caseManagement'
import type { CaseBaseVO, CaseBasePageReqVO } from '@/api/AIGC/case/caseManagement'
import Pagination from '@/components/Pagination/index.vue'

defineOptions({ name: 'CaseIndex' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const { push } = useRouter() // 路由

const loading = ref(false) // 列表的加载中
const list = ref<CaseBaseVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const categories = ref<any[]>([
  { value: 'ai-writing', label: 'AI写作' },
  { value: 'ai-image', label: 'AI绘画' },
  { value: 'ai-video', label: 'AI视频' },
  { value: 'ai-audio', label: 'AI音频' },
  { value: 'ai-code', label: 'AI编程' },
  { value: 'ai-analysis', label: 'AI分析' }
]) // 类别列表

const queryParams = reactive<CaseBasePageReqVO>({
  pageNo: 1,
  pageSize: 10,
  title: '',
  categoryCode: '',
  type: '',
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const fileUploadRef = ref() // 文件上传弹窗
const viewRef = ref() // 查看弹窗

/** 处理标签数据 */
const handleLabelData = (data: CaseBaseVO[]) => {
  return data.map((item) => ({
    ...item,
    labelArray: item.label ? item.label.split('，').filter(Boolean) : []
  }))
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const { list: resultList, total: resultTotal } = await CaseApi.getCaseBasePage(queryParams)
    // 处理标签数据
    list.value = handleLabelData(resultList)
    total.value = resultTotal
  } catch (error) {
    message.error('获取案例列表失败')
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
    await message.delConfirm()
    await CaseApi.deleteCaseBase(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 状态变更操作 */
const handleStatusChange = async (row: CaseBaseVO) => {
  try {
    const newStatus = row.status === 0 ? 1 : 0
    await CaseApi.updateCaseBase({
      ...row,
      status: newStatus
    })
    message.success('状态更新成功')
    await getList()
  } catch {}
}

/** 创建案例 */
const createCase = async (data: Partial<CaseBaseVO>) => {
  try {
    await CaseApi.createCaseBase({
      ...data,
      categoryCode: data.categoryCode || categories.value[0].value,
      categoryName:
        categories.value.find((item) => item.value === data.categoryCode)?.label ||
        categories.value[0].label
    } as CaseBaseVO)
    message.success('创建成功')
    await getList()
  } catch (error) {
    message.error('创建失败')
  }
}

/** 下拉菜单命令处理 */
const handleCommand = (command: string) => {
  if (command === 'file') {
    fileUploadRef.value.open() // 打开文件上传弹窗
  } else if (command === 'manual') {
    openForm('create') // 跳转到创建页面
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
const viewCase = async (row: CaseBaseVO) => {
  const detail = await CaseApi.getCaseBaseDetail(row.id)
  viewRef.value.open(detail)
}

/** 编辑案例 */
const editCase = (row: CaseBaseVO) => {
  if (row.type === '1') {
    fileUploadRef.value.openEdit(row)
  } else {
    push({
      name: 'CaseUpdate',
      params: { id: row.id }
    })
  }
}

/** 获取类别标签 */
const getCategoryLabel = (value: string) => {
  const category = categories.value.find((item) => item.value === value)
  return category ? category.label : value
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
