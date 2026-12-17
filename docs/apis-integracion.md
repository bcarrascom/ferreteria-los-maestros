# Documento APIs e Integración

**Proyecto:** Tienda online Ferretería Los Maestros
**Asignatura:** DSY1104 Desarrollo Fullstack II, Duoc UC
**Título:** Documentación de la API REST y de su integración con el frontend
**Versión del documento:** 1.0
**Fecha de creación:** 13 de diciembre de 2026
**Repositorio:** https://github.com/bcarrascom/ferreteria-los-maestros

---

## Índice

1. Descripción general
2. Información general
3. Arquitectura de la integración
4. Modelo de la base de datos
5. Documentación de endpoints
6. Integración con el frontend
7. Pruebas y resultados de la comunicación
8. Verificación visual (capturas)
9. Conclusiones

---

## 1. Descripción general

En este documento se describe la API REST de la tienda online de Ferretería Los Maestros y cómo el frontend en React se comunica con ella. Va dirigido a desarrolladores y a quienes administran el sistema. Explica:

- el modelo de la base de datos;
- los endpoints de los tres microservicios;
- cómo los usa cada vista del frontend;
- los dos flujos principales: la compra de punta a punta y la renovación de la sesión;
- las pruebas que comprueban que la comunicación funciona, con sus resultados en el sistema desplegado.

Este documento complementa a la Documentación de APIs (Excel, Anexo 3), que detalla las entradas, respuestas y roles de cada endpoint, y al ERS, que define los requisitos.

---

## 2. Información general

| Elemento | Valor |
|---|---|
| URL de la tienda | http://3.233.38.31/ |
| URL de la API | http://3.233.38.31/api/v1 |
| URL Swagger ms-usuarios | http://3.233.38.31:8081/swagger-ui.html |
| URL Swagger ms-catalogo | http://3.233.38.31:8082/swagger-ui.html |
| URL Swagger ms-ventas | http://3.233.38.31:8083/swagger-ui.html |
| Versión de la API | v1 (en la ruta: `/api/v1/...`) |
| Formato | JSON (`Content-Type: application/json`) |
| Autenticación | JWT en el header `Authorization: Bearer <access token>` |
| Despliegue | AWS EC2 (Ubuntu 24.04) con Docker Compose: nginx, 3 microservicios y MySQL 8.4 |
| Backend | Java 17, Spring Boot 4.1, Spring Security, Spring Data JPA, springdoc-openapi |
| Frontend | React 19, Vite, React Router 7, React Bootstrap, `fetch` nativo |

---

## 3. Arquitectura de la integración

### 3.1 Vista general

**Figura 1.** Arquitectura de la integración.

```
Navegador ──> nginx :80 ──┬── /                                      → frontend compilado (React)
                          ├── /api/v1/auth, /api/v1/usuarios         → ms-usuarios :8081
                          ├── /api/v1/productos, /api/v1/categorias  → ms-catalogo :8082
                          ├── /api/v1/boletas                        → ms-ventas   :8083
                          └── cualquier otra /api/...                → 404 (no se publica)

ms-ventas ──(red interna de Docker, header X-API-KEY)──> ms-catalogo /api/v1/interno/stock/**

ms-usuarios ──> MySQL db_usuarios
ms-catalogo ──> MySQL db_catalogo
ms-ventas   ──> MySQL db_ventas
```

*Nota: nginx es el único punto de entrada. Como el frontend y la API comparten el mismo origen, el navegador no aplica restricciones de CORS.*

### 3.2 Componentes

| Componente | Puerto | Base de datos | Responsabilidad |
|---|---|---|---|
| nginx | 80 (público) | — | Sirve el frontend compilado y reparte `/api/v1/...` al microservicio que corresponde. |
| ms-usuarios | 8081 | `db_usuarios` | Cuentas, inicio de sesión, registro y emisión de los tokens JWT. |
| ms-catalogo | 8082 | `db_catalogo` | Categorías, productos y stock. |
| ms-ventas | 8083 | `db_ventas` | Compras (boletas) y gestión de órdenes. |
| MySQL 8.4 | 3306 (solo red interna) | 3 esquemas | Persistencia. No tiene puerto publicado hacia internet. |

Los puertos 8081 a 8083 se publican solo para mostrar Swagger. El frontend nunca los usa: todas sus peticiones pasan por nginx en el puerto 80.

### 3.3 Cómo se comunican las partes

1. **Frontend → API.** El frontend usa rutas relativas (`/api/v1/productos`). En producción las recibe nginx; en desarrollo, el proxy de Vite. Así el código del frontend es el mismo en ambos entornos.
2. **Validación del token.** ms-usuarios firma los tokens con HS256. ms-catalogo y ms-ventas tienen el mismo secreto (`JWT_SECRET`) y verifican la firma por su cuenta en su `JwtFiltro`, sin llamar a ms-usuarios. Si ms-usuarios se cae, el catálogo y las compras siguen funcionando para quien ya tiene sesión.
3. **ms-ventas → ms-catalogo.** Al registrar una compra, ms-ventas llama a los endpoints internos de stock de ms-catalogo por la red interna de Docker (`CATALOGO_URL`). Se autentica con la clave compartida `X-API-KEY` (`INTERNAL_API_KEY`). Los tiempos de espera son cortos (2 s para conectar, 5 s para leer): si ms-catalogo no responde, la compra falla rápido con 503.
4. **Secretos.** `JWT_SECRET`, `INTERNAL_API_KEY` y las contraseñas de MySQL viven en un archivo `.env` del servidor, fuera del repositorio.

---

## 4. Modelo de la base de datos

### 4.1 Un esquema por microservicio

Cada microservicio tiene su propio esquema en MySQL y ningún servicio lee las tablas de otro. Por eso no hay claves foráneas entre esquemas. La boleta guarda dos referencias lógicas: el `usuario_id` del comprador y el `producto_codigo` de cada ítem. El script `despliegue/mysql/init.sql` crea los tres esquemas y Hibernate crea las tablas a partir de las entidades JPA. Al arrancar, cada servicio carga datos iniciales si sus tablas están vacías: las cuentas de demostración, y las 9 categorías y el catálogo.

**Figura 2.** Modelo de datos por microservicio.

```
db_usuarios                 db_catalogo                          db_ventas
┌──────────────┐            ┌──────────────┐                     ┌────────────────┐
│ USUARIO      │            │ CATEGORIA    │                     │ BOLETA         │
│ PK id        │            │ PK id        │                     │ PK id          │
│ rut (único)  │            │ nombre(único)│                     │ fecha          │
│ correo(único)│            │ descripcion  │                     │ usuario_id ┄┄┄┄┼┄┄> USUARIO.id (lógica, nulo si invitado)
│ password     │            └──────┬───────┘                     │ nombre_cliente │
│ rol, activo  │                   │ 1:N                         │ correo_cliente │
│ ...          │            ┌──────┴───────┐                     │ total, estado  │
└──────────────┘            │ PRODUCTO     │                     └───────┬────────┘
                            │ PK id        │                             │ 1:N
                            │ codigo(único)│<┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┐            ┌───────┴────────┐
                            │ precio_venta │                │            │ DETALLE_BOLETA │
                            │ stock, ...   │                └┄┄┄┄┄┄┄┄┄┄┄┄┤ producto_codigo│
                            │ FK categoria │                             │ nombre_producto│
                            └──────────────┘                             │ precio_unitario│
                                                                         │ cantidad       │
                                                                         │ subtotal       │
                                                                         └────────────────┘
```

*Nota: las líneas continuas son claves foráneas dentro de un esquema y las punteadas son referencias lógicas entre esquemas, sin clave foránea. El detalle de cada columna está en el ERS, sección 9.*

### 4.2 Tablas

| Esquema | Tabla | Columnas principales | Relaciones y reglas |
|---|---|---|---|
| db_usuarios | USUARIO | id, rut, nombre, apellidos, correo, password, telefono, region, comuna, direccion, rol, activo, creado_en | `rut` y `correo` únicos. `password` guarda el hash BCrypt, nunca el texto. `rol`: ADMINISTRADOR, VENDEDOR o CLIENTE. |
| db_catalogo | CATEGORIA | id, nombre, descripcion | `nombre` único. Una categoría tiene muchos productos (1:N). |
| db_catalogo | PRODUCTO | id, codigo, nombre, marca, unidad, subcategoria, precio_compra, precio_venta, stock, stock_minimo, categoria_id | `codigo` único en mayúsculas. FK `categoria_id` → CATEGORIA. Stock crítico cuando `stock <= stock_minimo`. |
| db_ventas | BOLETA | id, fecha, usuario_id, nombre_cliente, correo_cliente, rut_cliente, total, estado | `usuario_id` nulo si compró un invitado. `total` lo calcula el servidor. `estado` sigue el flujo RECIBIDA → EN_PREPARACION → LISTA_PARA_RETIRO → ENTREGADA, o ANULADA. |
| db_ventas | DETALLE_BOLETA | id, boleta_id, producto_codigo, nombre_producto, precio_unitario, cantidad, subtotal | FK `boleta_id` → BOLETA. Una boleta tiene uno o más detalles (1:N), que se guardan y se eliminan junto con ella. |

### 4.3 Decisiones del modelo

- **La boleta copia el nombre y el precio de cada producto.** Si el administrador cambia el precio o elimina el producto después, la boleta sigue mostrando lo que se cobró. Es un registro histórico, no una vista del catálogo actual.
- **La boleta copia el nombre y el correo del cliente.** Así también se guardan los datos del comprador invitado, que no tiene cuenta, y una orden no cambia si después se edita o elimina el usuario.
- **Los precios son enteros.** El peso chileno no tiene decimales. `total` y `subtotal` son BIGINT para que una compra grande no se desborde.
- **El stock se descuenta con un UPDATE condicional.** La consulta es `UPDATE producto SET stock = stock - :cantidad WHERE codigo = :codigo AND stock >= :cantidad`. Si dos personas compran la última unidad al mismo tiempo, MySQL bloquea la fila: la segunda actualización ya no cumple la condición y afecta 0 filas, así que la segunda compra recibe 409 y el stock nunca queda negativo.

---

## 5. Documentación de endpoints

La API tiene **27 endpoints**: 9 en ms-usuarios, 12 en ms-catalogo y 6 en ms-ventas. Esta sección resume cada uno. El Excel del Anexo 3 trae las entradas, todas las respuestas y las observaciones de cada endpoint.

**Respuestas comunes:**

| Código | Significado |
|---|---|
| 200, 201, 204 | Correcto. 201 trae el header `Location` con la ruta del recurso nuevo. |
| 400 | Datos inválidos. En los errores de validación, `detalles` trae un mensaje por campo. |
| 401 | Sin token, o token inválido o vencido. También en endpoints públicos si se envía un token inválido. |
| 403 | El rol no tiene permiso. |
| 404 | No existe el recurso. |
| 409 | Se viola una regla de negocio (duplicado, stock insuficiente, transición no permitida…). |
| 503 | ms-ventas no pudo comunicarse con ms-catalogo. |

**Formato de error** (igual en los tres servicios):

```json
{ "timestamp": "2026-12-13T23:58:29", "status": 409, "error": "Conflict",
  "mensaje": "Stock insuficiente para MC001: solicitado 999, disponible 80",
  "ruta": "/api/v1/boletas" }
```

### 5.1 ms-usuarios (puerto 8081)

| Método | Ruta | Descripción | Autenticación | Respuestas |
|---|---|---|---|---|
| POST | `/api/v1/auth/login` | Inicia sesión y entrega el par de tokens. | No | 200, 400, 401 |
| POST | `/api/v1/auth/registro` | Crea una cuenta CLIENTE e inicia sesión. | No | 201, 400, 409 |
| POST | `/api/v1/auth/refresh` | Renueva el par de tokens (rotación). | No (refresh token en el cuerpo) | 200, 401 |
| GET | `/api/v1/usuarios/me` | Datos del usuario de la sesión. | Sí, cualquier rol | 200, 401 |
| GET | `/api/v1/usuarios?rol=` | Lista los usuarios. | Sí, ADMINISTRADOR | 200, 401, 403 |
| GET | `/api/v1/usuarios/{id}` | Detalle de un usuario. | Sí, ADMINISTRADOR | 200, 401, 403, 404 |
| POST | `/api/v1/usuarios` | Crea un usuario con cualquier rol. | Sí, ADMINISTRADOR | 201, 400, 401, 403, 409 |
| PUT | `/api/v1/usuarios/{id}` | Actualiza los datos y el rol. | Sí, ADMINISTRADOR | 200, 400, 401, 403, 404, 409 |
| DELETE | `/api/v1/usuarios/{id}` | Elimina un usuario. | Sí, ADMINISTRADOR | 204, 401, 403, 404, 409 |

### 5.2 ms-catalogo (puerto 8082)

| Método | Ruta | Descripción | Autenticación | Respuestas |
|---|---|---|---|---|
| GET | `/api/v1/categorias` | Lista las categorías con su cantidad de productos. | No | 200, 401 |
| GET | `/api/v1/categorias/{id}` | Detalle de una categoría. | No | 200, 400, 401, 404 |
| POST | `/api/v1/categorias` | Crea una categoría. | Sí, ADMINISTRADOR | 201, 400, 401, 403, 409 |
| PUT | `/api/v1/categorias/{id}` | Actualiza una categoría. | Sí, ADMINISTRADOR | 200, 400, 401, 403, 404, 409 |
| DELETE | `/api/v1/categorias/{id}` | Elimina una categoría sin productos. | Sí, ADMINISTRADOR | 204, 401, 403, 404, 409 |
| GET | `/api/v1/productos?categoria=&q=` | Lista los productos. | No | 200, 400, 401 |
| GET | `/api/v1/productos/{codigo}` | Detalle de un producto. | No | 200, 401, 404 |
| POST | `/api/v1/productos` | Crea un producto. | Sí, ADMINISTRADOR | 201, 400, 401, 403, 404, 409 |
| PUT | `/api/v1/productos/{codigo}` | Actualiza un producto. | Sí, ADMINISTRADOR | 200, 400, 401, 403, 404 |
| DELETE | `/api/v1/productos/{codigo}` | Elimina un producto. | Sí, ADMINISTRADOR | 204, 401, 403, 404 |
| POST | `/api/v1/interno/stock/descuento` | Descuenta stock de varios productos, todo o nada. | Sí, `X-API-KEY` (solo ms-ventas) | 200, 400, 401, 404, 409 |
| POST | `/api/v1/interno/stock/reposicion` | Devuelve stock (compensación o anulación). | Sí, `X-API-KEY` (solo ms-ventas) | 204, 400, 401 |

### 5.3 ms-ventas (puerto 8083)

| Método | Ruta | Descripción | Autenticación | Respuestas |
|---|---|---|---|---|
| POST | `/api/v1/boletas` | Registra una compra. | Opcional: invitado o CLIENTE | 201, 400, 401, 403, 404, 409, 503 |
| GET | `/api/v1/boletas?estado=` | Lista las órdenes, más recientes primero. | Sí, ADMINISTRADOR o VENDEDOR | 200, 401, 403 |
| GET | `/api/v1/boletas/mias` | Compras del cliente de la sesión. | Sí, CLIENTE | 200, 401, 403 |
| GET | `/api/v1/boletas/{id}` | Detalle de una orden. | Sí, ADMINISTRADOR o VENDEDOR | 200, 401, 403, 404 |
| PATCH | `/api/v1/boletas/{id}/estado` | Cambia el estado de una orden. | Sí, ADMINISTRADOR | 200, 400, 401, 403, 404, 409 |
| DELETE | `/api/v1/boletas/{id}` | Elimina una orden. | Sí, ADMINISTRADOR | 204, 401, 403, 404 |

### 5.4 Detalle de los endpoints principales de la integración

**POST /api/v1/auth/login**

- **Descripción:** inicia sesión y entrega el par de tokens.
- **Método:** POST.
- **Datos de entrada:** `{ "correo": "cliente@ferreteria.cl", "password": "********" }`
- **Respuesta:**
  - 200: `{ "accessToken": "eyJ...", "refreshToken": "eyJ...", "tipo": "Bearer", "expiraEn": 900, "usuario": { ... } }`.
  - 400 si falta un dato.
  - 401 "Correo o contraseña incorrectos".
- **Autenticación:** no.
- **Observaciones:**
  - El access token dura 15 minutos y el refresh token 7 días.
  - El mensaje de error es el mismo si el correo no existe o si la contraseña es incorrecta, para no revelar qué correos tienen cuenta.

**POST /api/v1/auth/refresh**

- **Descripción:** renueva la sesión.
- **Método:** POST.
- **Datos de entrada:** `{ "refreshToken": "eyJ..." }`
- **Respuesta:**
  - 200 con un par nuevo de tokens.
  - 401 si el token es inválido, está vencido o no es de tipo refresh.
- **Autenticación:** no lleva header; el refresh token va en el cuerpo.
- **Observaciones:**
  - Cada renovación entrega también un refresh token nuevo (rotación).
  - Un access token enviado aquí responde 401, y un refresh token usado como access en cualquier otro endpoint también.

**GET /api/v1/productos**

- **Descripción:** lista el catálogo.
- **Método:** GET.
- **Datos de entrada:** filtros opcionales `?categoria={id}&q={texto}`.
- **Respuesta:**
  - 200 con la lista ordenada por código.
  - 400 si `categoria` no es un número.
  - 401 si se envía un token inválido.
- **Autenticación:** no.
- **Observaciones:**
  - Si la petición trae el token de un ADMINISTRADOR, cada producto incluye `precioCompra`. Para los demás va `null`, porque el margen no es público.
  - `stockBajo` indica si `stock <= stockMinimo`.

**POST /api/v1/boletas**

- **Descripción:** registra una compra.
- **Método:** POST.
- **Datos de entrada:**
  ```json
  { "comprador": { "nombre": "Juan Pérez", "correo": "juan@correo.cl", "rut": "12345678-5" },
    "items": [ { "codigo": "MC001", "cantidad": 2 } ] }
  ```
- **Respuesta:**
  - 201 con la boleta y el header `Location`:
    ```json
    { "id": 6, "fecha": "...", "usuarioId": null, "nombreCliente": "Juan Pérez",
      "correoCliente": "juan@correo.cl", "rutCliente": "12345678-5", "estado": "RECIBIDA", "total": 12980,
      "items": [ { "codigo": "MC001", "nombre": "...", "precioUnitario": 6490, "cantidad": 2, "subtotal": 12980 } ] }
    ```
  - 400 datos inválidos.
  - 403 si el token es de VENDEDOR o ADMINISTRADOR.
  - 404 si un producto no existe.
  - 409 si no hay stock suficiente.
  - 503 si ms-catalogo no responde.
- **Autenticación:** opcional. Sin token compra un invitado; con token de CLIENTE el campo `comprador` se ignora y los datos salen del token.
- **Observaciones:** el frontend nunca envía precios ni totales. Los calcula ms-ventas con los precios que entrega ms-catalogo.

**PATCH /api/v1/boletas/{id}/estado**

- **Descripción:** cambia el estado de una orden.
- **Método:** PATCH.
- **Datos de entrada:** `{ "estado": "EN_PREPARACION" }`
- **Respuesta:**
  - 200 con la orden actualizada.
  - 409 si la transición no está permitida (por ejemplo, saltarse un estado o cambiar una orden ENTREGADA).
- **Autenticación:** sí, ADMINISTRADOR.
- **Observaciones:** al anular, ms-ventas repone el stock en ms-catalogo antes de guardar el nuevo estado.

---

## 6. Integración con el frontend

### 6.1 Capa de acceso a la API

El frontend se comunica con el backend mediante `fetch`. Todas las llamadas pasan por una sola función, `pedir()` en `frontend/src/api/cliente.js`, que:

1. **Arma la petición:** convierte el cuerpo a JSON y pone `Content-Type: application/json`.
2. **Agrega el token:** si hay sesión, añade `Authorization: Bearer <access token>`, leído de `localStorage`.
3. **Renueva la sesión una sola vez:** si la respuesta es 401 y había token, llama a `/auth/refresh`, guarda el par nuevo y repite la petición original una vez.
   - Si varias peticiones reciben 401 al mismo tiempo, todas esperan la misma renovación. Si cada una renovara por su cuenta, el refresh token rotaría varias veces y las demás peticiones quedarían con un token ya reemplazado.
4. **Unifica los errores:** si la respuesta no es correcta, lanza un `ErrorApi { status, mensaje, detalles }` con el mensaje que envió el backend. Las vistas muestran ese mensaje al usuario.

Sobre `pedir()` hay un archivo por recurso. Las vistas importan funciones con nombre de negocio y no ven URLs:

| Archivo | Funciones | Endpoints |
|---|---|---|
| `api/auth.js` | `iniciarSesion`, `registrarCliente` | `POST /auth/login`, `POST /auth/registro` |
| `api/cliente.js` | `renovarSesion` (interna de `pedir`) | `POST /auth/refresh` |
| `api/usuarios.js` | `obtenerMiCuenta`, `listarUsuarios`, `crearUsuario`, `actualizarUsuario`, `eliminarUsuario` | `/usuarios/me`, `/usuarios`, `/usuarios/{id}` |
| `api/categorias.js` | `listarCategorias`, `obtenerCategoria`, `crearCategoria`, `actualizarCategoria`, `eliminarCategoria` | `/categorias`, `/categorias/{id}` |
| `api/productos.js` | `listarProductos`, `obtenerProducto`, `crearProducto`, `actualizarProducto`, `eliminarProducto` | `/productos`, `/productos/{codigo}` |
| `api/boletas.js` | `comprar`, `listarBoletas`, `obtenerBoleta`, `misCompras`, `cambiarEstado`, `eliminarBoleta` | `/boletas`, `/boletas/mias`, `/boletas/{id}`, `/boletas/{id}/estado` |

`api/productos.js` también traduce entre los nombres de la API y los del frontend. `desdeApi` convierte `precioVenta` en `precio_venta_clp`, y `haciaApi` hace lo contrario al guardar. Si la API cambia un nombre, solo se ajusta ese archivo.

### 6.2 Qué vista usa cada endpoint

| Vista (ruta) | Rol | Llamadas |
|---|---|---|
| App (al cargar, compartido) | Todos | `GET /productos`. Si el access token guardado venció, primero `POST /auth/refresh`. |
| Inicio, Catálogo, Detalle de producto (`/`, `/catalogo`, `/catalogo/:codigo`) | Todos | Usan el catálogo que App ya cargó; no hacen llamadas propias. |
| Inicio de sesión (`/acceso`) | Invitado | `POST /auth/login` |
| Registro (`/registro`) | Invitado | `POST /auth/registro` |
| Checkout (`/checkout`) | Invitado, CLIENTE | `GET /usuarios/me` (solo CLIENTE) y `POST /boletas` |
| Mi cuenta (`/cuenta`) | CLIENTE | `GET /usuarios/me` y `GET /boletas/mias` |
| Órdenes (`/admin/ordenes`, `/vendedor/ordenes`) | ADMINISTRADOR, VENDEDOR | `GET /boletas?estado=` |
| Detalle de orden (`.../ordenes/:id`) | ADMINISTRADOR, VENDEDOR | `GET /boletas/{id}`. Solo el administrador: `PATCH /boletas/{id}/estado` y `DELETE /boletas/{id}`. |
| Panel del administrador (`/admin`) | ADMINISTRADOR | `GET /boletas` (indicadores de órdenes y total vendido) |
| Usuarios (`/admin/usuarios`) | ADMINISTRADOR | `GET`, `POST`, `PUT` y `DELETE` en `/usuarios` |
| Productos (`/admin/productos`) | ADMINISTRADOR | `GET /categorias` y `POST`, `PUT` y `DELETE` en `/productos` |
| Categorías (`/admin/categorias`) | ADMINISTRADOR | `GET`, `POST`, `PUT` y `DELETE` en `/categorias` |

Las vistas de administración y de vendedor están protegidas en el frontend por `RutaProtegida`, que revisa el rol del token. Esa protección solo hace la interfaz coherente. La seguridad real está en el backend: si alguien llama a la API sin el rol correcto, recibe 401 o 403 aunque se salte el frontend.

### 6.3 Flujo de autenticación y renovación de la sesión

1. **Inicio de sesión.** La vista `Acceso` llama a `iniciarSesion`, que hace `POST /auth/login`. El frontend guarda el par de tokens en `localStorage` (`sesion-ferreteria`) y obtiene el nombre y el rol leyendo el contenido (payload) del access token.
2. **Recarga de la página.** App lee los tokens guardados. Si el access token sigue vigente, restaura la sesión sin llamar al servidor. Si venció, llama a `renovarSesion()` y espera la respuesta antes de mostrar las rutas protegidas.
3. **Peticiones normales.** Cada llamada lleva `Authorization: Bearer <access token>`.
4. **Token vencido durante el uso.** El servicio responde 401 y `pedir()` llama a `POST /auth/refresh`:
   - Si la renovación funciona, guarda el par nuevo y repite la petición, que ahora responde 200. El usuario no se entera.
   - Si falla (por ejemplo, porque el refresh token también venció), `pedir()` borra la sesión y emite el evento `sesion-expirada`. App lo escucha, limpia el usuario y lleva a `/acceso`.

### 6.4 Flujo de una compra de punta a punta

1. **Frontend: Checkout.**
   - El invitado llena nombre, correo y RUT (opcional), validados en tiempo real con las mismas reglas de ms-ventas.
   - Al confirmar, el botón se deshabilita para que un doble clic no genere dos boletas.
   - `comprar()` envía a `POST /api/v1/boletas` **solo códigos y cantidades**, más los datos del comprador si es invitado.
2. **nginx** reenvía la petición a ms-ventas.
3. **ms-ventas: seguridad.** `JwtFiltro` revisa el token:
   - Sin token, la compra es de un invitado.
   - Con token de CLIENTE, toma los datos del token.
   - Con token de VENDEDOR o ADMINISTRADOR, responde 403.
4. **ms-ventas: validación.** Valida la entrada (400 si algo falla), suma los códigos repetidos y normaliza los códigos a mayúsculas.
5. **ms-ventas → ms-catalogo.** `CatalogoClient` llama a `POST /api/v1/interno/stock/descuento` con `X-API-KEY`.
6. **ms-catalogo: descuento atómico.** `StockService` descuenta cada producto con el UPDATE condicional, dentro de una sola transacción.
   - Si un producto no existe, responde 404. Si uno no tiene stock suficiente, responde 409.
   - En ambos casos la transacción se revierte y no se descuenta nada.
   - Si todo sale bien, devuelve el nombre y el precio actual de cada producto.
7. **ms-ventas: guardado.** Con esos precios calcula subtotales y total, y guarda la boleta con sus detalles (estado RECIBIDA).
   - **Compensación:** si guardar falla, llama a `POST /interno/stock/reposicion` para devolver el stock y responde el error.
   - Una transacción de base de datos no puede deshacer una llamada HTTP a otro servicio; por eso se compensa con una segunda llamada.
8. **Respuesta.** ms-ventas responde 201 con la boleta. Los errores de ms-catalogo (404 y 409) se reenvían con el mismo código y mensaje; si ms-catalogo no responde, el resultado es 503.
9. **Frontend: resultado.**
   - **Si sale bien:** App vacía el carrito, recarga el catálogo porque el stock cambió, y el usuario va a `/compra/exitosa`. Ahí se muestran el número de boleta, los ítems y el total **que devolvió el backend**.
   - **Si falla:** va a `/compra/fallida` con el mensaje del backend, por ejemplo "Stock insuficiente para MC001: solicitado 5, disponible 3", y el carrito no se vacía para que pueda corregirlo y reintentar.

### 6.5 Cómo muestra el frontend cada error

| Código | Qué ve el usuario |
|---|---|
| 400 | Los mensajes de `detalles` aparecen bajo cada campo del formulario, igual que los errores de la validación del frontend. |
| 401 | Si había sesión, se intenta renovar sin que el usuario lo note. Si no se puede, se cierra la sesión y aparece el inicio de sesión. En el login se muestra "Correo o contraseña incorrectos". |
| 403 | El frontend no ofrece acciones que el rol no puede hacer. Si alguien escribe una ruta a mano, `RutaProtegida` muestra "Acceso restringido". |
| 404, 409 | Se muestra el mensaje del backend en una alerta. Ejemplos: "No se puede eliminar la categoría Pinturas: tiene 9 productos" o la página de compra fallida. |
| 503 o sin conexión | La compra va a compra fallida con un mensaje para reintentar. Las vistas de listas muestran un estado de error. |

---

## 7. Pruebas y resultados de la comunicación

### 7.1 Pruebas automáticas de la integración

| Lado | Prueba | Qué comprueba | Pruebas |
|---|---|---|---|
| Frontend | `api/cliente.spec.jsx` | `pedir()` agrega el token, envía JSON, transforma los errores en `ErrorApi`, renueva una sola vez ante un 401 (también con peticiones simultáneas) y cierra la sesión si la renovación falla. | 8 |
| Frontend | `api/auth`, `usuarios`, `categorias`, `productos`, `boletas` | Cada función llama a la URL y al método correctos con el cuerpo esperado. `comprar` envía solo código y cantidad. | 27 |
| ms-usuarios | `SeguridadUsuariosTest`, `SeguridadBaseTest` (MockMvc) | Login, registro y renovación con la cadena de seguridad completa; 401 y 403 por rol; refresh token rechazado como access. | 17 |
| ms-catalogo | `SeguridadBaseTest`, `ProductoControllerTest`, `CategoriaControllerTest` (MockMvc) | GET públicos, escritura solo del administrador, 401 con tokens vencidos, de otra clave o de otro emisor; códigos 201, 204, 400, 404 y 409. | 49 |
| ms-catalogo | `StockInternoControllerTest` (MockMvc) | Endpoints internos: exigen `X-API-KEY`, descuento todo o nada y reposición. | 13 |
| ms-catalogo | `OpenApiContratoTest` (MockMvc) | Swagger documenta exactamente los 12 endpoints del contrato con sus códigos. | 14 |
| ms-ventas | `CatalogoClientTest` (`MockRestServiceServer`) | La llamada a ms-catalogo envía la clave interna; 404 y 409 del catálogo se reenvían con el mismo código; un 401 del catálogo nunca llega al frontend; catálogo caído da 503. | 6 |
| ms-ventas | `SeguridadVentasTest` (MockMvc) | Invitado y CLIENTE pueden comprar; VENDEDOR y ADMINISTRADOR reciben 403; quién lista, ve sus compras y cambia estados. | 10 |
| ms-ventas | `BoletaServiceTest` (Mockito) | Total con los precios del catálogo, datos del token para el CLIENTE, compensación si falla el guardado y reposición al anular o eliminar. | 13 |

Todas pasan: 337 pruebas en el frontend y 242 en el backend. El Documento de cobertura del testing tiene el detalle.

### 7.2 Pruebas contra el sistema desplegado

El 13 de diciembre de 2026 se hicieron estas peticiones a la URL pública (http://3.233.38.31) con `curl`, sin pasar por el frontend. Así se comprueba que la seguridad depende del backend y no de la interfaz.

| # | Caso | Petición | Esperado | Obtenido |
|---|---|---|---|---|
| 1 | Catálogo público | `GET /api/v1/productos` sin token | 200 | 200 ✔ |
| 2 | Token inválido en endpoint público | `GET /api/v1/productos` con token alterado | 401 | 401 "Token inválido o expirado" ✔ |
| 3 | Endpoint privado sin sesión | `GET /api/v1/usuarios` sin token | 401 | 401 "Debes iniciar sesión" ✔ |
| 4 | Credenciales incorrectas | `POST /api/v1/auth/login` con contraseña errónea | 401 | 401 "Correo o contraseña incorrectos" ✔ |
| 5 | Rol sin permiso | `GET /api/v1/usuarios` como VENDEDOR | 403 | 403 "No tienes permiso para esta acción" ✔ |
| 6 | Vendedor intenta comprar | `POST /api/v1/boletas` como VENDEDOR | 403 | 403 "Solo clientes o invitados pueden comprar" ✔ |
| 7 | Vendedor lista órdenes | `GET /api/v1/boletas` como VENDEDOR | 200 | 200 ✔ |
| 8 | Stock insuficiente | `POST /api/v1/boletas` (invitado, 999 unidades de MC001) | 409 | 409 "Stock insuficiente para MC001: solicitado 999, disponible 80" ✔ |
| 9 | Producto inexistente | `POST /api/v1/boletas` con código NOEXISTE | 404 | 404 "No existe el producto NOEXISTE" ✔ |
| 10 | Datos de compra inválidos | `POST /api/v1/boletas` con nombre vacío, correo mal escrito y carrito vacío | 400 con `detalles` | 400 con un mensaje por campo ✔ |
| 11 | Endpoint interno desde internet | `POST /api/v1/interno/stock/descuento` | 404 (no publicado) | 404 "Ruta no encontrada" ✔ |
| 12 | Renovación de la sesión | `POST /api/v1/auth/refresh` con el refresh token | 200 con un par nuevo | 200, access token distinto al anterior ✔ |
| 13 | Token renovado funciona | `GET /api/v1/usuarios/me` con el access nuevo | 200 | 200 con los datos del cliente ✔ |
| 14 | Access token usado como refresh | `POST /api/v1/auth/refresh` con un access token | 401 | 401 ✔ |
| 15 | Refresh token usado como access | `GET /api/v1/usuarios/me` con el refresh token | 401 | 401 ✔ |
| 16 | Compras del cliente | `GET /api/v1/boletas/mias` como CLIENTE | 200 | 200 ✔ |
| 17 | Swagger publicado | `GET :8081`, `:8082` y `:8083` `/swagger-ui/index.html` | 200 | 200 en los tres ✔ |

Los casos 8 a 10 fallan a propósito y no modifican datos: con el descuento todo o nada, una compra rechazada no toca el stock.

Las compras correctas (invitado y cliente), los cambios de estado, la anulación con reposición de stock y la eliminación de órdenes se probaron desde la interfaz. Las capturas de la sección 8 son la evidencia.

---

## 8. Verificación visual (capturas)

Las capturas se tomaron el 16 de diciembre de 2026 sobre el sistema desplegado en AWS, con el código final. Las de Swagger muestran la API por sí sola; las del navegador muestran la comunicación entre el frontend y la API en las herramientas de desarrollador de Firefox (F12 → pestaña **Red**, filtro **XHR**, con "Persistir registros" activado para que las peticiones no se borren al cambiar de página).

### 8.1 La API documentada en Swagger

**Figura 3.** Swagger de ms-usuarios.
*Archivo: `a01-swagger-usuarios.png`*
*Nota: endpoints de autenticación y de usuarios en `http://3.233.38.31:8081/swagger-ui.html`. Los que requieren token muestran un candado.*

**Figura 4.** Swagger de ms-catalogo.
*Archivo: `a02-swagger-catalogo.png`*
*Nota: endpoints de categorías, productos y stock interno en `http://3.233.38.31:8082/swagger-ui.html`.*

**Figura 5.** Swagger de ms-ventas.
*Archivo: `a03-swagger-ventas.png`*
*Nota: endpoints de boletas y órdenes en `http://3.233.38.31:8083/swagger-ui.html`.*

**Figura 6.** Prueba exitosa desde Swagger.
*Archivo: `a04-swagger-producto-200.png`*
*Nota: `GET /api/v1/productos/HE001` responde 200 con los datos del producto.*

**Figura 7.** Prueba con error desde Swagger.
*Archivo: `a05-swagger-producto-404.png`*
*Nota: `GET /api/v1/productos/NOEXISTE` responde 404 con el formato de error común de los tres servicios (`timestamp`, `status`, `error`, `mensaje`, `ruta`).*

### 8.2 Inicio de sesión y token

**Figura 8.** Respuesta del inicio de sesión.
*Archivo: `i01-network-login.png`*
*Nota: pestaña Respuesta de `POST /api/v1/auth/login` con la cuenta de cliente. ms-usuarios entrega el `accessToken`, el `refreshToken`, el tipo `Bearer` y `expiraEn: 900` (15 minutos). El frontend guarda ambos tokens y lee el nombre y el rol desde el access token.*

**Figura 9.** Token enviado en una petición autenticada.
*Archivo: `i02-network-token.png`*
*Nota: cabeceras de `GET /api/v1/usuarios/me` al abrir Mi cuenta. En "Cabeceras de la petición" aparece `Authorization: Bearer eyJ...`, que `pedir()` agrega a cada petición con sesión.*

### 8.3 Compra exitosa

**Figura 10.** Datos que envía el frontend al comprar.
*Archivo: `i03-network-compra-payload.png`*
*Nota: pestaña Solicitud de `POST /api/v1/boletas`. El cuerpo lleva solo `codigo` y `cantidad` de cada producto (un destornillador plano, `HM003`), sin precios ni totales: el frontend no puede fijar lo que se cobra.*

**Figura 11.** Boleta creada por el backend.
*Archivo: `i04-network-compra-201.png`*
*Nota: la misma petición responde 201 con la boleta N° 8. El `precioUnitario`, el `subtotal` y el `total` ($1.990) los calculó ms-ventas con los precios de ms-catalogo, y los datos del comprador salieron del token, porque la compra la hizo un cliente con sesión.*

**Figura 12.** Página de compra realizada.
*Archivo: `i05-compra-exitosa.png`*
*Nota: el frontend muestra la boleta N° 8 con los precios y el total que devolvió el backend, los mismos de la Figura 11, y no los que tenía el carrito.*

### 8.4 Compra rechazada por stock

**Figura 13.** Respuesta 409 por stock insuficiente.
*Archivo: `i06-network-compra-409.png`*
*Nota: para forzar el error se pidieron 50 unidades de `HE004` cuando había 4. ms-catalogo rechaza el descuento atómico y ms-ventas responde 409 con "Stock insuficiente para HE004: solicitado 50, disponible 4". No se descuenta nada.*

**Figura 14.** Página de compra fallida.
*Archivo: `i07-compra-fallida.png`*
*Nota: el mensaje del backend llega tal cual al usuario. El carrito no se vacía, para que pueda ajustar la cantidad y reintentar.*

### 8.5 Renovación de la sesión y protección de la API

**Figura 15.** Renovación automática del token.
*Archivo: `i08-network-renovacion.png`*
*Nota: se alteró una letra de la firma del access token guardado en el navegador. `GET /usuarios/me` responde 401; `pedir()` llama a `POST /api/v1/auth/refresh`, que responde 200 con un par nuevo, y repite la petición, que ahora responde 200. Más abajo en la lista, `mias` y `me` reciben 401 al mismo tiempo y esperan una sola renovación, en vez de pedir dos.*

**Figura 16.** La API rechaza una petición sin token.
*Archivo: `i09-api-sin-token-401.png`*
*Nota: `http://3.233.38.31/api/v1/usuarios` abierto directo en el navegador, sin pasar por el frontend ni enviar token. ms-usuarios responde 401 "Debes iniciar sesión": la seguridad está en el backend y no depende de que el frontend oculte opciones.*

**Figura 17.** Contenedores del sistema en el servidor.
*Archivo: `i10-ec2-docker-ps.png`*
*Nota: `sudo docker compose ps` en la instancia EC2. Los cinco contenedores (MySQL, ms-usuarios, ms-catalogo, ms-ventas y nginx) están en ejecución y MySQL en estado `healthy`, la señal que esperan los servicios Java para arrancar.*

---

## 9. Conclusiones

- **Una sola puerta de entrada.** El frontend y los tres microservicios se integran por REST a través de nginx. Como todo sale del mismo origen, no hace falta CORS y la configuración es la misma en desarrollo y en producción.
- **Un solo punto de comunicación en el frontend.** `pedir()` concentra el token, la renovación y los errores, así que cada vista solo llama funciones como `comprar()` o `listarBoletas()`.
- **El backend decide lo importante.** Precios, totales, stock, permisos y transiciones de estado los define el backend; el frontend solo los muestra. Por eso los casos de la sección 7.2 responden lo correcto aunque se llame a la API directamente.
- **La compra es consistente entre dos servicios.** El descuento atómico (todo o nada) y la compensación si falla el guardado evitan stock negativo y stock descontado sin boleta.
- **La comunicación está probada en dos niveles:** pruebas automáticas en ambos lados y peticiones reales contra el sistema desplegado. Todas dieron el resultado esperado.
