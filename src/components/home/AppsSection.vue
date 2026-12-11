<script setup lang="ts">
import { computed } from 'vue'
import ChromaGrid from '../vue-bits/ChromaGrid.vue'
import { useHoverNone } from '../../composables/useHoverNone'
import { gridColumns } from '../../data/grid'
import { home } from '../../data/home'
import type { AppEntry } from '../../data/types'

const props = defineProps<{ list: AppEntry[] }>()
const hoverNone = useHoverNone()

const items = computed(() =>
  props.list.map((app) => ({
    image: app.screenshots[0].src,
    alt: app.screenshots[0].alt,
    title: app.name,
    subtitle: app.kind,
    accent: app.accent,
  })),
)
const columns = computed(() => gridColumns(props.list.length))
</script>

<template>
  <section id="apps" class="apps wrap">
    <div class="head">
      <h2 class="h2" v-html="home.appsHeadingHtml(props.list.length)" />
      <p class="ink-2">{{ home.appsLead(props.list.length) }}</p>
    </div>
    <div id="lineup">
      <ChromaGrid
        :items="items"
        :columns="columns"
        :min-card-width="280"
        :gap="20"
        :card-radius="12"
        :grayscale="hoverNone ? 0 : 1"
        theme="light"
        aspect-ratio="auto"
      >
        <template #info="{ index }">
          <div class="card" :style="{ '--accent': props.list[index].accent, '--tint': props.list[index].tint }">
            <div class="card-head">
              <img :src="props.list[index].icon" alt="" width="52" height="52" />
              <div>
                <h3>{{ props.list[index].name }}</h3>
                <span class="kind">{{ props.list[index].kind }}</span>
              </div>
            </div>
            <p class="ink-2">{{ props.list[index].summary }}</p>
            <ul class="chips">
              <li v-for="chip in props.list[index].chips" :key="chip" class="mini">{{ chip }}</li>
            </ul>
            <div class="links">
              <a class="pill pill-ink" :href="props.list[index].playUrl" target="_blank" rel="noopener">{{ home.card.play }}</a>
              <a class="pill explore" :href="`/${props.list[index].id}/`">{{
                home.card.explore(props.list[index].content.features.items.length)
              }}</a>
            </div>
          </div>
        </template>
      </ChromaGrid>
    </div>
    <p class="hint ink-2">{{ home.hoverHint }}</p>
  </section>
</template>

<style scoped>
.apps {
  padding-top: 80px;
  padding-bottom: 40px;
}

.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  flex-wrap: wrap;
  margin-bottom: 44px;
}

.head h2 {
  max-width: 12ch;
  --accent: #7c4dff;
}

.head p {
  margin: 0;
  max-width: 30rem;
  font-size: 17px;
  line-height: 1.6;
}

/* Board C's card top: the phone screen floating on the app's tint. */
#lineup :deep(.chroma-media) {
  height: 300px;
  aspect-ratio: auto;
  background: color-mix(in srgb, var(--chroma-accent) 16%, #fff);
}

#lineup :deep(.chroma-media img) {
  inset: 40px auto auto 50%;
  width: min(250px, 78%);
  height: auto;
  translate: -50% 0;
  border-radius: 8px;
  object-fit: initial;
  box-shadow: 0 24px 50px -20px rgba(0, 0, 0, 0.45);
}

.card {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  padding: 20px 20px 24px;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-head img {
  border-radius: 14px;
}

.card h3 {
  margin: 0;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.kind {
  font-size: 14px;
  font-weight: 600;
  color: var(--accent);
}

.card p {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mini {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  background: var(--tint);
  color: var(--accent);
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: auto;
  padding-top: 8px;
}

.links .pill {
  min-height: 46px;
  padding: 0 20px;
  font-size: 14px;
}

.explore {
  background: var(--tint);
  color: var(--accent);
}

.hint {
  margin: 12px 0 0;
  font-size: 14px;
  text-align: center;
}

@media (hover: none) {
  .hint {
    display: none;
  }
}

@media (max-width: 719.98px) {
  #lineup :deep(.chroma-grid) {
    --chroma-cols: 1 !important;
  }

  #lineup :deep(.chroma-media) {
    height: 240px;
  }
}
</style>
