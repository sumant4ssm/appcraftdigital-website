<script setup lang="ts">
// The feature list of an app page, working as master's assets/site.js did:
// category filters and a search box; from 900 px up one feature is always
// open beside the list, below that the list is an accordion; the open feature
// is written into the address (#id), and an address with #id opens it.
// Without JavaScript the list is every feature written out in full (the
// page's head script adds the `js` class that collapses it).
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMedia } from '../../composables/useMedia'
import type { Feature, FeatureGroup } from '../../data/types'
import { filterFeatures } from '../../features/filterFeatures'

const props = defineProps<{ groups: FeatureGroup[]; items: Feature[]; appName: string }>()

type Row = { kind: 'label'; key: string; group: string } | { kind: 'feature'; key: string; feature: Feature }

const wide = useMedia('(min-width: 900px)')
const root = ref<HTMLElement>()
const searchBox = ref<HTMLInputElement>()
const ready = ref(false)
const group = ref('all')
const query = ref('')
const openId = ref<string | null>(null)

const result = computed(() => filterFeatures(props.items, { group: group.value, query: query.value }))
const visibleIds = computed(() => new Set(result.value.visible.map((f) => f.id)))
const groupNames = computed(() => new Map(props.groups.map((g) => [g.id, g.name])))

const filters = computed(() => [
  { id: 'all', name: 'All', count: props.items.length },
  ...props.groups.map((g) => ({ id: g.id, name: g.name, count: props.items.filter((f) => f.group === g.id).length })),
])

// Master's order: a heading where a group starts, then that group's features.
const rows = computed(() => {
  const out: Row[] = []
  let current: string | undefined
  for (const feature of props.items) {
    if (feature.group !== current) {
      current = feature.group
      out.push({ kind: 'label', key: `group-${current}`, group: current })
    }
    out.push({ kind: 'feature', key: feature.id, feature })
  }
  return out
})

// Wide screens: the open feature spans every row of the list beside it.
const gridRows = computed(() => Math.max(result.value.visible.length + result.value.groupsShown.length, 1))

function ensureOpen() {
  if (!wide.value) return
  if (openId.value && visibleIds.value.has(openId.value)) return
  openId.value = result.value.visible[0]?.id ?? null
}

watch(result, () => {
  if (openId.value && !visibleIds.value.has(openId.value)) openId.value = null
  ensureOpen()
})
watch(wide, ensureOpen)

const tabFor = (id: string) => document.getElementById(`tab-${id}`)

function onTab(feature: Feature) {
  // Wide screens always show one feature, so a click only ever opens.
  if (!wide.value && openId.value === feature.id) openId.value = null
  else openId.value = feature.id
  if (openId.value === feature.id) history.replaceState(null, '', `#${feature.id}`)
}

function onKey(event: KeyboardEvent, feature: Feature) {
  const visible = result.value.visible
  const i = visible.findIndex((f) => f.id === feature.id)
  const next = { ArrowDown: visible[i + 1], ArrowUp: visible[i - 1], Home: visible[0], End: visible[visible.length - 1] }[
    event.key
  ]
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  if (!next) return
  tabFor(next.id)?.focus()
  if (wide.value) openId.value = next.id
}

function showAll() {
  query.value = ''
  group.value = 'all'
  searchBox.value?.focus()
}

function openFromHash(): boolean {
  let id = ''
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return false
  }
  if (!id || !props.items.some((f) => f.id === id)) return false
  query.value = ''
  group.value = 'all'
  openId.value = id
  void nextTick(() => {
    const tab = tabFor(id)
    if (!tab) return
    // On wide screens show the tools first, then make sure the row is in view.
    if (wide.value) {
      root.value?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
      if (tab.getBoundingClientRect().bottom > window.innerHeight) {
        tab.scrollIntoView?.({ block: 'center', behavior: 'instant' })
      }
    } else {
      tab.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    }
  })
  return true
}

const onHashChange = () => openFromHash()

onMounted(() => {
  ready.value = true
  if (!openFromHash()) ensureOpen()
  window.addEventListener('hashchange', onHashChange)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', onHashChange))
</script>

<template>
  <div ref="root" class="explorer">
    <div class="explorer-tools" :hidden="!ready">
      <div class="filters" role="group" aria-label="Show features by category">
        <button
          v-for="f in filters"
          :key="f.id"
          type="button"
          :data-group="f.id"
          :aria-pressed="group === f.id"
          @click="group = f.id"
        >{{ f.name }} <span>{{ f.count }}</span></button>
      </div>
      <label class="search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref="searchBox"
          v-model="query"
          type="search"
          placeholder="Search features"
          :aria-label="`Search ${appName} features`"
          autocomplete="off"
        />
      </label>
    </div>

    <div class="feature-grid" :style="{ '--rows': gridRows }">
      <template v-for="row in rows" :key="row.key">
        <p v-if="row.kind === 'label'" class="group-label" :data-group="row.group" :hidden="!result.groupsShown.includes(row.group)">
          {{ groupNames.get(row.group) }}
        </p>
        <template v-else>
          <button
            :id="`tab-${row.feature.id}`"
            class="feature-tab"
            type="button"
            :aria-expanded="openId === row.feature.id"
            :aria-controls="row.feature.id"
            :data-group="row.feature.group"
            :hidden="!visibleIds.has(row.feature.id)"
            @click="onTab(row.feature)"
            @keydown="onKey($event, row.feature)"
          >
            <b>{{ row.feature.name }} <span v-for="tag in row.feature.tags" :key="tag" class="tier">{{ tag }}</span></b>
            <small>{{ row.feature.summary }}</small>
          </button>
          <div
            :id="row.feature.id"
            class="feature-panel"
            :class="{ 'is-open': openId === row.feature.id }"
            role="region"
            :aria-labelledby="`tab-${row.feature.id}`"
          >
            <p class="panel-group">{{ groupNames.get(row.feature.group) }}</p>
            <h3>{{ row.feature.name }} <span v-for="tag in row.feature.tags" :key="tag" class="tier">{{ tag }}</span></h3>
            <!-- Our own words, extracted from our own pages (src/content). -->
            <div class="panel-body" v-html="row.feature.detailsHtml" />
          </div>
        </template>
      </template>
    </div>

    <p class="explorer-empty" :hidden="result.visible.length > 0">No features match <q>{{ query.trim() }}</q>. Try another word, or <button type="button" @click="showAll">show all features</button>.</p>
  </div>
</template>

<style>
/* Not scoped: the panels' words come in through v-html, and the no-script
   look depends on the `js` class on <html>. Every rule starts at .explorer. */
.explorer-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 28px;
}

.explorer .filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.explorer .filters button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 14px;
  font-weight: 650;
  cursor: pointer;
}

.explorer .filters button span {
  color: var(--ink-2);
  font-weight: 500;
}

.explorer .filters button:hover {
  border-color: rgba(21, 19, 26, 0.3);
}

.explorer .filters button[aria-pressed='true'] {
  border-color: var(--ink);
  background: var(--ink);
  color: #fff;
}

.explorer .filters button[aria-pressed='true'] span {
  color: rgba(255, 255, 255, 0.72);
}

.explorer .search {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(100%, 320px);
  min-height: 46px;
  padding: 0 18px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--card);
  color: var(--ink-2);
}

.explorer .search:focus-within {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.explorer .search svg {
  flex: none;
  width: 18px;
  height: 18px;
}

.explorer .search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  color: var(--ink);
  font: inherit;
  font-size: 15px;
  outline: none;
}

.explorer .search input::placeholder {
  color: var(--ink-2);
}

.explorer .group-label {
  margin: 0;
  padding: 26px 18px 10px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.explorer .feature-grid > .group-label:first-child {
  padding-top: 0;
}

.explorer .tier {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--tint);
  color: var(--accent);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  vertical-align: 2px;
  white-space: nowrap;
}

/* Without JavaScript: no buttons, every feature written out in full. */
.explorer .feature-tab {
  display: none;
}

.explorer .feature-panel {
  padding: 28px 0;
  border-top: 1px solid var(--line);
}

.explorer .panel-group {
  margin: 0 0 10px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.explorer .feature-panel h3 {
  margin: 0 0 14px;
  font-size: 26px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.explorer .feature-panel h3 .tier {
  vertical-align: 5px;
}

.explorer .panel-body > p {
  max-width: 62ch;
  margin: 10px 0 0;
  color: var(--ink-2);
  font-size: 16px;
  line-height: 1.6;
}

.explorer .panel-body > p:first-child {
  margin-top: 0;
}

.explorer .specs {
  display: grid;
  margin: 20px 0 0;
}

.explorer .specs > div {
  display: grid;
  grid-template-columns: minmax(110px, 0.42fr) minmax(0, 1fr);
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
  font-size: 15px;
}

.explorer .specs dt {
  padding-top: 2px;
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.explorer .specs dd {
  margin: 0;
  color: var(--ink);
}

/* With JavaScript: a list of buttons, and only the open feature's panel. */
html.js .explorer .feature-tab {
  display: block;
  position: relative;
  width: 100%;
  padding: 14px 48px 14px 18px;
  border: 0;
  border-radius: 20px;
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.explorer .feature-tab b {
  display: block;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.explorer .feature-tab small {
  display: block;
  margin-top: 2px;
  color: var(--ink-2);
  font-size: 14px;
  line-height: 1.45;
}

.explorer .feature-tab::after {
  content: '';
  position: absolute;
  top: 50%;
  right: 20px;
  width: 7px;
  height: 7px;
  border-right: 1.5px solid var(--ink-2);
  border-bottom: 1.5px solid var(--ink-2);
  transform: translateY(-70%) rotate(45deg);
  transition: transform 0.2s var(--ease-out);
}

html.js .explorer .feature-tab:hover {
  background: color-mix(in srgb, var(--tint) 55%, transparent);
}

html.js .explorer .feature-tab[aria-expanded='true'] {
  background: var(--tint);
}

html.js .explorer .feature-tab[aria-expanded='true'] b {
  color: var(--accent);
}

html.js .explorer .feature-tab[aria-expanded='true'] .tier {
  background: var(--card);
}

html.js .explorer .feature-tab[aria-expanded='true']::after {
  border-color: var(--accent);
  transform: translateY(-30%) rotate(-135deg);
}

html.js .explorer .feature-panel {
  display: none;
  padding: 6px 18px 24px;
  border-top: 0;
}

html.js .explorer .feature-panel.is-open {
  display: block;
}

html.js .explorer .panel-group,
html.js .explorer .feature-panel h3 {
  display: none;
}

.explorer-empty {
  margin: 0;
  padding: 32px 18px;
  color: var(--ink-2);
}

.explorer-empty button {
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

@media (min-width: 900px) {
  html.js .explorer .feature-grid {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    grid-template-rows: repeat(var(--rows, 1), auto) 1fr;
    column-gap: 40px;
  }

  html.js .explorer .feature-grid > .feature-tab,
  html.js .explorer .feature-grid > .group-label {
    grid-column: 1;
  }

  html.js .explorer .feature-grid > .feature-tab::after,
  html.js .explorer .feature-grid > .feature-tab[aria-expanded='true']::after {
    transform: translateY(-50%) rotate(-45deg);
  }

  html.js .explorer .feature-grid > .feature-panel.is-open {
    position: sticky;
    top: 24px;
    grid-column: 2;
    grid-row: 1 / -1;
    align-self: start;
    padding: 36px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--card);
  }

  html.js .explorer .panel-group,
  html.js .explorer .feature-panel h3 {
    display: block;
  }

  html.js .explorer .feature-panel h3 {
    margin-bottom: 18px;
    font-size: 32px;
  }
}

@media (max-width: 559.98px) {
  .explorer .search {
    width: 100%;
  }

  .explorer .specs > div {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
