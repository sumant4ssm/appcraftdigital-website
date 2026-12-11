<script setup lang="ts">
// A card per app, each on the app's own tint, linking to its page: used by
// "More from AppCraft Digital" and the 404 page.
import { gridColumns } from '../../data/grid'
import type { AppEntry } from '../../data/types'

defineProps<{ list: AppEntry[] }>()
</script>

<template>
  <div class="related" :style="{ '--cols': gridColumns(list.length) }">
    <a v-for="app in list" :key="app.id" :href="`/${app.id}/`" :style="{ '--accent': app.accent, '--tint': app.tint }">
      <img :src="app.icon" alt="" width="56" height="56" loading="lazy" />
      <span>
        <b>{{ app.name }}</b>
        <small class="ink-2">{{ app.related }}</small>
      </span>
      <svg class="arrow" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
    </a>
  </div>
</template>

<style scoped>
.related {
  display: grid;
  /* As many as fit, but at most --cols (four apps: two by two). */
  grid-template-columns: repeat(auto-fit, minmax(max(300px, (100% - (var(--cols) - 1) * 16px) / var(--cols)), 1fr));
  gap: 16px;
}

.related a {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  border-radius: 12px;
  background: var(--tint);
  color: var(--ink);
  text-decoration: none;
  transition: transform 0.2s var(--ease-out);
}

.related a:hover {
  transform: translateY(-3px);
}

.related img {
  flex: none;
  border-radius: 16px;
}

.related span {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.related b {
  font-size: 19px;
  font-weight: 700;
}

.related small {
  font-size: 15px;
}

.arrow {
  flex: none;
  color: var(--accent);
}

@media (max-width: 559.98px) {
  .related {
    grid-template-columns: 1fr;
  }
}
</style>
