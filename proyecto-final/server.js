const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

let productos = [
  { id: 1, nombre: 'Laptop Dell Inspiron', categoria: 'Computadores', precio: 850, stock: 5 },
  { id: 2, nombre: 'Mouse Inalambrico Logitech', categoria: 'Perifericos', precio: 25, stock: 18 },
  { id: 3, nombre: 'Teclado Mecanico RGB', categoria: 'Perifericos', precio: 60, stock: 10 }
];
let siguienteId = 4;

// 1. GET: Listar todos los productos (o filtrar por categoria)
app.get('/productos', (req, res) => {
  const { categoria } = req.query;
  if (categoria) {
    const filtrados = productos.filter(p => p.categoria.toLowerCase() === categoria.toLowerCase());
    return res.json(filtrados);
  }
  res.json(productos);
});

// 2. GET: Obtener un producto por su ID
app.get('/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const producto = productos.find(p => p.id === id);
  if (!producto) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }
  res.json(producto);
});

// 3. POST: Crear un producto nuevo con validaciones
app.post('/productos', (req, res) => {
  const { nombre, categoria, precio, stock } = req.body;

  if (!nombre || !categoria || precio === undefined || stock === undefined) {
    return res.status(400).json({ error: 'Los campos nombre, categoria, precio y stock son obligatorios' });
  }

  if (isNaN(Number(precio)) || Number(precio) < 0 || isNaN(Number(stock)) || Number(stock) < 0) {
    return res.status(400).json({ error: 'El precio y el stock deben ser numeros validos mayores o iguales a cero' });
  }

  const nuevo = {
    id: siguienteId++,
    nombre: String(nombre).trim(),
    categoria: String(categoria).trim(),
    precio: Number(precio),
    stock: Number(stock)
  };

  productos.push(nuevo);
  res.status(201).json(nuevo);
});

// 4. PUT: Actualizar un producto existente
app.put('/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const producto = productos.find(p => p.id === id);

  if (!producto) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }

  const { nombre, categoria, precio, stock } = req.body;

  if (precio !== undefined && (isNaN(Number(precio)) || Number(precio) < 0)) {
    return res.status(400).json({ error: 'El precio debe ser un numero valido mayor o igual a cero' });
  }

  if (stock !== undefined && (isNaN(Number(stock)) || Number(stock) < 0)) {
    return res.status(400).json({ error: 'El stock debe ser un numero valido mayor o igual a cero' });
  }

  if (nombre !== undefined) producto.nombre = String(nombre).trim();
  if (categoria !== undefined) producto.categoria = String(categoria).trim();
  if (precio !== undefined) producto.precio = Number(precio);
  if (stock !== undefined) producto.stock = Number(stock);

  res.json(producto);
});

// 5. DELETE: Eliminar un producto
app.delete('/productos/:id', (req, res) => {
  const id = Number(req.params.id);
  const existe = productos.some(p => p.id === id);

  if (!existe) {
    return res.status(404).json({ error: 'Producto no encontrado' });
  }

  productos = productos.filter(p => p.id !== id);
  res.json({ mensaje: 'Producto eliminado correctamente' });
});

app.listen(PORT, () => {
  console.log('Servidor del Proyecto Final ejecutandose en http://localhost:' + PORT);
});