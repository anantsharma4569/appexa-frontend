<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <button class="siderail" type="button" @click="router.push('/#ratelist')">Enquiry / Get rate list</button>
</template>
