import { createApp } from 'vue'
import { genesi } from '@syntelnet/ui-vue'
import { messages } from './data.js'
import './styles.js'
import App from './App.vue'

createApp(App).use(genesi({ messages })).mount('#app')
