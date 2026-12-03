<script setup lang="ts">
import type { AppEntry } from '../../data/types'
import SectionHead from './SectionHead.vue'

defineProps<{ app: AppEntry }>()
</script>

<template>
  <section id="privacy" class="section wrap">
    <SectionHead
      number="02"
      label="Privacy"
      note="Ads · Analytics · Permissions"
      :heading="app.content.privacy.heading"
      :intro-html="app.content.privacy.introHtml"
    />
    <dl class="privacy-list">
      <div v-for="row in app.content.privacy.rows" :key="row.term">
        <dt>{{ row.term }}</dt>
        <!-- Our own words, extracted from our own pages (src/content). -->
        <dd class="ink-2" v-html="row.html" />
      </div>
    </dl>
  </section>
</template>

<style scoped>
.privacy-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
}

.privacy-list div {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 28px;
  border-radius: 28px;
  background: var(--card);
  border: 1px solid var(--line);
}

.privacy-list dt {
  font-size: 19px;
  font-weight: 750;
  letter-spacing: -0.01em;
}

.privacy-list dd {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.6;
}

.privacy-list dd :deep(a) {
  color: var(--accent);
  font-weight: 650;
}

@media (max-width: 819.98px) {
  .privacy-list {
    grid-template-columns: 1fr;
  }

  .privacy-list div {
    padding: 22px;
  }
}
</style>
