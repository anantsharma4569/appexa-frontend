<script setup>
import PageHead from '@/components/PageHead.vue'
import ProductCatalogue from '@/components/ProductCatalogue.vue'

const props = defineProps({
  content: { type: Object, default: () => ({}) },
  settings: { type: Object, default: () => ({}) },
})
</script>

<template>
  <div>
    <PageHead
      :title="content.content?.products_heading || 'Product catalogue'"
      :lede="content.content?.products_text"
      :image="content.content?.products_image"
      :crumbs="[{ label: 'Products' }]"
      :pills="[`${(content.products || []).length} formulations`, `${(content.categories || []).length} categories`]"
    />
    <section>
      <div class="wrap">
        <ProductCatalogue :products="content.products || []" :categories="content.categories || []" controls />
      </div>
    </section>
    <section v-if="(content.faqs || []).length" style="padding-top: 0">
      <div class="wrap">
        <div class="sec-head"><h2>Common questions</h2></div>
        <details v-for="faq in content.faqs" :key="faq.name" class="faq">
          <summary>{{ faq.question }}</summary>
          <p>{{ faq.answer }}</p>
        </details>
      </div>
    </section>
  </div>
</template>
