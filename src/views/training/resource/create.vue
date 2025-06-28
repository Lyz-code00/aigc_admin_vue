<template>
    <div class="app-container">
      <div class="page-header">
        <el-page-header @back="goBack" :content="pageTitle" />
      </div>
      
      <el-form ref="resourceFormRef" :model="resourceForm" :rules="rules" label-width="100px" class="resource-form">
        <el-form-item label="资源名称" prop="name">
          <el-input v-model="resourceForm.name" placeholder="请输入资源名称" />
        </el-form-item>
        
        <el-form-item label="资源类别" prop="category">
          <el-select v-model="resourceForm.category" placeholder="请选择资源类别">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="题干内容" prop="stem">
          <form-create
            v-model:api="stemFApi"
            :rule="stemRule"
            :option="formOption"
          />
        </el-form-item>
        

        
        <el-divider content-position="left">步骤详情设置</el-divider>
        
        <div class="steps-container">
          <div v-for="(step, stepIndex) in resourceForm.steps" :key="stepIndex" class="step-item">
            <div class="step-header">
              <h3>步骤 {{ stepIndex + 1 }}</h3>
              <el-button type="danger" size="small" :icon="Delete" circle @click="removeStep(stepIndex)" />
            </div>
            
            <el-form-item :label="`步骤名称`" :prop="`steps[${stepIndex}].desc`">
              <el-input v-model="step.desc" placeholder="步骤名称" />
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
          <el-form-item label="难度级别" prop="difficultyLevel">
            <el-radio-group v-model="resourceForm.difficultyLevel">
              <el-radio-button label="easy">简单</el-radio-button>
              <el-radio-button label="medium">中等</el-radio-button>
              <el-radio-button label="hard">困难</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </div>
        
        <div class="ai-setting">
          <el-form-item label="AI批改">
            <el-switch
              v-model="resourceForm.enableAI"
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
    category: '',
    difficulty: 'medium',
    stem: '',
    analysis: '',
    scoringStandard: '',
    steps: [
      {
        desc: '',
        options: [
          { content: '' }
        ]
      }
    ],
    difficultyLevel: 'medium',
    enableAI: true
  })

  // 模拟数据源（与index.vue中的数据保持一致）
  const mockData = [
    {
      id: 1,
      name: 'Vue组件开发实训',
      category: 'text',
      difficulty: 'medium',
      stepCount: 5,
      createTime: '2024-05-15 10:30:00',
      stem: 'Vue组件开发基础教程',
      analysis: 'Vue组件开发详细解析',
      scoringStandard: 'Vue组件开发评分标准',
      steps: [
        {
          desc: '创建组件',
          options: [{ content: '使用Vue CLI创建组件' }]
        },
        {
          desc: '定义props',
          options: [{ content: '设置组件的props属性' }]
        }
      ],
      difficultyLevel: 'medium',
      enableAI: true
    },
    {
      id: 2,
      name: 'React状态管理',
      category: 'video',
      difficulty: 'hard',
      stepCount: 4,
      createTime: '2024-05-16 14:20:00',
      stem: 'React状态管理教程',
      analysis: 'React状态管理详细解析',
      scoringStandard: 'React状态管理评分标准',
      steps: [
        {
          desc: '使用useState',
          options: [{ content: '学习React useState钩子' }]
        },
        {
          desc: '使用useReducer',
          options: [{ content: '学习React useReducer钩子' }]
        }
      ],
      difficultyLevel: 'hard',
      enableAI: false
    },
    {
      id: 3,
      name: 'UI设计基础',
      category: 'image',
      difficulty: 'easy',
      stepCount: 3,
      createTime: '2024-05-17 09:45:00',
      stem: 'UI设计基础教程',
      analysis: 'UI设计基础详细解析',
      scoringStandard: 'UI设计基础评分标准',
      steps: [
        {
          desc: '色彩理论',
          options: [{ content: '学习色彩搭配基础' }]
        },
        {
          desc: '排版原则',
          options: [{ content: '学习文字排版原则' }]
        }
      ],
      difficultyLevel: 'easy',
      enableAI: true
    }
  ]

  // 表单验证规则
  const rules = {
    name: [{ required: true, message: '请输入资源名称', trigger: 'blur' }],
    category: [{ required: true, message: '请选择资源类别', trigger: 'change' }],
    difficulty: [{ required: true, message: '请选择资源难度', trigger: 'change' }],
    stem: [{ required: true, message: '请输入题干内容', trigger: 'blur' }],
    analysis: [{ required: true, message: '请输入解析内容', trigger: 'blur' }],
    scoringStandard: [{ required: true, message: '请输入评分标准', trigger: 'blur' }]
  }

  // 资源类别选项
  const categoryOptions = [
    { value: 'text', label: '文本' },
    { value: 'video', label: '视频' },
    { value: 'image', label: '图片' }
  ]

  // 难度选项
  const difficultyOptions = [
    { value: 'easy', label: '简单' },
    { value: 'medium', label: '中等' },
    { value: 'hard', label: '困难' }
  ]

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
      // 模拟API请求
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const editData = mockData.find(item => item.id === parseInt(editId.value))
      if (editData) {
        Object.assign(resourceForm, {
          name: editData.name,
          category: editData.category,
          difficulty: editData.difficulty,
          stem: editData.stem,
          analysis: editData.analysis,
          scoringStandard: editData.scoringStandard,
          steps: JSON.parse(JSON.stringify(editData.steps)), // 深拷贝
          difficultyLevel: editData.difficultyLevel,
          enableAI: editData.enableAI
        })
        
        // 重新初始化步骤编辑器
        nextTick(() => {
          initStepEditors()
          // 设置富文本编辑器的值
          setTimeout(() => {
            if (stemFApi.value) {
              stemFApi.value.setValue('stem', editData.stem)
            }
            if (analysisFApi.value) {
              analysisFApi.value.setValue('analysis', editData.analysis)
            }
            if (scoringFApi.value) {
              scoringFApi.value.setValue('scoringStandard', editData.scoringStandard)
            }
            
            // 设置步骤富文本编辑器的值
            editData.steps.forEach((step, stepIndex) => {
              step.options.forEach((option, optionIndex) => {
                if (stepApis.value[stepIndex] && stepApis.value[stepIndex][optionIndex]) {
                  const fieldName = `steps.${stepIndex}.options.${optionIndex}.content`
                  const api = stepApis.value[stepIndex][optionIndex]
                  if (api) {
                    api.setValue(fieldName, option.content)
                  }
                }
              })
            })
          }, 500)
        })
      }
    } catch (error) {
      console.error('加载编辑数据失败:', error)
      message.error('加载数据失败')
    }
  }

  // 初始化富文本编辑器
  const initFormCreate = () => {
    stemRule.value = formCreate.parseJson('[{"type":"fcEditor","field":"stem","title":"","info":"","$required":false,"name":"stem","display":true,"hidden":false}]')
    analysisRule.value = formCreate.parseJson('[{"type":"fcEditor","field":"analysis","title":"","info":"","$required":false,"name":"analysis","display":true,"hidden":false}]')
    scoringRule.value = formCreate.parseJson('[{"type":"fcEditor","field":"scoringStandard","title":"","info":"","$required":false,"name":"scoringStandard","display":true,"hidden":false}]')
    
    // 初始化步骤的富文本编辑器
    initStepEditors()
  }

  // 初始化步骤的富文本编辑器
  const initStepEditors = () => {
    stepApis.value = resourceForm.steps.map(step => 
      step.options.map(() => null)
    )
    
    stepRules.value = resourceForm.steps.map((step, stepIndex) => 
      step.options.map((option, optionIndex) => 
        formCreate.parseJson(`[{"type":"fcEditor","field":"steps.${stepIndex}.options.${optionIndex}.content","title":"","info":"","$required":false,"name":"content_${stepIndex}_${optionIndex}","display":true,"hidden":false}]`)
      )
    )
  }

  // 返回上一页
  const goBack = () => {
    router.push('/training/resource')
  }

  // 添加步骤
  const addStep = () => {
    resourceForm.steps.push({
      desc: '',
      options: [
        {
          content: ''
        }
      ]
    })
    
    // 更新步骤编辑器
    initStepEditors()
  }

  // 移除步骤
  const removeStep = (stepIndex: number) => {
    if (resourceForm.steps.length <= 1) {
      message.warning('至少需要保留一个步骤')
      return
    }
    resourceForm.steps.splice(stepIndex, 1)
    
    // 更新步骤编辑器
    initStepEditors()
  }

  // 提交表单
  const submitForm = async () => {
    // 校验表单
    if (!resourceFormRef.value) return
    const valid = await resourceFormRef.value.validate()
    if (!valid) return
    
    // 获取富文本编辑器的内容
    if (stemFApi.value) {
      resourceForm.stem = stemFApi.value.getValue('stem')
    }
    
    if (analysisFApi.value) {
      resourceForm.analysis = analysisFApi.value.getValue('analysis')
    }
    
    if (scoringFApi.value) {
      resourceForm.scoringStandard = scoringFApi.value.getValue('scoringStandard')
    }
    
    // 获取步骤富文本内容
    resourceForm.steps.forEach((step, stepIndex) => {
      step.options.forEach((option, optionIndex) => {
        if (stepApis.value[stepIndex] && stepApis.value[stepIndex][optionIndex]) {
          const fieldName = `steps.${stepIndex}.options.${optionIndex}.content`
          const api = stepApis.value[stepIndex][optionIndex]
          if (api) {
            const value = api.getValue(fieldName)
            if (value) {
              option.content = value
            }
          }
        }
      })
    })
    
    submitting.value = true
    try {
      // 模拟API请求
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const successMessage = isEditMode.value ? '更新成功' : '创建成功'
      message.success(successMessage)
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
      await loadEditData()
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