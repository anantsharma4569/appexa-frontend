<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { fileUrl } from '@/api'
import PackArt from './PackArt.vue'

const props = defineProps({
  products: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
  // Related-products rows pass a fixed list and want no controls.
  controls: { type: Boolean, default: false },
  limit: { type: Number, default: 0 },
})

const BATCH = 24
const route = useRoute()
const router = useRouter()

const query = ref('')
const shown = ref(BATCH)

// Category and presentation live in the URL so the mega menu and the category
// cards can deep-link, and so a filtered view can be shared.
const category = computed(() => (props.controls ? String(route.query.category || '') : ''))
const form = computed(() => (props.controls ? String(route.query.form || '') : ''))

function pick(next) {
  router.replace({ query: next ? { category: next } : {} })
}
function clearForm() {
  router.replace({ query: category.value ? { category: category.value } : {} })
}

watch([category, form, query], () => (shown.value = BATCH))

const slugFor = (name) => props.categories.find((c) => c.name === name)?.slug || ''
const categoryLabel = (name) => props.categories.find((c) => c.name === name)?.category_name || name

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return props.products.filter((p) => {
    if (category.value && p.category !== category.value) return false
    if (form.value && p.dosage_form !== form.value) return false
    if (!q) return true
    return [p.brand, p.composition, p.dosage_form, p.pack_size, p.category]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q)
  })
})

const visible = computed(() => {
  if (props.limit) return filtered.value.slice(0, props.limit)
  return props.controls ? filtered.value.slice(0, shown.value) : filtered.value
})
</script>

<template>
  <div>
    <template v-if="controls">
      <div class="ptools">
        <div class="field">
          <label for="catalogue-search">Search by brand, molecule or pack</label>
          <input id="catalogue-search" v-model="query" type="search" placeholder="e.g. ceftriaxone, 10ml vial" autocomplete="off" />
        </div>
        <p class="pcount" aria-live="polite">
          <b>{{ filtered.length }}</b> {{ filtered.length === 1 ? 'product' : 'products' }}
          <template v-if="form"> · {{ form }} <a href="#" @click.prevent="clearForm">clear</a></template>
        </p>
      </div>

      <div class="tabs" role="tablist" aria-label="Product categories">
        <button class="tab" role="tab" :aria-selected="!category" @click="pick('')">All products</button>
        <button v-for="item in categories" :key="item.name" class="tab" role="tab"
                :aria-selected="category === item.name" @click="pick(item.name)">
          {{ item.category_name }}
        </button>
      </div>
    </template>

    <div class="catalogue">
      <RouterLink v-for="product in visible" :key="product.name" class="pcard"
                  :to="{ name: 'product', params: { brand: product.name } }">
        <div class="pvis">
          <PackArt :slug="slugFor(product.category)" :brand="product.brand" :image="fileUrl(product.image)" />
          <span class="ptag">{{ categoryLabel(product.category) }}</span>
        </div>
        <div class="pbody">
          <h3>{{ product.brand }}</h3>
          <p class="comp">{{ product.composition }}</p>
          <dl class="pmeta">
            <div><dt>Form</dt><dd>{{ product.dosage_form || '—' }}</dd></div>
            <div><dt>Pack</dt><dd>{{ product.pack_size || '—' }}</dd></div>
          </dl>
          <span class="btn btn-ghost btn-sm">View details</span>
        </div>
      </RouterLink>

      <div v-if="!visible.length" class="empty">
        No products match that search. Try a molecule name, a dosage form, or clear the search box.
      </div>

      <div v-if="controls && !limit && visible.length < filtered.length" class="loadmore">
        <button class="btn btn-ghost" type="button" @click="shown += BATCH">
          Show more ({{ filtered.length - visible.length }} remaining)
        </button>
      </div>
    </div>
  </div>
</template>
