<script setup lang="ts">
import { computed } from 'vue'
import type { AppEntry } from '../../data/types'
import SectionHead from './SectionHead.vue'

const props = defineProps<{ app: AppEntry; list: AppEntry[] }>()
const others = computed(() => props.list.filter((a) => a.id !== props.app.id))
</script>

<template>
  <section class="section wrap more-apps">
    <SectionHead number="04" label="More apps" note="From AppCraft Digital" heading="More from AppCraft Digital" />
    <div class="related">
      <a
        v-for="other in others"
        :key="other.id"
        :href="`/${other.id}/`"
        :style="{ '--accent': other.accent, '--tint': other.tint }"
      >
        <img :src="other.icon" alt="" width="56" height="56" loading="lazy" />
        <span>
          <b>{{ other.name }}</b>
          <small class="ink-2">{{ other.related }}</small>
        </span>
        <svg class="arrow" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
      </a>
    </div>
  </section>
</template>

<style scoped>
.related {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.related a {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px 24px;
  border-radius: 28px;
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
  font-weight: 750;
}

.related small {
  font-size: 15px;
}

.arrow {
  flex: none;
  color: var(--accent);
}
</style>
