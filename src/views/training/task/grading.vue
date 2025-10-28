<template>
  <div class="app-container">
    <div class="page-header">
      <div class="header-title">
        <el-page-header @back="goBack" :content="`${taskTitle} - ${formData.userName}的作业`" />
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
              <el-dropdown style="float: right; cursor: pointer" @command="handleCommand">
                <!--<span class="el-dropdown-link">
                  操作<i class="el-icon-arrow-down el-icon&#45;&#45;right"></i>
                </span>-->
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
                      <span class="text-[#717c8e] mr-2">类型：</span>
                      <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="resource.typeCode" />
                      <span class="text-[#717c8e] mr-2 ml-3">难度：</span>
                      <dict-tag :type="DICT_TYPE.TRAINING_TASK_DIFFICULTY" :value="resource.difficultyCode" />
                      <span class="create-time"
                        >创建时间: {{ formatDate(resource.createTime, 'YYYY-MM-DD HH:mm:ss') }}</span
                      >
                    </div>
                  </div>

                  <div class="content-section" v-html="resource.content"></div>

                  <el-divider content-position="left">操作步骤</el-divider>
                  <div class="steps-container">
                    <el-card
                      v-for="(step, index) in resource.resourceStepList"
                      :key="step.id"
                      class="step-card"
                    >
                      <div class="step-header">
                        <span class="step-number">步骤 {{ index + 1 }}</span>
                        <h3 class="step-title">{{ step.name }}</h3>
                      </div>
                      <div class="step-content" v-html="step.describeContent"></div>
                      <div v-if="step.answer" class="student-answer">
                        <b>学生回答：</b><span v-html="step.answer"></span>
                      </div>
                      <div v-else class="student-answer">
                        <b>提示：</b>
                        <span>学生未提交当前步骤答案</span>
                      </div>

                      <el-divider v-if="step.aiToolOption" content-position="left">AI 同步</el-divider>
                      <div
                        v-if="step.aiToolOption"
                        class="ai-sync-section"
                      >
                        <div class="ai-row">
                          <span class="ai-label">提问：</span>
                          <div class="ai-question">{{ step.aiToolOption.inputContent || '—' }}</div>
                        </div>

                        <div class="ai-row">
                          <span class="ai-label">回答：</span>
                          <div class="ai-answer">
                            <template v-if="step.aiToolOption.type === 'image'">
                              <img v-if="step.aiToolOption.outputContent" :src="step.aiToolOption.outputContent" alt="AI 生成图片" />
                              <span v-else>—</span>
                            </template>
                            <template v-else-if="step.aiToolOption.type === 'video'">
                              <video v-if="step.aiToolOption.outputContent" :src="step.aiToolOption.outputContent" controls class="media-video"></video>
                              <span v-else>—</span>
                            </template>
                            <template v-else-if="step.aiToolOption.type === 'music'">
                              <audio v-if="step.aiToolOption.outputContent" :src="step.aiToolOption.outputContent" controls class="media-audio"></audio>
                              <span v-else>—</span>
                            </template>
                            <template v-else>
                              <div class="text-output">
                                <span>{{ step.aiToolOption.outputContent || '—' }}</span>
                              </div>
                            </template>
                          </div>
                        </div>
                      </div>
                    </el-card>
                  </div>
                </div>
              </div>

              <!-- 无法预览时的提示 -->
              <div v-else class="no-preview">
                <i class="el-icon-document document-icon"></i>
                <div class="document-info">
                  <div class="document-name">学生提交的文件</div>
                  <div class="document-meta">点击下方按钮下载或预览</div>
                </div>
                <el-button type="primary" size="small" @click="handleCommand('download')"
                  >下载文件</el-button
                >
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
              <span class="value">{{ formData.studentNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">姓名:</span>
              <span class="value">{{ formData.userName }}</span>
            </div>
            <div class="info-item">
              <span class="label">提交时间:</span>
              <span class="value">{{ formatDate(formData.submitTime, 'YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
            <div class="info-item">
              <span class="label">AI评分:</span>
              <span class="value">{{ formData.aiScore }}</span>
            </div>
          </div>

          <div class="score-input">
            <div class="score-label">分数</div>
            <div class="score-controls">
              <el-input-number
                v-model="formData.userScore"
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
            <el-input type="textarea" :rows="6" placeholder="请输入批阅评语" v-model="formData.comment" />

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

        <el-card class="assignment-details" style="margin-top: 20px">
          <template #header>
            <div class="clearfix">
              <span>任务详情</span>
            </div>
          </template>
          <div class="task-info">
            <div class="info-item">
              <span class="label">任务名称</span>
              <span class="value">{{ resource.resourceName }}</span>
            </div>
            <div class="info-item">
              <span class="label">难度</span>
              <span class="value">
                <dict-tag :type="DICT_TYPE.TRAINING_TASK_DIFFICULTY" :value="resource.difficultyCode" />
              </span>
            </div>
            <div class="info-item">
              <span class="label">类别</span>
              <span class="value">
                <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="resource.typeCode" />
              </span>
            </div>
            <div class="info-item">
              <span class="label">评分标准</span>
              <div class="score-standard" v-html="resource.scoringStandard"></div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {getStudentTaskApi, getStudentScoreApi, updateStudentScoreApi} from '@/api/AIGC/training/scores'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'

const route = useRoute()
const router = useRouter()

const resourceId = ref(parseInt(route.query.id as string))
const loading = ref(false)
const resource = ref({
  id: 0,
  name: '',
  content: '',
  analysis: '',
  scoringStandard: '',
  typeCode: '',
  difficultyCode: '',
  resourceId: 0,
  resourceName: '',
  createTime: null,
  resourceStepList: [],
  nextId: null as number | null // 添加nextId属性
})

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 获取资源详情
const getResourceDetail = async () => {
  loading.value = true
  try {
    const [taskRes, scoreRes] = await Promise.all([
      getStudentTaskApi({ id: resourceId.value }),
      getStudentScoreApi({ id: resourceId.value })
    ])
    console.log(taskRes, scoreRes,'这是返回的数据')

    // 处理任务数据
    resource.value = taskRes

    // 处理学生成绩数据
    formData.value = scoreRes
    canPreview.value = true
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
    canPreview.value = false
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getResourceDetail()
})

const taskId = computed(() => route.query.taskId?.toString() || '')
const taskTitle = computed(() => resource.value.name || '')

// 整合右侧参数到一个对象中
const formData = ref({
  userName: '',
  studentNo: '',
  submitTime: '',
  aiScore: 0,
  userScore: 0,
  comment: '',
  aiInputContent: '',
  aiOutputContent: '',
  aiType: 'text'
})

const saving = ref(false)
const canPreview = ref(true)
const hasNext = computed(() => resource.value.nextId !== null)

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

async function handleSave() {
  if (formData.value.userScore < 0 || formData.value.userScore > 100) {
    ElMessage.error('请输入0-100之间的分数')
    return
  }
  saving.value = true
  try {
    await updateStudentScoreApi({
      id: resourceId.value,
      userScore: formData.value.userScore,
      comment: formData.value.comment
    })
    ElMessage.success('评分保存成功')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

function goToNext() {
  if (resource.value.nextId) {
    // 打开新页面，将nextId作为查询参数传递
    router.push({
      path: '/training/task/grading',
      query: {
        id: resource.value.nextId.toString(),
        taskId: taskId.value
      }
    })
  } else {
    ElMessage.info('已经是最后一份了')
  }
}

function handleCommand(command: string) {
  if (command === 'download') {
    window.open(resource.value.content, '_blank')
  } else if (command === 'openNew') {
    window.open(resource.value.content, '_blank')
  }
}

function addQuickComment(quickCommentText: string) {
  if (formData.value.comment) {
    formData.value.comment += '\n' + quickCommentText
  } else {
    formData.value.comment = quickCommentText
  }
}

// 判断字符串是否为 URL
// 不再需要 URL 判断：除 image/video/music 类型外，按纯文本展示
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
  height: calc(100vh - 200px);
  overflow: scroll;

  .document-preview {
    .loading-container {
      padding: 20px;
    }

    .document-content {
      height: 100%;

      .document-preview-content {
        padding: 30px;
        font-family: 'Microsoft YaHei', '微软雅黑', sans-serif;
        line-height: 1.6;
        color: #333;

        .content-section {
          background-color: var(--el-fill-color-light);
          padding: 16px 20px;
          border-radius: 4px;
          margin: 12px 0;
          line-height: 1.6;
          color: var(--el-text-color-regular);
          border: 1px solid var(--el-border-color-lighter);

          :deep(img) {
            max-width: 100%;
            height: auto;
            margin: 8px 0;
          }

          :deep(p) {
            margin: 8px 0;
          }
        }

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
            font-family: 'Courier New', monospace;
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

          ol,
          ul {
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

            th,
            td {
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
          background-color: #409eff;
          color: white;
          border-color: #409eff;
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
            color: #409eff;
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
  content: '';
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
  content: counter(list-counter) '.';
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
  content: '•';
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

.student-action,
.student-answer {
  margin-top: 10px;
  padding: 10px 12px;
  background: #f6faff;
  border-left: 3px solid #409eff;
  border-radius: 3px;
  font-size: 14px;
  color: #333;
}

.student-answer {
  margin-top: 6px;
  border-left-color: #67c23a;
}

.ai-sync-section {
  margin-top: 16px;
  padding: 12px 12px 4px 12px;
  background: #f8fafc;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;

  .ai-row {
    display: flex;
    align-items: flex-start;
    margin-bottom: 12px;

    .ai-label {
      width: 56px;
      color: #606266;
      flex: 0 0 auto;
    }

    .ai-question,
    .ai-answer {
      flex: 1;
      word-break: break-word;
      white-space: pre-wrap;
    }

    .text-output a {
      color: #409eff;
    }

    .media-video {
      max-width: 100%;
      border-radius: 4px;
    }

    .media-audio {
      width: 100%;
    }
  }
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
  content: '💡';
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
ol,
ul {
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
