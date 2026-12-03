<script setup lang="ts">
import { computed } from 'vue'
import type { AppEntry } from '../../data/types'
import BounceCards from '../vue-bits/BounceCards.vue'

const props = defineProps<{ app: AppEntry }>()
const hero = computed(() => props.app.content.hero)
const featureCount = computed(() => props.app.content.features.items.length)

// The app's two screenshots, fanned; smaller below 900 px.
const WIDE = ['translate(-84px, 16px) rotate(-7deg)', 'translate(84px, 0px) rotate(6deg)']
const SMALL = ['translate(-58px, 12px) rotate(-7deg)', 'translate(58px, 0px) rotate(6deg)']
</script>

<template>
  <section class="app-hero wrap">
    <div class="hero-card">
      <div class="hero-text">
        <img class="hero-icon" :src="app.icon" :alt="`${app.name} icon`" width="96" height="96" />
        <p class="chip status"><span class="dot" aria-hidden="true" />{{ hero.status }}</p>
        <!-- Our own words, extracted from our own pages (src/content). -->
        <h1 v-html="hero.nameHtml" />
        <p class="tagline ink-2">{{ hero.tagline }}</p>
        <div class="cta">
          <a class="pill pill-ink" :href="app.playUrl" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4.6 2.2a1.4 1.4 0 0 0-.6 1.2v17.2c0 .5.2.9.6 1.2l9.8-9.8-9.8-9.8Zm11 8.6 2.7-2.7L6.5 1.6l9.1 9.2Zm0 2.4-9.1 9.2 11.8-6.5-2.7-2.7Zm4.6-2.5-2.6-1.4-3 3 3 3 2.6-1.4c.9-.5.9-1.7 0-3.2Z" /></svg>
            Get it on Google Play
          </a>
          <a class="pill pill-line" href="#features">Explore all {{ featureCount }} features</a>
        </div>
      </div>
      <div class="shots">
        <BounceCards
          class="shots-wide"
          :images="app.screenshots"
          :transform-styles="WIDE.slice(0, app.screenshots.length)"
          :container-width="460"
          :container-height="520"
          :card-size="210"
          :push-distance="60"
          :hover-scale="1.06"
          :border-width="8"
          :radius="30"
          :animation-delay="0.2"
        />
        <BounceCards
          class="shots-small"
          :images="app.screenshots"
          :transform-styles="SMALL.slice(0, app.screenshots.length)"
          :container-width="320"
          :container-height="360"
          :card-size="140"
          :push-distance="40"
          :hover-scale="1.04"
          :border-width="6"
          :radius="22"
          :animation-delay="0.2"
        />
      </div>
      <dl class="facts">
        <div v-for="fact in hero.facts" :key="fact.term">
          <dt>{{ fact.term }}</dt>
          <dd>{{ fact.value }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.app-hero {
  padding-top: 20px;
}

.hero-card {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 24px 40px;
  padding: 56px;
  border-radius: 44px;
  background: var(--tint);
}

.hero-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
}

.hero-icon {
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(21, 19, 26, 0.12);
}

.status {
  margin: 0;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #1f9d55;
}

h1 {
  margin: 0;
  font-size: clamp(48px, 7vw, 84px);
  line-height: 0.98;
  font-weight: 800;
  letter-spacing: -0.04em;
}

h1 :deep(em) {
  font-style: normal;
  color: var(--accent);
}

.tagline {
  max-width: 34rem;
  margin: 0;
  font-size: 18px;
  line-height: 1.6;
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}

.cta .pill-line {
  background: var(--card);
  border-color: var(--card);
}

.shots {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-x: clip;
}

/* The screenshots are tall phone screens, not squares. */
.shots :deep(.bounce-cards__card) {
  aspect-ratio: 9 / 20;
}

.shots :deep(.bounce-cards__card img) {
  border-radius: calc(var(--bounce-cards-radius) - var(--bounce-cards-border));
}

.shots-small {
  display: none;
}

.facts {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin: 8px 0 0;
}

.facts div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 20px;
  border-radius: 22px;
  background: var(--card);
}

.facts dt {
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.facts dd {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}

@media (max-width: 899.98px) {
  .hero-card {
    grid-template-columns: 1fr;
    padding: 36px 24px 24px;
    border-radius: 34px;
  }

  .shots-wide {
    display: none;
  }

  .shots-small {
    display: block;
  }
}
</style>
