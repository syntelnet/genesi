import { createApp } from 'vue'
import { genesi } from '@framework/vue'
import App from './App.vue'
import './app.css'
import './identity.css'

createApp(App).use(genesi({ timeZone: 'America/Sao_Paulo' })).mount('#app')
