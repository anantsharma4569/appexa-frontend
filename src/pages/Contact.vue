<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageHead from '@/components/PageHead.vue'
import EnquiryForm from '@/components/EnquiryForm.vue'

defineProps({
  content: { type: Object, default: () => ({}) },
  settings: { type: Object, default: () => ({}) },
})

const route = useRoute()

// Set when someone arrives from a product card.
const product = computed(() => String(route.query.product || ''))
const purpose = computed(() => String(route.query.purpose || 'Distributor or stockist enquiry'))
</script>

<template>
  <div>
    <PageHead
      :title="content.content?.contact_heading || 'Contact us'"
      :lede="content.content?.contact_text"
      :crumbs="[{ label: 'Contact' }]"
      :pills="['Reply within the hour', settings.business_hours].filter(Boolean)"
    />
    <section>
      <div class="wrap">
        <EnquiryForm :settings="settings" :purpose="purpose" :product="product" />
      </div>
    </section>
  </div>
</template>
