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
      <el-form-item label="用户名" prop="userName">
        <el-input
          v-model="queryParams.userName"
          class="!w-240px"
          clearable
          placeholder="请输入用户名"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="学号" prop="studentNo">
        <el-input
          v-model="queryParams.studentNo"
          class="!w-240px"
          clearable
          placeholder="请输入学号"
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
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <div class="mb-10px">
      <el-button
        type="danger"
        plain
        :disabled="selectedIds.length === 0"
        @click="handleBatchReset"
      >
        <Icon class="mr-5px" icon="ep:refresh" />
        批量重置
      </el-button>
    </div>
    <el-table v-loading="loading" :data="list" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" />
      <el-table-column align="center" label="编号" prop="id" />
      <el-table-column align="center" label="用户名" prop="userName" show-overflow-tooltip />
      <el-table-column align="center" label="学号" prop="studentNo" show-overflow-tooltip />
      <el-table-column align="center" label="班级" prop="className" show-overflow-tooltip />
      <el-table-column align="center" label="文本使用量" min-width="120">
        <template #default="scope">
          <el-progress
            :percentage="(scope.row.textUsedSize / scope.row.textSize) * 100"
            :format="() => `${scope.row.textUsedSize}/${scope.row.textSize}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="图片使用量" min-width="120">
        <template #default="scope">
          <el-progress
            :percentage="(scope.row.imageUsedSize / scope.row.imageSize) * 100"
            :format="() => `${scope.row.imageUsedSize}/${scope.row.imageSize}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="音频使用量" min-width="120">
        <template #default="scope">
          <el-progress
            :percentage="(scope.row.musicUsedSize / scope.row.musicSize) * 100"
            :format="() => `${scope.row.musicUsedSize}/${scope.row.musicSize}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="视频使用量" min-width="120">
        <template #default="scope">
          <el-progress
            :percentage="(scope.row.videoUsedSize / scope.row.videoSize) * 100"
            :format="() => `${scope.row.videoUsedSize}/${scope.row.videoSize}`"
          />
        </template>
      </el-table-column>
      <el-table-column align="center" label="状态" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        :formatter="dateFormatter"
        align="center"
        label="最后使用时间"
        prop="lastTime"
        width="180"
      />
      <el-table-column align="center" label="操作" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleDetail(scope.row.id)"
          >
            详情
          </el-button>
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
            @click="handleReset(scope.row.userId)"
          >
            重置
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
  <el-dialog v-model="detailVisible" title="使用详情" width="600px">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="用户名">{{ detailData.userName }}</el-descriptions-item>
      <el-descriptions-item label="学号">{{ detailData.studentNo }}</el-descriptions-item>
      <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="detailData.status" />
      </el-descriptions-item>
      <el-descriptions-item label="最后使用时间">{{ formatDate(detailData.lastTime) }}</el-descriptions-item>
    </el-descriptions>

    <el-divider content-position="center">使用量详情</el-divider>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>文本使用量</span>
            </div>
          </template>
          <el-progress
            :percentage="detailData.textUsedSize ? (detailData.textUsedSize / detailData.textSize) * 100 : 0"
            :format="() => detailData.textUsedSize ? `${detailData.textUsedSize}/${detailData.textSize}` : '0/0'"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>图片使用量</span>
            </div>
          </template>
          <el-progress
            :percentage="detailData.imageUsedSize ? (detailData.imageUsedSize / detailData.imageSize) * 100 : 0"
            :format="() => detailData.imageUsedSize ? `${detailData.imageUsedSize}/${detailData.imageSize}` : '0/0'"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-3">
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>音频使用量</span>
            </div>
          </template>
          <el-progress
            :percentage="detailData.musicUsedSize ? (detailData.musicUsedSize / detailData.musicSize) * 100 : 0"
            :format="() => detailData.musicUsedSize ? `${detailData.musicUsedSize}/${detailData.musicSize}` : '0/0'"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>视频使用量</span>
            </div>
          </template>
          <el-progress
            :percentage="detailData.videoUsedSize ? (detailData.videoUsedSize / detailData.videoSize) * 100 : 0"
            :format="() => detailData.videoUsedSize ? `${detailData.videoUsedSize}/${detailData.videoSize}` : '0/0'"
          />
        </el-card>
      </el-col>
    </el-row>

    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>

  <!-- 表单弹窗：修改 -->
  <el-dialog v-model="formVisible" :title="formTitle" width="500px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="用户名">
        <el-input v-model="formData.userName" disabled />
      </el-form-item>
      <el-form-item label="学号">
        <el-input v-model="formData.studentNo" disabled />
      </el-form-item>
      <el-form-item label="班级">
        <el-input v-model="formData.className" disabled />
      </el-form-item>
      <el-form-item label="文本使用量" prop="textUsedSize">
        <span class="ml-2 mw-3">{{ formData.textUsedSize }}</span> &nbsp;/&nbsp;&nbsp;&nbsp;
        <el-input-number v-model="formData.textSize" :min="formData.textUsedSize" />
      </el-form-item>
      <el-form-item label="图片使用量" prop="imageUsedSize">
        <span class="ml-2 mw-3">{{ formData.imageUsedSize }}</span>&nbsp;/&nbsp;&nbsp;&nbsp;
        <el-input-number v-model="formData.imageSize" :min="formData.imageUsedSize" />
      </el-form-item>
      <el-form-item label="音频使用量" prop="musicUsedSize">
        <span class="ml-2 mw-3">{{ formData.musicUsedSize }}</span>&nbsp;/&nbsp;&nbsp;&nbsp;
        <el-input-number v-model="formData.musicSize" :min="formData.musicUsedSize" />
      </el-form-item>
      <el-form-item label="视频使用量" prop="videoUsedSize">
        <span class="ml-2 mw-3">{{ formData.videoUsedSize }}</span>&nbsp;/&nbsp;&nbsp;&nbsp;
        <el-input-number v-model="formData.videoSize" :min="formData.videoUsedSize" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="formVisible = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import {dateFormatter, formatDate} from '@/utils/formatTime'
import {
  getManagementDetailApi,
  getManagementPageApi,
  managementVO,
  updateManagementApi,
  resetManagementApi
} from '@/api/AIGC/usage/management'

defineOptions({ name: 'UsageManagement' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 使用管理表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userName: '',
  studentNo: '',
  className: '',
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<managementVO>({})

// 表单弹窗
const formVisible = ref(false)
const formTitle = ref('')
const formLoading = ref(false)
const formData = ref({
  id: undefined,
  userName: '',
  studentNo: '',
  className: '',
  textUsedSize: null,
  textSize: null,
  imageUsedSize: null,
  imageSize: null,
  musicUsedSize: null,
  musicSize: null,
  videoUsedSize: null,
  videoSize: null,
  status: null,
  lastTime: ''
})
const formRules = reactive({
  textUsedSize: [{ required: true, message: '文本使用量不能为空', trigger: 'blur' }],
  imageUsedSize: [{ required: true, message: '图片使用量不能为空', trigger: 'blur' }],
  musicUsedSize: [{ required: true, message: '音频使用量不能为空', trigger: 'blur' }],
  videoUsedSize: [{ required: true, message: '视频使用量不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const formRef = ref()

// 选中数据
const selectedIds = ref([]) // 选中的userId数组

/** 查询使用管理列表 */
const getList = async () => {
  loading.value = true
  try {
    const res = await getManagementPageApi({
      pageNo: queryParams.pageNo,
      pageSize: queryParams.pageSize,
      userName: queryParams.userName,
      studentNo: queryParams.studentNo,
      className: queryParams.className,
      status: queryParams.status
    })
    list.value = res.list
    total.value = res.total
  } catch (error) {
    message.error('获取列表失败：' + error.message)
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
const handleDetail = async (id: number) => {
  try {
    const res = await getManagementDetailApi(id)
    detailData.value = res
    detailVisible.value = true
  } catch (error) {
    message.error('获取详情失败：' + error.message)
  }
}

/** 表格多选框选中数据 */
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.userId)
}

/** 打开修改表单 */
const openForm = async (type: string, id?: number) => {
  formVisible.value = true
  formTitle.value = '修改使用量'
  formLoading.value = true

  try {
    // 获取数据
    const res = await getManagementDetailApi(id)
    formData.value = res
  } catch (error) {
    message.error('获取详情失败：' + error.message)
  } finally {
    formLoading.value = false
  }
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return

  // 提交请求
  formLoading.value = true
  try {
    await updateManagementApi(formData.value)
    message.success('修改成功')
    formVisible.value = false
    // 刷新列表
    await getList()
  } catch (error) {
    message.error('修改失败：' + error.message)
  } finally {
    formLoading.value = false
  }
}

/** 重置使用量 */
const handleReset = async (id: number) => {
  try {
    // 删除的二次确认
    await message.confirm('确定要重置该用户的使用量吗？', '警告')
    await resetManagementApi([id])
    message.success('重置成功')
    // 刷新列表
    await getList()
  } catch {}
}

/** 批量重置使用量 */
const handleBatchReset = async () => {
  if (selectedIds.value.length === 0) {
    message.warning('请至少选择一条记录')
    return
  }

  try {
    // 删除的二次确认
    await message.confirm(`确定要重置选中的 ${selectedIds.value.length} 条记录吗？`, '警告')
    await resetManagementApi(selectedIds.value)
    message.success('批量重置成功')
    // 刷新列表
    await getList()
  } catch {}
}

// 初始化
onMounted(() => {
  getList()
})
</script>

<style scoped>
.mt-3 {
  margin-top: 12px;
}
.mb-10px {
  margin-bottom: 10px;
}
.ml-2 {
  margin-left: 8px;
}
.mw-3{
  min-width: 30px;
}
</style>
