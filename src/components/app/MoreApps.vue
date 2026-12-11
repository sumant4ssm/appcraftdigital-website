<script setup lang="ts">
import { computed } from 'vue'
import type { AppEntry } from '../../data/types'
import AppLinks from './AppLinks.vue'
import SectionHead from './SectionHead.vue'

const props = defineProps<{ app: AppEntry; list: AppEntry[] }>()
const others = computed(() => props.list.filter((a) => a.id !== props.app.id))
</script>

<template>
  <section class="section wrap more-apps">
    <SectionHead heading="More from AppCraft Digital" />
    <AppLinks :list="others" />
  </section>
</template>
