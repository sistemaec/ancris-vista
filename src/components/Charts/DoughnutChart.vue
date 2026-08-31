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
  legend: {
    position: "bottom",
    labels: { usePointStyle: true, padding: 20 }
  },
  tooltips: {
    intersect: false,
    callbacks: {
      label: function(tooltipItem, data) {
        const label = data.labels[tooltipItem.index] || "";
        const value = data.datasets[0].data[tooltipItem.index];
        return label + ": " + value;
      }
    }
  },
  cutoutPercentage: 70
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
        type: "doughnut",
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
