<script setup lang="ts">
import { ref } from 'vue'
import GooeyNav from '../vue-bits/GooeyNav.vue'
import { apps } from '../../data/apps'

// The page the menu marks as current; none on a page outside the menu (404).
const props = defineProps<{ active?: 'home' | 'apps' }>()
const ACTIVE_INDEX = { home: 0, apps: 1 } as const

const MENU = [
  { label: 'Home', href: '/' },
  { label: 'Apps', href: '/#apps' },
  { label: 'Principles', href: '/#approach' },
  { label: 'Contact', href: '/#contact' },
]
const colors = apps.map((a) => a.accent)
const open = ref(false)
</script>

<template>
  <header class="site-header wrap">
    <a class="brand" href="/">
      <img src="/assets/brand/appcraft-digital-icon.png" alt="" width="40" height="40" />
      <span>AppCraft Digital</span>
    </a>

    <GooeyNav
      class="menu-wide"
      aria-label="Main"
      :items="MENU"
      :active-index="props.active ? ACTIVE_INDEX[props.active] : -1"
      theme="light"
      :colors="colors"
    />
    <a class="pill pill-ink contact-pill" href="/#contact">Contact</a>

    <button
      class="menu-button pill pill-line"
      type="button"
      :aria-expanded="open ? 'true' : 'false'"
      aria-controls="site-menu"
      @click="open = !open"
    >
      Menu
    </button>
    <nav id="site-menu" class="menu-narrow" aria-label="Main" :hidden="!open" @keydown.esc="open = false">
      <ul>
        <li v-for="item in MENU" :key="item.href">
          <a :href="item.href" @click="open = false">{{ item.label }}</a>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-top: 24px;
  padding-bottom: 24px;
  /* GooeyNav's canvas reaches 72 px past the menu for its drops; when the
     menu sits near the screen's edge (720-1250 px) that widened the page.
     Clip sideways only: the drops still rise above and below the menu. */
  overflow-x: clip;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
  text-decoration: none;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.brand img {
  border-radius: 12px;
}

.contact-pill {
  min-height: 48px;
}

.menu-button,
.menu-narrow {
  display: none;
}

/* Brand, menu and Contact button need about 770 px; below that the button
   would wrap to a second line. The menu has its own Contact link. */
@media (max-width: 819.98px) {
  .contact-pill {
    display: none;
  }
}

@media (max-width: 719.98px) {
  .menu-wide,
  .contact-pill {
    display: none;
  }

  .menu-button {
    display: inline-flex;
    min-height: 44px;
    padding: 0 20px;
  }

  .menu-narrow:not([hidden]) {
    display: block;
    flex-basis: 100%;
  }

  .menu-narrow ul {
    margin: 0;
    padding: 8px;
    list-style: none;
    border-radius: 24px;
    background: var(--card);
    border: 1px solid var(--line);
  }

  .menu-narrow a {
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 16px;
    border-radius: 16px;
    font-weight: 650;
    text-decoration: none;
  }

  .menu-narrow a:hover {
    background: var(--bg);
  }
}
</style>
