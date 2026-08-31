<template>
  <div>
    <b-row>
      <b-colxx xxs="12">
        <h1>{{ $t('vista.ventas.dashboard.titulo') }}</h1>
        <piaf-breadcrumb />
        <b-card class="mb-4">
          <div class="d-block d-md-inline-block">
            <datepicker
              class="fecha-sm d-inline-block float-md-left mt-1 mr-3"
              :bootstrap-styling="true"
              v-model="busquedaDesde"
              format="yyyy/MM/dd"
              :language="es"
            ></datepicker>
            <datepicker
              class="fecha-sm d-inline-block float-md-left mt-1 mr-3"
              :bootstrap-styling="true"
              v-model="busquedaHasta"
              format="yyyy/MM/dd"
              :language="es"
            ></datepicker>
            <a 
              class="d-inline-block float-md-left ml-3 view-icon boton-comando"
              @click="buscar()"
              v-b-tooltip.hover 
              :title="$t('vista.comandos.actualizar') + ' ' + $t('vista.busqueda.resultados')"
            >
              <i class="mdi mdi-24px mdi-find-replace"/>
            </a>
          </div>
        </b-card>
      </b-colxx>
    </b-row>

    <b-row v-if="cargando">
      <b-colxx xxs="12">
        <table-busy :mensaje="$t('vista.busqueda.consultando') + '...'" />
      </b-colxx>
    </b-row>

    <div v-if="datos && !cargando">
      <b-row>
        <b-colxx xxs="12">
          <h5 class="mb-4">
            {{ $t('vista.ventas.dashboard.periodo') }}: {{ datos.periodo.desde }} - {{ datos.periodo.hasta }}
          </h5>
        </b-colxx>
      </b-row>

      <!-- Médicos -->
      <b-row>
        <b-colxx xxs="12">
          <b-card class="mb-4">
            <h4>{{ $t('vista.ventas.dashboard.medicos.titulo') }}</h4>
            <b-row class="mb-3">
              <b-colxx xxs="12" md="3" class="mb-2">
                <b-card class="text-center h-100">
                  <h6>{{ $t('vista.ventas.dashboard.medicos.total-consultas') }}</h6>
                  <div class="lead font-weight-bold">{{ datos.medicos.resumen_consultas.total_consultas }}</div>
                </b-card>
              </b-colxx>
              <b-colxx xxs="12" md="3" class="mb-2">
                <b-card class="text-center h-100">
                  <h6>{{ $t('vista.ventas.dashboard.medicos.promedio-citas') }}</h6>
                  <div class="lead font-weight-bold">
                    {{ datos.medicos.resumen_consultas.promedio_mensual != null ? datos.medicos.resumen_consultas.promedio_mensual : '-' }}
                  </div>
                </b-card>
              </b-colxx>
              <b-colxx xxs="12" md="3" class="mb-2">
                <b-card class="text-center h-100">
                  <h6>{{ $t('vista.ventas.dashboard.medicos.terminadas-pct') }}</h6>
                  <div class="lead font-weight-bold">
                    {{ datos.medicos.resumen_consultas.terminadas_pct != null ? datos.medicos.resumen_consultas.terminadas_pct + '%' : '-' }}
                  </div>
                </b-card>
              </b-colxx>
            </b-row>

            <b-row class="mb-4">
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.medicos.serie-mensual') }}</h5>
                <line-chart v-if="graficoSerieConsultas" :data="graficoSerieConsultas" />
              </b-colxx>
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.medicos.volumen') }}</h5>
                <bar-chart v-if="graficoVolumenMedicos" :data="graficoVolumenMedicos" />
              </b-colxx>
            </b-row>

            <b-row class="mb-4">
              <b-colxx xxs="12" lg="12" class="mb-4" v-if="datos.medicos.tarifa_configurada">
                <h5>{{ $t('vista.ventas.dashboard.medicos.costo') }}</h5>
                <bar-chart v-if="graficoCostoMedico" :data="graficoCostoMedico" :options="opcionesBarraComparativa" />
              </b-colxx>
              <b-colxx xxs="12" lg="12" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.medicos.distribucion-estados') }}</h5>
                <b-row>
                  <b-colxx xxs="12" lg="7" class="mb-2 mb-lg-0">
                    <doughnut-chart v-if="graficoDistribucionEstados" :data="graficoDistribucionEstados" />
                  </b-colxx>
                  <b-colxx xxs="12" lg="5">
                    <b-table
                      responsive
                      class="vuetable"
                      :fields="columnasEstadosCitas"
                      :items="distribucionEstadosCompletos"
                    />
                  </b-colxx>
                </b-row>
              </b-colxx>
            </b-row>

            <template v-if="datos.medicos.tarifa_configurada">
              <h5>{{ $t('vista.ventas.dashboard.medicos.costo') }}</h5>
              <b-table
                responsive
                class="vuetable"
                :fields="columnasCostoMedico"
                :items="datos.medicos.costo_medico_por_consulta"
              />
            </template>
          </b-card>
        </b-colxx>
      </b-row>

      <!-- Farmacia -->
      <b-row>
        <b-colxx xxs="12">
          <b-card class="mb-4">
            <h4>{{ $t('vista.ventas.dashboard.farmacia.titulo') }}</h4>
            <b-row class="mb-3">
              <b-colxx xxs="12" md="3" class="mb-2" v-for="(item, idx) in resumenFarmacia" :key="idx">
                <b-card class="text-center h-100">
                  <h6>{{ item.etiqueta }}</h6>
                  <div class="lead font-weight-bold">{{ item.valor }}</div>
                </b-card>
              </b-colxx>
            </b-row>

            <b-row class="mb-4">
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.farmacia.margen-medicamento') }}</h5>
                <bar-chart v-if="graficoMargenMedicamento" :data="graficoMargenMedicamento" />
              </b-colxx>
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.farmacia.resumen-margen') }}</h5>
                <doughnut-chart v-if="graficoResumenMargen" :data="graficoResumenMargen" />
              </b-colxx>
            </b-row>

            <h5>{{ $t('vista.ventas.dashboard.farmacia.margen-medicamento') }}</h5>
            <b-table
              responsive
              class="vuetable"
              :fields="columnasMargenMedicamento"
              :items="datos.farmacia.margen_ganancia_bruto_por_medicamento"
            />
          </b-card>
        </b-colxx>
      </b-row>

      <!-- Laboratorio -->
      <b-row>
        <b-colxx xxs="12">
          <b-card class="mb-4">
            <h4>{{ $t('vista.ventas.dashboard.laboratorio.titulo') }}</h4>
            <b-row class="mb-3">
              <b-colxx xxs="12" md="3" class="mb-2">
                <b-card class="text-center h-100">
                  <h6>{{ $t('vista.ventas.dashboard.laboratorio.total-examenes') }}</h6>
                  <div class="lead font-weight-bold">{{ datos.laboratorio.volumen_examenes_derivados.total_periodo }}</div>
                </b-card>
              </b-colxx>
              <b-colxx xxs="12" md="3" class="mb-2">
                <b-card class="text-center h-100">
                  <h6>{{ $t('vista.ventas.dashboard.laboratorio.consultas-con-examen') }}</h6>
                  <div class="lead font-weight-bold">{{ datos.laboratorio.volumen_examenes_derivados.consultas_con_examen }}</div>
                </b-card>
              </b-colxx>
            </b-row>

            <b-row class="mb-4">
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.laboratorio.serie-mensual') }}</h5>
                <line-chart v-if="graficoSerieExamenes" :data="graficoSerieExamenes" />
              </b-colxx>
              <b-colxx xxs="12" lg="6" class="mb-4">
                <h5>{{ $t('vista.ventas.dashboard.laboratorio.top-examenes') }}</h5>
                <bar-chart v-if="graficoTopExamenes" :data="graficoTopExamenes" />
              </b-colxx>
            </b-row>

            <h5>{{ $t('vista.ventas.dashboard.laboratorio.top-examenes') }}</h5>
            <b-table
              responsive
              class="vuetable mb-4"
              :fields="columnasTopExamenes"
              :items="datos.laboratorio.volumen_examenes_derivados.top_examenes"
            />

            <h5>{{ $t('vista.ventas.dashboard.laboratorio.serie-mensual') }}</h5>
            <b-table
              responsive
              class="vuetable"
              :fields="columnasSerieExamenes"
              :items="datos.laboratorio.volumen_examenes_derivados.serie_mensual"
            />
          </b-card>
        </b-colxx>
      </b-row>
    </div>
  </div>
</template>

<script>
import Datepicker from "vuejs-datepicker";
import { es } from 'vuejs-datepicker/dist/locale'
import LineChart from "@/components/Charts/LineChart";
import BarChart from "@/components/Charts/BarChart";
import DoughnutChart from "@/components/Charts/DoughnutChart";

export default {
  components: {
    Datepicker,
    LineChart,
    BarChart,
    DoughnutChart
  },
  data() {
    return {
      es: es,
      cargando: false,
      busquedaDesde: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      busquedaHasta: new Date(),
      datos: null,
      coloresGrafico: [
        "rgba(63, 81, 181, 0.8)",
        "rgba(233, 30, 99, 0.8)",
        "rgba(0, 188, 212, 0.8)",
        "rgba(255, 152, 0, 0.8)",
        "rgba(76, 175, 80, 0.8)",
        "rgba(156, 39, 176, 0.8)",
        "rgba(255, 87, 34, 0.8)",
        "rgba(121, 85, 72, 0.8)",
        "rgba(96, 125, 139, 0.8)",
        "rgba(0, 150, 136, 0.8)"
      ],
      columnasCostoMedico: [
        { label: this.$t('vista.ventas.dashboard.campos.medico'), key: 'medico', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.consultas'), key: 'consultas', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.tarifa-pct'), key: 'tarifa_pct', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.valor-promedio'), key: 'valor_promedio_consulta', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.costo-medico'), key: 'costo_medico_por_consulta', sortable: true }
      ],
      columnasEstadosCitas: [
        { label: this.$t('vista.ventas.dashboard.campos.estado'), key: 'estadoTexto', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.cantidad'), key: 'cantidad', sortable: true }
      ],
      columnasMargenMedicamento: [
        { label: this.$t('vista.ventas.dashboard.campos.medicamento'), key: 'medicamento', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.unidades-vendidas'), key: 'unidades_vendidas', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.costo'), key: 'costo', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.precio-venta'), key: 'precio_venta', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.margen-unitario'), key: 'margen_unitario', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.margen-pct'), key: 'margen_pct', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.margen-total'), key: 'margen_total_periodo', sortable: true }
      ],
      columnasTopExamenes: [
        { label: this.$t('vista.ventas.dashboard.campos.examen'), key: 'examen', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.cantidad'), key: 'cantidad', sortable: true }
      ],
      columnasSerieExamenes: [
        { label: this.$t('vista.ventas.dashboard.campos.mes'), key: 'mes', sortable: true },
        { label: this.$t('vista.ventas.dashboard.campos.examenes'), key: 'examenes', sortable: true }
      ]
    }
  },
  filters: {
    dinero(val) {
      return val != null ? parseFloat(val).toFixed(2) : '0.00';
    }
  },
  computed: {
    resumenFarmacia() {
      if (!this.datos || !this.datos.farmacia) return [];
      const resumen = this.datos.farmacia.resumen_margen || {};
      const ticket = this.datos.farmacia.ticket_promedio || {};
      const rotacion = this.datos.farmacia.rotacion_inventario || {};
      return [
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.venta-total'), valor: '$ ' + this.$options.filters.dinero(resumen.venta_total) },
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.costo-total'), valor: '$ ' + this.$options.filters.dinero(resumen.costo_total) },
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.margen-total'), valor: '$ ' + this.$options.filters.dinero(resumen.margen_total) },
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.margen-pct'), valor: resumen.margen_pct != null ? resumen.margen_pct + '%' : '-' },
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.ticket-promedio'), valor: '$ ' + this.$options.filters.dinero(ticket.ticket_promedio) },
        { etiqueta: this.$t('vista.ventas.dashboard.farmacia.rotacion-mensual'), valor: rotacion.rotacion_mensual != null ? rotacion.rotacion_mensual : '-' }
      ];
    },
    graficoSerieConsultas() {
      if (!this.datos) return null;
      const serie = this.datos.medicos.consultas_serie_mensual || [];
      return {
        labels: serie.map(i => i.mes),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.consultas'),
            data: serie.map(i => i.consultas),
            borderColor: "#3f51b5",
            backgroundColor: "rgba(63, 81, 181, 0.1)",
            borderWidth: 2,
            pointBackgroundColor: "#3f51b5",
            fill: true,
            tension: 0.4
          }
        ]
      };
    },
    graficoVolumenMedicos() {
      if (!this.datos) return null;
      const items = (this.datos.medicos.volumen_por_medico || []).slice(0, 10);
      return {
        labels: items.map(i => i.codigo),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.consultas'),
            data: items.map(i => i.consultas),
            tooltipLabels: items.map(i => i.medico),
            backgroundColor: this.coloresGrafico
          }
        ]
      };
    },
    graficoCostoMedico() {
      if (!this.datos || !this.datos.medicos.tarifa_configurada) return null;
      const items = (this.datos.medicos.costo_medico_por_consulta || []).slice(0, 10);
      if (items.length === 0) return null;
      return {
        labels: items.map(i => i.codigo),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.costo-medico'),
            data: items.map(i => i.costo_medico_por_consulta),
            tooltipLabels: items.map(i => i.medico),
            backgroundColor: "rgba(233, 30, 99, 0.8)"
          },
          {
            label: this.$t('vista.ventas.dashboard.campos.valor-promedio'),
            data: items.map(i => i.valor_promedio_consulta),
            tooltipLabels: items.map(i => i.medico),
            backgroundColor: "rgba(63, 81, 181, 0.8)"
          }
        ]
      };
    },
    distribucionEstadosCompletos() {
      if (!this.datos) return [];
      const real = this.datos.medicos.resumen_consultas.distribucion_estados || [];
      const estados = ["0", "1", "2", "3"];
      return estados.map(codigo => {
        const encontrado = real.find(e => String(e.estado) === codigo);
        return {
          estado: codigo,
          estadoTexto: this.textoEstadoCita(codigo),
          cantidad: encontrado ? parseInt(encontrado.cantidad) || 0 : 0
        };
      });
    },
    graficoDistribucionEstados() {
      const estados = this.distribucionEstadosCompletos;
      return {
        labels: estados.map(i => i.estadoTexto),
        datasets: [
          {
            data: estados.map(i => i.cantidad),
            backgroundColor: this.coloresGrafico,
            borderWidth: 0
          }
        ]
      };
    },
    graficoMargenMedicamento() {
      if (!this.datos) return null;
      const items = (this.datos.farmacia.margen_ganancia_bruto_por_medicamento || []).slice(0, 10);
      return {
        labels: items.map(i => i.medicamento),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.margen-total'),
            data: items.map(i => i.margen_total_periodo),
            backgroundColor: this.coloresGrafico
          }
        ]
      };
    },
    graficoResumenMargen() {
      if (!this.datos) return null;
      const r = this.datos.farmacia.resumen_margen || {};
      return {
        labels: [
          this.$t('vista.ventas.dashboard.farmacia.costo-total'),
          this.$t('vista.ventas.dashboard.farmacia.margen-total')
        ],
        datasets: [
          {
            data: [r.costo_total, r.margen_total],
            backgroundColor: ["rgba(255, 87, 34, 0.8)", "rgba(76, 175, 80, 0.8)"],
            borderWidth: 0
          }
        ]
      };
    },
    graficoSerieExamenes() {
      if (!this.datos) return null;
      const serie = this.datos.laboratorio.volumen_examenes_derivados.serie_mensual || [];
      return {
        labels: serie.map(i => i.mes),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.examenes'),
            data: serie.map(i => i.examenes),
            borderColor: "#00bcd4",
            backgroundColor: "rgba(0, 188, 212, 0.1)",
            borderWidth: 2,
            pointBackgroundColor: "#00bcd4",
            fill: true,
            tension: 0.4
          }
        ]
      };
    },
    graficoTopExamenes() {
      if (!this.datos) return null;
      const items = (this.datos.laboratorio.volumen_examenes_derivados.top_examenes || []).slice(0, 10);
      return {
        labels: items.map(i => i.examen),
        datasets: [
          {
            label: this.$t('vista.ventas.dashboard.campos.cantidad'),
            data: items.map(i => i.cantidad),
            backgroundColor: this.coloresGrafico
          }
        ]
      };
    },
    opcionesBarraComparativa() {
      return {
        responsive: true,
        maintainAspectRatio: false,
        legend: { display: true, position: "bottom" },
        tooltips: {
          intersect: false,
          mode: "index",
          callbacks: {
            label: function(tooltipItem, data) {
              const label = data.datasets[tooltipItem.datasetIndex].label || "";
              return label ? label + ": " + tooltipItem.yLabel : tooltipItem.yLabel;
            }
          }
        },
        scales: {
          yAxes: [
            {
              ticks: { beginAtZero: true },
              gridLines: { color: "rgba(0,0,0,0.05)", drawBorder: false }
            }
          ],
          xAxes: [
            {
              gridLines: { display: false }
            }
          ]
        }
      };
    }
  },
  mounted() {
    this.buscar();
  },
  methods: {
    textoEstadoCita(estado) {
      const clave = "vista.clinica.consultas.estados." + estado;
      const traducido = this.$t(clave);
      return traducido !== clave ? traducido : (estado != null ? estado : "-");
    },
    buscar() {
      this.cargando = true;
      this.datos = null;
      this.$store
        .dispatch("kpis/obtenerKpis", { desde: this.busquedaDesde, hasta: this.busquedaHasta })
        .then(function(r) {
          if (r.id == 1) {
            if (r.respuesta.data != undefined) {
              this.datos = r.respuesta.data;
            } else {
              this.$notify("warning",
                this.$t("vista.ventas.dashboard.titulo"),
                this.$t("vista.busqueda.no-encontrado"),
                { duration: 3000, permanent: false });
            }
          } else {
            this.$notify("error",
              this.$t("vista.ventas.dashboard.titulo"),
              this.$t("vista.error"),
              { duration: 3000, permanent: false });
          }
          this.cargando = false;
        }.bind(this))
        .catch(function(e) {
          console.log("Error cargando KPIs", e);
          this.cargando = false;
          this.$notify("error",
            this.$t("vista.ventas.dashboard.titulo"),
            this.$t("vista.error"),
            { duration: 3000, permanent: false });
        }.bind(this));
    }
  }
}
</script>
