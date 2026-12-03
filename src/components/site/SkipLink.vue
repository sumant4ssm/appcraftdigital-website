<template>
  <a class="skip-link" href="#main">Skip to content</a>
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: 16px;
  top: -80px;
  z-index: 100;
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font-weight: 650;
  text-decoration: none;
}

.skip-link:focus {
  top: 16px;
}
</style>
