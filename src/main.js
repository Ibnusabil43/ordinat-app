import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './app/router'
import AppShell from './app/AppShell.vue'

import './styles/base.css'
import './styles/variables.css'
import './styles/components.css'

const app = createApp(AppShell)

app.use(createPinia())
app.use(router)

app.mount('#app')
