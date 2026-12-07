<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const props = defineProps({
  settings: { type: Object, default: () => ({}) },
  categories: { type: Array, default: () => [] },
})

const router = useRouter()

const address = computed(() => {
  const s = props.settings
  return [s.address, s.city, s.state, s.pincode].filter(Boolean).join(', ')
})
const company = computed(() => props.settings.company_name || 'Appexa Pharmaceuticals Private Limited')
const year = new Date().getFullYear()

const subscribe = ref('')
const note = ref('New products and rate-list updates on WhatsApp.')

function join() {
  const digits = subscribe.value.replace(/\D/g, '')
  if (digits.length < 10) {
    note.value = 'Enter a 10-digit number so we can add you.'
    return
  }
  const text = `Please add ${digits} to Appexa product and rate-list updates.`
  window.open(`https://wa.me/${props.settings.whatsapp_number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  note.value = 'Opening WhatsApp to confirm — send the message and you are on the list.'
  subscribe.value = ''
}
</script>

<template>
  <footer class="site">
    <div class="wrap">
      <div class="fgrid">
        <div>
          <h4>ABOUT APPEXA</h4>
          <p style="margin-bottom: 10px"><strong style="color: #fff; font-weight: 600">{{ company }}</strong></p>
          <p v-if="settings.tagline" style="margin-bottom: 10px">{{ settings.tagline }}</p>
          <p style="margin: 0">
            <template v-if="settings.iso_certification">{{ settings.iso_certification }}</template>
            <template v-if="settings.cin"> &middot; CIN {{ settings.cin }}</template>
          </p>
        </div>
        <div>
          <h4>THERAPEUTIC RANGES</h4>
          <ul>
            <li v-for="category in categories.slice(0, 6)" :key="category.name">
              <a href="#" @click.prevent="router.push({ path: '/products', query: { category: category.name } })">
                {{ category.category_name }}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4>QUICK LINKS</h4>
          <ul>
            <li><RouterLink to="/">Home</RouterLink></li>
            <li><RouterLink to="/products">Products</RouterLink></li>
            <li><RouterLink to="/team">Our team</RouterLink></li>
            <li><RouterLink to="/careers">Careers</RouterLink></li>
            <li><RouterLink to="/contact">Contact</RouterLink></li>
          </ul>
        </div>
        <div>
          <h4>CORPORATE &amp; PLANT</h4>
          <p style="margin-bottom: 12px">{{ address }}</p>
          <ul style="margin-bottom: 12px">
            <li v-if="settings.phone">
              <a :href="`tel:${settings.phone.replace(/\s/g, '')}`">{{ settings.phone }}</a>
            </li>
            <li v-if="settings.email"><a :href="`mailto:${settings.email}`">{{ settings.email }}</a></li>
            <li>
              <a v-if="settings.whatsapp_number" :href="`https://wa.me/${settings.whatsapp_number}`" target="_blank" rel="noopener">WhatsApp</a>
              <template v-if="settings.facebook_url"> &middot; <a :href="settings.facebook_url" target="_blank" rel="noopener">Facebook</a></template>
              <template v-if="settings.instagram_url"> &middot; <a :href="settings.instagram_url" target="_blank" rel="noopener">Instagram</a></template>
              <template v-if="settings.linkedin_url"> &middot; <a :href="settings.linkedin_url" target="_blank" rel="noopener">LinkedIn</a></template>
            </li>
            <li v-if="settings.business_hours">{{ settings.business_hours }}</li>
          </ul>
          <form v-if="settings.whatsapp_number" class="fsub" @submit.prevent="join">
            <input v-model="subscribe" type="tel" inputmode="tel" aria-label="WhatsApp number for updates" placeholder="WhatsApp number" />
            <button type="submit">Subscribe</button>
          </form>
          <p v-if="settings.whatsapp_number" style="font-size: 0.78rem; margin: 8px 0 0; opacity: 0.75">{{ note }}</p>
        </div>
      </div>
      <div class="fbot">
        <span>© {{ year }} {{ company }}. All rights reserved.</span>
        <span>Privacy policy · Terms &amp; conditions</span>
      </div>
    </div>
  </footer>
</template>
