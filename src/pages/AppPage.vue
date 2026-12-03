<script setup lang="ts">
// An app page: master's words, sections and order, in look C, on the app's
// own colours.
import { computed } from 'vue'
import AppHero from '../components/app/AppHero.vue'
import Breadcrumbs from '../components/app/Breadcrumbs.vue'
import FaqSection from '../components/app/FaqSection.vue'
import FeatureExplorer from '../components/app/FeatureExplorer.vue'
import MoreApps from '../components/app/MoreApps.vue'
import PrivacySection from '../components/app/PrivacySection.vue'
import SectionHead from '../components/app/SectionHead.vue'
import { usePageHead } from '../composables/usePageHead'
import { appById, apps } from '../data/apps'

const props = defineProps<{ id: string }>()
const found = appById(props.id)
if (!found) throw new Error(`No app with id "${props.id}" in src/data/apps.ts`)
const app = found
const features = computed(() => app.content.features)
usePageHead(app.content.head)
</script>

<template>
  <div class="app-page" :style="{ '--accent': app.accent, '--tint': app.tint }">
    <Breadcrumbs :name="app.name" />
    <main id="main">
      <AppHero :app="app" />
      <section id="features" class="section wrap">
        <SectionHead
          number="01"
          label="Features"
          :note="`${features.items.length} features`"
          :heading="features.heading"
          :intro-html="features.introHtml"
        />
        <FeatureExplorer :groups="features.groups" :items="features.items" :app-name="app.name" />
      </section>
      <PrivacySection :app="app" />
      <FaqSection :app="app" />
      <MoreApps :app="app" :list="apps" />
    </main>
  </div>
</template>

<style scoped>
main :deep(.section) {
  padding-top: 104px;
}

main :deep(.more-apps) {
  padding-bottom: 72px;
}
</style>
