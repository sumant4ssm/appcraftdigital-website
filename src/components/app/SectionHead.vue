<script setup lang="ts">
// A section's heading and intro. (The old site's numbered "01 / Features" bars
// were dropped in the 2026-12-11 design pass.)
defineProps<{ heading: string; introHtml?: string }>()
</script>

<template>
  <div class="section-head">
    <h2>{{ heading }}</h2>
    <!-- Our own words, extracted from our own pages (src/content). -->
    <p v-if="introHtml" class="ink-2" v-html="introHtml" />
  </div>
</template>

<style scoped>
.section-head {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 780px;
  margin: 36px 0 40px;
}

.section-head h2 {
  margin: 0;
  font-size: clamp(34px, 4.8vw, 56px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.section-head p {
  margin: 0;
  font-size: 17px;
  line-height: 1.6;
}

.section-head p :deep(a) {
  color: var(--accent);
  font-weight: 600;
  text-underline-offset: 3px;
}
</style>
