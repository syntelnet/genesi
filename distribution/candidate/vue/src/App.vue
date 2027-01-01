<script setup lang="ts">
import { GenesiScope } from '@genesi/vue/experimental'
import FirstScreen from './FirstScreen.vue'
import { mar } from './recipes.js'
</script>

<template>
  <GenesiScope :identity="mar" mode="light"><FirstScreen /></GenesiScope>
</template>
