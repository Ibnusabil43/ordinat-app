<template>
  <div :class="cardClasses">
    <div v-if="$slots.header" class="card-header px-6 py-4 border-b border-slate-200 dark:border-slate-700">
      <slot name="header"></slot>
    </div>
    
    <div :class="bodyClasses">
      <slot></slot>
    </div>
    
    <div v-if="$slots.footer" class="card-footer px-6 py-4 border-t border-slate-200 dark:border-slate-700">
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'bordered', 'elevated'].includes(value),
  },
  padding: {
    type: String,
    default: 'md',
    validator: (value) => ['none', 'sm', 'md', 'lg'].includes(value),
  },
  hoverable: {
    type: Boolean,
    default: false,
  },
})

const cardClasses = computed(() => {
  const base = 'bg-white dark:bg-slate-800 rounded-lg transition-all duration-200'
  
  const variants = {
    default: '',
    bordered: 'border border-slate-200 dark:border-slate-700',
    elevated: 'shadow-md hover:shadow-lg',
  }

  const hover = props.hoverable ? 'hover:shadow-lg cursor-pointer' : ''

  return `${base} ${variants[props.variant]} ${hover}`
})

const bodyClasses = computed(() => {
  const paddings = {
    none: '',
    sm: 'px-4 py-3',
    md: 'px-6 py-4',
    lg: 'px-8 py-6',
  }

  return `card-body ${paddings[props.padding]}`
})
</script>
