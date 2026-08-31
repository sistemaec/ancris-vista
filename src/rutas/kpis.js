import { app } from "@/main";
let rutaBase = "/kpis";

export const kpisDashboard = function(desde, hasta) {
  return `${rutaBase}/dashboard/desde/${desde}/hasta/${hasta}`;
};
