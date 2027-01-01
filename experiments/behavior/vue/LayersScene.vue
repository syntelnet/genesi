<script setup>
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import Layers from './Layers.vue'
</script>

<template>
  <GenesiScope :identity="norte" mode="light" class="p-4">
    <GenesiScope :identity="norte" mode="dark" density="touch" data-t="norte" class="bg-background text-foreground"><Layers /></GenesiScope>
  </GenesiScope>
  <div data-t="nenhum" class="p-4"><Layers /></div>
  <GenesiScope :identity="sul" mode="light" data-t="sul" class="bg-background p-4 text-foreground"><Layers /></GenesiScope>
</template>
