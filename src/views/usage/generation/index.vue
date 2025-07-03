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
      <el-form-item label="学号" prop="studentNo">
        <el-input
          v-model="queryParams.studentNo"
          class="!w-240px"
          clearable
          placeholder="请输入学号"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="学生姓名" prop="userName">
        <el-input
          v-model="queryParams.userName"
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
          <el-option
            v-for="dict in getStrDictOptions(DICT_TYPE.TRAINING_RESOURCE_CATEGORY)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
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
            v-for="dict in getIntDictOptions(DICT_TYPE.TRAINING_GENERATION_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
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
      <el-table-column align="center" label="学号" prop="studentNo" width="100" />
      <el-table-column align="center" label="学生姓名" prop="userName" width="100" />
      <el-table-column align="center" label="班级" prop="className" width="120" />
      <el-table-column align="center" label="类型" prop="type" width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="问题" prop="inputContent" show-overflow-tooltip />
      <el-table-column align="center" label="回答" prop="outputContent" show-overflow-tooltip >
        <template #default="scope">
          <div v-if="scope.row.type === 'text'">{{ scope.row.outputContent }}</div>
          <div v-else-if="scope.row.type === 'image'">
            <el-image
              :src="scope.row.outputContent"
              fit="cover"
              :hide-on-click-modal="true"
              style="max-height: 100px; width: 50%"
            />
          </div>
          <div v-else-if="scope.row.type === 'music'">
            <audio controls style="width: 100%">
              <source :src="scope.row.outputContent" type="audio/mpeg" />
              您的浏览器不支持音频元素。
            </audio>
          </div>
          <div v-else-if="scope.row.type === 'video'">
            <video controls style="width: 100%; max-height: 100px;">
              <source :src="scope.row.outputContent" type="video/mp4" />
              您的浏览器不支持视频元素。
            </video>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="耗时(秒)" prop="consumeTime" width="100" />
      <el-table-column align="center" label="状态" prop="status" width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TRAINING_GENERATION_STATUS" :value="scope.row.status" />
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
      <el-descriptions-item label="学号">{{ detailData.studentNo }}</el-descriptions-item>
      <el-descriptions-item label="学生姓名">{{ detailData.userName }}</el-descriptions-item>
      <el-descriptions-item label="班级">{{ detailData.className }}</el-descriptions-item>
      <el-descriptions-item label="类型">
        <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="detailData.type" />
      </el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
      <el-descriptions-item label="状态">
        <dict-tag :type="DICT_TYPE.TRAINING_GENERATION_STATUS" :value="detailData.status" />
      </el-descriptions-item>
      <el-descriptions-item label="耗时">{{ detailData.consumeTime }} 秒</el-descriptions-item>
    </el-descriptions>

    <el-divider content-position="center">生成内容</el-divider>

    <el-card class="box-card mb-3">
      <template #header>
        <div class="card-header">
          <span>问题</span>
        </div>
      </template>
      <div>{{ detailData.inputContent }}</div>
    </el-card>

    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>回答</span>
        </div>
      </template>
      <div v-if="detailData.type === 'text'">{{ detailData.outputContent }}</div>
      <div v-else-if="detailData.type === 'image'">
        <div class="mb-2">{{ detailData.outputContent }}</div>
        <el-image
          :src="detailData.outputContent"
          :preview-src-list="[detailData.outputContent]"
          style="max-width: 100%; max-height: 300px;"
        />
      </div>
      <div v-else-if="detailData.type === 'music'">
        <div class="mb-2">{{ detailData.outputContent }}</div>
        <audio controls style="width: 100%">
          <source :src="detailData.outputContent" type="audio/mpeg" />
          您的浏览器不支持音频元素。
        </audio>
      </div>
      <div v-else-if="detailData.type === 'video'">
        <div class="mb-2">{{ detailData.outputContent }}</div>
        <video controls style="width: 100%; max-height: 300px;">
          <source :src="detailData.outputContent" type="video/mp4" />
          您的浏览器不支持视频元素。
        </video>
      </div>
      <div v-else>{{ detailData.outputContent }}</div>
    </el-card>

    <template #footer>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import {DICT_TYPE, getIntDictOptions, getStrDictOptions} from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import {generationVO, getGenerationPageApi, getGenerationDetailApi} from '@/api/AIGC/usage/generation'

defineOptions({ name: 'GenerationStatus' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(false) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 生成情况表格数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  studentNo: '',
  userName: '',
  className: '',
  type: undefined,
  status: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单

// 详情弹窗
const detailVisible = ref(false)
const detailData = ref<generationVO>({})

/** 查询生成情况列表 */
const getList = async () => {
  loading.value = true
  try {
    // 处理时间范围参数
    let params: any = { ...queryParams }
    console.log(params.createTime,'这是查询时间')
    const res = await getGenerationPageApi(params)
    list.value = res.list || []
    total.value = res.total || 0
  } catch (error: any) {
    message.error('获取列表失败：' + (error.message || error))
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
  loading.value = true
  try {
    const res = await getGenerationDetailApi(id)
    console.log(res,'这是详细信息')
    detailData.value = { ...res }
    detailVisible.value = true
  } catch (error: any) {
    message.error('获取详情失败：' + (error.message || error))
  } finally {
    loading.value = false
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
