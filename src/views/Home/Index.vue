<template>
  <div class="big-screen">
    <!-- 顶部信息栏 -->
    <div class="header">
      <div class="title">数据汇聚统计可视化平台</div>
      <div class="date-time">{{ nowTime }}</div>
    </div>

    <!-- 顶部数据卡片 -->
    <div class="metrics-row">
      <div class="metric-card">
        <div class="metric-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
            <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
          </svg>
        </div>
        <div class="metric-content">
          <div class="metric-label">数据集总数</div>
          <count-to
            class="metric-number"
            :start-val="0"
            :end-val="totalMetrics.datasets"
            :duration="2600"
          />
          <span class="unit">个</span>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
            <path
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
            />
          </svg>
        </div>
        <div class="metric-content">
          <div class="metric-label">模型总数</div>
          <count-to
            class="metric-number"
            :start-val="0"
            :end-val="totalMetrics.models"
            :duration="2600"
          />
          <span class="unit">个</span>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
            <path
              d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"
            />
          </svg>
        </div>
        <div class="metric-content">
          <div class="metric-label">调用次数</div>
          <count-to
            class="metric-number"
            :start-val="0"
            :end-val="totalMetrics.calls"
            :duration="2600"
          />
          <span class="unit">次</span>
        </div>
      </div>
      <div class="metric-card">
        <div class="metric-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
            <path
              d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"
            />
          </svg>
        </div>
        <div class="metric-content">
          <div class="metric-label">知识库数量</div>
          <count-to
            class="metric-number"
            :start-val="0"
            :end-val="totalMetrics.knowledge"
            :duration="2600"
          />
          <span class="unit">个</span>
        </div>
      </div>
    </div>

    <div class="content">
      <!-- 第一行：Token使用总览 -->
      <el-row :gutter="24">
        <el-col :span="8">
          <!-- Token总量监控 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-pie-chart icon-prefix"></i>
                Token总量监控
              </span>
            </div>
            <div class="token-overview">
              <div class="token-total">
                <div class="big-number">{{ formatNumber(tokenData.total) }}</div>
                <div class="label">总Token额度</div>
              </div>
              <div class="token-details">
                <div class="token-item">
                  <i class="el-icon-circle-check" style="color: #67c23a; margin-right: 4px"></i>
                  <span class="label">已使用</span>
                  <span class="value">{{ formatNumber(tokenData.used) }}</span>
                </div>
                <div class="token-item">
                  <i class="el-icon-warning" style="color: #e6a23c; margin-right: 4px"></i>
                  <span class="label">剩余可用</span>
                  <span class="value">{{ formatNumber(tokenData.remaining) }}</span>
                </div>
              </div>
              <div class="token-chart">
                <echart :options="tokenRingOptions" :height="200" />
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- 多模态Token使用详情 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-data-analysis icon-prefix"></i>
                多模态Token使用详情
              </span>
            </div>
            <div class="token-modality">
              <div class="modality-chart">
                <echart :options="modalityPieOptions" :height="200" />
              </div>
              <div class="modality-legend">
                <div
                  v-for="(item, index) in tokenModalityData"
                  :key="index"
                  class="modality-legend-item"
                >
                  <div class="color-dot" :style="{ backgroundColor: item.color }"></div>
                  <div class="modality-info">
                    <div class="modality-name">
                      <i
                        v-if="item.name === '文本'"
                        class="el-icon-document"
                        style="margin-right: 4px"
                      ></i>
                      <i
                        v-else-if="item.name === '图片'"
                        class="el-icon-picture"
                        style="margin-right: 4px"
                      ></i>
                      <i
                        v-else-if="item.name === '音频'"
                        class="el-icon-microphone"
                        style="margin-right: 4px"
                      ></i>
                      <i
                        v-else-if="item.name === '视频'"
                        class="el-icon-video-camera"
                        style="margin-right: 4px"
                      ></i>
                      {{ item.name }}
                    </div>
                    <div class="modality-value"
                      >{{ formatNumber(item.used) }} / {{ formatNumber(item.total) }}</div
                    >
                  </div>
                  <div class="modality-percent"
                    >{{
                      item.total > 0 ? ((item.used / item.total) * 100).toFixed(2) : '0.00'
                    }}%</div
                  >
                </div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- Token使用趋势图 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-data-line icon-prefix"></i>
                Token使用趋势图
              </span>
              <div class="card-toolbar">
                <el-radio-group v-model="tokenTrendType" size="small">
                  <el-radio-button label="文本" value="text" />
                  <el-radio-button label="图片" value="image" />
                  <el-radio-button label="音频" value="music" />
                  <el-radio-button label="视频" value="video" />
                </el-radio-group>
              </div>
            </div>
            <div class="token-trend-chart">
              <echart :options="tokenTrendOptions" :height="260" />
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第二行：AIGC工具使用分析 -->
      <el-row :gutter="24" class="mt-24">
        <el-col :span="8">
          <!-- 工具跳转统计 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-position icon-prefix"></i>
                工具跳转统计
              </span>
            </div>
            <div class="tool-jump-chart">
              <echart :options="toolJumpOptions" :height="200" />
            </div>
            <div class="tool-jump-legend">
              <div v-for="(item, index) in toolJumpData" :key="index" class="legend-item">
                <div class="color-dot" :style="{ backgroundColor: item.color }"></div>
                <div class="legend-name">{{ item.name }}</div>
                <div class="legend-value">{{ item.value }}次</div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- 工具使用趋势 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-trend-charts icon-prefix"></i>
                工具使用趋势
              </span>
            </div>
            <div class="tool-trend-chart">
              <echart :options="toolTrendOptions" :height="280" />
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- 热门工具排行 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-trophy icon-prefix"></i>
                热门工具排行
              </span>
            </div>
            <div class="tool-rank-list">
              <div v-for="(item, index) in toolRankData" :key="index" class="rank-item">
                <span class="rank-number" :class="'rank-' + (index + 1)">{{ index + 1 }}</span>
                <span class="rank-name">{{ item.name }}</span>
                <span class="rank-value">{{ formatNumber(item.value) }}次</span>
                <span
                  class="rank-change"
                  :class="{
                    positive: item.change > 0,
                    negative: item.change < 0
                  }"
                >
                  <i v-if="item.change > 0" class="el-icon-top"></i>
                  <i v-else-if="item.change < 0" class="el-icon-bottom"></i>
                  {{ Math.abs(item.change) }}%
                </span>
              </div>
            </div>
            <div class="tool-rank-chart">
              <echart :options="toolRankOptions" :height="160" />
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第三行：学生使用情况 -->
      <el-row :gutter="24" class="mt-24">
        <el-col :span="8">
          <!-- 实时在线情况 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-user icon-prefix"></i>
                近7天活跃趋势
              </span>
            </div>
            <div class="online-chart">
              <echart :options="onlineTrendOptions" :height="280" />
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- 学生注册统计 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-monitor icon-prefix"></i>
                模型使用分布
              </span>
            </div>
            <div class="model-usage-chart">
              <echart :options="modelUsageOptions" :height="280" />
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <!-- 周活跃度热力图 -->
          <div class="data-card">
            <div class="card-header">
              <span class="card-title">
                <i class="el-icon-data-board icon-prefix"></i>
                周活跃度热力图
              </span>
            </div>
            <div class="weekly-activity">
              <echart :options="activityHeatOptions" :height="280" />
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 全屏按钮 -->
    <div class="fullscreen-btn" @click="toggleFullScreen">
      <Icon icon="zmdi:fullscreen" v-if="!isFullscreen" />
      <Icon icon="zmdi:fullscreen-exit" v-else />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { EChartsOption } from 'echarts'
import CountTo from '@/components/CountTo/index.vue'
import Echart from './components/Echart.vue'
import {
  getTokenTrendApi,
  getTokenDetailApi,
  getTokenMonitorApi,
  getCountApi,
  getToolRecordApi,
  getToolTrendApi,
  getHotToolRankApi,
  getToolSevenActiveTrendApi,
  getModelDistributionApi,
  getWeekToolHeatMapApi
} from '@/api/AIGC/home'

// 格式化大数字展示
const formatNumber = (num: number) => {
  return num.toLocaleString()
}

// 当前时间
const nowTime = ref('')
const updateDateTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()]
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  nowTime.value = `${year}-${month}-${day} ${weekDay} ${hours}:${minutes}:${seconds}`
}
let timer: any = null

onMounted(() => {
  updateDateTime()
  timer = setInterval(updateDateTime, 1000)
  initData()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// 总体指标数据
const totalMetrics = reactive({
  datasets: 0,
  models: 0,
  calls: 0,
  knowledge: 0
})

// 全屏控制
const isFullscreen = ref(false)
const toggleFullScreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen()
    isFullscreen.value = false
  } else {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  }
}

// =============== Token总量监控 ===============
const tokenData = reactive({
  total: 0,
  used: 0,
  remaining: 0
})

const tokenRingOptions = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  series: [
    {
      name: 'Token使用',
      type: 'pie',
      radius: ['60%', '85%'],
      avoidLabelOverlap: false,
      label: {
        show: true,
        position: 'center',
        formatter: '{d}%',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#409EFF'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 28,
          fontWeight: 'bold'
        }
      },
      data: [
        { value: tokenData.used, name: '已使用', itemStyle: { color: '#409EFF' } },
        { value: tokenData.remaining, name: '剩余可用', itemStyle: { color: '#E8F4FD' } }
      ]
    }
  ]
}))

// =============== 多模态Token使用详情 ===============
const tokenModalityData = reactive([
  { name: '文本', used: 0, total: 0, color: '#409EFF' },
  { name: '图片', used: 0, total: 0, color: '#67C23A' },
  { name: '音频', used: 0, total: 0, color: '#E6A23C' },
  { name: '视频', used: 0, total: 0, color: '#F56C6C' }
])

const modalityPieOptions = computed(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  series: [
    {
      name: 'Token使用',
      type: 'pie',
      radius: ['60%', '85%'],
      avoidLabelOverlap: false,
      label: {
        show: false,
        position: 'center',
        formatter: '{d}%',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#409EFF'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 28,
          fontWeight: 'bold'
        }
      },
      data: tokenModalityData.map((item) => ({
        name: item.name,
        value: item.used,
        itemStyle: { color: item.color }
      }))
    }
  ]
}))

// =============== Token使用趋势图 ===============
const tokenTrendType = ref('text')
const tokenTrendData = reactive({
  text: [],
  image: [],
  audio: [],
  video: []
})
const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

// 监听 tokenTrendType 变化，调用接口获取数据
watch(tokenTrendType, async (newType) => {
  try {
    // 调用获取Token使用趋势接口
    const response = await getTokenTrendApi({ aiType: newType })
    console.log('Token使用趋势接口返回数据:', response)

    // 更新对应类型的数据
    if (response && Array.isArray(response)) {
      tokenTrendData[newType] = response
    }
  } catch (error) {
    console.error('获取Token使用趋势数据失败:', error)
  }
})

const tokenTrendOptions = computed(() => ({
  tooltip: {
    trigger: 'axis'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: days,
    axisLine: { lineStyle: { color: '#E5E7EB' } },
    axisLabel: { color: '#6B7280' }
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#E5E7EB' } },
    axisLabel: { color: '#6B7280' },
    splitLine: { lineStyle: { color: '#F3F4F6' } }
  },
  series: [
    {
      name:
        tokenTrendType.value === 'text'
          ? '文本'
          : tokenTrendType.value === 'image'
            ? '图片'
            : tokenTrendType.value === 'audio'
              ? '音频'
              : '视频',
      data: tokenTrendData[tokenTrendType.value],
      type: 'line',
      smooth: true,
      lineStyle: { width: 3, color: '#409EFF' },
      areaStyle: { color: 'rgba(64,158,255,0.1)' },
      itemStyle: { color: '#409EFF' }
    }
  ]
}))

// =============== 工具跳转统计 ===============
const toolJumpData = reactive([])

// 预定义颜色数组
const toolColors = [
  '#409EFF', '#67C23A', '#E6A23C', '#F56C6C',
  '#909399', '#9C27B0', '#FF9800', '#4CAF50',
  '#2196F3', '#FF5722', '#795548', '#607D8B'
]

const toolJumpOptions = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  series: [
    {
      name: '工具跳转',
      type: 'pie',
      radius: '70%',
      center: ['50%', '50%'],
      label: {
        show: false
      },
      data: toolJumpData.map((item) => ({
        name: item.name,
        value: item.value,
        itemStyle: { color: item.color }
      }))
    }
  ]
}))

// =============== 工具使用趋势 ===============
const toolTrendData = reactive([])

const toolTrendOptions = computed<EChartsOption>(() => {
  // 从数据中提取工具名称
  const toolNames = toolTrendData.length > 0 ? Object.keys(toolTrendData[0]) : []

  // 为每个工具生成数据系列
  const series = toolNames.map((toolName, index) => ({
    name: toolName,
    data: toolTrendData.map(dayData => dayData[toolName] || 0),
    type: 'line',
    smooth: true,
    lineStyle: { color: toolColors[index % toolColors.length] },
    itemStyle: { color: toolColors[index % toolColors.length] }
  }))

  return {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: toolNames,
      textStyle: { color: '#6B7280' },
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' },
      splitLine: { lineStyle: { color: '#F3F4F6' } }
    },
    series: series
  }
})

// =============== 热门工具排行 ===============
const toolRankData = reactive([])

const toolRankOptions = computed<EChartsOption>(() => {
  // 按使用次数降序排序
  const sortedData = [...toolRankData].sort((a, b) => b.value - a.value)

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' },
      splitLine: { lineStyle: { color: '#F3F4F6' } }
    },
    yAxis: {
      type: 'category',
      data: sortedData.map((item) => item.name).reverse(),
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    series: [
      {
        name: '使用次数',
        type: 'bar',
        data: sortedData
          .map((item, index) => ({
            value: item.value,
            itemStyle: {
              color: toolColors[index % toolColors.length],
              borderRadius: [0, 4, 4, 0]
            }
          }))
          .reverse()
      }
    ]
  }
})

// =============== 近7天活跃趋势 ===============
const activeTrendData = reactive([])
const activeTrendDates = reactive([])

// 生成近7天的日期标签
const generateRecentDates = () => {
  const dates = []
  const today = new Date()

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const month = date.getMonth() + 1
    const day = date.getDate()
    dates.push(`${month}月${day}日`)
  }

  return dates
}

const onlineTrendOptions = computed<EChartsOption>(() => ({
  tooltip: {
    trigger: 'axis'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: activeTrendDates,
    axisLine: { lineStyle: { color: '#E5E7EB' } },
    axisLabel: { color: '#6B7280' }
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#E5E7EB' } },
    axisLabel: { color: '#6B7280' },
    splitLine: { lineStyle: { color: '#F3F4F6' } }
  },
  series: [
    {
      name: '活跃用户',
      data: activeTrendData,
      type: 'line',
      smooth: true,
      lineStyle: { width: 3, color: '#409EFF' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            {
              offset: 0,
              color: 'rgba(64,158,255,0.3)'
            },
            {
              offset: 1,
              color: 'rgba(64,158,255,0.05)'
            }
          ]
        }
      },
      itemStyle: { color: '#409EFF' }
    }
  ]
}))

// =============== 模型使用分布 ===============
const modelUsageData = reactive([])

const modelUsageOptions = computed<EChartsOption>(() => {
  // 从数据中提取模型名称和使用次数
  const modelNames = modelUsageData.map(item => item.name)
  const usageCounts = modelUsageData.map(item => item.value)
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: modelNames,
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { 
        color: '#6B7280',
        rotate: modelNames.length > 5 ? 45 : 0 // 如果模型数量多，旋转标签
      }
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' },
      splitLine: { lineStyle: { color: '#F3F4F6' } }
    },
    series: [
      {
        name: '使用次数',
        data: usageCounts,
        type: 'bar',
        itemStyle: {
          color: '#409EFF',
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
})

// 周活跃度热力图
const activityHeatData = reactive([])
const timeSlots = ['凌晨', '上午', '下午', '晚上']
const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const activityHeatOptions = computed<EChartsOption>(() => {
  return {
    tooltip: {
      position: 'top',
      formatter: function (params: any) {
        return `${weekDays[params.data[1]]} ${timeSlots[params.data[0]]}<br/>活跃度: ${params.data[2]}`
      }
    },
    grid: {
      height: '60%',
      top: '10%'
    },
    xAxis: {
      type: 'category',
      data: timeSlots,
      splitArea: { show: true },
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    yAxis: {
      type: 'category',
      data: weekDays,
      splitArea: { show: true },
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#6B7280' }
    },
    visualMap: {
      min: 0,
      max: Math.max(...activityHeatData.map(item => item[2]), 1), // 动态计算最大值
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      textStyle: { color: '#6B7280' },
      show: false
    },
    series: [
      {
        name: '活跃度',
        type: 'heatmap',
        data: activityHeatData,
        label: { show: false },
        emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } },
        itemStyle: {
          borderRadius: 2
        }
      }
    ]
  }
})

// 初始化数据
const initData = async () => {
  try {
    // 调用获取Token使用趋势接口
    const tokenTrendResponse = await getTokenTrendApi({ aiType: 'text' })

    // 更新Token使用趋势数据
    if (tokenTrendResponse && Array.isArray(tokenTrendResponse)) {
      tokenTrendData.text = tokenTrendResponse
    }

    // 调用获取多模态Token使用详情接口
    const tokenDetailResponse = await getTokenDetailApi({})

    // 根据接口返回的数据更新多模态Token使用详情
    if (tokenDetailResponse) {
      tokenModalityData[0].used = tokenDetailResponse.tokenTextUsedCount || 0
      tokenModalityData[0].total = tokenDetailResponse.tokenTextCount || 0
      tokenModalityData[1].used = tokenDetailResponse.tokenImageUsedCount || 0
      tokenModalityData[1].total = tokenDetailResponse.tokenImageCount || 0
      tokenModalityData[2].used = tokenDetailResponse.tokenMusicUsedCount || 0
      tokenModalityData[2].total = tokenDetailResponse.tokenMusicCount || 0
      tokenModalityData[3].used = tokenDetailResponse.tokenVideoUsedCount || 0
      tokenModalityData[3].total = tokenDetailResponse.tokenVideoCount || 0
    }

    // 调用获取Token数量监控接口
    const tokenMonitorResponse = await getTokenMonitorApi({})

    // 根据接口返回的数据更新Token监控数据
    if (tokenMonitorResponse && Array.isArray(tokenMonitorResponse)) {
      tokenData.total = tokenMonitorResponse[0] || 0
      tokenData.used = tokenMonitorResponse[1] || 0
      tokenData.remaining = tokenMonitorResponse[2] || 0
    }

    // 调用获取顶部数据统计数量接口
    const countResponse = await getCountApi({})

    // 根据接口返回的数据更新顶部指标
    if (countResponse && Array.isArray(countResponse)) {
      totalMetrics.datasets = countResponse[0] || 0
      totalMetrics.models = countResponse[1] || 0
      totalMetrics.calls = countResponse[2] || 0
      totalMetrics.knowledge = countResponse[3] || 0
    }

    // 调用工具跳转记录统计接口
    const toolRecordResponse = await getToolRecordApi({})

    // 处理工具跳转记录统计数据
    if (toolRecordResponse && typeof toolRecordResponse === 'object') {
      // 清空原有数据
      toolJumpData.splice(0, toolJumpData.length)

      // 将接口返回的对象转换为数组格式，并分配颜色
      Object.entries(toolRecordResponse).forEach(([name, value], index) => {
        toolJumpData.push({
          name: name,
          value: value as number,
          color: toolColors[index % toolColors.length]
        })
      })
    }

    // 调用获取本周工具使用趋势接口
    const toolTrendResponse = await getToolTrendApi({})

    // 处理工具使用趋势数据
    if (toolTrendResponse && Array.isArray(toolTrendResponse)) {
      // 清空原有数据
      toolTrendData.splice(0, toolTrendData.length)

      // 将接口返回的数据推入数组
      toolTrendResponse.forEach(dayData => {
        toolTrendData.push(dayData)
      })
    }

    // 调用热门工具排行接口
    const hotToolRankResponse = await getHotToolRankApi({})

    // 处理热门工具排行数据
    if (hotToolRankResponse && typeof hotToolRankResponse === 'object') {
      // 清空原有数据
      toolRankData.splice(0, toolRankData.length)

      // 将接口返回的对象转换为数组格式，并分配颜色
      Object.entries(hotToolRankResponse).forEach(([name, value], index) => {
        toolRankData.push({
          name: name,
          value: value as number,
          change: 0 // 由于接口没有返回变化数据，暂时设为0
        })
      })
    }

    // 调用近7天活跃趋势接口
    const toolSevenActiveTrendResponse = await getToolSevenActiveTrendApi({})

    // 处理近7天活跃趋势数据
    if (toolSevenActiveTrendResponse && Array.isArray(toolSevenActiveTrendResponse)) {
      // 清空原有数据
      activeTrendData.splice(0, activeTrendData.length)

      // 将接口返回的数据推入数组
      toolSevenActiveTrendResponse.forEach(value => {
        activeTrendData.push(value)
      })

      // 生成并设置日期标签
      const dates = generateRecentDates()
      activeTrendDates.splice(0, activeTrendDates.length)
      dates.forEach(date => {
        activeTrendDates.push(date)
      })
    }

    // 调用模型使用分布接口
    const modelDistributionResponse = await getModelDistributionApi({})
    console.log('模型使用分布接口返回数据:', modelDistributionResponse)

    // 处理模型使用分布数据
    if (modelDistributionResponse && typeof modelDistributionResponse === 'object') {
      // 清空原有数据
      modelUsageData.splice(0, modelUsageData.length)
      
      // 将接口返回的对象转换为数组格式
      Object.entries(modelDistributionResponse).forEach(([name, value]) => {
        modelUsageData.push({
          name: name,
          value: value as number
        })
      })
    }

    // 调用周使用早中晚热力图接口
    const weekToolHeatMapResponse = await getWeekToolHeatMapApi({})
    console.log('周使用早中晚热力图接口返回数据:', weekToolHeatMapResponse)

    // 处理周活跃度热力图数据
    if (weekToolHeatMapResponse && typeof weekToolHeatMapResponse === 'object') {
      // 清空原有数据
      activityHeatData.splice(0, activityHeatData.length)
      
      // 将接口返回的数据转换为热力图格式
      weekDays.forEach((day, dayIndex) => {
        const dayData = weekToolHeatMapResponse[day]
        if (dayData) {
          timeSlots.forEach((timeSlot, timeIndex) => {
            const value = dayData[timeSlot] || 0
            activityHeatData.push([timeIndex, dayIndex, value])
          })
        }
      })
    }
  } catch (error) {
    console.error('接口调用失败:', error)
  }
}
</script>

<style scoped>
.big-screen {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f8fb;
  position: relative;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.title {
  font-size: 26px;
  font-weight: 600;
  color: #1f2937;
}

.date-time {
  font-size: 14px;
  color: #6b7280;
}

/* 顶部指标卡片 */
.metrics-row {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
}

.metric-card {
  flex: 1;
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  font-size: 28px;
}

.metric-icon svg {
  width: 32px;
  height: 32px;
}

.metric-card:nth-child(1) .metric-icon {
  background: #e8f4fd;
  color: #409eff;
}

.metric-card:nth-child(2) .metric-icon {
  background: #f0f9ff;
  color: #67c23a;
}

.metric-card:nth-child(3) .metric-icon {
  background: #fef3c7;
  color: #e6a23c;
}

.metric-card:nth-child(4) .metric-icon {
  background: #fee2e2;
  color: #f56c6c;
}

.metric-content {
  flex: 1;
}

.metric-label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
}

.metric-number {
  font-size: 28px;
  font-weight: 600;
  color: #1f2937;
}

.unit {
  font-size: 14px;
  color: #6b7280;
  margin-left: 4px;
}

/* 数据卡片 */
.data-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  height: 100%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

.data-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  display: flex;
  align-items: center;
}

.icon-prefix {
  margin-right: 8px;
  font-size: 20px;
  color: #409eff;
}

.mt-24 {
  margin-top: 24px;
}

/* Token总量监控 */
.token-overview {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.token-total {
  text-align: center;
  margin-bottom: 20px;
}

.big-number {
  font-size: 36px;
  font-weight: 700;
  color: #1f2937;
}

.token-details {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
}

.token-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.token-item .label {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 4px;
}

.token-item .value {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

/* 多模态Token使用详情 */
.token-modality {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modality-chart {
  display: flex;
  justify-content: center;
}

.modality-legend {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modality-legend-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.modality-legend-item:hover {
  background: #f3f4f6;
  transform: translateX(4px);
}

.modality-info {
  flex: 1;
  margin-left: 12px;
}

.modality-name {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
}

.modality-value {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.modality-percent {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

/* 工具跳转统计 */
.tool-jump-legend {
  margin-top: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 12px;
}

.legend-name {
  flex: 1;
  font-size: 14px;
  color: #6b7280;
}

.legend-value {
  font-weight: 600;
  color: #1f2937;
}

/* 热门工具排行 */
.tool-rank-list {
  margin-bottom: 20px;
}

.rank-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #f9fafb;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.rank-item:hover {
  background: #f3f4f6;
}

.rank-number {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  margin-right: 12px;
}

.rank-1 {
  background: #ffd700;
  color: #ffffff;
}

.rank-2 {
  background: #c0c0c0;
  color: #ffffff;
}

.rank-3 {
  background: #cd7f32;
  color: #ffffff;
}

.rank-number:not(.rank-1):not(.rank-2):not(.rank-3) {
  background: #e5e7eb;
  color: #6b7280;
}

.rank-name {
  flex: 1;
  font-size: 14px;
  color: #1f2937;
}

.rank-value {
  width: 80px;
  text-align: right;
  font-weight: 600;
  color: #1f2937;
}

.rank-change {
  width: 60px;
  text-align: right;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.positive {
  color: #10b981;
}

.negative {
  color: #ef4444;
}


/* 全屏按钮 */
.fullscreen-btn {
  position: fixed;
  bottom: 0;
  right: 40px;
  width: 40px;
  height: 40px;
  background-color: #ffffff;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  z-index: 100;
}

.fullscreen-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.fullscreen-btn i {
  font-size: 20px;
  color: #6b7280;
}

/* 适配移动端 */
@media (max-width: 768px) {
  .metrics-row {
    flex-wrap: wrap;
  }

  .metric-card {
    flex: 1 1 calc(50% - 12px);
    min-width: 0;
  }

  .el-col {
    margin-bottom: 24px;
  }
}
</style>
