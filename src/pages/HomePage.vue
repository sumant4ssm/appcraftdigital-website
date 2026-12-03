<script setup lang="ts">
import AppsSection from '../components/home/AppsSection.vue'
import ContactSection from '../components/home/ContactSection.vue'
import HeroSection from '../components/home/HeroSection.vue'
import PoliciesSection from '../components/home/PoliciesSection.vue'
import PrinciplesSection from '../components/home/PrinciplesSection.vue'
import homeHead from '../content/home-head.json'
import { usePageHead } from '../composables/usePageHead'
import { apps } from '../data/apps'
import type { AppEntry } from '../data/types'

const props = withDefaults(defineProps<{ list?: AppEntry[] }>(), { list: () => apps })
usePageHead(homeHead)
</script>

<template>
  <main id="main">
    <HeroSection :list="props.list" />
    <AppsSection :list="props.list" />
    <PrinciplesSection />
    <PoliciesSection :list="props.list" />
    <ContactSection />
  </main>
</template>
