<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <div class="wrap crumbs-wrap">
    <nav class="crumbs" aria-label="Breadcrumb">
      <ol>
        <li><a href="/">Home</a></li>
        <li><a href="/#apps">Apps</a></li>
        <li aria-current="page">{{ name }}</li>
      </ol>
    </nav>
  </div>
</template>

<style scoped>
.crumbs-wrap {
  padding-top: 24px;
}

.crumbs ol {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ink-2);
  font-size: 14px;
}

.crumbs li + li::before {
  content: '/';
  margin-right: 8px;
}

.crumbs a {
  color: var(--ink-2);
  text-underline-offset: 3px;
}

.crumbs [aria-current='page'] {
  color: var(--ink);
  font-weight: 650;
}
</style>
