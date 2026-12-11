<script setup lang="ts">
import { computed } from 'vue'
import BounceCards from '../vue-bits/BounceCards.vue'
import GradientText from '../vue-bits/GradientText.vue'
import { heroShots, home } from '../../data/home'
import type { AppEntry } from '../../data/types'

const props = defineProps<{ list: AppEntry[] }>()

// Board C's fan of five on wide screens; three, smaller, below 1080 px. Each
// fan has a fixed size: the five tilted phones span about 1062 px and the
// three about 364 px, so the wide fan starts where 1062 px fit the screen.
const WIDE = ['translate(-380px, 70px) rotate(-12deg)', 'translate(-190px, 26px) rotate(-6deg)', 'translate(0px, 0px) rotate(0deg)', 'translate(190px, 26px) rotate(6deg)', 'translate(380px, 70px) rotate(12deg)']
const SMALL = ['translate(-96px, 22px) rotate(-8deg)', 'translate(0px, 0px) rotate(0deg)', 'translate(96px, 22px) rotate(8deg)']
const wideShots = computed(() => heroShots(props.list, 5))
const smallShots = computed(() => heroShots(props.list, 3))
const colors = computed(() => [...props.list.map((a) => a.accent), props.list[0]?.accent ?? '#15131a'])
</script>

<template>
  <section id="top" class="hero wrap">
    <p class="kicker ink-2">{{ home.chip(props.list.length) }}</p>
    <h1>
      <GradientText :colors="colors" :animation-speed="8" :yoyo="false"
        ><template v-for="(line, i) in home.titleLines" :key="line"><br v-if="i" />{{ line }}</template></GradientText
      >
    </h1>
    <p class="lead ink-2">{{ home.lead }}</p>
    <div class="buttons">
      <a class="pill pill-ink" href="#apps"
        >{{ home.heroButtons.apps }}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></svg>
      </a>
      <a class="pill pill-line" href="#contact">{{ home.heroButtons.contact }}</a>
    </div>
    <p class="facts ink-2">
      <span v-for="fact in home.heroChips" :key="fact">{{ fact }}</span>
    </p>
    <div class="cards">
      <BounceCards
        class="cards-wide"
        :images="wideShots"
        :transform-styles="WIDE.slice(0, wideShots.length)"
        :container-width="1000"
        :container-height="600"
        :card-size="210"
        :push-distance="70"
        :hover-scale="1.08"
        :border-width="8"
        :radius="30"
        :animation-delay="0.2"
      />
      <BounceCards
        class="cards-small"
        :images="smallShots"
        :transform-styles="SMALL.slice(0, smallShots.length)"
        :container-width="320"
        :container-height="360"
        :card-size="132"
        :push-distance="40"
        :hover-scale="1.06"
        :border-width="6"
        :radius="22"
        :animation-delay="0.2"
      />
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding-top: 32px;
  text-align: center;
}

h1 {
  margin: 0;
  font-size: clamp(40px, 5.6vw, 72px);
  line-height: 1.04;
  font-weight: 700;
  letter-spacing: -0.045em;
}

.lead {
  margin: 0;
  max-width: 40rem;
  font-size: clamp(17px, 2.2vw, 19px);
  line-height: 1.6;
}

.buttons,
.facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

/* One quiet line, "·" between the facts; stacked on phones. */
.facts {
  gap: 0;
  margin: 0;
  font-size: 14px;
}

.facts span + span::before {
  content: '·' / '';
  margin: 0 8px;
}

@media (max-width: 559.98px) {
  .facts {
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .facts span + span::before {
    content: none;
  }
}

/* Clip at the screen's edges, not the page margin: the outer phones then
   show whole wherever the fan fits the screen (from 360 px for three, from
   1080 px for five), and a tap that spreads them runs off the screen's edge
   instead of being cut flat 20-32 px in. */
.cards {
  display: flex;
  justify-content: center;
  align-self: stretch;
  margin-top: 8px;
  margin-inline: calc(-1 * var(--gutter));
  overflow-x: clip;
}

/* The screenshots are tall phone screens, not squares. */
.cards :deep(.bounce-cards__card) {
  aspect-ratio: 9 / 20;
}

.cards :deep(.bounce-cards__card img) {
  border-radius: calc(var(--bounce-cards-radius) - var(--bounce-cards-border));
}

.cards-small {
  display: none;
}

@media (max-width: 1079.98px) {
  .cards-wide {
    display: none;
  }

  .cards-small {
    display: block;
  }
}
</style>
