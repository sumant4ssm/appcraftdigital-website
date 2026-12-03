<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteFooter from './components/site/SiteFooter.vue'
import SiteHeader from './components/site/SiteHeader.vue'
import SkipLink from './components/site/SkipLink.vue'
import { apps } from './data/apps'

const route = useRoute()
const current = computed(() => apps.find((a) => route.path.startsWith(`/${a.id}/`)))
// Home on the home page, Apps on an app page, nothing on the 404 page.
const active = computed(() => (current.value ? 'apps' : route.path === '/' ? 'home' : undefined))
</script>

<template>
  <SkipLink />
  <SiteHeader :active="active" />
  <RouterView />
  <SiteFooter :current="current" />
</template>
