<script setup lang="ts">
import { home } from '../../data/home'

// Board C's four tiles: tint, icon colour and icon (24 x 24 paths).
const TILES = [
  { tint: '#fde3ee', ink: '#b01d5a', icon: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><rect x="9.5" y="10.5" width="5" height="4" rx="1"/><path d="M10.5 10.5V9a1.5 1.5 0 0 1 3 0v1.5"/>' },
  { tint: '#ece5ff', ink: '#5a2fd0', icon: '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 12.5-4.3"/><path d="m17 15 5 5"/><path d="m22 15-5 5"/>' },
  { tint: '#ffe7d8', ink: '#ad4306', icon: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.2"/>' },
  { tint: '#e2edff', ink: '#1659c4', icon: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' },
]
</script>

<template>
  <section id="approach" class="principles wrap">
    <h2 class="h2" v-html="home.principlesHeadingHtml" />
    <ul class="tiles">
      <li v-for="(p, i) in home.principles" :key="p.title" class="tile" :style="{ background: TILES[i].tint }">
        <svg
          aria-hidden="true"
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          :stroke="TILES[i].ink"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          v-html="TILES[i].icon"
        />
        <h3>{{ p.title }}</h3>
        <p class="ink-2">{{ p.text }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.principles {
  padding-top: 96px;
  padding-bottom: 40px;
}

.principles h2 {
  max-width: 14ch;
  margin-bottom: 40px;
  --accent: #e0367a;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 32px;
  border-radius: var(--radius-card);
  transition: transform 0.4s var(--ease-spring);
}

.tile:hover {
  transform: rotate(-2deg) scale(1.02);
}

.tile:nth-child(even):hover {
  transform: rotate(2deg) scale(1.02);
}

.tile h3 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.015em;
}

.tile p {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
}

@media (max-width: 1039.98px) {
  .tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 559.98px) {
  .tiles {
    grid-template-columns: 1fr;
  }

  .tile {
    padding: 24px;
  }
}
</style>
