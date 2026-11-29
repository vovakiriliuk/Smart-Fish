<script setup lang="ts">
import { darkTheme, type GlobalThemeOverrides } from 'naive-ui'

const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#0ea5e9',
    primaryColorHover: '#38bdf8',
    primaryColorPressed: '#0284c7',
    primaryColorSuppl: '#14b8a6',
    bodyColor: '#0a0f1a',
    cardColor: '#111827',
    modalColor: '#111827',
    inputColor: '#1a2332',
    borderColor: '#1e3a4f',
    textColorBase: '#f1f5f9',
    textColor2: '#94a3b8',
    borderRadius: '10px',
    fontFamily: 'Inter, sans-serif',
  },
}
</script>

<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <Header class="sticky top-0 right-0 z-50 backdrop-blur-md" />
      <router-view />
      <Footer />
    </n-message-provider>
  </n-config-provider>
</template>
