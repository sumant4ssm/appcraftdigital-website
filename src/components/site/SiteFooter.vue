<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { apps } from '../../data/apps'
import { EMAIL } from '../../data/home'
import { legalLinks } from '../../data/legal'
import type { AppEntry } from '../../data/types'

// `current`: the app whose page this is; its own documents get a column, as
// master's app pages had.
const props = withDefaults(defineProps<{ list?: AppEntry[]; current?: AppEntry }>(), { list: () => apps, current: undefined })

// The year the site was built, then today's year once the page runs.
const year = ref<number>(__BUILD_YEAR__)
onMounted(() => {
  year.value = new Date().getFullYear()
})
</script>

<template>
  <footer class="site-footer wrap">
    <div class="foot-grid" :style="{ '--foot-cols': props.current ? 3 : 2 }">
      <div class="foot-brand">
        <span class="brand">
          <img src="/assets/brand/appcraft-digital-icon.png" alt="" width="34" height="34" />
          <span>AppCraft Digital</span>
        </span>
        <p class="ink-2">An independent studio making focused Android utilities for privacy and control.</p>
        <a class="email" :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>
      </div>
      <div class="foot-col">
        <h2 class="ink-2">Apps</h2>
        <a v-for="app in props.list" :key="app.id" :href="`/${app.id}/`">{{ app.name }}</a>
      </div>
      <div class="foot-col">
        <h2 class="ink-2">Privacy policies</h2>
        <a v-for="app in props.list" :key="app.id" :href="app.policyUrl">{{ app.name }}</a>
      </div>
      <div v-if="props.current" class="foot-col foot-app">
        <h2 class="ink-2">{{ props.current.name }}</h2>
        <a v-for="doc in legalLinks(props.current)" :key="doc.href" :href="doc.href">{{ doc.title }}</a>
      </div>
    </div>
    <div class="foot-bottom ink-2">
      <span>© <span id="year">{{ year }}</span> AppCraft Digital</span>
      <span>This website uses no cookies and no analytics.</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding-bottom: 40px;
}

.foot-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(var(--foot-cols, 2), minmax(0, 1fr));
  gap: 40px;
  padding: 40px 0;
  border-top: 2px solid var(--ink);
}

.foot-brand,
.foot-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 19px;
  font-weight: 800;
}

.brand img {
  border-radius: 10px;
}

.foot-brand p {
  margin: 0;
  font-size: 15px;
  max-width: 26rem;
}

.email {
  color: #5a2fd0;
  font-size: 15px;
  font-weight: 650;
}

.foot-col h2 {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.foot-col a {
  font-size: 15px;
  text-decoration: none;
}

.foot-col a:hover {
  text-decoration: underline;
}

.foot-bottom {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 14px;
}

@media (max-width: 719.98px) {
  .foot-grid {
    grid-template-columns: 1fr 1fr;
  }

  .foot-brand {
    grid-column: 1 / -1;
  }
}
</style>
