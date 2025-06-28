<template>
  <div class="app-container">
    <div class="page-header">
      <div class="header-title">
        <el-page-header @back="goBack" :content="`${taskTitle} - ${studentName}的作业`" />
      </div>
      
      <div class="header-actions">
        <el-button type="primary" @click="handleSave" :loading="saving">保存评分</el-button>
        <el-button @click="goToNext" v-if="hasNext">下一份</el-button>
      </div>
    </div>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="submission-document">
          <template #header>
            <div class="clearfix">
              <span>作业内容</span>
              <el-dropdown style="float: right; cursor: pointer;" @command="handleCommand">
                <span class="el-dropdown-link">
                  操作<i class="el-icon-arrow-down el-icon--right"></i>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="download">下载文件</el-dropdown-item>
                    <el-dropdown-item command="openNew">新窗口打开</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
          
          <div class="document-preview">
            <div v-if="loading" class="loading-container">
              <el-skeleton :rows="15" animated />
            </div>
            <div v-else class="document-content">
              <!-- 文档预览区域 -->
              <div v-if="canPreview" class="document-preview-content">
                <div class="resource-view">
  
          <div class="card-header">
         
                <span class="text-large font-600 mr-3">{{ resource.name }}</span>
                <div class="meta-info">
                  <el-tag type="primary">{{ 
                    resource.category === 'text' ? '文本' : 
                    resource.category === 'video' ? '视频' : '图片'
                  }}</el-tag>
                  <el-tag type="warning">难度: {{ 
                    resource.difficulty === 'easy' ? '简单' : 
                    resource.difficulty === 'medium' ? '中等' : '困难'
                  }}</el-tag>
                  <el-tag type="info">{{ resource.aiTag || '图像生成' }}</el-tag>
                  <span class="create-time">创建时间: {{ resource.createTime }}</span>
                </div>
          </div>
       

        <el-divider content-position="left">项目背景</el-divider>
        <div class="stem-content">
          <p>{{ resource.stem }}</p>
        </div>

        <el-divider content-position="left">分析要点</el-divider>
        <div class="analysis-content" v-html="resource.analysis"></div>

        <el-divider content-position="left">操作步骤</el-divider>
        <div class="steps-container">
          <el-card 
            v-for="step in resource.steps" 
            :key="step.stepId"
            class="step-card"
          >
            <div class="step-header">
              <span class="step-number">步骤 {{ step.stepId }}</span>
              <h3 class="step-title">{{ step.title }}</h3>
            </div>
            <div class="step-content" v-html="step.content"></div>
            <div class="student-action">
              <b>学生操作记录：</b>{{ step.studentAction  }}
            </div>
            <div class="student-answer">
              <b>学生回答：</b>{{ step.studentAnswer  }}
            </div>
          </el-card>
        </div>
  </div>
              </div>
              
              <!-- 无法预览时的提示 -->
              <div v-else class="no-preview">
                <i class="el-icon-document document-icon"></i>
                <div class="document-info">
                  <div class="document-name">{{ documentName }}</div>
                  <div class="document-meta">{{ documentType }} · {{ documentSize }}</div>
                </div>
                <el-button type="primary" size="small" @click="handleCommand('download')">下载文件</el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card class="scoring-panel">
          <template #header>
            <div class="clearfix">
              <span>评分</span>
            </div>
          </template>
          
          <div class="student-info">
            <div class="info-item">
              <span class="label">学号:</span>
              <span class="value">{{ studentId }}</span>
            </div>
            <div class="info-item">
              <span class="label">姓名:</span>
              <span class="value">{{ studentName }}</span>
            </div>
            <div class="info-item">
              <span class="label">提交时间:</span>
              <span class="value">{{ submissionTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">AI评分:</span>
              <span class="value">{{ aiScore }}</span>
            </div>
          </div>
          
          <div class="score-input">
            <div class="score-label">分数</div>
            <div class="score-controls">
              <el-input-number 
                v-model="score" 
                :min="0" 
                :max="100" 
                :step="1"
                :step-strictly="true"
                size="default"
                controls-position="right"
              />
    
            </div>
          </div>
          
          <div class="comment-input">
            <div class="comment-label">评语</div>
            <el-input
              type="textarea"
              :rows="6"
              placeholder="请输入批阅评语"
              v-model="comment"
            />
            
            <div class="quick-comments">
              <div class="quick-comments-label">推荐评语：</div>
              <el-tag 
                v-for="(quickComment, index) in quickComments" 
                :key="index"
                class="quick-comment-tag"
                @click="addQuickComment(quickComment)"
                type="info"
                effect="plain"
              >
                {{ quickComment }}
              </el-tag>
            </div>

          </div>
        </el-card>
        
        <el-card class="assignment-details" style="margin-top: 20px;">
          <template #header>
            <div class="clearfix">
              <span>任务详情</span>
            </div>
          </template>
          <div class="task-info">
            <div class="info-item">
              <span class="label">任务名称</span>
              <span class="value">{{ resource.name }}</span>
            </div>
            <div class="info-item">
              <span class="label">难度</span>
              <span class="value">{{ resource.difficulty }}</span>
            </div>
            <div class="info-item">
              <span class="label">类别</span>
              <span class="value">{{ resource.category }}</span>
            </div>
            <div class="info-item">
              <span class="label">评分标准</span>
              <div class="score-standard">
                <ul>
                  <li><b>内容完整性（40分）：</b>是否包含项目背景、风格选择、提示词编写等完整流程。</li>
                  <li><b>创新表达（20分）：</b>是否有独特的创意和个人理解，能否体现科技与传统的融合。</li>
                  <li><b>操作规范（20分）：</b>操作步骤是否规范，图片和描述是否符合要求。</li>
                  <li><b>表达清晰（20分）：</b>文字描述是否清晰、条理分明，表达是否准确。</li>
                </ul>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

// 作业内容数据

const route = useRoute()
const router = useRouter()
const message = useMessage() // 消息弹窗

const resourceId = ref(parseInt(route.params.id as string))
const loading = ref(false)
const resource = ref({
  id: 1,
  name: "古风摄影艺术创作",
  category: "image",
  difficulty: "medium",
  stem: "现在，让我们通过一个实际的例子来演示如何使用AIGC实践平台创建企业标志。项目背景：你是一家新兴的科技初创公司的品牌经理，公司专注于开发智能家居设备。随着公司业务的发展和市场扩展的需求，现有标志已经不能完全反映公司的品牌形象和技术领先地位。为了更新品牌形象，并更好地传达公司的核心价值——创新、智能和可靠性，你决定采用AIGC（人工智能生成内容）技术来辅助设计一个新的公司标志。设计目标：新标志应展示公司在智能家居领域的技术优势，提高品牌辨识度，确保独特且易识别。设计需遵循公司品牌指南，保持一致性，并适应不同媒介，如网站、社交媒体和印刷品，保证良好的可读性和适应性。",
  analysis: "<div class='key-points'><h3>艺术创作转换的关键要素：</h3><ol><li>文化元素的精准平衡（避免风格冲突</li><li>人物特征的适度艺术化处理（防止失真）</li><li>社会议题的隐喻表达技巧</li><li>中西风格组的对比设计逻辑</li></ol><p class='tip'>提示词应包含：<mark>传统元素描述</mark>+<mark>科技特征</mark>+<mark>社会隐喻</mark>+<mark>风格指示词</mark></p></div>",
  aiTag: "图像生成",
  createTime: "2024-05-01 10:30:00",
  steps: [
    {
      stepId: 1,
      title: "准备参考图片和相关信息",
      content: "<p>收集并准备好您想要转换或作为灵感来源的原始图片，整理与该图片相关的背景信息、主题描述及任何特定要求。</p><img src='path/to/reference-image.jpg' alt='原始古风摄影参考图' style='max-width: 100%'><p><strong>注意事项：</strong>确保图片分辨率不低于1920×1080像素</p>",
      studentAction: '学生根据要求编写了详细的正向提示词，并参考了系统给出的示例。',
      studentAnswer: '中国青年女性，水墨风格与现代电子元件融合，身着汉服佩戴AR眼镜，背景为数字化山水画卷，突出科技与传统文化的共生。'
    },
    {
      stepId: 2,
      title: "确定图像风格",
      content: "<p>在系统中选择适合项目的图像风格。根据项目需求选择写实风格，以实现'传统与现代融合'的设计目标。</p><div class='video-container'><video controls><source src='path/to/style-selection.mp4' type='video/mp4'>您的浏览器不支持视频标签</video></div><p>风格选择建议：<ul><li><b>西方风格组：</b>油画/波普艺术</li><li><b>中国风格组：</b>水墨/工笔</li></ul></p>",
      studentAction: '学生根据要求编写了详细的正向提示词，并参考了系统给出的示例。',
      studentAnswer: '中国青年女性，水墨风格与现代电子元件融合，身着汉服佩戴AR眼镜，背景为数字化山水画卷，突出科技与传统文化的共生。'

    },
    {
      stepId: 3,
      title: "编写正向提示词",
      content: "<p>详细描述希望在最终作品中呈现的内容：</p><div class='rich-content'><ul><li>中国传统文化元素与当代科技特征的结合</li><li>保持原照片人物的真实气质</li><li>隐喻社会议题的艺术表达</li><li>西方风格组（油画/波普）和中国风格组（水墨/工笔）的对比要求</li></ul><div class='example'><h4>有效提示词示例：</h4><pre>中国青年女性，水墨风格与现代电子元件融合，身着汉服但佩戴AR眼镜，背景是数字化的山水画卷，表达科技与传统文化的共生关系</pre><img src='path/to/prompt-example.jpg' alt='提示词效果示意图'></div></div>"
    }
  ]
})

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 获取资源详情
const getResourceDetail = async () => {
  loading.value = true
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 实际项目中，这里应该调用API获取资源详情
    // 现在使用模拟数据
    
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getResourceDetail()
})


const taskId = computed(() => route.query.taskId?.toString() || '')
const taskTitle = computed(() => route.query.taskTitle?.toString() || '')
const studentId = computed(() => route.query.studentId?.toString() || '')

const studentName = ref('')
const submissionTime = ref('2024-05-25 15:30:42')
const aiScore = ref(85)
const score = ref(0)
const comment = ref('')
const documentName = ref('《文生图》 实验报告.docx')
const documentType = ref('Word文档')
const documentSize = ref('1.2MB')
const saving = ref(false)
const canPreview = ref(false)
const hasNext = ref(true)

// 推荐评语
const quickComments = ref([
  '作业完成质量较高，思路清晰',
  '创意表达独特，有个人见解',
  '操作步骤规范，符合要求',
  '内容完整，表达清晰',
  '有一定创新性，值得肯定',
  '实验态度认真，过程详细',
  '图文结合恰当，效果良好',
  '理论结合实践，应用得当',
  '需要进一步完善细节',
  '建议加强创新思维训练'
])

onMounted(() => {
  // 模拟加载学生信息
  loading.value = true
  setTimeout(() => {
    if (studentId.value === '1') {
      studentName.value = '赖州泉'
      aiScore.value = 85
    } else if (studentId.value === '2') {
      studentName.value = '张三'
      aiScore.value = 92
    } else if (studentId.value === '3') {
      studentName.value = '李四'
      score.value = 85
      comment.value = '整体不错，但实验分析部分有待加强。'
      aiScore.value = 88
    } else if (studentId.value === '4') {
      studentName.value = '王五'
      aiScore.value = 78
    } else {
      studentName.value = '未知学生'
    }
    canPreview.value = Math.random() > 0.5
    loading.value = false
  }, 800)
})


function handleSave() {
  if (score.value < 0 || score.value > 100) {
    ElMessage.error('请输入0-100之间的分数')
    return
  }
  saving.value = true
  setTimeout(() => {
    ElMessage.success('评分保存成功')
    saving.value = false
  }, 1000)
}
function goToNext() {
  let nextId = parseInt(studentId.value) + 1
  if (nextId > 4) nextId = 1
  router.push({
    path: '/training/task/grading',
    query: {
      taskId: taskId.value,
      taskTitle: taskTitle.value,
      studentId: nextId.toString()
    }
  })
}
function handleCommand(command: string) {
  if (command === 'download') {
    ElMessage.success('开始下载文件: ' + documentName.value)
  } else if (command === 'openNew') {
    ElMessage.info('在新窗口打开文件')
  }
}

function addQuickComment(quickCommentText: string) {
  if (comment.value) {
    comment.value += '\n' + quickCommentText
  } else {
    comment.value = quickCommentText
  }
}
</script>

<style lang="scss" scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  .header-title {
    font-size: 18px;
  }
  
  .header-actions {
    button {
      margin-left: 10px;
    }
  }
}

.submission-document {
  height: calc(100vh - 280px);
  overflow: scroll;

  
  .document-preview {

    
    .loading-container {
      padding: 20px;
    }
    
    .document-content {
      height: 100%;
      
      .document-preview-content {
        padding: 30px;
        font-family: "Microsoft YaHei", "微软雅黑", sans-serif;
        line-height: 1.6;
        color: #333;
        
        .report-title {
          font-size: 24px;
          text-align: center;
          margin-bottom: 24px;
          font-weight: bold;
        }
        
        .report-info {
          margin-bottom: 30px;
          text-align: center;
          p {
            margin: 5px 0;
            color: #666;
          }
        }
        
        .report-section {
          margin-bottom: 25px;
          
          h2 {
            font-size: 18px;
            font-weight: bold;
            border-bottom: 1px solid #ddd;
            padding-bottom: 8px;
            margin-bottom: 15px;
            color: #333;
          }
          
          h3 {
            font-size: 16px;
            font-weight: bold;
            margin-top: 15px;
            margin-bottom: 10px;
            color: #444;
          }
          
          p {
            margin-bottom: 10px;
            text-align: justify;
          }
          
          .code-block {
            background-color: #f5f5f5;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
            padding: 15px;
            margin: 10px 0;
            font-family: "Courier New", monospace;
            white-space: pre-wrap;
            color: #444;
          }
          
          .poem-block {
            background-color: #f9f9f9;
            border-left: 4px solid #4b8bf4;
            padding: 15px 20px;
            margin: 15px 0;
            
            h4 {
              text-align: center;
              margin-bottom: 15px;
              font-weight: bold;
              color: #333;
            }
            
            p {
              text-align: center;
              margin-bottom: 5px;
              line-height: 1.8;
            }
          }
          
          ol, ul {
            padding-left: 20px;
            margin: 10px 0;
            
            li {
              margin-bottom: 8px;
            }
          }
          
          .report-table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            
            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: left;
            }
            
            th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            
            tr:nth-child(even) {
              background-color: #f9f9f9;
            }
          }
          
          .reference-list {
            li {
              margin-bottom: 8px;
              font-style: italic;
            }
          }
        }
      }
      
      .preview-image {
        width: 100%;
        max-width: 100%;
      }
      
      .no-preview {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        padding: 40px 0;
        
        .document-icon {
          font-size: 60px;
          color: #909399;
          margin-bottom: 20px;
        }
        
        .document-info {
          text-align: center;
          margin-bottom: 20px;
          
          .document-name {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 8px;
          }
          
          .document-meta {
            color: #909399;
            font-size: 14px;
          }
        }
      }
    }
  }
}

.scoring-panel {
  .student-info {
    margin-bottom: 20px;
    
    .info-item {
      margin-bottom: 8px;
      display: flex;
      
      .label {
        width: 80px;
        color: #606266;
      }
      
      .value {
        flex: 1;
        font-weight: bold;
      }
    }
  }
  
  .score-input {
    margin-bottom: 20px;
    
    .score-label {
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .score-controls {
      display: flex;
      flex-direction: column;
      
      .quick-scores {
        margin-top: 10px;
        display: flex;
        flex-wrap: wrap;
        
        button {
          margin-right: 5px;
          margin-bottom: 5px;
        }
      }
    }
  }
  
  .comment-input {
    .comment-label {
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .quick-comments {
      margin-top: 10px;
      
      .quick-comments-label {
        font-size: 13px;
        color: #666;
        margin-bottom: 8px;
      }
      
      .quick-comment-tag {
        margin-right: 8px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.2s ease;
        
        &:hover {
          background-color: #409EFF;
          color: white;
          border-color: #409EFF;
        }
      }
    }
  }
}

.assignment-details {
  .task-info {
    .info-item {
      margin-bottom: 10px;
      
      .label {
        display: block;
        color: #606266;
        margin-bottom: 5px;
      }
      
      .value {
        font-weight: bold;
      }
      
      .file-list {
        .file-item {
          margin-bottom: 5px;
          
          i {
            margin-right: 5px;
            color: #909399;
          }
          
          a {
            color: #409EFF;
            cursor: pointer;
            
            &:hover {
              text-decoration: underline;
            }
          }
        }
      }
    }
  }
}

.resource-view {
  padding: 16px 0;
  max-width: 100%;
}

.box-card {
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.card-header {
  padding: 12px 0;
}

.text-large {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.meta-info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.create-time {
  color: var(--el-text-color-secondary);
  font-size: 13px;
  margin-left: auto;
}

.stem-content,
.analysis-content {
  background-color: var(--el-bg-color-page);
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 20px;
  padding-left: 30px;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.key-points {
  background-color: rgba(64, 158, 255, 0.08);
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid var(--el-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.key-points h3 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 18px;
  font-weight: 600;
  color: var(--el-color-primary-dark-2);
  position: relative;
  padding-left: 12px;
}

.key-points h3::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 16px;
  background-color: var(--el-color-primary);
  border-radius: 2px;
}

.key-points li,
.rich-content li,
.step-content li {
  margin-bottom: 12px;
  line-height: 1.7;
  position: relative;
  padding-left: 24px;
  text-indent: 0;
}

.key-points li p,
.rich-content li p,
.step-content li p {
  text-indent: 2em;
  margin: 0;
}

.key-points ol {
  counter-reset: list-counter;
  list-style-type: none;
}

.key-points ol li {
  counter-increment: list-counter;
}

.key-points ol li::before {
  content: counter(list-counter) ".";
  position: absolute;
  left: 0;
  top: 0;
  color: var(--el-color-primary);
  font-weight: 600;
}

.key-points ul li,
.rich-content ul li,
.step-content ul li {
  list-style-type: none;
}

.key-points ul li::before,
.rich-content ul li::before,
.step-content ul li::before {
  content: "•";
  position: absolute;
  left: 6px;
  top: 0;
  color: var(--el-color-primary);
  font-weight: bold;
  font-size: 18px;
}

.tip {
  background-color: rgba(103, 194, 58, 0.1);
  padding: 12px 16px;
  border-radius: 4px;
  margin-top: 16px;
  color: var(--el-text-color-regular);
  border-left: 3px solid var(--el-color-success);
}

mark {
  background-color: transparent;
  padding: 2px 4px;
  border-radius: 3px;
  color: #e6a23c;
  font-weight: 500;
  border: 1px solid rgba(230, 162, 60, 0.3);
  margin: 0 2px;
}

.steps-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.step-card {
  border-radius: 4px;
  transition: all 0.2s ease;
  border: 1px solid var(--el-border-color-light);
  overflow: hidden;
}

.step-card:hover {
  border-color: var(--el-color-primary-light-5);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.step-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed var(--el-border-color-light);
}

.step-number {
  background-color: var(--el-color-primary);
  color: white;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  margin-right: 12px;
}

.step-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.step-content {
  padding: 0 4px;
  color: var(--el-text-color-regular);
  line-height: 1.7;
}

.student-action, .student-answer {
  margin-top: 10px;
  padding: 10px 12px;
  background: #f6faff;
  border-left: 3px solid #409EFF;
  border-radius: 3px;
  font-size: 14px;
  color: #333;
}

.student-answer {
  margin-top: 6px;
  border-left-color: #67C23A;
}

.example {
  background-color: rgba(245, 247, 250, 0.8);
  padding: 16px;
  border-radius: 4px;
  margin-top: 16px;
  border: 1px solid var(--el-border-color-lighter);
}

.example h4 {
  margin-top: 0;
  margin-bottom: 12px;
  font-size: 15px;
  color: var(--el-text-color-primary);
  display: flex;
  align-items: center;
}

.example h4::before {
  content: "💡";
  margin-right: 6px;
  font-size: 16px;
}

pre {
  background-color: var(--el-fill-color-light);
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-family: monospace;
  margin: 12px 0;
  border: 1px solid var(--el-border-color-lighter);
}

.video-container {
  margin: 16px 0;
  border-radius: 4px;
  overflow: hidden;
}

video {
  max-width: 100%;
  border-radius: 4px;
}

img {
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  max-width: 100%;
  margin: 12px 0;
}

/* 统一列表样式 */
ol, ul {
  padding-left: 20px;
  margin: 12px 0;
}

.score-standard {
  margin-top: 8px;
  background: #f9f9f9;
  border-radius: 4px;
  padding: 12px 16px;
  border-left: 4px solid #e6a23c;
  font-size: 14px;
  color: #666;
}
.score-standard ul {
  margin: 0;
  padding-left: 18px;
}
.score-standard li {
  margin-bottom: 8px;
  line-height: 1.7;
}
</style> 