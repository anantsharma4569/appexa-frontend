<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { fileUrl } from '@/api'
import LeadForm from '@/components/LeadForm.vue'
import PackArt from '@/components/PackArt.vue'

// Every word, number and image on this page comes from the backend (Website
// Content and the lists under it), so it is edited from the desk.
const props = defineProps({
  content: { type: Object, default: () => ({}) },
  settings: { type: Object, default: () => ({}) },
})

const copy = computed(() => props.content.content || {})
const categories = computed(() => props.content.categories || [])
const products = computed(() => props.content.products || [])
const whatsapp = computed(() => props.settings.whatsapp_number || '')
const requirements = computed(() => (copy.value.lead_requirements || '').split('\n').filter(Boolean))

const bannerLink = computed(
  () =>
    `https://wa.me/${whatsapp.value}?text=${encodeURIComponent(
      'Hello Appexa Pharmaceuticals. I am interested in a PCD franchise. My district is ____.',
    )}`,
)

/** One card per presentation (Ampoules, Liquid vials…), pictured by its first product. */
const presentations = computed(() => {
  const groups = new Map()
  for (const product of products.value) {
    if (!product.dosage_form) continue
    const group = groups.get(product.dosage_form) || { name: product.dosage_form, count: 0, sample: product }
    group.count += 1
    if (!group.sample.image && product.image) group.sample = product
    groups.set(product.dosage_form, group)
  }
  return [...groups.values()]
})
const slugFor = (name) => categories.value.find((c) => c.name === name)?.slug || ''

/** The catalogue photo strip: the first six products that have a pack photo. */
const strip = computed(() => products.value.filter((p) => p.image).slice(0, 6))

const regions = (kind) => (props.content.regions || []).filter((r) => r.kind === kind)

// Partner cards take a colour set and an icon by name.
const COLOURS = {
  Teal: ['#00A896', '#D6F5F0', '#00655A'],
  Blue: ['#2563EB', '#E0EAFD', '#1D4ED8'],
  Cyan: ['#0891B2', '#DEF3F8', '#0E7490'],
  Violet: ['#7C3AED', '#EDE6FD', '#6D28D9'],
  Green: ['#059669', '#DCF5EA', '#047857'],
  Amber: ['#D97706', '#FCEEDA', '#B45309'],
}
const ICONS = {
  Truck: 'M3 7h11v9H3z M14 10h4l3 3v3h-7z',
  Hospital: 'M4 21V8l8-5 8 5v13 M12 9v6M9 12h6 M3 21h18',
  Store: 'M3 9l1.5-5h15L21 9 M4 9h16v12H4z M9 21v-6h6v6',
  Shield: 'M12 3l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V6z M12 9v6M9 12h6',
  Tag: 'M3 11l8-8h7a3 3 0 0 1 3 3v7l-8 8z',
  Document: 'M7 3h10l3 4v14H4V7z M8 11h8M8 15h8M8 19h5',
}
const partnerStyle = (p) => {
  const [c, s, k] = COLOURS[p.colour] || COLOURS.Teal
  return `--pc: ${c}; --pc-soft: ${s}; --pc-ink: ${k}`
}

const address = computed(() =>
  [props.settings.address, props.settings.city, props.settings.state, props.settings.pincode].filter(Boolean).join(', '),
)
// The note ends the paragraph after the first colon, so the lead-in reads bold.
const lead = (text = '') => {
  const at = text.indexOf(':')
  return at > 0 && at < 60 ? [text.slice(0, at + 1), text.slice(at + 1)] : ['', text]
}
</script>

<template>
  <div>
    <h1 class="sr-only">{{ settings.company_name }}</h1>

    <div class="banner">
      <img v-if="copy.banner_image" class="banner-img" :src="fileUrl(copy.banner_image)" width="1600" height="900"
           fetchpriority="high" decoding="async" alt="" />
      <div class="wrap banner-inner">
        <div class="banner-grid">
          <div class="banner-copy">
            <span class="hero-eyebrow">{{ copy.banner_eyebrow }}</span>
            <h1>{{ copy.banner_heading }}</h1>
            <p class="lede">{{ copy.banner_text }}</p>
            <div class="hero-cta">
              <a v-if="whatsapp && copy.banner_primary_label" class="btn btn-primary" :href="bannerLink"
                 target="_blank" rel="noopener">{{ copy.banner_primary_label }}</a>
              <RouterLink v-if="copy.banner_secondary_label" class="btn btn-ghost" to="/products">
                {{ copy.banner_secondary_label }}
              </RouterLink>
            </div>
          </div>

          <aside v-if="whatsapp" class="leadbox">
            <h2>{{ copy.lead_title }}</h2>
            <p class="ls">{{ copy.lead_subtitle }}</p>
            <LeadForm variant="full" :number="whatsapp" :requirements="requirements" />
          </aside>
        </div>
      </div>
    </div>

    <div class="hero">
      <div class="wrap">
        <dl v-if="(content.proof_items || []).length" class="proofstrip">
          <div v-for="item in content.proof_items" :key="item.label">
            <dt>{{ item.label }}</dt><dd :class="{ num: /\d{4}/.test(item.value) }">{{ item.value }}</dd>
          </div>
        </dl>
        <div class="rangebar">
          <RouterLink v-for="category in categories.slice(0, 4)" :key="category.name"
                      :to="{ path: '/products', query: { category: category.name } }">
            {{ category.category_name }}
          </RouterLink>
        </div>
      </div>
    </div>

    <div v-if="(content.value_points || []).length" class="vbanner">
      <div class="wrap">
        <h2 v-reveal>{{ copy.value_heading }}</h2>
        <p v-reveal class="vsub">{{ copy.value_text }}</p>
        <div class="vpoints">
          <div v-for="point in content.value_points" :key="point.title" v-reveal class="vpoint">
            <h3>{{ point.title }}</h3><p>{{ point.text }}</p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="(content.trust_items || []).length" class="trust">
      <div class="wrap">
        <div v-for="item in content.trust_items" :key="item.label" v-reveal class="t">
          <span v-if="item.count_from" class="n"
                :data-count="item.count_from === 'Products' ? products.length : categories.length">0</span>
          <span v-else class="n">{{ item.value }}</span>
          <span class="k">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <section v-if="presentations.length">
      <div class="wrap">
        <div v-reveal class="sec-head">
          <h2>{{ copy.browse_heading }}</h2>
          <p>{{ copy.browse_text }}</p>
        </div>
        <div class="catcards">
          <RouterLink v-for="item in presentations" :key="item.name" v-reveal class="catcard"
                      :to="{ path: '/products', query: { form: item.name } }">
            <span class="cv">
              <PackArt :slug="slugFor(item.sample.category)" :brand="item.sample.brand" :image="fileUrl(item.sample.image)" />
            </span>
            <span class="cb"><h3>{{ item.name }}</h3><span class="cc">{{ item.count }} formulations</span></span>
          </RouterLink>
        </div>
      </div>
    </section>

    <section v-if="whatsapp" id="ratelist" style="padding-top: 0">
      <div class="wrap">
        <div v-reveal class="ratebar">
          <div>
            <h2>{{ copy.rate_heading }}</h2>
            <p>{{ copy.rate_text }}</p>
          </div>
          <LeadForm variant="rate" :number="whatsapp" />
        </div>
      </div>
    </section>

    <section v-if="strip.length" style="padding-top: 0; padding-bottom: clamp(24px, 4vw, 48px)">
      <div class="wrap">
        <div v-reveal class="sec-head">
          <h2>{{ copy.strip_heading }}</h2>
          <p>{{ copy.strip_text }}</p>
        </div>
        <div class="strip">
          <figure v-for="product in strip" :key="product.name">
            <RouterLink :to="{ name: 'product', params: { brand: product.name } }">
              <img :src="fileUrl(product.image)" width="800" height="600" loading="lazy" decoding="async"
                   :alt="`${product.brand} – Appexa Pharmaceuticals`" />
            </RouterLink>
            <figcaption>{{ product.brand }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section v-if="(content.steps || []).length">
      <div class="wrap">
        <div class="sec-head">
          <h2>{{ copy.steps_heading }}</h2>
          <p>{{ copy.steps_text }}</p>
        </div>
        <ol class="steps">
          <li v-for="(step, i) in content.steps" :key="step.title">
            <span class="sn">{{ String(i + 1).padStart(2, '0') }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <hr class="rule" />

    <div v-if="regions('Domestic').length || regions('Export').length" class="reachband">
      <div class="wrap" style="padding-top: clamp(40px, 6vw, 80px); padding-bottom: clamp(40px, 6vw, 80px)">
        <div class="sec-head">
          <div><span class="eyebrow">{{ copy.reach_eyebrow }}</span><h2>{{ copy.reach_heading }}</h2></div>
          <p>{{ copy.reach_text }}</p>
        </div>
        <div class="reachpair">
          <div v-if="regions('Domestic').length" class="reach"
               style="--rc: #00a896; --rc-soft: #d6f5f0; --rc-ink: #00655a; --rc-line: #9fe3d9">
            <span class="ric" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></svg></span>
            <span class="rlabel">DOMESTIC</span>
            <h3>{{ copy.domestic_heading }}</h3>
            <p>{{ copy.domestic_text }}</p>
            <div class="chips"><span v-for="r in regions('Domestic')" :key="r.region_name" class="chip">{{ r.region_name }}</span></div>
          </div>
          <div v-if="regions('Export').length" class="reach"
               style="--rc: #2563eb; --rc-soft: #e3ebfd; --rc-ink: #1d4ed8; --rc-line: #b6c9f7">
            <span class="ric" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18" /></svg></span>
            <span class="rlabel">EXPORT</span>
            <h3>{{ copy.export_heading }}</h3>
            <p>{{ copy.export_text }}</p>
            <div class="chips"><span v-for="r in regions('Export')" :key="r.region_name" class="chip">{{ r.region_name }}</span></div>
          </div>
        </div>
        <p v-if="copy.export_docs" class="docline"><b>{{ lead(copy.export_docs)[0] }}</b>{{ lead(copy.export_docs)[1] }}</p>
      </div>
    </div>

    <section v-if="(content.institutions || []).length">
      <div class="wrap">
        <div class="sec-head">
          <h2>{{ copy.forces_heading }}</h2>
          <p>{{ copy.forces_text }}</p>
        </div>
        <div class="rows">
          <div v-for="item in content.institutions" :key="item.title" class="row"><h3>{{ item.title }}</h3><p>{{ item.text }}</p></div>
        </div>
        <p v-if="copy.forces_note" class="docline"><b>{{ lead(copy.forces_note)[0] }}</b>{{ lead(copy.forces_note)[1] }}</p>
      </div>
    </section>

    <section v-if="(content.certificates || []).length">
      <div class="wrap">
        <div class="sec-head">
          <h2>{{ copy.certs_heading }}</h2>
          <p>{{ copy.certs_text }}</p>
        </div>
        <div class="certgrid">
          <article v-for="cert in content.certificates" :key="cert.name" v-reveal class="cert">
            <div v-if="cert.image" class="cert-sheet">
              <img :src="fileUrl(cert.image)" :alt="`${cert.certificate_name} certificate`" loading="lazy" />
            </div>
            <div class="cert-body">
              <h3>{{ cert.certificate_name }}</h3>
              <p class="ci">{{ cert.issuer }}</p>
              <dl>
                <div><dt>Scope</dt><dd>{{ cert.scope }}</dd></div>
                <div><dt>Certificate no.</dt><dd>{{ cert.certificate_no }}</dd></div>
                <div><dt>Validity</dt><dd>{{ cert.valid_until }}</dd></div>
              </dl>
            </div>
          </article>
        </div>
      </div>
    </section>

    <hr class="rule" />

    <section v-if="(content.testimonials || []).length">
      <div class="wrap">
        <div class="sec-head"><h2>What our partners say</h2></div>
        <div class="quotes">
          <blockquote v-for="item in content.testimonials" :key="item.name" class="quote">
            <p>{{ item.quote }}</p>
            <footer><b>{{ item.author }}</b>{{ item.author_role }}</footer>
          </blockquote>
        </div>
      </div>
    </section>

    <section v-if="copy.plant_heading" id="gallery">
      <div class="wrap">
        <div v-reveal class="sec-head">
          <h2>{{ copy.plant_heading }}</h2>
          <p>{{ copy.plant_text }}</p>
        </div>
        <div class="plant">
          <div v-if="copy.plant_image" v-reveal class="plant-media">
            <img :src="fileUrl(copy.plant_image)" width="1600" height="900" loading="lazy" decoding="async" alt="" />
          </div>
          <div v-reveal>
            <h3 style="font-size: 1.25rem">{{ copy.plant_subheading }}</h3>
            <p style="color: var(--mute); font-size: 0.9375rem; margin-top: 8px">{{ address }}</p>
            <ul>
              <li v-for="item in content.highlights || []" :key="item.text">{{ item.text }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <div v-if="(content.partners || []).length" class="supplyband">
      <div class="wrap" style="padding-top: clamp(40px, 6vw, 80px); padding-bottom: clamp(40px, 6vw, 80px)">
        <div v-reveal class="sec-head">
          <h2>{{ copy.partners_heading }}</h2>
          <p>{{ copy.partners_text }}</p>
        </div>
        <div class="partners">
          <article v-for="partner in content.partners" :key="partner.title" v-reveal class="pt" :style="partnerStyle(partner)">
            <span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path :d="ICONS[partner.icon] || ICONS.Truck" /></svg></span>
            <h3>{{ partner.title }}</h3>
            <p>{{ partner.text }}</p>
            <span v-if="partner.tag" class="cnt">{{ partner.tag }}</span>
          </article>
        </div>
      </div>
    </div>

    <section v-if="(content.articles || []).length" style="padding-top: 0">
      <div class="wrap">
        <div v-reveal class="sec-head">
          <h2>{{ copy.articles_heading }}</h2>
          <p>{{ copy.articles_text }}</p>
        </div>
        <div class="posts">
          <article v-for="post in content.articles" :key="post.title" v-reveal class="post">
            <span class="tag">{{ post.tag }}</span>
            <h3>{{ post.title }}</h3>
            <p>{{ post.summary }}</p>
            <span class="meta">{{ post.meta }}</span>
          </article>
        </div>
      </div>
    </section>

    <section v-if="(content.faqs || []).length">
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
