import { createApp } from 'vue'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

import { createPinia } from 'pinia'

import '@/assets/css/main.css'

import es from './assets/locale/es'
import PrimeVue from 'primevue/config'
import preset from './assets/theme/preset'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(ConfirmationService)
app.use(ToastService)
app.use(createPinia())
app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: preset,
    options: {
      darkModeSelector: '[data-theme=dark]',
    },
  },
  locale: es,
})

app.mount('#app')
