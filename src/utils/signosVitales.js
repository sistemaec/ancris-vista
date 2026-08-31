// Series del grafico historico de signos vitales.
// La estatura queda excluida a proposito: no es un signo vital que evolucione
// consulta a consulta.
// Este modulo no importa nada, para poder verificarlo con un script suelto.
// Maximo de puntos dibujados: se conservan los mas recientes.
export const MAX_PUNTOS = 8;

export const SERIES_SIGNOS = [
  { id: 'sistolica',    campo: 'presion',      parte: 'sistolica',  unidad: 'mmHg',  color: '#c0392b' },
  { id: 'diastolica',   campo: 'presion',      parte: 'diastolica', unidad: 'mmHg',  color: '#e67e22' },
  { id: 'peso',         campo: 'peso',         unidad: 'kg',        color: '#2980b9' },
  { id: 'temperatura',  campo: 'temperatura',  unidad: '°C',   color: '#8e44ad' },
  { id: 'critmo',       campo: 'critmo',       unidad: 'x min',     color: '#16a085' },
  { id: 'rritmo',       campo: 'rritmo',       unidad: 'x min',     color: '#27ae60' },
  { id: 'oxigeno',      campo: 'oxigeno',      unidad: '%',         color: '#f39c12' },
  { id: 'imc',          campo: 'imc',          unidad: '',          color: '#7f8c8d' },
  { id: 'saturaciono2', campo: 'saturaciono2', unidad: '%',         color: '#2c3e50' }
];

export const numeroONulo = (valor) => {
  if (valor == undefined || valor == null) {
    return null;
  }
  const n = parseFloat(String(valor).replace(',', '.'));
  return isFinite(n) ? n : null;
};

export const parsearPresion = (texto) => {
  if (texto == undefined || texto == null) {
    return null;
  }
  const partes = String(texto).split('/');
  if (partes.length < 2) {
    return null;
  }
  const s = numeroONulo(partes[0]);
  const d = numeroONulo(partes[1]);
  if (s == null || d == null) {
    return null;
  }
  return { sistolica: s, diastolica: d };
};

// Antes de abril de 2021 las mediciones se guardaban como texto libre con el
// formato 'Peso: 59 Talla: 154 Presion: 100/80 Temperatura: 36'. Esas cuatro
// son las unicas etiquetas que existen en los registros historicos.
const ETIQUETAS_HEREDADAS = {
  peso: 'peso',
  talla: 'estatura',
  presion: 'presion',
  temperatura: 'temperatura'
};

const sinTildes = (t) => String(t).toLowerCase()
  .replace(/á/g, 'a')
  .replace(/é/g, 'e')
  .replace(/í/g, 'i')
  .replace(/ó/g, 'o')
  .replace(/ú/g, 'u');

export const parsearMedicionesTexto = (texto) => {
  if (texto == undefined || texto == null) {
    return null;
  }
  const cadena = String(texto);
  const res = {};
  let encontrado = false;
  const re = /([A-Za-zÀ-ÿ]+)\s*:\s*([^\s:]+)/g;
  let m = re.exec(cadena);
  while (m != null) {
    const clave = ETIQUETAS_HEREDADAS[sinTildes(m[1])];
    if (clave != undefined) {
      res[clave] = m[2];
      encontrado = true;
    }
    m = re.exec(cadena);
  }
  return encontrado ? res : null;
};

export const parsearMediciones = (texto) => {
  if (texto == undefined || texto == null) {
    return null;
  }
  if (typeof texto === 'object') {
    return texto;
  }
  const s = String(texto);
  try {
    const o = JSON.parse(s);
    if (o != null && typeof o === 'object') {
      return o;
    }
  } catch (e) {
    // No es JSON. Puede ser el formato heredado de texto libre.
  }
  return parsearMedicionesTexto(s);
};

// Las fechas llegan como '2026-08-27' o '2026-08-27 09:30:00'.
const soloFecha = (f) => (f == undefined || f == null || f === 'null' || f === 'undefined') ? '' : String(f).substring(0, 10);

// Un cero se trata como "sin dato": ConsultaAtencion inicializa las mediciones
// en cero y ninguno de los nueve indicadores puede valer cero en un paciente.
const valorDeSerie = (serie, med) => {
  let v = null;
  if (serie.campo === 'presion') {
    const p = parsearPresion(med.presion);
    v = p == null ? null : p[serie.parte];
  } else {
    v = numeroONulo(med[serie.campo]);
  }
  return (v == null || v <= 0) ? null : v;
};

export const construirSeries = (consultas, medicionActual, fechaActual, etiquetas) => {
  const previas = Array.isArray(consultas) ? consultas.slice().filter(function(c) { return c != null; }) : [];
  previas.sort(function(a, b) {
    const fa = soloFecha(a.fecha);
    const fb = soloFecha(b.fecha);
    if (fa < fb) return -1;
    if (fa > fb) return 1;
    return 0;
  });

  const puntos = [];
  previas.forEach(function(c) {
    const med = parsearMediciones(c.mediciones);
    if (med != null) {
      puntos.push({ fecha: soloFecha(c.fecha), med: med });
    }
  });

  const actual = parsearMediciones(medicionActual);
  if (actual != null) {
    // Solo se anade el punto actual si aporta al menos un valor numerico real
    // (medicionActual llega inicializado en ceros desde el componente).
    const aportaAlgo = SERIES_SIGNOS.some(function(serie) { return valorDeSerie(serie, actual) != null; });
    if (aportaAlgo) {
      puntos.push({ fecha: soloFecha(fechaActual), med: actual });
    }
  }

  // Con historiales largos el eje X se vuelve ilegible: se conservan solo los
  // puntos mas recientes. El recorte va antes de armar las series para que una
  // serie cuyos unicos valores quedaron fuera no aparezca vacia en la leyenda.
  const visibles = puntos.length > MAX_PUNTOS ? puntos.slice(puntos.length - MAX_PUNTOS) : puntos;

  const datasets = [];
  SERIES_SIGNOS.forEach(function(serie) {
    const data = visibles.map(function(p) { return valorDeSerie(serie, p.med); });
    const tieneAlgo = data.some(function(v) { return v != null; });
    if (tieneAlgo) {
      datasets.push({
        id: serie.id,
        label: (etiquetas != null && etiquetas[serie.id]) ? etiquetas[serie.id] : serie.id,
        unidad: serie.unidad,
        data: data,
        borderColor: serie.color,
        backgroundColor: serie.color,
        pointBackgroundColor: serie.color,
        fill: false,
        spanGaps: false,
        lineTension: 0
      });
    }
  });

  if (datasets.length === 0) {
    return { labels: [], datasets: [] };
  }
  return { labels: visibles.map(function(p) { return p.fecha; }), datasets: datasets };
};
