<template>
  <div class="flex">
    <!-- 左侧班级树 -->
    <div class="w-500px mr-4">
      <ContentWrap>
        <!-- 班级搜索 -->
        <div class="mb-4">
          <el-input
            v-model="classFilterText"
            placeholder="搜索班级"
            clearable
            class="mb-3"
          />
          <el-button
            type="primary"
            @click="openClassForm('create')"
            v-hasPermi="['system:dept:create']"
            size="small"
            class="w-full"
          >
            <Icon icon="ep:plus" class="mr-1" /> 新增班级
          </el-button>
        </div>
        <el-tree
          ref="classTreeRef"
          :data="classList"
          :props="treeProps"
          node-key="id"
          :expand-on-click-node="false"
          :highlight-current="true"
          :filter-node-method="filterClassNode"
          @node-click="handleClassSelect"
          default-expand-all
        >
          <template #default="{ node, data }">
            <div class="flex items-center justify-between w-full">
              <span class="flex items-center">
                {{ node.label }}
              </span>
              <div class="flex items-center" @click.stop>
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click="openClassForm('update', data.id)"
                  v-hasPermi="['system:dept:update']"
                >
                  编辑
                </el-button>
                <el-button
                  link
                  type="danger"
                  size="small"
                  @click="handleClassDelete(data.id)"
                  v-hasPermi="['system:dept:delete']"
                >
                  删除
                </el-button>
              </div>
            </div>
          </template>
        </el-tree>
      </ContentWrap>
    </div>

    <!-- 右侧学生列表 -->
    <div class="flex-1">
      <!-- 搜索工作栏 -->
      <ContentWrap>
        <el-form
          class="-mb-15px"
          :model="studentQueryParams"
          ref="studentQueryFormRef"
          :inline="true"
          label-width="80px"
        >
          <el-form-item label="学生姓名" prop="nickname">
            <el-input
              v-model="studentQueryParams.nickname"
              placeholder="请输入学生姓名"
              clearable
              @keyup.enter="handleStudentQuery"
              class="!w-200px"
            />
          </el-form-item>
          <el-form-item label="学号" prop="username">
            <el-input
              v-model="studentQueryParams.username"
              placeholder="请输入学号"
              clearable
              @keyup.enter="handleStudentQuery"
              class="!w-200px"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="studentQueryParams.status"
              placeholder="请选择状态"
              clearable
              class="!w-150px"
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
            <el-button @click="handleStudentQuery">
              <Icon icon="ep:search" class="mr-5px" /> 搜索
            </el-button>
            <el-button @click="resetStudentQuery">
              <Icon icon="ep:refresh" class="mr-5px" /> 重置
            </el-button>
            <el-button
              type="primary"
              plain
              @click="openStudentForm('create')"
              v-hasPermi="['system:user:create']"
              :disabled="!selectedClassId"
            >
              <Icon icon="ep:plus" class="mr-5px" /> 新增学生
            </el-button>
            <el-button
              type="success"
              plain
              @click="handleStudentImport"
              v-hasPermi="['system:user:import']"
              :disabled="!selectedClassId"
            >
              <Icon icon="ep:upload" class="mr-5px" /> 导入学生
            </el-button>
            <el-button
              type="info"
              plain
              @click="handleStudentExport"
              v-hasPermi="['system:user:export']"
              :disabled="!selectedClassId"
            >
              <Icon icon="ep:download" class="mr-5px" /> 导出学生
            </el-button>
          </el-form-item>
        </el-form>
      </ContentWrap>

      <!-- 学生列表 -->
      <ContentWrap>
        <div v-if="!selectedClassId" class="text-center py-20 text-gray-400">
          <Icon icon="ep:info-filled" class="text-4xl mb-4" />
          <div>请选择左侧班级查看学生列表</div>
        </div>
        <el-table
          v-else
          v-loading="studentLoading"
          :data="studentList"
          row-key="id"
        >
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="username" label="学号" width="120" />
          <el-table-column prop="nickname" label="姓名" />

          <el-table-column prop="deptName" label="班级" />
          <el-table-column prop="mobile" label="手机号" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="scope">
              <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
            </template>
          </el-table-column>
          <el-table-column
            label="创建时间"
            align="center"
            prop="createTime"
            width="180"
            :formatter="dateFormatter"
          />
          <el-table-column label="操作" align="center" width="160">
            <template #default="scope">
              <el-button
                link
                type="primary"
                @click="openStudentForm('update', scope.row.id)"
                v-hasPermi="['system:user:update']"
              >
                修改
              </el-button>
              <el-button
                link
                type="danger"
                @click="handleStudentDelete(scope.row.id)"
                v-hasPermi="['system:user:delete']"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <Pagination
          v-show="studentTotal > 0"
          :total="studentTotal"
          v-model:page="studentQueryParams.pageNo"
          v-model:limit="studentQueryParams.pageSize"
          @pagination="getStudentList"
        />
      </ContentWrap>
    </div>
  </div>

  <!-- 班级表单弹窗：添加/修改 -->
  <ClassForm ref="classFormRef" @success="getClassList" />
  <!-- 学生表单弹窗：添加/修改 -->
  <StudentForm ref="studentFormRef" @success="getStudentList" :class-list="classList" />
  <!-- 学生导入弹窗 -->
  <StudentImportForm ref="studentImportFormRef" @success="getStudentList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { handleTree } from '@/utils/tree'
import download from '@/utils/download'
import * as DeptApi from '@/api/system/dept'
import ClassForm from './ClassForm.vue'
import StudentForm from './StudentForm.vue'
import StudentImportForm from './StudentImportForm.vue'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'SystemClass' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

// 班级相关
const classTreeRef = ref()
const classList = ref<any[]>([]) // 班级列表
const selectedClassId = ref<number | null>(null) // 选中的班级ID
const classFilterText = ref('') // 班级搜索文本
const treeProps = {
  children: 'children',
  label: 'name'
}

// 学生相关
const studentLoading = ref(false) // 学生列表的加载中
const studentList = ref<any[]>([]) // 学生列表
const studentTotal = ref(0) // 学生列表的总页数
const studentQueryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  nickname: undefined,
  username: undefined,
  status: undefined,
  classId: undefined
})
const studentQueryFormRef = ref() // 学生搜索的表单

// 监听班级搜索文本变化
watch(classFilterText, (val) => {
  classTreeRef.value?.filter(val)
})

/** 班级树过滤方法 */
const filterClassNode = (value: string, data: any) => {
  if (!value) return true
  return data.name.includes(value)
}

/** 查询班级列表 */
const getClassList = async () => {
  try {
    const data = await DeptApi.getDeptPage({ pageNo: 1, pageSize: 1000 })
    classList.value = handleTree(data)
  } catch (error) {
    console.error('获取班级列表失败:', error)
  }
}

/** 班级选择事件 */
const handleClassSelect = (data: any) => {
  selectedClassId.value = data.id
  studentQueryParams.classId = data.id
  studentQueryParams.pageNo = 1
  getStudentList()
}

/** 查询学生列表 */
const getStudentList = async () => {
  if (!selectedClassId.value) return

  studentLoading.value = true
  try {
    const params = {
      ...studentQueryParams,
      deptId: selectedClassId.value // 使用deptId字段关联班级
    }
    const data = await UserApi.getUserPage(params)
    studentList.value = data.list
    studentTotal.value = data.total
  } catch (error) {
    console.error('获取学生列表失败:', error)
  } finally {
    studentLoading.value = false
  }
}

/** 学生搜索按钮操作 */
const handleStudentQuery = () => {
  studentQueryParams.pageNo = 1
  getStudentList()
}

/** 学生重置按钮操作 */
const resetStudentQuery = () => {
  studentQueryParams.pageNo = 1
  studentQueryParams.nickname = undefined
  studentQueryParams.username = undefined
  studentQueryParams.status = undefined
  studentQueryFormRef.value?.resetFields()
  getStudentList()
}

/** 添加/修改班级操作 */
const classFormRef = ref()
const openClassForm = (type: string, id?: number) => {
  classFormRef.value.open(type, id)
}

/** 删除班级操作 */
const handleClassDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm('确定要删除该班级吗？删除后该班级下的学生将需要重新分配班级。')
    // 发起删除
    await DeptApi.deleteDept(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getClassList()
    // 如果删除的是当前选中的班级，清空选中状态
    if (selectedClassId.value === id) {
      selectedClassId.value = null
      studentList.value = []
      studentTotal.value = 0
    }
  } catch {}
}

/** 添加/修改学生操作 */
const studentFormRef = ref()
const openStudentForm = (type: string, id?: number) => {
  if (!selectedClassId.value && type === 'create') {
    message.warning('请先选择班级')
    return
  }
  studentFormRef.value.open(type, id, selectedClassId.value)
}

/** 删除学生操作 */
const handleStudentDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await UserApi.deleteUser(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getStudentList()
  } catch {}
}

/** 学生导入操作 */
const studentImportFormRef = ref()
const handleStudentImport = () => {
  if (!selectedClassId.value) {
    message.warning('请先选择班级')
    return
  }
  studentImportFormRef.value.open(selectedClassId.value)
}

/** 学生导出操作 */
const handleStudentExport = async () => {
  if (!selectedClassId.value) {
    message.warning('请先选择班级')
    return
  }
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    const params = {
      ...studentQueryParams,
      deptId: selectedClassId.value
    }
    const data = await UserApi.exportUser(params)
    download.excel(data, '学生数据.xls')
    message.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    message.error('导出失败')
  }
}

/** 初始化 **/
onMounted(async () => {
  await getClassList()
})
</script>
