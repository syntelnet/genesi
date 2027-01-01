<script setup>
import { computed, ref } from 'vue'
import { ArrowRight, LogOut, Moon, Search } from 'lucide-vue-next'
import { Avatar, AvatarFallback, AvatarImage } from '../components/avatar'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '../components/sheet'
import { Switch } from '../components/switch'
import { useTheme } from '../composables/useTheme'
import { useMessages } from '../lib/messages.js'
import { useNavigation } from '../lib/navigation.js'
import { plain } from '../lib/search.js'
import { waiting } from '../lib/waiting.js'

/**
 * Menu da conta, no canto do cabeçalho: abre um painel com a pessoa, a organização em que está, os links da conta,
 * o tema escuro, a troca de organização e o Sair. Só desenha: o que cada perfil vê chega pronto do projeto.
 *
 *   <AccountMenu
 *     :user="{ name: 'Ana Souza', email: 'ana@example.com', photo: '/fotos/ana.jpg' }"
 *     :context="{ name: 'Acme Co.', detail: 'Administradora' }"
 *     :links="[{ label: 'Meu perfil', icon: User, href: '/perfil' }]"
 *     :switch-to="[{ id: 2, name: 'Acme Norte', detail: 'Escritório' }]"
 *     @switch="(organizacao) => …" @logout="…" />
 *
 * Com mais de searchFrom organizações, aparece a busca (ignora acento e maiúscula). busy segura a troca e o Sair
 * enquanto um deles está em andamento, sem tirar o foco de quem foi acionado.
 */
const props = defineProps({
  user: { type: Object, required: true }, // { name, email, photo }
  context: { type: Object, default: null }, // { name, detail }
  links: { type: Array, default: () => [] }, // [{ label, icon, href }]
  switchTo: { type: Array, default: () => [] }, // [{ id, name, detail }]
  searchFrom: { type: Number, default: 8 },
  theme: { type: Boolean, default: true },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['switch', 'logout'])

const m = useMessages()
const navigation = useNavigation()
const { theme: current, toggleTheme } = useTheme()

const open = ref(false)
const search = ref('')
const options = computed(() => props.switchTo.filter((item) => plain(item.name).includes(plain(search.value))))
const initials = computed(() => props.user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join('').toUpperCase())

// O padrão levaria o foco à busca, e no celular o teclado abriria sozinho
const focusPanel = (event) => {
  event.preventDefault()
  event.target.focus()
}

const row = 'flex min-h-[52px] w-full items-center gap-4 px-6 py-2 text-left text-foreground transition-colors duration-100 hover:bg-layer aria-busy:cursor-default aria-busy:opacity-50 aria-busy:focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'
const icon = 'h-5 w-5 shrink-0 text-muted-foreground'
</script>

<template>
  <Sheet v-model:open="open" @update:open="search = ''">
    <SheetTrigger
      class="flex h-20 items-center gap-3 px-3 text-left transition-colors hover:bg-layer focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-layer lg:px-6"
    >
      <!-- O nome anunciado começa pelo que está à vista (o nome da pessoa, no computador) -->
      <span class="hidden text-right xl:block">
        <span class="block text-sm font-medium text-foreground">{{ user.name }}</span>
        <span v-if="context" class="block text-xs text-muted-foreground">{{ context.name }}</span>
      </span>
      <span class="sr-only">{{ m.account.open }}</span>
      <Avatar size="sm" aria-hidden="true"><AvatarImage v-if="user.photo" :src="user.photo" alt="" /><AvatarFallback>{{ initials }}</AvatarFallback></Avatar>
    </SheetTrigger>

    <SheetContent side="right" class="flex w-[22rem] max-w-[88vw] flex-col gap-0 p-0 focus:outline-none" @open-auto-focus="focusPanel">
      <div class="shrink-0 border-b border-border p-6">
        <Avatar size="md"><AvatarImage v-if="user.photo" :src="user.photo" alt="" /><AvatarFallback>{{ initials }}</AvatarFallback></Avatar>
        <SheetTitle class="mt-4 break-words font-heading text-2xl font-semibold leading-tight">{{ user.name }}</SheetTitle>
        <SheetDescription class="mt-1 break-all text-sm text-muted-foreground">{{ user.email }}</SheetDescription>
        <div v-if="context" class="mt-4 border-l-2 border-primary pl-3 text-sm">
          <p class="break-words font-medium text-foreground">{{ context.name }}</p>
          <p v-if="context.detail" class="text-muted-foreground">{{ context.detail }}</p>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto py-2">
        <nav v-if="links.length" :aria-label="m.account.label">
          <component :is="navigation.link" v-for="link in links" :key="link.label" :href="link.href" :class="row" @click="open = false">
            <component :is="link.icon" v-if="link.icon" :class="icon" :stroke-width="1.75" aria-hidden="true" /> {{ link.label }}
          </component>
        </nav>

        <label v-if="theme" :class="[row, 'cursor-pointer']">
          <Moon :class="icon" :stroke-width="1.75" aria-hidden="true" />
          <span class="flex-1">{{ m.account.darkTheme }}</span>
          <Switch :model-value="current === 'dark'" @update:model-value="toggleTheme" />
        </label>

        <section v-if="switchTo.length" class="mt-2 border-t border-border pt-4" aria-labelledby="account-switch">
          <p id="account-switch" class="px-6 pb-2 text-sm text-muted-foreground">{{ m.account.switchTo }}</p>
          <label v-if="switchTo.length > searchFrom" class="on-layer relative mx-6 mb-2 flex h-10 items-center bg-layer">
            <span class="sr-only">{{ m.account.search }}</span>
            <Search class="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              v-model="search"
              type="text"
              autocomplete="off"
              :placeholder="m.account.search"
              class="h-full w-full border-0 bg-transparent pl-10 text-base text-foreground placeholder:text-placeholder focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 sm:text-sm"
            />
          </label>
          <ul>
            <li v-for="item in options" :key="item.id">
              <button type="button" :class="[row, 'group']" v-bind="waiting(busy)" @click="emit('switch', item)">
                <span class="min-w-0 flex-1">
                  <span class="block break-words">{{ item.name }}</span>
                  <span v-if="item.detail" class="block text-xs text-muted-foreground">{{ item.detail }}</span>
                </span>
                <ArrowRight :class="[icon, 'group-hover:text-foreground']" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </li>
          </ul>
          <p v-if="!options.length" class="px-6 py-4 text-sm text-muted-foreground" role="status">{{ m.account.none }}</p>
        </section>
      </div>

      <button type="button" :class="[row, 'shrink-0 border-t border-border']" v-bind="waiting(busy)" @click="emit('logout')">
        <LogOut :class="icon" :stroke-width="1.75" aria-hidden="true" /> {{ m.account.logout }}
      </button>
    </SheetContent>
  </Sheet>
</template>
