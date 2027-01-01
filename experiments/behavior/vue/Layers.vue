<script setup>
// Tudo o que abre fora do lugar. O que abriu se acha pelo papel ou por data-in
import { ref } from 'vue'
import {
  Button, Combobox, Dialog, DialogContent, DialogDescription, DialogScrollContent, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger, Popover, PopoverContent, PopoverTrigger, Sheet, SheetContent, SheetDescription, SheetTitle, Toggletip, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@syntelnet/ui-vue'
import { DatePicker } from '@syntelnet/ui-vue/date-picker'
import { CITIES } from '../shared/scene.js'
import City from './City.vue'

const open = ref('')
const city = ref('')
const day = ref('2027-03-05')
const state = (name) => ({ open: open.value === name, 'onUpdate:open': (on) => (open.value = on ? name : '') })
</script>

<template>
  <div class="grid justify-items-start gap-3 p-4">
    <City label="Cidade" />
    <Combobox v-model="city" aria-label="Busca" :options="CITIES" />
    <DatePicker v-model="day" aria-label="Data" />
    <DropdownMenu>
      <DropdownMenuTrigger as-child><Button variant="outline">Ações</Button></DropdownMenuTrigger>
      <DropdownMenuContent><DropdownMenuItem>Editar</DropdownMenuItem><DropdownMenuSub><DropdownMenuSubTrigger>Mais</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>Arquivar</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub></DropdownMenuContent>
    </DropdownMenu>
    <Popover><PopoverTrigger as-child><Button variant="outline">Resumo</Button></PopoverTrigger><PopoverContent><p data-in="popover">Três itens</p></PopoverContent></Popover>
    <TooltipProvider :delay-duration="0"><Tooltip><TooltipTrigger as-child><Button variant="outline">Dica</Button></TooltipTrigger><TooltipContent><span data-in="dica">Atalho</span></TooltipContent></Tooltip></TooltipProvider>
    <Toggletip label="Ajuda"><span data-in="ajuda">Como calcular</span></Toggletip>
    <Button v-for="name in ['Painel', 'Janela longa', 'Janela']" :key="name" variant="outline" @click="open = name">{{ name }}</Button>
    <Sheet v-bind="state('Painel')"><SheetContent><SheetTitle>Painel</SheetTitle><SheetDescription>Ao lado.</SheetDescription><p data-in="painel">Filtros</p></SheetContent></Sheet>
    <Dialog v-bind="state('Janela longa')"><DialogScrollContent><DialogTitle>Longa</DialogTitle><DialogDescription>Rola.</DialogDescription><p data-in="longa">Texto</p></DialogScrollContent></Dialog>
    <Dialog v-bind="state('Janela')"><DialogContent><DialogTitle>Janela</DialogTitle><DialogDescription>Com uma lista.</DialogDescription><p data-in="janela">Texto</p><City label="Cidade da janela" /></DialogContent></Dialog>
  </div>
</template>
