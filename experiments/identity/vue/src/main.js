import { createApp } from 'vue'
import './styles.js'
import App from './App.vue'
import FormatsPage from './formats/vue/FormatsPage.vue'
import PiecesPage from './PiecesPage.vue'
import PlanningPage from './planning/vue/PlanningPage.vue'

const query = new URLSearchParams(location.search)
createApp(query.has('pecas') ? PiecesPage : query.has('formatos') ? FormatsPage : query.has('planejamento') ? PlanningPage : App).mount('#app')
