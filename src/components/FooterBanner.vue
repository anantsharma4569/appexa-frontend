<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { fileUrl } from '@/api'

const props = defineProps({
  settings: { type: Object, default: () => ({}) },
  content: { type: Object, default: () => ({}) },
})

const link = computed(
  () =>
    `https://wa.me/${props.settings.whatsapp_number}?text=${encodeURIComponent(props.content.footer_message || '')}`,
)
</script>

<template>
  <div v-if="content.footer_heading" class="fbanner">
    <img v-if="content.footer_image" :src="fileUrl(content.footer_image)" width="1600" height="900"
         loading="lazy" decoding="async" alt="" />
    <div class="fbanner-inner">
      <h2>{{ content.footer_heading }}</h2>
      <p>{{ content.footer_text }}</p>
      <div class="hero-cta">
        <a v-if="settings.whatsapp_number && content.footer_primary_label" class="btn btn-primary"
           :href="link" target="_blank" rel="noopener">{{ content.footer_primary_label }}</a>
        <RouterLink v-if="content.footer_secondary_label" class="btn btn-ghost" to="/#ratelist">
          {{ content.footer_secondary_label }}
        </RouterLink>
      </div>
      <p v-if="settings.phone" class="fnum">
        Or call <a :href="`tel:${settings.phone.replace(/\s/g, '')}`">{{ settings.phone }}</a>, Monday to Saturday
      </p>
    </div>
  </div>
</template>
