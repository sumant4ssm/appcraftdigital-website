<script setup lang="ts">
import StarBorder from '../vue-bits/StarBorder.vue'
import { home } from '../../data/home'

const idea = home.contact.idea
const touch = home.contact.touch
</script>

<template>
  <section id="contact" class="contact wrap">
    <div class="card">
      <div class="half">
        <h2>{{ idea.heading }}</h2>
        <p>{{ idea.text }}</p>
        <StarBorder
          as="a"
          :href="`mailto:${touch.email}?subject=App%20idea`"
          theme="dark"
          color="#ff7fb0"
          :radius="999"
          :duration="4.5"
          background-color="#ffffff"
          text-color="#15131a"
          class-name="idea-button"
        >
          {{ idea.button }}
        </StarBorder>
      </div>
      <div class="half touch">
        <h2>{{ touch.heading }}</h2>
        <p>{{ touch.text }}</p>
        <a class="pill email-us" :href="`mailto:${touch.email}`">{{ touch.button }}</a>
        <span class="address">{{ touch.email }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact {
  padding-top: 96px;
  padding-bottom: 72px;
}

.card {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 56px;
  padding: 64px 56px;
  overflow: hidden;
  border-radius: 44px;
  background: var(--ink);
  color: #fff;
}

.half {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.touch {
  padding-left: 56px;
  border-left: 1px solid rgba(255, 255, 255, 0.16);
}

h2 {
  margin: 0;
  font-size: clamp(34px, 4.6vw, 48px);
  line-height: 1.02;
  font-weight: 800;
  letter-spacing: -0.03em;
}

p {
  margin: 0;
  max-width: 26rem;
  font-size: 17px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.78);
}

.half :deep(.idea-button) {
  min-height: 54px;
  padding: 0 28px;
  font-weight: 700;
  font-size: 15px;
}

.email-us {
  background: #fff;
  color: var(--ink);
}

.address {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.78);
}

@media (max-width: 819.98px) {
  .card {
    grid-template-columns: 1fr;
    gap: 40px;
    padding: 44px 28px;
    border-radius: 34px;
  }

  .touch {
    padding-left: 0;
    padding-top: 40px;
    border-left: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.16);
  }
}
</style>
