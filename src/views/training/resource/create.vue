<template>
  <div class="app-container" ref="appContainerRef">
    <div class="page-header">
      <el-page-header @back="goBack" :content="pageTitle" />
    </div>

    <el-form
      ref="resourceFormRef"
      :model="resourceForm"
      :rules="rules"
      label-width="100px"
      class="resource-form"
    >
      <el-form-item label="资源名称" prop="name">
        <el-input v-model="resourceForm.name" placeholder="请输入资源名称" />
      </el-form-item>

      <el-form-item label="资源类别" prop="typeCode">
        <el-select v-model="resourceForm.typeCode" placeholder="请选择资源类别">
          <el-option
            v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_RESOURCE_CATEGORY)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="题干内容" prop="content">
        <Editor v-model="resourceForm.content" :editor-config="editorConfig" height="300px" />
      </el-form-item>

      <el-divider content-position="left">步骤详情设置</el-divider>

      <div class="steps-container">
        <div
          v-for="(step, stepIndex) in resourceForm.resourceStepList"
          :key="stepIndex"
          class="step-item"
        >
          <div class="step-header">
            <h3>步骤 {{ stepIndex + 1 }}</h3>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              circle
              @click="removeStep(stepIndex)"
            />
          </div>

          <el-form-item :label="`步骤名称`" :prop="`resourceStepList[${stepIndex}].name`">
            <el-input v-model="step.name" placeholder="步骤名称" />
          </el-form-item>

          <el-form-item
            :label="`步骤详情`"
            :prop="`resourceStepList[${stepIndex}].describeContent`"
          >
            <Editor
              v-model="step.describeContent"
              :editor-config="stepEditorConfig"
              height="200px"
            />
          </el-form-item>
        </div>
      </div>

      <div class="step-actions">
        <el-button type="primary" :icon="Plus" @click="addStep">添加步骤</el-button>
      </div>

      <el-divider />
      <el-form-item label="解析内容" prop="analysis">
        <Editor v-model="resourceForm.analysis" :editor-config="editorConfig" height="300px" />
      </el-form-item>

      <el-form-item label="评分标准" prop="scoringStandard">
        <Editor
          v-model="resourceForm.scoringStandard"
          :editor-config="editorConfig"
          height="300px"
        />
      </el-form-item>

      <div class="difficulty-setting">
        <el-form-item label="难度级别" prop="difficultyCode">
          <el-radio-group v-model="resourceForm.difficultyCode">
            <el-radio-button
              v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_TASK_DIFFICULTY)"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-radio-group>
        </el-form-item>
      </div>

      <div class="ai-setting">
        <el-form-item label="AI批改">
          <el-switch v-model="resourceForm.aiCorrect" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </div>

      <div class="form-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ isEditMode ? '更新' : '提交' }}
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { useRouter, useRoute } from 'vue-router'
import { Delete, Plus } from '@element-plus/icons-vue'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import {
  createResourceApi,
  type resourceVO,
  getResourceDetailApi,
  updateResourceApi
} from '@/api/AIGC/training/resource'
import { ElLoading } from 'element-plus'
import type { LoadingInstance } from 'element-plus'
import { Editor } from '@/components/Editor'
import { IEditorConfig } from '@wangeditor/editor'
import { getAccessToken, getTenantId } from '@/utils/auth'

defineOptions({ name: 'TrainingResourceCreate' })

const router = useRouter()
const route = useRoute()
const message = useMessage() // 消息弹窗

// 判断是否为编辑模式
const isEditMode = computed(() => !!route.query.id)
const editId = computed(() => route.query.id as string)
const pageTitle = computed(() => (isEditMode.value ? '编辑实训资源' : '创建实训资源'))

// 资源表单数据
const resourceForm = reactive({
  name: '',
  typeCode: '' as string | number,
  difficulty: 'medium',
  content: '',
  analysis: '',
  scoringStandard: '',
  resourceStepList: [
    {
      name: '',
      describeContent: ''
    }
  ],
  difficultyCode: 'medium',
  aiCorrect: true
})

// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入资源名称', trigger: 'blur' }],
  typeCode: [{ required: true, message: '请选择资源类别', trigger: 'change' }],
  difficulty: [{ required: true, message: '请选择资源难度', trigger: 'change' }],
  content: [{ required: true, message: '请输入题干内容', trigger: 'blur' }],
  analysis: [{ required: true, message: '请输入解析内容', trigger: 'blur' }],
  scoringStandard: [{ required: true, message: '请输入评分标准', trigger: 'blur' }]
}

// 表单引用
const resourceFormRef = ref()
const submitting = ref(false)
const appContainerRef = ref<HTMLElement | null>(null)
const videoLoadingInstance = ref<LoadingInstance | null>(null)
let removeVideoLoadingListeners: (() => void) | null = null

// 上传地址
const UPLOAD_URL =
  import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/infra/file/upload'

const setVideoLoadingPosition = () => {
  if (!appContainerRef.value || !videoLoadingInstance.value) return
  const maskEl =
    ((videoLoadingInstance.value as any).el as HTMLElement | undefined) ||
    ((videoLoadingInstance.value as any).$el as HTMLElement | undefined)
  if (!maskEl) return
  const spinnerEl = maskEl.querySelector('.el-loading-spinner') as HTMLElement | null
  if (!spinnerEl) return

  const updatePosition = () => {
    if (!appContainerRef.value) return
    const rect = appContainerRef.value.getBoundingClientRect()
    const visibleTop = Math.max(rect.top, 0)
    const visibleBottom = Math.min(rect.bottom, window.innerHeight)
    const visibleHeight = Math.max(visibleBottom - visibleTop, 0)
    const centerY =
      visibleHeight > 0 ? visibleTop + visibleHeight / 2 : Math.min(Math.max(rect.top, 0), window.innerHeight / 2)
    const centerX = rect.left + rect.width / 2
    spinnerEl.style.position = 'fixed'
    spinnerEl.style.left = `${centerX}px`
    spinnerEl.style.top = `${centerY}px`
    spinnerEl.style.transform = 'translate(-50%, -50%)'
    spinnerEl.style.zIndex = 'var(--el-loading-mask-z-index, 2000)'
  }

  updatePosition()

  const handleViewportChange = () => updatePosition()
  window.addEventListener('scroll', handleViewportChange, true)
  window.addEventListener('resize', handleViewportChange)
  removeVideoLoadingListeners = () => {
    window.removeEventListener('scroll', handleViewportChange, true)
    window.removeEventListener('resize', handleViewportChange)
    spinnerEl.style.position = ''
    spinnerEl.style.left = ''
    spinnerEl.style.top = ''
    spinnerEl.style.transform = ''
    spinnerEl.style.zIndex = ''
  }
}

const clearVideoLoadingPosition = () => {
  if (removeVideoLoadingListeners) {
    removeVideoLoadingListeners()
    removeVideoLoadingListeners = null
  }
}

const startVideoUpload = () => {
  clearVideoLoadingPosition()
  if (videoLoadingInstance.value) return
  const loadingOptions: Parameters<typeof ElLoading.service>[0] = appContainerRef.value
    ? {
        text: '视频上传',
        target: appContainerRef.value
      }
    : {
        lock: true,
        text: '视频上传',
        fullscreen: true
      }
  videoLoadingInstance.value = ElLoading.service(loadingOptions)
  if (appContainerRef.value) {
    setVideoLoadingPosition()
  }
}

const finishVideoUpload = () => {
  clearVideoLoadingPosition()
  if (!videoLoadingInstance.value) return
  videoLoadingInstance.value.close()
  videoLoadingInstance.value = null
}

// 富文本编辑器配置
const editorConfig = {
  placeholder: '请输入内容',
  MENU_CONF: {
    uploadImage: {
      server: UPLOAD_URL,
      maxFileSize: 5 * 1024 * 1024, // 5MB
      maxNumberOfFiles: 10,
      allowedFileTypes: ['image/*'],
      meta: {},
      metaWithUrl: true,
      headers: {
        Accept: '*',
        Authorization: 'Bearer ' + getAccessToken(),
        'tenant-id': getTenantId()
      },
      withCredentials: true,
      timeout: 30 * 1000,
      fieldName: 'file',
      onFailed(file: File, res: any) {
        alert(res.message)
        console.log('onFailed', file, res)
      },
      onError(file: File, err: any, res: any) {
        alert(err.message)
        console.error('onError', file, err, res)
      },
      customInsert(res: any, insertFn: (url: string, alt: string, href: string) => void) {
        if (res.code === 0 && res.data) {
          insertFn(res.data, 'image', res.data)
        } else {
          message.error('图片上传失败')
        }
      }
    },
    uploadVideo: {
      server: UPLOAD_URL,
      maxFileSize: 300 * 1024 * 1024, // 300MB
      maxNumberOfFiles: 5,
      allowedFileTypes: ['video/*'],
      headers: {
        Accept: '*',
        Authorization: 'Bearer ' + getAccessToken(),
        'tenant-id': getTenantId()
      },
      withCredentials: true,
      timeout: 300 * 1000,
      fieldName: 'file',
      onBeforeUpload(file: File) {
        startVideoUpload()
        return file
      },
      onSuccess() {
        finishVideoUpload()
      },
      onFailed() {
        finishVideoUpload()
        message.warning('视频大小不能超过 300MB')
      },
      onError() {
        finishVideoUpload()
        message.warning('本地视频上传失败')
      },
      // 将服务端返回的视频 URL 插入到编辑器
      customInsert(res: any, insertFn: (url: string, alt: string, href: string) => void) {
        finishVideoUpload()
        if (res.code === 0 && res.data) {
          insertFn(res.data, 'mp4', res.data)
        } else {
          message.error('视频上传失败')
        }
      }
    }
  }
} as Partial<IEditorConfig>

// 步骤编辑器配置（高度较小）
const stepEditorConfig = {
  ...editorConfig,
  placeholder: '请输入步骤内容'
}

// 加载编辑数据
const loadEditData = async () => {
  if (!isEditMode.value) return

  try {
    // 显示加载中
    const loading = ElLoading.service({
      lock: true,
      text: '加载中...',
      background: 'rgba(0, 0, 0, 0.7)'
    })

    try {
      // 调用获取详情接口
      const data = await getResourceDetailApi(parseInt(editId.value))

      if (!data) {
        throw new Error('获取数据失败')
      }

      // 更新表单数据
      resourceForm.name = data.name || ''
      resourceForm.typeCode = data.typeCode || ''
      resourceForm.content = data.content || ''
      resourceForm.analysis = data.analysis || ''
      resourceForm.scoringStandard = data.scoringStandard || ''
      resourceForm.difficultyCode = data.difficultyCode || ''
      resourceForm.aiCorrect = data.aiCorrect || false

      // 初始化步骤列表
      if (data.resourceStepList && Array.isArray(data.resourceStepList)) {
        resourceForm.resourceStepList = data.resourceStepList.map((step) => ({
          name: step.name || '',
          describeContent: step.describeContent || ''
        }))
      } else {
        resourceForm.resourceStepList = [
          {
            name: '',
            describeContent: ''
          }
        ]
      }

      return true
    } finally {
      // 关闭加载中
      loading.close()
    }
  } catch (error) {
    console.error('加载编辑数据失败:', error)
    message.error('加载数据失败')
    return false
  }
}

// 返回上一页
const goBack = () => {
  router.push('/training/resource')
}

// 添加步骤
const addStep = () => {
  const newStep = {
    name: '',
    describeContent: ''
  }
  resourceForm.resourceStepList.push(newStep)
}

// 移除步骤
const removeStep = (stepIndex: number) => {
  if (resourceForm.resourceStepList.length <= 1) {
    message.warning('至少需要保留一个步骤')
    return
  }
  resourceForm.resourceStepList.splice(stepIndex, 1)
}

// 提交表单
const submitForm = async () => {
  try {
    // 验证必填内容
    if (!resourceForm.content) {
      message.error('请输入题干内容')
      return
    }

    if (!resourceForm.analysis) {
      message.error('请输入解析内容')
      return
    }

    if (!resourceForm.scoringStandard) {
      message.error('请输入评分标准')
      return
    }

    // 验证所有步骤内容
    for (let stepIndex = 0; stepIndex < resourceForm.resourceStepList.length; stepIndex++) {
      const step = resourceForm.resourceStepList[stepIndex]

      // 验证步骤名称
      if (!step.name) {
        message.error(`请输入步骤 ${stepIndex + 1} 的名称`)
        return
      }

      // 验证步骤内容
      if (!step.describeContent) {
        message.error(`请输入步骤 ${stepIndex + 1} 的内容`)
        return
      }
    }

    // 校验其他表单字段
    if (!resourceFormRef.value) return
    const valid = await resourceFormRef.value.validate()
    if (!valid) return

    submitting.value = true

    // 依据字典项为 typeName 赋值
    const matchedType = getStrDictOptions(DICT_TYPE.TRAINING_RESOURCE_CATEGORY).find(
      (item) => String(item.value) === String(resourceForm.typeCode)
    )
    const typeName = matchedType ? matchedType.label : ''

    // 准备提交的数据
    const submitData: any = {
      name: resourceForm.name,
      typeCode:
        typeof resourceForm.typeCode === 'string'
          ? parseInt(resourceForm.typeCode)
          : resourceForm.typeCode,
      typeName: typeName,
      content: resourceForm.content,
      analysis: resourceForm.analysis,
      scoringStandard: resourceForm.scoringStandard,
      difficultyCode:
        typeof resourceForm.difficultyCode === 'string'
          ? parseInt(resourceForm.difficultyCode)
          : resourceForm.difficultyCode,
      aiCorrect: resourceForm.aiCorrect,
      resourceStepList: resourceForm.resourceStepList
    }

    if (isEditMode.value) {
      // 编辑模式，调用更新接口
      await updateResourceApi({
        id: parseInt(editId.value),
        ...submitData
      })
      message.success('更新成功')
    } else {
      // 创建模式
      await createResourceApi(submitData as resourceVO)
      message.success('创建成功')
    }

    // 返回列表页
    router.push('/training/resource')
  } catch (error) {
    console.error('提交失败:', error)
    message.error('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

// 初始化
onMounted(async () => {
  // 如果是编辑模式，加载编辑数据
  if (isEditMode.value) {
    const success = await loadEditData()
    if (!success) {
      // 加载失败时返回列表页
      router.push('/training/resource')
    }
  }
})

onBeforeUnmount(() => {
  finishVideoUpload()
  clearVideoLoadingPosition()
})
</script>

<style lang="scss" scoped>
.page-header {
  margin-bottom: 20px;
}

.resource-form {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.editor-container {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  margin-bottom: 10px;

  .editor-title {
    background-color: #f5f7fa;
    padding: 8px 15px;
    font-weight: bold;
    border-bottom: 1px solid #dcdfe6;
  }
}

.editor-simple {
  margin-bottom: 15px;
}

.step-detail-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
}

.loading-placeholder {
  padding: 10px;
  color: #909399;
  text-align: center;
}

.step-item {
  padding: 15px 0;
  margin-bottom: 20px;
  border-bottom: 1px dashed #ebeef5;

  &:last-child {
    border-bottom: none;
  }

  .step-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    h3 {
      margin: 0;
      color: #409eff;
    }
  }
}

.option-item {
  padding: 5px 0;
  margin-bottom: 10px;
}

.step-actions {
  margin: 20px 0;
  display: flex;
  justify-content: center;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.difficulty-setting,
.ai-setting {
  margin: 20px 0;
}
</style>
