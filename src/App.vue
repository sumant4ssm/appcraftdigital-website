<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteFooter from './components/site/SiteFooter.vue'
import SiteHeader from './components/site/SiteHeader.vue'
import SkipLink from './components/site/SkipLink.vue'
import { apps } from './data/apps'

const route = useRoute()
const active = computed(() => (apps.some((a) => route.path.startsWith(`/${a.id}/`)) ? 'apps' : 'home'))
</script>

<template>
  <SkipLink />
  <SiteHeader :active="active" />
  <RouterView />
  <SiteFooter />
</template>
