import Vue from 'vue'
import App from './App.vue'
import { createApp } from 'vue'
import './registerServiceWorker'
import router from './router'
import store from './store'
import BootstrapVue from 'bootstrap-vue'
import axios from 'axios'

import en from './locales/en.json'
import es from './locales/es.json'
import VueI18n from 'vue-i18n'
import Notifications from './components/Common/Notification'
import Breadcrumb from './components/Common/Breadcrumb'
import RefreshButton from './components/Common/RefreshButton'
import Colxx from './components/Common/Colxx'
import vuePerfectScrollbar from 'vue-perfect-scrollbar'
import TableBusy from './components/Common/TableBusy'
import contentmenu from 'v-contextmenu'
import VueScrollTo from 'vue-scrollto'
import { getCurrentLanguage, getThemeColor } from './utils'
import { defaultColor } from './constants/config'
import 'vue-search-select/dist/VueSearchSelect.css'
import Vuelidate from "vuelidate";
import "@mdi/font/css/materialdesignicons.css";
import VueHtmlToPaper from "vue-html-to-paper";
import momentz from 'moment-timezone';

momentz.tz.setDefault('America/Guayaquil');
const printOpciones = {
  name: "_blank",
  specs: ["fullscreen=yes", "titlebar=yes", "scrollbars=yes"],
  styles: [
    `${process.env.BASE_URL}css/pointerp.css`
  ]
};

const messages = { en: en, es: es };
const locale = getCurrentLanguage();
const i18n = new VueI18n({
  locale: locale,
  fallbackLocale: 'es',
  messages
});

const momentCfg = require('moment')
require('moment/locale/es')

Vue.use(BootstrapVue);
Vue.use(VueI18n);
Vue.use(Notifications);
Vue.use(require('vue-shortkey'));
Vue.use(contentmenu);
Vue.use(VueScrollTo);
Vue.use(Vuelidate);
Vue.use(VueHtmlToPaper, printOpciones);

Vue.use(require('vue-moment'), {
    momentCfg
})
Vue.component('piaf-breadcrumb', Breadcrumb);
Vue.component('b-refresh-button', RefreshButton);
Vue.component('b-colxx', Colxx);
Vue.component('table-busy', TableBusy);
Vue.component('vue-perfect-scrollbar', vuePerfectScrollbar);

Vue.config.productionTip = false;

Vue.mixin({
  data() {
    return {
      appConfig: null
    }
  },
  methods: {
    async loadAppConfig() {
        this.appConfig = {
        adminRoot: process.env.VUE_APP_ADMIN_ROOT,
        apiUrl: process.env.VUE_APP_API_URL
      };
    }
  },
  created() {
    this.loadAppConfig();
  }
})

export const app = new Vue({
  i18n,
  router,
  store,
  validations: {},
  render: h => h(App)
})
store.$app = app;
router.$app = app;

// Carga la hoja de estilos del tema seleccionado (localStorage) antes de montar
// la app, para evitar que se vea el tema por defecto mientras llega el css.
const loadTheme = (color) =>
  import(
    /* webpackChunkName: "theme-[request]" */
    `./assets/css/sass/themes/piaf.${color}.scss`
  );

const selectedColor = getThemeColor();
loadTheme(selectedColor)
  .catch((error) => {
    console.log('>>>> src/main.js : loadTheme -> error', selectedColor, error);
    return selectedColor === defaultColor ? null : loadTheme(defaultColor);
  })
  .then(() => {
    app.$mount('#app');
  });
