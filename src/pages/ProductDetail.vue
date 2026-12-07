<script setup>
import { computed, watchEffect } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { fileUrl } from '@/api'
import PackArt from '@/components/PackArt.vue'
import PageHead from '@/components/PageHead.vue'
import ProductCatalogue from '@/components/ProductCatalogue.vue'

const props = defineProps({
  content: { type: Object, default: () => ({}) },
  settings: { type: Object, default: () => ({}) },
})

const route = useRoute()
const router = useRouter()

const products = computed(() => props.content.products || [])
const categories = computed(() => props.content.categories || [])
const product = computed(() => products.value.find((p) => p.name === route.params.brand))
const category = computed(() => categories.value.find((c) => c.name === product.value?.category))
const hasPrice = computed(() => product.value?.mrp && !/upcoming/i.test(product.value.mrp))
const related = computed(() =>
  products.value.filter((p) => p.category === product.value?.category && p.name !== product.value?.name),
)

watchEffect(() => {
  if (product.value) document.title = `${product.value.brand} — Appexa Pharmaceuticals`
})

const specs = computed(() => {
  const p = product.value
  if (!p) return []
  return [
    ['Brand name', p.brand],
    ['Composition with strength', p.composition],
    ['Packing', p.pack_size],
    ['Presentation', p.dosage_form],
    ['Category', category.value?.category_name || p.category],
    ['Manufactured by', `${props.settings.company_name || 'Appexa Pharmaceuticals'}, ${props.settings.city || ''}`.replace(/, $/, '')],
  ].filter(([, value]) => value)
})

const whatsappLink = computed(() => {
  const p = product.value
  const text = `Hello Appexa Pharmaceuticals. Please send rates and availability for:\n\n${p.brand}\n${p.composition}\nPacking: ${p.pack_size}`
  return `https://wa.me/${props.settings.whatsapp_number}?text=${encodeURIComponent(text)}`
})

function addToForm() {
  router.push({
    path: '/contact',
    query: { product: product.value.brand, purpose: 'Product or price-list enquiry' },
  })
}
</script>

<template>
  <div v-if="product">
    <PageHead
      :title="product.brand"
      :lede="product.composition"
      :crumbs="[{ label: 'Products', to: '/products' }, { label: product.brand }]"
      :pills="[category?.category_name || product.category, product.dosage_form].filter(Boolean)"
    />

    <section>
      <div class="wrap">
        <div class="pd-grid">
          <div class="pd-vis">
            <PackArt :slug="category?.slug || ''" :brand="product.brand" :image="fileUrl(product.image)" />
          </div>
          <div>
            <ul class="pd-spec">
              <li v-for="[label, value] in specs" :key="label">
                <span class="lab">{{ label }}</span><span class="val">{{ value }}</span>
              </li>
            </ul>
            <div class="pd-mrp">
              <template v-if="hasPrice">₹{{ product.mrp }}<small>Maximum retail price. Distributor and PCD rates quoted separately.</small></template>
              <template v-else>Upcoming<small>Not yet released. Ask us for the expected date.</small></template>
            </div>
            <div class="pd-acts">
              <a v-if="settings.whatsapp_number" class="btn btn-primary" :href="whatsappLink" target="_blank" rel="noopener">
                Enquire on WhatsApp
              </a>
              <button class="btn btn-ghost" type="button" @click="addToForm">Add to enquiry form</button>
              <RouterLink class="btn btn-ghost" to="/products">Back to catalogue</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section v-if="related.length" style="padding-top: 0">
      <div class="wrap">
        <div class="sec-head"><h2>More in {{ category?.category_name || product.category }}</h2></div>
        <ProductCatalogue :products="related" :categories="categories" :limit="8" />
      </div>
    </section>
  </div>

  <section v-else>
    <div class="wrap">
      <div class="sec-head">
        <h2>We could not find that product</h2>
        <p><RouterLink to="/products">Back to the catalogue</RouterLink></p>
      </div>
    </div>
  </section>
</template>
