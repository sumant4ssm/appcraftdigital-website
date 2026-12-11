<script setup lang="ts">
import { useHoverNone } from '../../composables/useHoverNone'
import { home } from '../../data/home'
import { gridColumns } from '../../data/grid'
import { legalLinks } from '../../data/legal'
import type { AppEntry } from '../../data/types'
import Folder from '../vue-bits/Folder.vue'

const props = defineProps<{ list: AppEntry[] }>()
const hoverNone = useHoverNone()

// The papers in each folder are the app's documents (three for most apps, as
// linked from its page footer on the old site); tapping one opens it.
const papers = (app: AppEntry) => legalLinks(app).map((d) => ({ title: d.title }))
function openDoc(app: AppEntry, index: number) {
  window.location.href = legalLinks(app)[index].href
}
</script>

<template>
  <section id="policies" class="policies wrap" aria-labelledby="policies-heading">
    <div class="panel">
      <div class="text">
        <h2 id="policies-heading">{{ home.policiesHeading }}</h2>
        <p class="ink-2">{{ home.policiesText }}</p>
      </div>
      <ul class="folders" :style="{ '--cols': gridColumns(props.list.length) }">
        <li v-for="app in props.list" :key="app.id">
          <Folder
            :label="app.name"
            :color="app.accent"
            :items="papers(app)"
            :open-on="hoverNone ? 'click' : 'hover'"
            :on-item-click="(_item: unknown, index: number) => openDoc(app, index)"
            :draggable="false"
            :zoom-on-click="false"
            :size="0.8"
            theme="light"
          />
          <a :href="app.policyUrl" :aria-label="`${app.name} privacy policy`">{{ app.name }}</a>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.policies {
  padding-top: 96px;
  padding-bottom: 40px;
}

.panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr);
  gap: 40px;
  align-items: center;
  padding: 56px 48px 48px;
  border-radius: 16px;
  background: var(--card);
  border: 1px solid rgba(21, 19, 26, 0.08);
}

.text {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.text h2 {
  margin: 0;
  font-size: clamp(34px, 4.4vw, 44px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.text p {
  margin: 0;
  font-size: 16px;
  line-height: 1.6;
}

.folders {
  display: grid;
  /* As many as fit, but at most --cols (four apps: two by two). */
  grid-template-columns: repeat(auto-fit, minmax(max(170px, (100% - (var(--cols) - 1) * 16px) / var(--cols)), 1fr));
  gap: 16px;
  margin: 0;
  padding: 48px 0 0;
  list-style: none;
}

.folders li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.folders a {
  font-weight: 600;
  text-align: center;
  text-underline-offset: 3px;
}

@media (max-width: 899.98px) {
  .panel {
    grid-template-columns: 1fr;
    padding: 40px 24px 32px;
  }
}
</style>
