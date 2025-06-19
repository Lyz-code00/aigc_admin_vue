<template>
  <span>{{ formattedValue }}</span>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  startVal: {
    type: Number,
    default: 0
  },
  endVal: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: 3000
  },
  decimals: {
    type: Number,
    default: 0
  },
  decimal: {
    type: String,
    default: '.'
  },
  separator: {
    type: String,
    default: ','
  },
  prefix: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  useEasing: {
    type: Boolean,
    default: true
  }
})

const displayValue = ref(props.startVal)
let startTime: number | null = null
let animationId: number | null = null

const formatNumber = (num: number) => {
  const reg = /\B(?=(\d{3})+(?!\d))/g
  const parts = num.toFixed(props.decimals).split('.')
  parts[0] = parts[0].replace(reg, props.separator)
  return props.prefix + parts.join(props.decimal) + props.suffix
}

const formattedValue = computed(() => formatNumber(displayValue.value))

const easeOutExpo = (t: number, b: number, c: number, d: number) => {
  return c * (-Math.pow(2, -10 * t / d) + 1) * 1024 / 1023 + b
}

const count = (timestamp: number) => {
  if (!startTime) startTime = timestamp
  const progress = timestamp - startTime
  const progressRatio = Math.min(progress / props.duration, 1)
  
  if (props.useEasing) {
    displayValue.value = easeOutExpo(progress, props.startVal, props.endVal - props.startVal, props.duration)
  } else {
    displayValue.value = props.startVal + (props.endVal - props.startVal) * progressRatio
  }
  
  if (progressRatio < 1) {
    animationId = requestAnimationFrame(count)
  } else {
    displayValue.value = props.endVal
  }
}

const start = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  startTime = null
  displayValue.value = props.startVal
  animationId = requestAnimationFrame(count)
}

const stop = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
}

watch(() => props.endVal, () => {
  stop()
  start()
})

onMounted(() => {
  start()
})

onUnmounted(() => {
  stop()
})
</script> 