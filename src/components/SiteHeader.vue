<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'

const props = defineProps({
  settings: { type: Object, default: () => ({}) },
  categories: { type: Array, default: () => [] },
  products: { type: Array, default: () => [] },
  services: { type: Array, default: () => [] },
})

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const megaOpen = ref(false)
const theme = ref(document.documentElement.dataset.theme || '')
const mega = ref(null)

watch(() => route.fullPath, () => {
  menuOpen.value = false
  megaOpen.value = false
})

const inProducts = computed(() => route.path.startsWith('/products'))

const countFor = (category) => props.products.filter((p) => p.category === category.name).length

const forms = computed(() => {
  const counts = new Map()
  for (const p of props.products) {
    if (!p.dosage_form) continue
    counts.set(p.dosage_form, (counts.get(p.dosage_form) || 0) + 1)
  }
  return [...counts].map(([name, count]) => ({ name, count }))
})

function browse(query) {
  router.push({ path: '/products', query })
}

// Hover opens the menu only where hover exists; touch devices use the button.
const hoverable = () => window.matchMedia('(hover:hover) and (min-width:861px)').matches
const hoverOpen = (on) => hoverable() && (megaOpen.value = on)

const onDocClick = (event) => {
  if (mega.value && !mega.value.contains(event.target)) megaOpen.value = false
}
const onKey = (event) => {
  if (event.key === 'Escape') megaOpen.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

function toggleTheme() {
  const current = theme.value || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  theme.value = current === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('appexa:theme', theme.value)
  } catch {
    // Private windows and blocked site data: the theme just will not persist.
  }
}
</script>

<template>
  <header class="site">
    <div class="utility">
      <div class="wrap">
        <span v-if="settings.iso_certification" class="badge">{{ settings.iso_certification }}</span>
        <span v-if="settings.cin" class="hide-sm">CIN {{ settings.cin }}</span>
        <span class="spacer"></span>
        <RouterLink class="hide-sm" to="/#ratelist">Download rate list</RouterLink>
        <RouterLink class="hide-sm" to="/#gallery">Plant &amp; gallery</RouterLink>
        <span class="spacer"></span>
        <a v-if="settings.email" class="hide-sm" :href="`mailto:${settings.email}`">{{ settings.email }}</a>
        <a
          v-if="settings.whatsapp_number"
          :href="`https://wa.me/${settings.whatsapp_number}`"
          target="_blank"
          rel="noopener"
        >WhatsApp</a>
        <a v-if="settings.phone" :href="`tel:${settings.phone.replace(/\s/g, '')}`">{{ settings.phone }}</a>
      </div>
    </div>
    <div class="navbar">
      <div class="wrap">
        <RouterLink class="brand" to="/">
          <span class="mark" aria-hidden="true">A</span>
          <span><b>Appexa Pharmaceuticals</b><span>PRIVATE LIMITED</span></span>
        </RouterLink>
        <nav class="main" :class="{ open: menuOpen }">
          <RouterLink to="/" active-class="" exact-active-class="is-active">Home</RouterLink>
          <span
            ref="mega"
            class="has-mega"
            :class="{ open: megaOpen, 'is-active': inProducts }"
            @mouseenter="hoverOpen(true)"
            @mouseleave="hoverOpen(false)"
          >
            <button
              class="mega-btn"
              type="button"
              :aria-expanded="megaOpen"
              aria-controls="mega"
              @click.stop="megaOpen = !megaOpen"
            >Products <span class="caret" aria-hidden="true">▾</span></button>
            <div id="mega" class="mega">
              <div>
                <h4>BY RANGE</h4>
                <ul>
                  <li v-for="category in categories" :key="category.name">
                    <a href="#" @click.prevent="browse({ category: category.name })">
                      {{ category.category_name }}<span class="ct">{{ countFor(category) }}</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4>BY PRESENTATION</h4>
                <ul>
                  <li v-for="form in forms" :key="form.name">
                    <a href="#" @click.prevent="browse({ form: form.name })">
                      {{ form.name }}<span class="ct">{{ form.count }}</span>
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4>SERVICES</h4>
                <ul>
                  <li v-for="service in services" :key="service.label">
                    <RouterLink :to="service.link">{{ service.label }}</RouterLink>
                  </li>
                </ul>
              </div>
              <div class="mega-foot">
                <RouterLink class="btn btn-primary btn-sm" to="/products">Open full catalogue</RouterLink>
                <RouterLink class="btn btn-ghost btn-sm" to="/#ratelist">Get the rate list</RouterLink>
              </div>
            </div>
          </span>
          <RouterLink to="/team" active-class="is-active">Our team</RouterLink>
          <RouterLink to="/careers" active-class="is-active">Careers</RouterLink>
          <RouterLink to="/contact" active-class="is-active">Contact</RouterLink>
        </nav>
        <RouterLink class="btn btn-primary btn-sm hide-sm" to="/contact">Get a quotation</RouterLink>
        <button class="iconbtn" type="button" aria-label="Switch colour theme" @click="toggleTheme">◐</button>
        <button
          class="iconbtn burger"
          type="button"
          aria-label="Open menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >☰</button>
      </div>
    </div>
  </header>
</template>
