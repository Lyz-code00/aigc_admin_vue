<template>
  <div class="resource-view">
    <ContentWrap>
      <el-card class="box-card">
        <template #header>
          <div class="card-header">
            <el-page-header @back="goBack">
              <template #content>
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
              </template>
            </el-page-header>
          </div>
        </template>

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
          </el-card>
        </div>
      </el-card>
    </ContentWrap>
  </div>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import { getResourceDetailApi } from '@/api/AIGC/training/resource'

defineOptions({ name: 'TrainingResourceView' })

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
      content: "<p>收集并准备好您想要转换或作为灵感来源的原始图片，整理与该图片相关的背景信息、主题描述及任何特定要求。</p><img src='path/to/reference-image.jpg' alt='原始古风摄影参考图' style='max-width: 100%'><p><strong>注意事项：</strong>确保图片分辨率不低于1920×1080像素</p>"
    },
    {
      stepId: 2,
      title: "确定图像风格",
      content: "<p>在系统中选择适合项目的图像风格。根据项目需求选择写实风格，以实现'传统与现代融合'的设计目标。</p><div class='video-container'><video controls><source src='path/to/style-selection.mp4' type='video/mp4'>您的浏览器不支持视频标签</video></div><p>风格选择建议：<ul><li><b>西方风格组：</b>油画/波普艺术</li><li><b>中国风格组：</b>水墨/工笔</li></ul></p>"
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
