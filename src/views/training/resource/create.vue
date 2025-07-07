<template>
    <div class="app-container">
      <div class="page-header">
        <el-page-header @back="goBack" :content="pageTitle" />
      </div>

      <el-form ref="resourceFormRef" :model="resourceForm" :rules="rules" label-width="100px" class="resource-form">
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
          <form-create
            v-model:api="stemFApi"
            :rule="stemRule"
            :option="formOption"
          />
        </el-form-item>



        <el-divider content-position="left">步骤详情设置</el-divider>

        <div class="steps-container">
          <div v-for="(step, stepIndex) in resourceForm.resourceStepList" :key="stepIndex" class="step-item">
            <div class="step-header">
              <h3>步骤 {{ stepIndex + 1 }}</h3>
              <el-button type="danger" size="small" :icon="Delete" circle @click="removeStep(stepIndex)" />
            </div>

            <el-form-item :label="`步骤名称`" :prop="`resourceStepList[${stepIndex}].name`">
              <el-input v-model="step.name" placeholder="步骤名称" />
            </el-form-item>

            <el-form-item :label="`步骤详情`">
              <div v-for="(option, optionIndex) in step.options" :key="optionIndex" class="option-item">
                <div class="editor-simple">
                  <form-create
                    v-if="stepApis && stepApis[stepIndex] && stepApis[stepIndex][optionIndex] !== undefined && stepRules && stepRules[stepIndex] && stepRules[stepIndex][optionIndex]"
                    v-model:api="stepApis[stepIndex][optionIndex]"
                    :rule="stepRules[stepIndex][optionIndex]"
                    :option="formOption"
                  />
                  <div v-else class="loading-placeholder">加载中...</div>
                </div>
              </div>
            </el-form-item>
          </div>
        </div>

        <div class="step-actions">
          <el-button type="primary" :icon="Plus" @click="addStep">添加步骤</el-button>
        </div>

        <el-divider />
        <el-form-item label="解析内容" prop="analysis">
          <form-create
            v-model:api="analysisFApi"
            :rule="analysisRule"
            :option="formOption"
          />
        </el-form-item>

        <el-form-item label="评分标准" prop="scoringStandard">
          <form-create
            v-model:api="scoringFApi"
            :rule="scoringRule"
            :option="formOption"
          />
        </el-form-item>

        <div class="difficulty-setting">
          <el-form-item label="难度级别" prop="difficultyCode">
            <el-radio-group v-model="resourceForm.difficultyCode">
              <el-radio-button v-for="item in getStrDictOptions(DICT_TYPE.TRAINING_TASK_DIFFICULTY)" :key="item.value" :label="item.label" :value="item.value" />
            </el-radio-group>
          </el-form-item>
        </div>

        <div class="ai-setting">
          <el-form-item label="AI批改">
            <el-switch
              v-model="resourceForm.aiCorrect"
              active-text="启用"
              inactive-text="禁用"
            />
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
  import formCreate from '@form-create/element-ui'
  import type { FormRule, Api } from '@form-create/element-ui'
  import { Delete, Plus } from '@element-plus/icons-vue'
  import {DICT_TYPE, getStrDictOptions} from "@/utils/dict";
  import { createResourceApi, type resourceVO, getResourceDetailApi, updateResourceApi } from '@/api/AIGC/training/resource'
  import { ElLoading } from 'element-plus'

  defineOptions({ name: 'TrainingResourceCreate' })

  const router = useRouter()
  const route = useRoute()
  const message = useMessage() // 消息弹窗

  // 判断是否为编辑模式
  const isEditMode = computed(() => !!route.query.id)
  const editId = computed(() => route.query.id as string)
  const pageTitle = computed(() => isEditMode.value ? '编辑实训资源' : '创建实训资源')

  // 资源表单数据
  const resourceForm = reactive({
    name: '',
    typeCode: '',
    difficulty: 'medium',
    content: '',
    analysis: '',
    scoringStandard: '',
    resourceStepList: [
      {
        name: '',
        options: [
          { content: '' }
        ]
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

  // form-create 相关配置
  const stemFApi = ref<Api | null>(null)
  const analysisFApi = ref<Api | null>(null)
  const scoringFApi = ref<Api | null>(null)
  const stepApis = ref<Array<Array<Api | null>>>([])
  const stepRules = ref<Array<Array<FormRule[]>>>([])

  // 富文本编辑器规则
  const stemRule = ref<FormRule[]>([])
  const analysisRule = ref<FormRule[]>([])
  const scoringRule = ref<FormRule[]>([])
  const formOption = ref({
    form: {
      inline: false,
      hideRequiredAsterisk: false,
      labelPosition: "right",
      size: "default",
      labelWidth: "0px"
    },
    submitBtn: {
      show: false
    },
    resetBtn: {
      show: false
    }
  })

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
        resourceForm.difficultyCode = data.difficultyCode || ''
        resourceForm.aiCorrect = data.aiCorrect || false

        // 初始化步骤列表（如果API暂未返回，使用默认值）
        resourceForm.resourceStepList = [{
          name: '',
          options: [{ content: '' }]
        }]

        // 重新初始化步骤编辑器
        await nextTick()
        initStepEditors()

        // 设置富文本编辑器的值
        setTimeout(() => {
          // 设置主要内容
          if (stemFApi.value && data.content) {
            stemFApi.value.setValue('content', data.content)
          }

          // 如果有analysis字段，设置解析内容
          if (analysisFApi.value && data.analysis) {
            analysisFApi.value.setValue('analysis', data.analysis)
          }

          // 如果有scoringStandard字段，设置评分标准
          if (scoringFApi.value && data.scoringStandard) {
            scoringFApi.value.setValue('scoringStandard', data.scoringStandard)
          }

          // 如果有步骤数据，设置步骤内容
          if (data.resourceStepList && Array.isArray(data.resourceStepList)) {
            data.resourceStepList.forEach((step, stepIndex) => {
              if (step.options && Array.isArray(step.options)) {
                step.options.forEach((option, optionIndex) => {
                  const api = stepApis.value[stepIndex]?.[optionIndex]
                  if (api) {
                    const fieldName = `step_${stepIndex}_${optionIndex}`
                    api.setValue(fieldName, option.content || '')
                  }
                })
              }
            })
          }
        }, 500)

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

  // 初始化富文本编辑器
  const initFormCreate = () => {
    const commonConfig = {
      type: 'fcEditor',
      title: '',
      info: '',
      props: {
        height: 300,
        placeholder: '请输入内容'
      }
    }

    stemRule.value = formCreate.parseJson(JSON.stringify([{
      ...commonConfig,
      field: 'content',
      name: 'content',
      props: {
        ...commonConfig.props,
        placeholder: '请输入题干内容'
      }
    }]))

    analysisRule.value = formCreate.parseJson(JSON.stringify([{
      ...commonConfig,
      field: 'analysis',
      name: 'analysis',
      props: {
        ...commonConfig.props,
        placeholder: '请输入解析内容'
      }
    }]))

    scoringRule.value = formCreate.parseJson(JSON.stringify([{
      ...commonConfig,
      field: 'scoringStandard',
      name: 'scoringStandard',
      props: {
        ...commonConfig.props,
        placeholder: '请输入评分标准'
      }
    }]))

    initStepEditors()
  }

  // 修改步骤编辑器初始化
  const initStepEditors = () => {
    // 初始化或扩展 stepApis
    if (!stepApis.value) {
      stepApis.value = []
    }

    // 初始化或扩展 stepRules
    if (!stepRules.value) {
      stepRules.value = []
    }

    const commonConfig = {
      type: 'fcEditor',
      title: '',
      info: '',
      props: {
        height: 200,
        placeholder: '请输入步骤内容'
      }
    }

    // 为每个步骤初始化编辑器
    resourceForm.resourceStepList.forEach((step, stepIndex) => {
      if (!stepApis.value[stepIndex]) {
        stepApis.value[stepIndex] = step.options.map(() => null)
      }

      if (!stepRules.value[stepIndex]) {
        stepRules.value[stepIndex] = step.options.map((_, optionIndex) => {
          const fieldName = `step_${stepIndex}_${optionIndex}`
          return formCreate.parseJson(JSON.stringify([{
            ...commonConfig,
            field: fieldName,
            name: fieldName
          }]))
        })
      }
    })
  }

  // 返回上一页
  const goBack = () => {
    router.push('/training/resource')
  }

  // 添加步骤
  const addStep = () => {
    const newStep = {
      name: '',
      options: [
        {
          content: ''
        }
      ]
    }
    resourceForm.resourceStepList.push(newStep)

    // 只为新步骤初始化编辑器
    const stepIndex = resourceForm.resourceStepList.length - 1

    // 扩展现有的stepApis数组
    if (!stepApis.value[stepIndex]) {
      stepApis.value[stepIndex] = newStep.options.map(() => null)
    }

    // 扩展现有的stepRules数组
    if (!stepRules.value[stepIndex]) {
      const commonConfig = {
        type: 'fcEditor',
        title: '',
        info: '',
        props: {
          height: 200,
          placeholder: '请输入步骤内容'
        }
      }

      stepRules.value[stepIndex] = newStep.options.map((_, optionIndex) => {
        const fieldName = `step_${stepIndex}_${optionIndex}`
        return formCreate.parseJson(JSON.stringify([{
          ...commonConfig,
          field: fieldName,
          name: fieldName
        }]))
      })
    }
  }

  // 移除步骤
  const removeStep = (stepIndex: number) => {
    if (resourceForm.resourceStepList.length <= 1) {
      message.warning('至少需要保留一个步骤')
      return
    }
    resourceForm.resourceStepList.splice(stepIndex, 1)

    // 更新步骤编辑器
    initStepEditors()
  }

  // 提交表单
  const submitForm = async () => {
    try {
      // 先获取所有富文本编辑器的内容
      if (stemFApi.value) {
        const content = stemFApi.value.getValue('content')
        resourceForm.content = content || ''
      }

      if (analysisFApi.value) {
        const analysis = analysisFApi.value.getValue('analysis')
        resourceForm.analysis = analysis || ''
      }

      if (scoringFApi.value) {
        const scoring = scoringFApi.value.getValue('scoringStandard')
        resourceForm.scoringStandard = scoring || ''
      }

      // 获取并验证所有步骤内容
      for (let stepIndex = 0; stepIndex < resourceForm.resourceStepList.length; stepIndex++) {
        const step = resourceForm.resourceStepList[stepIndex]

        // 验证步骤名称
        if (!step.name) {
          message.error(`请输入步骤 ${stepIndex + 1} 的名称`)
          return
        }

        // 获取并验证每个选项的内容
        for (let optionIndex = 0; optionIndex < step.options.length; optionIndex++) {
          const api = stepApis.value[stepIndex]?.[optionIndex]
          if (!api) {
            console.error(`步骤 ${stepIndex + 1} 的编辑器 API 未初始化`)
            continue
          }

          const fieldName = `step_${stepIndex}_${optionIndex}`
          const value = api.getValue(fieldName)

          if (!value) {
            message.error(`请输入步骤 ${stepIndex + 1} 的内容`)
            return
          }

          // 直接更新对应选项的内容
          step.options[optionIndex].content = value
        }
      }

      // 再次验证所有步骤的内容是否已正确设置
      const hasEmptyContent = resourceForm.resourceStepList.some(step =>
        step.options.some(option => !option.content)
      )

      if (hasEmptyContent) {
        message.error('部分步骤内容未正确保存，请重试')
        return
      }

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

      // 校验其他表单字段
      if (!resourceFormRef.value) return
      const valid = await resourceFormRef.value.validate()
      if (!valid) return

      submitting.value = true

      // 准备提交的数据
      const submitData = {
        name: resourceForm.name,
        typeCode: resourceForm.typeCode,
        content: resourceForm.content,
        analysis: resourceForm.analysis,
        scoringStandard: resourceForm.scoringStandard,
        difficultyCode: resourceForm.difficultyCode,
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
    initFormCreate()

    // 如果是编辑模式，加载编辑数据
    if (isEditMode.value) {
      const success = await loadEditData()
      if (!success) {
        // 加载失败时返回列表页
        router.push('/training/resource')
      }
    }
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
