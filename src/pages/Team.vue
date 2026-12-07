<script setup>
import PageHead from '@/components/PageHead.vue'
import CtaBand from '@/components/CtaBand.vue'
import PersonCard from '@/components/PersonCard.vue'

defineProps({
  content: { type: Object, default: () => ({}) },
  settings: { type: Object, default: () => ({}) },
})
</script>

<template>
  <div>
    <PageHead
      :title="content.content?.team_heading || 'Our team'"
      :lede="content.content?.team_text"
      :image="content.content?.team_image"
      :crumbs="[{ label: 'Our team' }]"
      :pills="[settings.city ? `${settings.city}, UP` : 'Uttar Pradesh', `${(content.team || []).length} departments`]"
    />

    <section>
      <div class="wrap">

        <div v-for="group in content.team || []" :key="group.department" class="dept">
          <div class="dept-head">
            <h3>{{ group.department }}</h3>
            <span>{{ group.members.length }} {{ group.members.length === 1 ? 'person' : 'people' }}</span>
          </div>
          <div class="roster">
            <PersonCard v-for="person in group.members" :key="person.name" :person="person" />
          </div>
        </div>
      </div>
    </section>

    <CtaBand
      heading="Want to join them?"
      text="We hire across production, quality, regulatory and field sales."
      action="See open roles"
      to="/careers"
    />
  </div>
</template>
