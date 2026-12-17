const API_URL = '/productos';
const LOCAL_PORTOVIEJO = { lat: -1.0447, lon: -80.4559 };
const form = document.getElementById('formProducto');
const inputId = document.getElementById('productoId');
const inputNombre = document.getElementById('nombre');
const inputCategoria = document.getElementById('categoria');
const inputPrecio = document.getElementById('precio');
const inputStock = document.getElementById('stock');
const tituloFormulario = document.getElementById('tituloFormulario');
const btnCancelar = document.getElementById('btnCancelar');
const tablaProductos = document.getElementById('tablaProductos');
const alerta = document.getElementById('alerta');
const infoEnvio = document.getElementById('infoEnvio');
const estadoRed = document.getElementById('estadoRed');

function mostrarAlerta(mensaje, tipo = 'exito') {
  alerta.textContent = mensaje;
  alerta.className = `alerta ${tipo}`;
  setTimeout(() => alerta.classList.add('oculto'), 5000);
}

async function cargarProductos(categoria = '') {
  try {
    const url = categoria ? `${API_URL}?categoria=${encodeURIComponent(categoria)}` : API_URL;
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error('Error al consultar el catálogo');
    const lista = await respuesta.json();
    renderizarTabla(lista);
  } catch (error) {
    tablaProductos.innerHTML = '<tr><td colspan="6" class="centrado">No se pudo conectar con el servidor. Verifique que Node.js esté activo.</td></tr>';
    mostrarAlerta('Error de conexión con el servidor al cargar productos.', 'error');
  }
}

function renderizarTabla(lista) {
  if (lista.length === 0) {
    tablaProductos.innerHTML = '<tr><td colspan="6" class="centrado">No hay productos registrados.</td></tr>';
    return;
  }
  tablaProductos.innerHTML = lista.map(p => `
    <tr>
      <td>${p.id}</td>
      <td>${p.nombre}</td>
      <td>${p.categoria}</td>
      <td>$${Number(p.precio).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>
        <button type="button" class="btn-editar" onclick="prepararEdicion(${p.id})">Editar</button>
        <button type="button" class="btn-eliminar" onclick="eliminarProducto(${p.id})">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = inputId.value;
  const datos = {
    nombre: inputNombre.value.trim(),
    categoria: inputCategoria.value.trim(),
    precio: inputPrecio.value === '' ? undefined : Number(inputPrecio.value),
    stock: inputStock.value === '' ? undefined : Number(inputStock.value)
  };
  const metodo = id ? 'PUT' : 'POST';
  const url = id ? `${API_URL}/${id}` : API_URL;
  try {
    const respuesta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(resultado.error || 'Error al guardar el producto.', 'error');
      return;
    }
    mostrarAlerta(id ? 'Producto actualizado correctamente.' : 'Producto registrado correctamente.');
    resetearFormulario();
    cargarProductos();
  } catch (error) {
    mostrarAlerta('No se pudo conectar con el servidor para guardar.', 'error');
  }
});

async function prepararEdicion(id) {
  try {
    const respuesta = await fetch(`${API_URL}/${id}`);
    const producto = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(producto.error || 'Producto no encontrado.', 'error');
      return;
    }
    inputId.value = producto.id;
    inputNombre.value = producto.nombre;
    inputCategoria.value = producto.categoria;
    inputPrecio.value = producto.precio;
    inputStock.value = producto.stock;
    tituloFormulario.textContent = `Editando Producto #${producto.id}`;
    btnCancelar.classList.remove('oculto');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    mostrarAlerta('Error de conexión al obtener el producto.', 'error');
  }
}

async function eliminarProducto(id) {
  if (!confirm('¿Seguro que desea eliminar este producto?')) return;
  try {
    const respuesta = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      mostrarAlerta(resultado.error || 'No se pudo eliminar.', 'error');
      return;
    }
    mostrarAlerta(resultado.mensaje || 'Producto eliminado.');
    cargarProductos();
  } catch (error) {
    mostrarAlerta('Error de conexión al eliminar el producto.', 'error');
  }
}

function resetearFormulario() {
  form.reset();
  inputId.value = '';
  tituloFormulario.textContent = 'Registrar Nuevo Producto';
  btnCancelar.classList.add('oculto');
}

btnCancelar.addEventListener('click', resetearFormulario);
document.getElementById('btnFiltrar').addEventListener('click', () => {
  cargarProductos(document.getElementById('filtroCategoria').value.trim());
});
document.getElementById('btnLimpiarFiltro').addEventListener('click', () => {
  document.getElementById('filtroCategoria').value = '';
  cargarProductos();
});

document.getElementById('btnUbicacion').addEventListener('click', () => {
  if (!('geolocation' in navigator)) {
    mostrarAlerta('Su navegador no soporta geolocalización.', 'error');
    return;
  }
  infoEnvio.textContent = 'Calculando distancia desde nuestro local en Portoviejo...';
  infoEnvio.classList.remove('oculto');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const km = calcularDistanciaKm(pos.coords.latitude, pos.coords.longitude, LOCAL_PORTOVIEJO.lat, LOCAL_PORTOVIEJO.lon);
      const costoEnvio = km <= 5 ? 2.00 : (2.00 + (km - 5) * 0.35);
      infoEnvio.textContent = `Ubicación detectada (precisión ~${Math.round(pos.coords.accuracy)} m). Distancia al local: ${km.toFixed(2)} km — Tarifa estimada de envío: $${costoEnvio.toFixed(2)} USD.`;
    },
    () => {
      infoEnvio.classList.add('oculto');
      mostrarAlerta('No se pudo obtener su ubicación para calcular el envío.', 'error');
    }
  );
});

function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function actualizarConexion() {
  const enLinea = navigator.onLine;
  estadoRed.textContent = enLinea ? 'En línea' : 'Sin conexión';
  estadoRed.className = `badge ${enLinea ? 'online' : 'offline'}`;
}

window.addEventListener('online', actualizarConexion);
window.addEventListener('offline', actualizarConexion);
actualizarConexion();
cargarProductos();
