// Persistencia de las plantillas de informes de la consulta.
// Este modulo no importa nada, para poder verificarlo con un script suelto.

// Estado interno del componente, no son campos de la plantilla.
export const CAMPOS_NO_PERSISTIBLES = ['ejecutado', 'visible', 'especialidadId'];

// La fila que guarda el contenido del editor usa este codigo y la columna texto.
export const CODIGO_TEMPLATE = 'TEMPLATE';

const aTexto = (v) => (v == undefined || v == null) ? '' : String(v);

const esPersistible = (clave) => CAMPOS_NO_PERSISTIBLES.indexOf(clave) < 0;

// Cadena estable: claves ordenadas, para que reordenar el objeto no cuente como cambio.
const serializarCampos = (datos) => {
  if (datos == undefined || datos == null) {
    return '';
  }
  const claves = Object.keys(datos).filter(esPersistible).sort();
  return claves.map(function(k) { return k + '=' + aTexto(datos[k]); }).join('');
};

export const construirPayload = (plantillaId, texto, datos) => {
  const valores = [];
  if (datos != undefined && datos != null) {
    Object.keys(datos).filter(esPersistible).forEach(function(clave) {
      valores.push({ campo_codigo: clave, valor: aTexto(datos[clave]) });
    });
  }
  return { plantilla_id: plantillaId, texto: aTexto(texto), valores: valores };
};

// El modulo clipboard de Quill normaliza los nodos de texto al convertir HTML a
// delta, asi que las secuencias de espacios y tabuladores que el medico escribio
// se colapsan a uno solo al recargar el informe. Se convierten a &nbsp;, que Quill
// si conserva, dejando un espacio normal al final para permitir el salto de linea.
// Solo se toca el texto entre etiquetas: nunca el interior de una etiqueta.
export const protegerEspacios = (html) => {
  if (html == undefined || html == null) {
    return '';
  }
  const partes = String(html).split(/(<[^>]*>)/);
  for (let i = 0; i < partes.length; i++) {
    // Los indices impares son las etiquetas capturadas: se dejan intactas.
    if (i % 2 === 1) {
      continue;
    }
    partes[i] = partes[i].replace(/[ \t]{2,}/g, function(bloque) {
      return new Array(bloque.length).join('&nbsp;') + ' ';
    });
  }
  return partes.join('');
};

export const aplicarValores = (filas, datosBase) => {
  if (!Array.isArray(filas) || filas.length === 0) {
    return null;
  }
  const datos = {};
  if (datosBase != undefined && datosBase != null) {
    Object.keys(datosBase).forEach(function(k) { datos[k] = datosBase[k]; });
  }
  let texto = null;
  filas.forEach(function(f) {
    if (f == undefined || f == null || f.campo_codigo == undefined) {
      return;
    }
    if (f.campo_codigo === CODIGO_TEMPLATE) {
      texto = protegerEspacios(aTexto(f.texto));
      return;
    }
    // Solo se aplican campos que el formulario todavia tiene.
    if (Object.prototype.hasOwnProperty.call(datos, f.campo_codigo)) {
      datos[f.campo_codigo] = aTexto(f.valor);
    }
  });
  return { texto: texto, datos: datos };
};

export const tomarInstantanea = (texto, datos) => {
  return { texto: aTexto(texto), campos: serializarCampos(datos) };
};

// Sin instantanea (pestana nunca visitada) no se puede afirmar que haya cambios.
export const hayCambios = (texto, datos, instantanea) => {
  if (instantanea == undefined || instantanea == null) {
    return false;
  }
  return aTexto(texto) !== instantanea.texto || serializarCampos(datos) !== instantanea.campos;
};
