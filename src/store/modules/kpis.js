import { kpisDashboard } from "@/rutas/kpis";
import moment from 'moment';
import axios from 'axios';

const kpis = {
  namespaced: true,
  state: {
    datos: null,
    cargando: false,
  },
  actions: {
    async obtenerKpis(context, p) {
      let desde = moment(p.desde).format("YYYY-MM-DD");
      let hasta = moment(p.hasta).format("YYYY-MM-DD");
      let ruta = this.$app.appConfig.apiUrl + kpisDashboard(desde, hasta);
      return await axios.get(ruta, context.rootState.remotoConfig)
        .then(r => {
          return { id: 1, respuesta: r };
        })
        .catch(e => {
          return { id: -1, respuesta: e };
        });
    }
  },
  mutations: {
    setDatos(state, p) {
      state.datos = p;
    },
    setCargando(state, p) {
      state.cargando = p;
    }
  }
}

export default kpis;
