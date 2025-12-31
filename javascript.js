// Constantes
const CUBITOS_POR_TANDA = 24;
const SABORES = ['Red Velvet', 'Limón', 'Tiramisú'];

// Estado de la aplicación
let saborActual = 'Red Velvet';
let recetas = {};
let margenGanancia = 0.25; // 25%

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  cargarDatos();
  inicializarEventos();
  renderizarApp();
});

// Cargar datos desde localStorage
function cargarDatos() {
  const datosGuardados = localStorage.getItem('recetasCubitos');
  if (datosGuardados) {
    try {
      recetas = JSON.parse(datosGuardados);
    } catch (e) {
      console.error('Error al cargar datos:', e);
    }
  }
}

// Guardar datos en localStorage
function guardarDatos() {
  if (Object.keys(recetas).length > 0) {
    localStorage.setItem('recetasCubitos', JSON.stringify(recetas));
  }
}

// Inicializar eventos
function inicializarEventos() {
  // Evento para exportar datos
  const btnExportar = document.getElementById('btnExportar');
  if (btnExportar) {
    btnExportar.addEventListener('click', exportarDatos);
  }

  // Evento para importar datos
  const inputImportar = document.getElementById('inputImportar');
  if (inputImportar) {
    inputImportar.addEventListener('change', importarDatos);
  }
}

// Obtener ingredientes del sabor actual
function obtenerIngredientesActuales() {
  return recetas[saborActual] || [];
}

// Cambiar sabor
function cambiarSabor(nuevoSabor) {
  saborActual = nuevoSabor;
  renderizarApp();
}

// Cambiar margen de ganancia
function cambiarMargenGanancia(nuevoMargen) {
  margenGanancia = parseFloat(nuevoMargen) / 100;
  renderizarResumen();
}

// Agregar nuevo ingrediente
function agregarIngrediente() {
  const nuevoIngrediente = {
    id: Date.now(),
    nombre: '',
    marca: '',
    cantidadTotal: '',
    precioTotal: '',
    cantidadUsada: ''
  };
  
  if (!recetas[saborActual]) {
    recetas[saborActual] = [];
  }
  
  recetas[saborActual].push(nuevoIngrediente);
  guardarDatos();
  renderizarApp();
}

// Actualizar ingrediente
function actualizarIngrediente(id, campo, valor) {
  const ingredientes = obtenerIngredientesActuales();
  const index = ingredientes.findIndex(ing => ing.id === id);

  if (index !== -1) {
    ingredientes[index][campo] = valor;
    recetas[saborActual] = ingredientes;
    guardarDatos();
    renderizarTablaIngredientes();
    renderizarResumen();
  }
}

// Eliminar ingrediente
function eliminarIngrediente(id) {
  recetas[saborActual] = obtenerIngredientesActuales().filter(ing => ing.id !== id);
  guardarDatos();
  renderizarApp();
}

// Limpiar receta actual
function limpiarReceta() {
  if (confirm(`¿Estás seguro de que quieres eliminar toda la tabla?`)) {
    delete recetas[saborActual];
    guardarDatos();
    renderizarApp();
  }
}

// Validar si la cantidad usada excede la cantidad total
function validarCantidad(ingrediente) {
  const total = parseFloat(ingrediente.cantidadTotal) || 0;
  const usada = parseFloat(ingrediente.cantidadUsada) || 0;
  return usada > total;
}

// Calcular precio por unidad
function calcularPrecioPorUnidad(ingrediente) {
  const total = parseFloat(ingrediente.cantidadTotal) || 0;
  const precio = parseFloat(ingrediente.precioTotal) || 0;
  return total > 0 ? precio / total : 0;
}

// Calcular costo usado
function calcularCostoUsado(ingrediente) {
  const precioPorUnidad = calcularPrecioPorUnidad(ingrediente);
  const cantidadUsada = parseFloat(ingrediente.cantidadUsada) || 0;
  return precioPorUnidad * cantidadUsada;
}

// Verificar si hay advertencias en la receta
function hayAdvertencias() {
  return obtenerIngredientesActuales().some(ing => validarCantidad(ing));
}

// Calcular totales
function calcularTotales() {
  const ingredientes = obtenerIngredientesActuales();
  const costoTotal = ingredientes.reduce((sum, ing) => {
    return sum + calcularCostoUsado(ing);
  }, 0);

  const gananciaTotal = costoTotal * margenGanancia;
  const costoConGanancia = costoTotal + gananciaTotal;
  const costoPorCubito = costoTotal / CUBITOS_POR_TANDA;
  const precioVentaPorCubito = costoConGanancia / CUBITOS_POR_TANDA;

  return {
    costoTotal,
    gananciaTotal,
    costoConGanancia,
    costoPorCubito,
    precioVentaPorCubito
  };
}

// Renderizar selector de sabores
function renderizarSelectorSabores() {
  const container = document.getElementById('saboresContainer');
  container.innerHTML = SABORES.map(sabor => {
    const cantidadIngredientes = recetas[sabor] ? recetas[sabor].length : 0;
    const activo = saborActual === sabor ? 'activo' : '';

    return `
      <button
        class="sabor-btn ${activo}"
        onclick="cambiarSabor('${sabor}')"
      >
        ${sabor}
        ${cantidadIngredientes > 0 ? `<span class="sabor-badge">${cantidadIngredientes}</span>` : ''}
      </button>
    `;
  }).join('');
}

// Renderizar alerta de advertencia
function renderizarAlerta() {
  const container = document.getElementById('alertaAdvertencia');
  
  if (hayAdvertencias()) {
    container.innerHTML = `
      <div class="alerta">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <div>
          <p class="alerta-titulo">Advertencia: Cantidad excedida</p>
          <p class="alerta-texto">Algunos ingredientes tienen una cantidad usada mayor a la cantidad total comprada. Revisa las filas marcadas en rojo.</p>
        </div>
      </div>
    `;
    container.style.display = 'block';
  } else {
    container.style.display = 'none';
  }
}

// Renderizar tabla de ingredientes
function renderizarTablaIngredientes() {
  const ingredientes = obtenerIngredientesActuales();
  const tablaContainer = document.getElementById('tablaContainer');
  const mensajeVacio = document.getElementById('mensajeVacio');
  const tbody = document.getElementById('tablaBody');

  if (ingredientes.length === 0) {
    tablaContainer.style.display = 'none';
    mensajeVacio.style.display = 'block';
    return;
  }

  tablaContainer.style.display = 'block';
  mensajeVacio.style.display = 'none';

  tbody.innerHTML = ingredientes.map((ingrediente, index) => {
    const precioPorUnidad = calcularPrecioPorUnidad(ingrediente);
    const costoUsado = calcularCostoUsado(ingrediente);
    const excedeCantidad = validarCantidad(ingrediente);
    const claseExcede = excedeCantidad ? 'fila-error' : (index % 2 === 0 ? 'fila-par' : '');

    return `
      <tr class="${claseExcede}">
        <td>
          <input
            type="text"
            value="${ingrediente.nombre}"
            onchange="actualizarIngrediente(${ingrediente.id}, 'nombre', this.value)"
            placeholder="Nombre"
          />
        </td>
        <td>
          <input
            type="text"
            value="${ingrediente.marca}"
            onchange="actualizarIngrediente(${ingrediente.id}, 'marca', this.value)"
            placeholder="Marca"
          />
        </td>
        <td>
          <input
            type="number"
            step="0.01"
            value="${ingrediente.cantidadTotal}"
            onchange="actualizarIngrediente(${ingrediente.id}, 'cantidadTotal', this.value)"
            placeholder="1000"
            class="input-numero ${excedeCantidad ? 'input-error' : ''}"
          />
        </td>
        <td>
          <input
            type="number"
            step="0.01"
            value="${ingrediente.precioTotal}"
            onchange="actualizarIngrediente(${ingrediente.id}, 'precioTotal', this.value)"
            placeholder="500"
            class="input-numero"
          />
        </td>
        <td class="precio-unidad">$${precioPorUnidad.toFixed(4)}</td>
        <td>
          <div class="contenedor-input-alerta">
            <input
              type="number"
              step="0.01"
              value="${ingrediente.cantidadUsada}"
              onchange="actualizarIngrediente(${ingrediente.id}, 'cantidadUsada', this.value)"
              placeholder="200"
              class="input-numero ${excedeCantidad ? 'input-error' : ''}"
            />
            ${excedeCantidad ? '<span class="icono-alerta">⚠️</span>' : ''}
          </div>
        </td>
        <td class="costo-usado">$${costoUsado.toFixed(2)}</td>
        <td class="texto-centro">
          <button
            onclick="eliminarIngrediente(${ingrediente.id})"
            class="btn-eliminar"
            title="Eliminar ingrediente"
          >
            🗑️
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

// Renderizar resumen de costos
function renderizarResumen() {
  const { costoTotal, gananciaTotal, costoConGanancia, costoPorCubito, precioVentaPorCubito } = calcularTotales();

  document.getElementById('costoTotal').textContent = `$${costoTotal.toFixed(2)}`;
  document.getElementById('gananciaTotal').textContent = `+$${gananciaTotal.toFixed(2)}`;
  document.getElementById('gananciaNeta').textContent = `$${gananciaTotal.toFixed(2)}`;
  document.getElementById('precioVentaTanda').textContent = `$${costoConGanancia.toFixed(2)}`;
  document.getElementById('costoPorCubito').textContent = `$${costoPorCubito.toFixed(2)}`;
  document.getElementById('precioVentaCubito').textContent = `$${precioVentaPorCubito.toFixed(2)}`;

  // Actualizar el label de ganancia con el porcentaje dinámico
  const gananciaLabel = document.querySelector('.resumen-label');
  if (gananciaLabel && gananciaLabel.textContent.includes('Ganancia')) {
    gananciaLabel.textContent = `Ganancia (${(margenGanancia * 100).toFixed(1)}%)`;
  }

  // Actualizar el label de precio venta con el porcentaje dinámico
  const precioVentaLabel = document.querySelector('.resumen-label-venta');
  if (precioVentaLabel) {
    precioVentaLabel.textContent = `🏷️ Precio Venta (con ${(margenGanancia * 100).toFixed(1)}% ganancia)`;
  }
}

// Función para exportar datos
function exportarDatos() {
  const datos = localStorage.getItem('recetasCubitos');
  if (!datos) {
    alert('No hay datos para exportar.');
    return;
  }

  const blob = new Blob([datos], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'recetas_calculadora.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Función para importar datos
function importarDatos(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const datos = JSON.parse(e.target.result);
      // Validar que sea un objeto
      if (typeof datos !== 'object' || datos === null) {
        throw new Error('Formato de archivo inválido.');
      }
      localStorage.setItem('recetasCubitos', JSON.stringify(datos));
      alert('Datos importados correctamente. La aplicación se recargará.');
      location.reload();
    } catch (error) {
      alert('Error al importar datos: ' + error.message);
    }
  };
  reader.readAsText(file);
}

// Renderizar toda la aplicación
function renderizarApp() {
  document.getElementById('tituloIngredientes').textContent = `Ingredientes - ${saborActual}`;
  document.getElementById('tituloResumen').textContent = `Resumen de Costos - ${saborActual}`;

  renderizarSelectorSabores();
  renderizarAlerta();
  renderizarTablaIngredientes();
  renderizarResumen();
}
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("service-worker.js")
    .then(() => console.log("Service Worker registrado"))
    .catch(err => console.error("Error:", err));
}