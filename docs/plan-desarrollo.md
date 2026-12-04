# Plan de Desarrollo — E-commerce MVP

## 1. Objetivo

Desarrollar una plataforma de comercio electrónico básica que permita:

- Mostrar productos y categorías.
- Buscar productos.
- Agregar productos al carrito.
- Registrar pedidos.
- Permitir pago contra entrega.
- Administrar productos, categorías y pedidos desde un panel administrativo.

El objetivo inicial es contar con una versión funcional que permita validar el negocio antes de incorporar funcionalidades avanzadas.

---

# 2. Alcance del MVP

## Cliente

- Página de inicio.
- Catálogo de productos.
- Categorías.
- Buscador.
- Detalle de producto.
- Carrito.
- Checkout.
- Registro de datos del cliente.
- Dirección de entrega.
- Pago contra entrega.
- Confirmación del pedido.

## Administrador

- Inicio de sesión.
- Dashboard básico.
- Gestión de productos.
- Gestión de categorías.
- Gestión de inventario.
- Gestión de pedidos.
- Consulta de información del cliente.
- Cambio de estado del pedido.

---

# 3. Funcionalidades

## 3.1 Página de inicio

### Requisitos

- Mostrar banner principal.
- Mostrar categorías principales.
- Mostrar productos destacados.
- Mostrar productos recientes.
- Navegación hacia el catálogo.

---

## 3.2 Categorías

### Funcionalidades

- Listar categorías.
- Mostrar productos por categoría.
- Filtrar productos por categoría.

### Datos

- ID
- Nombre
- Slug
- Descripción
- Imagen
- Estado

---

## 3.3 Productos

### Funcionalidades

- Listar productos.
- Buscar productos.
- Filtrar por categoría.
- Ver detalle.
- Agregar al carrito.

### Datos

- ID
- Nombre
- Slug
- Descripción
- Precio
- Precio anterior
- Stock
- SKU
- Imagen principal
- Estado
- Categoría
- Fecha de creación

---

## 3.4 Detalle del producto

Debe mostrar:

- Nombre.
- Imágenes.
- Precio.
- Precio anterior, si existe.
- Descripción.
- Disponibilidad.
- Stock.
- Categoría.
- Cantidad.
- Botón "Agregar al carrito".

---

# 4. Carrito de compras

## Funcionalidades

- Agregar productos.
- Modificar cantidad.
- Eliminar productos.
- Mostrar subtotal.
- Mostrar costo de envío.
- Mostrar total.

### Reglas

- No permitir cantidades mayores al stock disponible.
- No permitir agregar productos sin stock.
- Actualizar automáticamente los totales.

---

# 5. Checkout

El cliente deberá proporcionar:

### Información personal

- Nombre completo.
- Teléfono.
- Correo electrónico (opcional).

### Dirección

- Departamento.
- Municipio.
- Dirección exacta.
- Referencia.

### Método de pago

Para el MVP:

- Pago contra entrega.

### Resumen

Mostrar:

- Productos.
- Cantidades.
- Subtotal.
- Envío.
- Total.
- Método de pago.
- Dirección.

---

# 6. Pedidos

## Estados

```text
PENDIENTE
    ↓
CONFIRMADO
    ↓
PREPARANDO
    ↓
ENVIADO
    ↓
ENTREGADO