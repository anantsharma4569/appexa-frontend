<script setup>
import { reactive, ref } from 'vue'
import { submitLead } from '@/api'

// The two short lead forms in the design. They do not write an Enquiry: they
// open WhatsApp with the message ready, so the sales desk gets it instantly.
const props = defineProps({
  number: { type: String, default: '' },
  requirements: { type: Array, default: () => [] },
  // 'full' is the banner box; 'rate' is the two-field rate-list request.
  variant: { type: String, default: 'full' },
})

const FALLBACK = ['Distributorship / PCD franchise', 'Third-party manufacturing', 'Bulk order', 'Rate list only']
const options = () => (props.requirements.length ? props.requirements : FALLBACK)
const form = reactive({ name: '', firm: '', phone: '', city: '', req: options()[0] })
const errors = reactive({ name: false, phone: false })
const label = ref('')
const idp = props.variant

function message() {
  if (props.variant === 'rate') {
    return [
      'Rate list request — Appexa Pharmaceuticals', '',
      `Name: ${form.name.trim()}`, `Phone: ${form.phone.trim()}`, '',
      'Please send the current product list with MRP.',
    ].join('\n')
  }
  const lines = ['Enquiry — Appexa Pharmaceuticals', '', `Name: ${form.name.trim()}`]
  if (form.firm.trim()) lines.push(`Firm: ${form.firm.trim()}`)
  lines.push(`Phone: ${form.phone.trim()}`, `Requirement: ${form.req}`)
  if (form.city.trim()) lines.push(`City: ${form.city.trim()}`)
  return lines.join('\n')
}

function submit() {
  errors.name = form.name.trim().length < 2
  errors.phone = form.phone.replace(/\D/g, '').length < 10
  if (errors.name || errors.phone) return
  // Recorded for the sales desk even if the visitor never presses send in WhatsApp.
  submitLead
    .submit({
      full_name: form.name,
      phone: form.phone,
      company: form.firm,
      city: form.city,
      requirement: props.variant === 'rate' ? 'Rate list only' : form.req,
    })
    .catch(() => {})
  window.open(`https://wa.me/${props.number}?text=${encodeURIComponent(message())}`, '_blank', 'noopener')
  label.value = 'Opening WhatsApp…'
  setTimeout(() => {
    label.value = ''
    Object.assign(form, { name: '', firm: '', phone: '', city: '', req: options()[0] })
  }, 2200)
}
</script>

<template>
  <form :class="{ rateform: variant === 'rate' }" novalidate @submit.prevent="submit">
    <div :class="{ fieldrow: variant === 'rate' }">
      <div class="field" :class="{ invalid: errors.name }">
        <label :for="`${idp}-name`">Name <span class="req">*</span></label>
        <input :id="`${idp}-name`" v-model="form.name" type="text" autocomplete="name" />
        <span class="err">Please enter your name.</span>
      </div>
      <div v-if="variant === 'full'" class="field">
        <label :for="`${idp}-firm`">Company / firm name</label>
        <input :id="`${idp}-firm`" v-model="form.firm" type="text" autocomplete="organization" />
      </div>
      <div class="field" :class="{ invalid: errors.phone }">
        <label :for="`${idp}-phone`">Phone{{ variant === 'full' ? ' / WhatsApp' : '' }} <span class="req">*</span></label>
        <input
          :id="`${idp}-phone`"
          v-model="form.phone"
          type="tel"
          inputmode="tel"
          autocomplete="tel"
          :placeholder="variant === 'full' ? '10-digit mobile number' : ''"
        />
        <span class="err">Enter a valid 10-digit mobile number.</span>
      </div>
    </div>
    <template v-if="variant === 'full'">
      <div class="field">
        <label :for="`${idp}-city`">City and state</label>
        <input :id="`${idp}-city`" v-model="form.city" type="text" autocomplete="address-level2" />
      </div>
      <div class="field">
        <label :for="`${idp}-req`">Requirement</label>
        <select :id="`${idp}-req`" v-model="form.req">
          <option v-for="item in options()" :key="item">{{ item }}</option>
        </select>
      </div>
    </template>
    <button class="btn btn-primary" type="submit">
      {{ label || (variant === 'full' ? 'Send enquiry on WhatsApp' : 'Request the rate list') }}
    </button>
    <p v-if="variant === 'full'" class="lnote">No spam. Your details go straight to our sales desk.</p>
  </form>
</template>
