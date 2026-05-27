<template>
  <div id="app">
    <ToastNotification />
    <router-view />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import ToastNotification from './components/ToastNotification.vue'

const router = useRouter()
const authStore = useAuthStore()
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #f5f5f5;
}

html, body, #app {
  height: 100%;
}
</style>
