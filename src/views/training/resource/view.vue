<template>
  <div class="resource-view">
    <ContentWrap>
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <el-page-header @back="goBack">
              <template #content>
                <span class="text-large font-600 mr-3">{{ resource?.name }}</span>
                <div class="meta-info">
                  <dict-tag :type="DICT_TYPE.TRAINING_RESOURCE_CATEGORY" :value="resource?.typeCode" />
                  <dict-tag :type="DICT_TYPE.TRAINING_TASK_DIFFICULTY" :value="resource?.difficultyCode" />
                  <!--<el-tag type="info">图像生成</el-tag>-->
                  <span class="create-time">创建时间: {{ resource?.createTime ? formatDate(resource?.createTime) : '' }}</span>
                </div>
              </template>
            </el-page-header>
          </div>
        </template>

        <el-divider content-position="left">项目背景</el-divider>
        <div class="stem-content">
          <div class="analysis-content" v-html="resource?.content"></div>
        </div>

        <!--<el-divider content-position="left">分析要点</el-divider>
        <div class="analysis-content" v-html="resource.analysis"></div>-->

        <el-divider content-position="left">操作步骤</el-divider>
        <div class="steps-container">
          <el-card
            v-for="(step, index) in resource?.resourceStepList"
            :key="index"
            class="step-card"
          >
            <div class="step-header">
              <span class="step-number">步骤 {{ index + 1 }}</span>
              <h3 class="step-title">{{ step.name }}</h3>
            </div>
            <div class="step-content" v-html="step.describeContent"></div>
          </el-card>
        </div>
      </el-card>
    </ContentWrap>
  </div>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import {getResourceDetailApi, resourceVO} from '@/api/AIGC/training/resource'
import {DICT_TYPE} from "@/utils/dict";
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'TrainingResourceView' })

const route = useRoute()
const router = useRouter()
const message = useMessage() // 消息弹窗

const resourceId = ref(parseInt(route.params.id as string))
const loading = ref(false)
const resource = ref<resourceVO>()

// 返回上一页
const goBack = () => {
  router.go(-1)
}

// 获取资源详情
const getResourceDetail = async () => {
  loading.value = true
  try {
    const data = await getResourceDetailApi(resourceId.value)
    if (data) {
      resource.value = data
    } else {
      message.error('获取资源详情失败')
    }
  } catch (error) {
    console.error('获取资源详情失败:', error)
    message.error('获取资源详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getResourceDetail()
})
</script>

<style scoped>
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

.difficulty-label {
  color: var(--el-text-color-regular);
  font-size: 13px;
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
</style>
