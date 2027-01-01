import { createApp, defineAsyncComponent } from 'vue'
import './styles.js'
import App from './App.vue'
import FormatsPage from './formats/vue/FormatsPage.vue'
import PiecesPage from './PiecesPage.vue'
import PlanningPage from './planning/vue/PlanningPage.vue'

// À parte: traz o editor de texto, que as outras páginas não usam
const BehaviorPage = defineAsyncComponent(() => import('./behavior/vue/BehaviorPage.vue'))
const query = new URLSearchParams(location.search)
createApp(query.has('comportamento') ? BehaviorPage : query.has('pecas') ? PiecesPage : query.has('formatos') ? FormatsPage : query.has('planejamento') ? PlanningPage : App).mount('#app')
