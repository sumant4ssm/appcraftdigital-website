<script setup lang="ts">
import type { AppEntry } from '../../data/types'
import SectionHead from './SectionHead.vue'

defineProps<{ app: AppEntry }>()
</script>

<template>
  <section id="faq" class="section wrap">
    <SectionHead number="03" label="Questions" note="Answers before you install" :heading="app.content.faq.heading" />
    <div class="faq">
      <details v-for="item in app.content.faq.items" :key="item.q">
        <summary>{{ item.q }}</summary>
        <!-- Our own words, extracted from our own pages (src/content). -->
        <div class="answer ink-2" v-html="item.aHtml" />
      </details>
    </div>
  </section>
</template>

<style scoped>
.faq {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

details {
  border-radius: 24px;
  background: var(--card);
  border: 1px solid var(--line);
}

details[open] {
  background: var(--tint);
  border-color: transparent;
}

summary {
  position: relative;
  padding: 22px 64px 22px 26px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
  list-style: none;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

/* A plus that turns into a cross when the answer is open. */
summary::before,
summary::after {
  content: '';
  position: absolute;
  top: 50%;
  right: 28px;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent);
  transition: transform 0.2s var(--ease-out);
}

summary::after {
  transform: rotate(90deg);
}

details[open] summary::before {
  transform: rotate(45deg);
}

details[open] summary::after {
  transform: rotate(135deg);
}

.answer {
  padding: 0 26px 24px;
}

.answer :deep(p) {
  max-width: 70ch;
  margin: 0;
  font-size: 16px;
  line-height: 1.65;
}
</style>
