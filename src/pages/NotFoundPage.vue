<script setup lang="ts">
// The 404 page: master's words and links in look C. Built once as 404.html;
// GitHub Pages serves it for every address it doesn't have, and the router's
// catch-all shows this page there too.
import { useHead } from '@unhead/vue'
import AppLinks from '../components/app/AppLinks.vue'
import notFoundContent from '../content/404.json'
import { usePageHead } from '../composables/usePageHead'
import { apps } from '../data/apps'
import { notFound, PORTFOLIO_REDIRECT } from '../data/notFound'

usePageHead(notFoundContent.head)
// First in the head, before anything else loads, as on master.
useHead({ script: [{ innerHTML: PORTFOLIO_REDIRECT, tagPriority: 'critical' }] })
</script>

<template>
  <main id="main" class="notfound wrap">
    <div class="card">
      <h1>{{ notFound.heading }}</h1>
      <p class="ink-2">{{ notFound.text }}</p>
      <div class="cta">
        <a
          v-for="(button, i) in notFound.buttons"
          :key="button.href"
          class="pill"
          :class="i === 0 ? 'pill-ink' : 'pill-line'"
          :href="button.href"
        >{{ button.label }}</a>
      </div>
    </div>
    <AppLinks :list="apps" />
  </main>
</template>

<style scoped>
.notfound {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 48px;
  padding-bottom: 72px;
}

.card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  padding: 64px 56px;
  border-radius: 44px;
  background: var(--card);
  border: 1px solid var(--line);
}

h1 {
  max-width: 14ch;
  margin: 0;
  font-size: clamp(44px, 7vw, 80px);
  line-height: 1;
  font-weight: 800;
  letter-spacing: -0.04em;
}

p {
  max-width: 34rem;
  margin: 0;
  font-size: 18px;
  line-height: 1.6;
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

@media (max-width: 719.98px) {
  .card {
    padding: 40px 24px;
    border-radius: 34px;
  }
}
</style>
