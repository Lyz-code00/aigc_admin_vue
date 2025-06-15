<template>
    <div class="app-container">
      <div class="page-header">
        <el-page-header @back="goBack" content="创建实训资源" />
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
        
        <el-form-item label="难度" prop="difficulty">
          <el-select v-model="resourceForm.difficulty" placeholder="请选择资源难度">
            <el-option
              v-for="item in difficultyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
   
        <el-form-item label="题干内容" prop="stem">
          <div class="editor-container">
            <div class="editor-title">输入题干</div>
            <div class="rich-editor">
              <div class="toolbar">
                <el-button-group>
                  <el-button size="small" icon="Edit" @click="applyStyle('bold')" />
                  <el-button size="small" icon="ItalicBold" @click="applyStyle('italic')" />
                  <el-button size="small" icon="TextUnderline" @click="applyStyle('underline')" />
                </el-button-group>
                <el-button-group style="margin-left: 10px;">
                  <el-button size="small" icon="List" @click="insertList('ordered')" />
                  <el-button size="small" icon="Grid" @click="insertList('unordered')" />
                </el-button-group>
                <el-button-group style="margin-left: 10px;">
                  <el-button size="small" icon="Link" @click="insertLink()" />
                  <el-button size="small" icon="Picture" @click="insertImage()" />
                  <el-button size="small" icon="Menu" @click="insertTable()" />
                </el-button-group>
              </div>
              <el-input
                type="textarea"
                v-model="resourceForm.stem"
                :rows="6"
                placeholder="请输入资源题干内容"
              />
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="解析内容" prop="analysis">
          <div class="editor-container">
            <div class="editor-title">输入答案解析</div>
            <div class="rich-editor">
              <div class="toolbar">
                <el-button-group>
                  <el-button size="small" icon="Edit" @click="applyStyle('bold', 'analysis')" />
                  <el-button size="small" icon="ItalicBold" @click="applyStyle('italic', 'analysis')" />
                  <el-button size="small" icon="TextUnderline" @click="applyStyle('underline', 'analysis')" />
                </el-button-group>
                <el-button-group style="margin-left: 10px;">
                  <el-button size="small" icon="List" @click="insertList('ordered', 'analysis')" />
                  <el-button size="small" icon="Grid" @click="insertList('unordered', 'analysis')" />
                </el-button-group>
                <el-button-group style="margin-left: 10px;">
                  <el-button size="small" icon="Link" @click="insertLink('analysis')" />
                  <el-button size="small" icon="Picture" @click="insertImage('analysis')" />
                  <el-button size="small" icon="Menu" @click="insertTable('analysis')" />
                </el-button-group>
              </div>
              <el-input
                type="textarea"
                v-model="resourceForm.analysis"
                :rows="6"
                placeholder="请输入资源解析内容"
              />
            </div>
          </div>
        </el-form-item>
        
        <el-divider content-position="left">选项详情设置</el-divider>
        
        <div class="steps-container">
          <div v-for="(step, stepIndex) in resourceForm.steps" :key="stepIndex" class="step-item">
            <div class="step-header">
              <h3>步骤 {{ stepIndex + 1 }}</h3>
              <el-button type="danger" size="small" icon="Delete" circle @click="removeStep(stepIndex)" />
            </div>
            
            <el-form-item :label="`步骤名称`" :prop="`steps[${stepIndex}].desc`">
              <el-input v-model="step.desc" placeholder="步骤名称" />
            </el-form-item>
            
            <div v-for="(option, optionIndex) in step.options" :key="optionIndex" class="option-item">
              <div class="option-header">
                <el-button 
                  v-if="step.options.length > 1" 
                  type="danger" 
                  size="small" 
                  icon="Delete" 
                  circle 
                  @click="removeOption(stepIndex, optionIndex)" 
                />
              </div>
              
              <div class="editor-container">
                <div class="editor-title">详情</div>
                <div class="rich-editor">
                  <div class="toolbar">
                    <el-button-group>
                      <el-button size="small" icon="Edit" @click="applyStyle('bold', `steps.${stepIndex}.options.${optionIndex}`)" />
                      <el-button size="small" icon="ItalicBold" @click="applyStyle('italic', `steps.${stepIndex}.options.${optionIndex}`)" />
                      <el-button size="small" icon="TextUnderline" @click="applyStyle('underline', `steps.${stepIndex}.options.${optionIndex}`)" />
                    </el-button-group>
                    <el-button-group style="margin-left: 10px;">
                      <el-button size="small" icon="List" @click="insertList('ordered', `steps.${stepIndex}.options.${optionIndex}`)" />
                      <el-button size="small" icon="Grid" @click="insertList('unordered', `steps.${stepIndex}.options.${optionIndex}`)" />
                    </el-button-group>
                    <el-button-group style="margin-left: 10px;">
                      <el-button size="small" icon="Link" @click="insertLink(`steps.${stepIndex}.options.${optionIndex}`)" />
                      <el-button size="small" icon="Picture" @click="insertImage(`steps.${stepIndex}.options.${optionIndex}`)" />
                      <el-button size="small" icon="Menu" @click="insertTable(`steps.${stepIndex}.options.${optionIndex}`)" />
                    </el-button-group>
                  </div>
                  <el-input
                    type="textarea"
                    v-model="option.content"
                    :rows="4"
                    placeholder="请输入选项内容"
                  />
                </div>
              </div>
              
              <div class="option-actions" v-if="optionIndex === step.options.length - 1">
                <el-button type="primary" size="small" icon="Plus" @click="addOption(stepIndex)">添加选项</el-button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="step-actions">
          <el-button type="primary" icon="Plus" @click="addStep">添加步骤</el-button>
        </div>
        
        <el-divider />
        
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
          <el-button type="primary" @click="submitForm" :loading="submitting">提交</el-button>
        </div>
      </el-form>
      
      <!-- 链接插入弹窗 -->
      <el-dialog v-model="linkDialogVisible" title="插入链接" width="500px">
        <el-form :model="linkForm" label-width="80px">
          <el-form-item label="文本" prop="text">
            <el-input v-model="linkForm.text" placeholder="显示的文本" />
          </el-form-item>
          <el-form-item label="链接地址" prop="url">
            <el-input v-model="linkForm.url" placeholder="https://" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="linkDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmInsertLink">确定</el-button>
        </template>
      </el-dialog>
      
      <!-- 图片插入弹窗 -->
      <el-dialog v-model="imageDialogVisible" title="插入图片" width="500px">
        <el-form :model="imageForm" label-width="80px">
          <el-form-item label="图片描述" prop="alt">
            <el-input v-model="imageForm.alt" placeholder="图片描述文本" />
          </el-form-item>
          <el-form-item label="图片地址" prop="url">
            <el-input v-model="imageForm.url" placeholder="https://" />
          </el-form-item>
          <el-form-item label="上传图片">
            <el-upload
              action="#"
              list-type="picture-card"
              :auto-upload="false"
              :limit="1"
              :on-change="handleImageChange"
            >
              <Icon icon="Plus" />
            </el-upload>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="imageDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmInsertImage">确定</el-button>
        </template>
      </el-dialog>
      
      <!-- 表格插入弹窗 -->
      <el-dialog v-model="tableDialogVisible" title="插入表格" width="500px">
        <el-form :model="tableForm" label-width="80px">
          <el-form-item label="行数" prop="rows">
            <el-input-number v-model="tableForm.rows" :min="1" :max="10" />
          </el-form-item>
          <el-form-item label="列数" prop="cols">
            <el-input-number v-model="tableForm.cols" :min="1" :max="10" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="tableDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmInsertTable">确定</el-button>
        </template>
      </el-dialog>
    </div>
  </template>
  
  <script lang="ts" setup>
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'TrainingResourceCreate' })

  const router = useRouter()
  const message = useMessage() // 消息弹窗

  // 资源表单数据
  const resourceForm = reactive({
    name: '',
    category: '',
    difficulty: 'medium',
    stem: '',
    analysis: '',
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

  // 表单验证规则
  const rules = {
    name: [{ required: true, message: '请输入资源名称', trigger: 'blur' }],
    category: [{ required: true, message: '请选择资源类别', trigger: 'change' }],
    difficulty: [{ required: true, message: '请选择资源难度', trigger: 'change' }],
    stem: [{ required: true, message: '请输入题干内容', trigger: 'blur' }],
    analysis: [{ required: true, message: '请输入解析内容', trigger: 'blur' }]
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

  // 富文本编辑相关变量
  const currentField = ref('stem') // 当前编辑的字段
  const linkDialogVisible = ref(false)
  const imageDialogVisible = ref(false)
  const tableDialogVisible = ref(false)

  const linkForm = reactive({
    text: '',
    url: ''
  })

  const imageForm = reactive({
    alt: '',
    url: '',
    file: null
  })

  const tableForm = reactive({
    rows: 3,
    cols: 3
  })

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
  }

  // 移除步骤
  const removeStep = (stepIndex: number) => {
    if (resourceForm.steps.length <= 1) {
      message.warning('至少需要保留一个步骤')
      return
    }
    resourceForm.steps.splice(stepIndex, 1)
  }

  // 添加选项
  const addOption = (stepIndex: number) => {
    resourceForm.steps[stepIndex].options.push({
      content: ''
    })
  }

  // 移除选项
  const removeOption = (stepIndex: number, optionIndex: number) => {
    if (resourceForm.steps[stepIndex].options.length <= 1) {
      message.warning('至少需要保留一个选项')
      return
    }
    resourceForm.steps[stepIndex].options.splice(optionIndex, 1)
  }

  // 应用样式
  const applyStyle = (style: string, field = 'stem') => {
    let targetField = field
    
    // 获取目标字段的值
    let fieldValue = ''
    if (field.startsWith('steps.')) {
      // 处理嵌套路径
      const parts = field.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      fieldValue = resourceForm.steps[stepIndex].options[optionIndex].content
    } else {
      fieldValue = resourceForm[field]
    }
    
    // 应用样式
    let newValue = ''
    switch (style) {
      case 'bold':
        newValue = `<strong>${fieldValue || '粗体文本'}</strong>`
        break
      case 'italic':
        newValue = `<em>${fieldValue || '斜体文本'}</em>`
        break
      case 'underline':
        newValue = `<u>${fieldValue || '下划线文本'}</u>`
        break
      default:
        return
    }
    
    // 更新字段值
    if (field.startsWith('steps.')) {
      const parts = field.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      resourceForm.steps[stepIndex].options[optionIndex].content = newValue
    } else {
      resourceForm[field] = newValue
    }
    
    // 保存当前字段
    currentField.value = field
  }

  // 插入列表
  const insertList = (type: string, field = 'stem') => {
    let listTemplate = ''
    if (type === 'ordered') {
      listTemplate = '<ol>\n  <li>列表项1</li>\n  <li>列表项2</li>\n  <li>列表项3</li>\n</ol>'
    } else {
      listTemplate = '<ul>\n  <li>列表项1</li>\n  <li>列表项2</li>\n  <li>列表项3</li>\n</ul>'
    }
    
    // 更新字段值
    if (field.startsWith('steps.')) {
      const parts = field.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      const currentContent = resourceForm.steps[stepIndex].options[optionIndex].content
      resourceForm.steps[stepIndex].options[optionIndex].content = currentContent ? currentContent + '\n' + listTemplate : listTemplate
    } else {
      const currentContent = resourceForm[field]
      resourceForm[field] = currentContent ? currentContent + '\n' + listTemplate : listTemplate
    }
    
    // 保存当前字段
    currentField.value = field
  }

  // 插入链接
  const insertLink = (field = 'stem') => {
    linkForm.text = ''
    linkForm.url = ''
    linkDialogVisible.value = true
    currentField.value = field
  }

  // 确认插入链接
  const confirmInsertLink = () => {
    if (!linkForm.text || !linkForm.url) {
      message.warning('请填写完整的链接信息')
      return
    }
    
    const linkHtml = `<a href="${linkForm.url}" target="_blank">${linkForm.text}</a>`
    
    // 更新字段值
    if (currentField.value.startsWith('steps.')) {
      const parts = currentField.value.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      const currentContent = resourceForm.steps[stepIndex].options[optionIndex].content
      resourceForm.steps[stepIndex].options[optionIndex].content = currentContent ? currentContent + '\n' + linkHtml : linkHtml
    } else {
      const currentContent = resourceForm[currentField.value]
      resourceForm[currentField.value] = currentContent ? currentContent + '\n' + linkHtml : linkHtml
    }
    
    linkDialogVisible.value = false
  }

  // 插入图片
  const insertImage = (field = 'stem') => {
    imageForm.alt = ''
    imageForm.url = ''
    imageForm.file = null
    imageDialogVisible.value = true
    currentField.value = field
  }

  // 处理图片选择
  const handleImageChange = (file) => {
    imageForm.file = file.raw
    // 实际项目中应该上传到服务器获取URL
    imageForm.url = URL.createObjectURL(file.raw)
  }

  // 确认插入图片
  const confirmInsertImage = () => {
    if (!imageForm.url) {
      message.warning('请提供图片URL')
      return
    }
    
    const alt = imageForm.alt || '图片'
    const imgHtml = `<img src="${imageForm.url}" alt="${alt}" style="max-width:100%;" />`
    
    // 更新字段值
    if (currentField.value.startsWith('steps.')) {
      const parts = currentField.value.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      const currentContent = resourceForm.steps[stepIndex].options[optionIndex].content
      resourceForm.steps[stepIndex].options[optionIndex].content = currentContent ? currentContent + '\n' + imgHtml : imgHtml
    } else {
      const currentContent = resourceForm[currentField.value]
      resourceForm[currentField.value] = currentContent ? currentContent + '\n' + imgHtml : imgHtml
    }
    
    imageDialogVisible.value = false
  }

  // 插入表格
  const insertTable = (field = 'stem') => {
    tableForm.rows = 3
    tableForm.cols = 3
    tableDialogVisible.value = true
    currentField.value = field
  }

  // 确认插入表格
  const confirmInsertTable = () => {
    let tableHtml = '<table border="1" style="width:100%;border-collapse:collapse;">\n'
    
    // 表头
    tableHtml += '  <thead>\n    <tr>\n'
    for (let col = 0; col < tableForm.cols; col++) {
      tableHtml += `      <th>表头 ${col + 1}</th>\n`
    }
    tableHtml += '    </tr>\n  </thead>\n'
    
    // 表格内容
    tableHtml += '  <tbody>\n'
    for (let row = 0; row < tableForm.rows; row++) {
      tableHtml += '    <tr>\n'
      for (let col = 0; col < tableForm.cols; col++) {
        tableHtml += `      <td>单元格 ${row + 1}-${col + 1}</td>\n`
      }
      tableHtml += '    </tr>\n'
    }
    tableHtml += '  </tbody>\n</table>'
    
    // 更新字段值
    if (currentField.value.startsWith('steps.')) {
      const parts = currentField.value.split('.')
      const stepIndex = parseInt(parts[1])
      const optionIndex = parseInt(parts[3])
      const currentContent = resourceForm.steps[stepIndex].options[optionIndex].content
      resourceForm.steps[stepIndex].options[optionIndex].content = currentContent ? currentContent + '\n' + tableHtml : tableHtml
    } else {
      const currentContent = resourceForm[currentField.value]
      resourceForm[currentField.value] = currentContent ? currentContent + '\n' + tableHtml : tableHtml
    }
    
    tableDialogVisible.value = false
  }

  // 提交表单
  const submitForm = async () => {
    // 校验表单
    if (!resourceFormRef.value) return
    const valid = await resourceFormRef.value.validate()
    if (!valid) return
    
    submitting.value = true
    try {
      // 模拟API请求
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      message.success('创建成功')
      router.push('/training/resource')
    } catch (error) {
      console.error('提交失败:', error)
      message.error('提交失败，请重试')
    } finally {
      submitting.value = false
    }
  }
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
    
    .rich-editor {
      padding: 10px;
      
      .toolbar {
        margin-bottom: 10px;
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
    }
  }
  
  .step-item {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    padding: 15px;
    margin-bottom: 20px;
    
    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      h3 {
        margin: 0;
      }
    }
  }
  
  .option-item {
    border: 1px dashed #dcdfe6;
    border-radius: 4px;
    padding: 15px;
    margin-bottom: 15px;
    
    .option-header {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 10px;
    }
    
    .option-actions {
      margin-top: 10px;
      display: flex;
      justify-content: center;
    }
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