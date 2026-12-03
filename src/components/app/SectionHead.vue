<script setup lang="ts">
// A section's numbered bar ("01 / Features", with a note on the right, as
// master's app pages had it), then its heading and intro.
defineProps<{ number: string; label: string; note: string; heading: string; introHtml?: string }>()
</script>

<template>
  <div class="section-bar ink-2">
    <p>{{ number }} / <b>{{ label }}</b></p>
    <p>{{ note }}</p>
  </div>
  <div class="section-head">
    <h2>{{ heading }}</h2>
    <!-- Our own words, extracted from our own pages (src/content). -->
    <p v-if="introHtml" class="ink-2" v-html="introHtml" />
  </div>
</template>

<style scoped>
.section-bar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-top: 14px;
  border-top: 2px solid var(--ink);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.section-bar p {
  margin: 0;
}

.section-bar b {
  color: var(--ink);
  font-weight: 750;
}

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
  font-weight: 800;
  letter-spacing: -0.035em;
}

.section-head p {
  margin: 0;
  font-size: 17px;
  line-height: 1.6;
}

.section-head p :deep(a) {
  color: var(--accent);
  font-weight: 650;
  text-underline-offset: 3px;
}

@media (max-width: 559.98px) {
  .section-bar {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
