<template>
  <div class="chart-container">
    <canvas ref="chart"></canvas>
  </div>
</template>

<script>
import Chart from "chart.js";

const defaultOptions = {
  responsive: true,
  maintainAspectRatio: false,
  legend: { display: false },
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

export default {
  props: {
    data: { type: Object, required: true },
    options: { type: Object, default: () => null }
  },
  data() {
    return {
      chart: null
    };
  },
  computed: {
    chartOptions() {
      return this.options || defaultOptions;
    }
  },
  mounted() {
    this.render();
  },
  watch: {
    data: {
      deep: true,
      handler() {
        this.update();
      }
    }
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }
  },
  methods: {
    render() {
      const ctx = this.$refs.chart.getContext("2d");
      this.chart = new Chart(ctx, {
        type: "line",
        data: this.data,
        options: this.chartOptions
      });
    },
    update() {
      if (!this.chart) return;
      this.chart.data = this.data;
      this.chart.update();
    }
  }
};
</script>

<style scoped>
.chart-container {
  position: relative;
  height: 280px;
  width: 100%;
}
</style>
