import { createApp } from 'vue'
import { genesi } from '@syntelnet/ui-vue'
import FirstScreen from './FirstScreen.vue'
import './app.css'

createApp(FirstScreen).use(genesi({ timeZone: 'America/Sao_Paulo' })).mount('#app')
