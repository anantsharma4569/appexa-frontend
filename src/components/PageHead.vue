<script setup>
import { RouterLink } from 'vue-router'
import { fileUrl } from '@/api'

// Banner at the top of every inner page. `image` is an attached file path from
// Website Content; without one the head falls back to the plain gradient.
defineProps({
  title: { type: String, required: true },
  lede: { type: String, default: '' },
  image: { type: String, default: '' },
  crumbs: { type: Array, default: () => [] },
  pills: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="pagehead" :class="{ plain: !image }">
    <img v-if="image" :src="fileUrl(image)" width="1600" height="900" decoding="async" alt="" />
    <div class="wrap ph-inner">
      <p class="ph-crumb">
        <RouterLink to="/">Home</RouterLink>
        <template v-for="crumb in crumbs" :key="crumb.label">
          &nbsp;&rsaquo;&nbsp;
          <RouterLink v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</RouterLink>
          <template v-else>{{ crumb.label }}</template>
        </template>
      </p>
      <h1>{{ title }}</h1>
      <p v-if="lede" class="phs">{{ lede }}</p>
      <div v-if="pills.length" class="ph-meta">
        <span v-for="(pill, i) in pills" :key="pill" class="ph-pill" :class="{ ghost: i > 0 }">{{ pill }}</span>
      </div>
      <slot />
    </div>
  </div>
</template>
