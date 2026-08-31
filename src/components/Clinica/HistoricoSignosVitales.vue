<template>
  <b-modal
    :visible="visible"
    size="xl"
    hide-footer
    no-close-on-backdrop
    body-class="p-4"
    @change="alCambiarVisible"
    @shown="construirGrafico"
    @hidden="destruirGrafico"
  >
    <template #modal-header="{ close }">
      <div class="d-flex justify-content-between align-items-center w-100">
        <h5 class="mb-0">{{ titulo }}</h5>
        <b-button variant="outline-primary" @click="close()">
          {{ $t('vista.comandos.volver') }}
        </b-button>
      </div>
    </template>
    <div v-if="sinDatos" class="text-center text-muted py-5">
      {{ $t('vista.clinica.consultas.grafico-sin-mediciones') }}
    </div>
    <div v-show="!sinDatos" style="position: relative; height: 60vh;">
      <canvas ref="lienzo"></canvas>
    </div>
  </b-modal>
</template>

<script>
import Chart from 'chart.js';
import { construirSeries } from '@/utils/signosVitales';

export default {
  props: {
    visible: { type: Boolean, default: false },
    consultas: { type: Array, default: function() { return []; } },
    actual: { type: Object, default: null },
    fechaActual: { type: String, default: '' },
    paciente: { type: String, default: '' }
  },
  data() {
    return {
      grafico: null,
      sinDatos: false
    };
  },
  computed: {
    titulo() {
      const base = this.$t('vista.clinica.consultas.grafico-titulo');
      return this.paciente ? base + ' - ' + this.paciente : base;
    }
  },
  methods: {
    alCambiarVisible(valor) {
      this.$emit('update:visible', valor);
    },
    etiquetas() {
      const raiz = 'vista.clinica.consultas.campos.mediciones.';
      return {
        sistolica: this.$t(raiz + 'presion-sistolica'),
        diastolica: this.$t(raiz + 'presion-diastolica'),
        peso: this.$t(raiz + 'peso'),
        temperatura: this.$t(raiz + 'temperatura'),
        critmo: this.$t(raiz + 'critmo'),
        rritmo: this.$t(raiz + 'rritmo'),
        oxigeno: this.$t(raiz + 'oxigeno'),
        imc: this.$t(raiz + 'imc'),
        saturaciono2: this.$t(raiz + 'saturaciono2')
      };
    },
    construirGrafico() {
      this.destruirGrafico();
      const cfg = construirSeries(this.consultas, this.actual, this.fechaActual, this.etiquetas());
      this.sinDatos = cfg.datasets.length === 0;
      if (this.sinDatos) {
        return;
      }
      // El canvas ya esta en el DOM porque estamos en @shown, pero sinDatos
      // acaba de cambiar y v-show se aplica en el proximo tick.
      this.$nextTick(function() {
        if (this.$refs.lienzo == undefined) {
          return;
        }
        this.grafico = new Chart(this.$refs.lienzo.getContext('2d'), {
          type: 'line',
          data: { labels: cfg.labels, datasets: cfg.datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            legend: {
              position: 'bottom',
              labels: { usePointStyle: true, boxWidth: 12, padding: 15 }
            },
            tooltips: {
              mode: 'index',
              intersect: false,
              filter: function(item) {
                return item.yLabel != null;
              },
              callbacks: {
                label: function(item, data) {
                  const ds = data.datasets[item.datasetIndex];
                  const u = ds.unidad ? ' ' + ds.unidad : '';
                  return ds.label + ': ' + item.yLabel + u;
                }
              }
            },
            hover: { mode: 'index', intersect: false },
            scales: {
              yAxes: [{ ticks: { beginAtZero: false } }]
            }
          }
        });
      }.bind(this));
    },
    destruirGrafico() {
      if (this.grafico != null) {
        this.grafico.destroy();
        this.grafico = null;
      }
    }
  },
  beforeDestroy() {
    this.destruirGrafico();
  }
};
</script>
