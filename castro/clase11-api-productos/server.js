const express = require('express');
const app = express();
const PORT = 3001;
app.use(express.json());
let productos = [{ id: 1, nombre: 'Laptop', precio: 850 }, { id: 2, nombre: 'Mouse', precio: 25 }];
app.get('/api/productos', (req, res) => res.json(productos));
app.post('/api/productos', (req, res) => { const nuevo = { id: productos.length + 1, ...req.body }; productos.push(nuevo); res.status(201).json(nuevo); });
app.listen(PORT, () => console.log(`API Productos corriendo en http://localhost:${PORT}`));
