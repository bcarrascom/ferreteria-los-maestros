# Documentación de APIs — Ferretería Los Maestros

Versión 1.0 · 13/12/2026. Base del Excel del Anexo 3 (Documentación de APIs).
Los códigos de respuesta coinciden con los que documenta Swagger en cada microservicio.

## 1. Acceso

| | URL |
|---|---|
| API (nginx) | http://3.233.38.31/api/v1 |
| Swagger ms-usuarios | http://3.233.38.31:8081/swagger-ui.html |
| Swagger ms-catalogo | http://3.233.38.31:8082/swagger-ui.html |
| Swagger ms-ventas | http://3.233.38.31:8083/swagger-ui.html |

## 2. Endpoints (27)

### 2.1 ms-usuarios (puerto 8081) — Cuentas, inicio de sesión y tokens JWT

| Método | Ruta | Descripción | Datos de entrada | Respuestas | Pública / Privada | Autenticación | Roles | Observaciones |
|---|---|---|---|---|---|---|---|---|
| POST | `/api/v1/auth/login` | Inicia sesión y entrega el par de tokens (access y refresh). | Cuerpo JSON: {"correo": "cliente@ferreteria.cl", "password": "********"} | 200: Sesión iniciada (accessToken, refreshToken, tipo, expiraEn, usuario)<br>400: Datos inválidos<br>401: Correo o contraseña incorrectos | Pública | No | Todos (invitado y cualquier rol) | Responde el mismo mensaje si el correo no existe o si la contraseña es incorrecta, para no revelar qué correos tienen cuenta. Una cuenta inactiva no puede iniciar sesión. Access token: 15 min; refresh token: 7 días. |
| POST | `/api/v1/auth/registro` | Crea una cuenta de cliente e inicia sesión. | Cuerpo JSON: {"rut": "12345678-5", "nombre": "Juan", "apellidos": "Pérez Soto", "correo": "juan@correo.cl", "password": "********"}. Opcionales: telefono, region, comuna, direccion. | 201: Cuenta creada (entrega el par de tokens)<br>400: Datos inválidos (RUT, contraseña, formato), con detalle por campo<br>409: Correo o RUT ya registrado | Pública | No | Todos (invitado y cualquier rol) | Siempre crea una cuenta CLIENTE: si el cuerpo trae un rol, se ignora. Contraseña de 8 a 64 caracteres con al menos una letra y un número, guardada con BCrypt. RUT validado por formato (7 u 8 dígitos, guion y dígito verificador o K). Máximos: nombre 60, apellidos 80, correo 120. |
| POST | `/api/v1/auth/refresh` | Renueva el par de tokens con el refresh token (rotación). | Cuerpo JSON: {"refreshToken": "eyJhbGciOi..."} | 200: Par nuevo de tokens<br>401: Refresh token inválido, vencido o de un usuario inactivo | Pública | No (el refresh token va en el cuerpo) | Todos (invitado y cualquier rol) | Solo acepta tokens con tipo "refresh": un access token en el cuerpo responde 401. El front lo llama solo cuando una petición responde 401, y luego la repite con el token nuevo. |
| GET | `/api/v1/usuarios/me` | Datos de perfil del usuario de la sesión. | Header Authorization: Bearer &lt;access token> | 200: Usuario de la sesión<br>401: Sin token, o token inválido o vencido | Privada | Sí (JWT) | ADMINISTRADOR, VENDEDOR, CLIENTE | Los datos salen del id (sub) del token. Nunca devuelve la contraseña: responde un DTO (UsuarioRespuesta), no la entidad. Un refresh token en el header responde 401. |
| GET | `/api/v1/usuarios` | Lista los usuarios, con filtro opcional por rol. | Query opcional: ?rol=ADMINISTRADOR \| VENDEDOR \| CLIENTE | 200: Lista de usuarios<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR | Privada | Sí (JWT) | ADMINISTRADOR | La lista no incluye contraseñas. |
| GET | `/api/v1/usuarios/{id}` | Detalle de un usuario. | Path: id (número) | 200: Usuario encontrado<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe el usuario | Privada | Sí (JWT) | ADMINISTRADOR | — |
| POST | `/api/v1/usuarios` | Crea un usuario con cualquier rol. | Cuerpo JSON: {"rut", "nombre", "apellidos", "correo", "password", "rol": "VENDEDOR", "activo": true}. Opcionales: telefono, region, comuna, direccion. | 201: Usuario creado (header Location)<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>409: Correo o RUT ya registrado | Privada | Sí (JWT) | ADMINISTRADOR | Mismas reglas de RUT, correo y contraseña que el registro. Al crear, la contraseña es obligatoria. |
| PUT | `/api/v1/usuarios/{id}` | Actualiza los datos y el rol de un usuario. | Path: id. Cuerpo JSON igual al de crear. | 200: Usuario actualizado<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe el usuario<br>409: Correo o RUT duplicado, quitarse el propio rol o dejar el sistema sin administradores | Privada | Sí (JWT) | ADMINISTRADOR | Contraseña vacía = no se cambia. Un administrador no puede quitarse su propio rol, y no se puede degradar ni desactivar al último administrador. |
| DELETE | `/api/v1/usuarios/{id}` | Elimina un usuario. | Path: id (número) | 204: Usuario eliminado<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe el usuario<br>409: Eliminarse a sí mismo o al último administrador | Privada | Sí (JWT) | ADMINISTRADOR | Las boletas del usuario no se borran: guardan su propia copia del nombre y del correo. |

### 2.2 ms-catalogo (puerto 8082) — Categorías, productos y stock

| Método | Ruta | Descripción | Datos de entrada | Respuestas | Pública / Privada | Autenticación | Roles | Observaciones |
|---|---|---|---|---|---|---|---|---|
| GET | `/api/v1/categorias` | Lista las categorías ordenadas por id, con la cantidad de productos de cada una. | N/A | 200: Lista de categorías<br>401: Se envió un token inválido o vencido | Pública | No | Todos (invitado y cualquier rol) | Endpoint público: funciona sin token, pero si se envía un token inválido o vencido responde 401 (así el front sabe que debe renovarlo). |
| GET | `/api/v1/categorias/{id}` | Detalle de una categoría. | Path: id (número) | 200: Categoría encontrada<br>400: El id no es un número<br>401: Se envió un token inválido o vencido<br>404: No existe la categoría | Pública | No | Todos (invitado y cualquier rol) | — |
| POST | `/api/v1/categorias` | Crea una categoría. | Cuerpo JSON: {"nombre": "Ferretería eléctrica", "descripcion": "Cables, enchufes e interruptores"} | 201: Categoría creada (header Location)<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>409: Ya existe una categoría con ese nombre | Privada | Sí (JWT) | ADMINISTRADOR | El nombre es obligatorio (máx. 60) y no puede repetirse sin importar mayúsculas. Descripción opcional (máx. 255). |
| PUT | `/api/v1/categorias/{id}` | Actualiza una categoría. | Path: id. Cuerpo JSON igual al de crear. | 200: Categoría actualizada<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe la categoría<br>409: Otra categoría ya usa ese nombre | Privada | Sí (JWT) | ADMINISTRADOR | Puede mantener su propio nombre; solo choca con el de otra categoría. |
| DELETE | `/api/v1/categorias/{id}` | Elimina una categoría. | Path: id (número) | 204: Categoría eliminada<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe la categoría<br>409: La categoría tiene productos | Privada | Sí (JWT) | ADMINISTRADOR | Solo se elimina si no tiene productos; si los tiene, el 409 se muestra al usuario en el panel. |
| GET | `/api/v1/productos` | Lista los productos ordenados por código, con filtros opcionales. | Query opcionales: ?categoria={id}&q={texto} | 200: Lista de productos<br>400: categoria no es un número<br>401: Se envió un token inválido o vencido | Pública | No | Todos (invitado y cualquier rol) | q busca en nombre, marca o código. precioCompra solo se entrega al ADMINISTRADOR (para los demás va null: el margen no es público). stockBajo = stock &lt;= stockMinimo. |
| GET | `/api/v1/productos/{codigo}` | Detalle de un producto. | Path: codigo (ej. MC001) | 200: Producto encontrado<br>401: Se envió un token inválido o vencido<br>404: No existe el producto | Pública | No | Todos (invitado y cualquier rol) | El código no distingue mayúsculas (mc001 = MC001). Misma regla de precioCompra que la lista. |
| POST | `/api/v1/productos` | Crea un producto. | Cuerpo JSON: {"codigo": "MC011", "nombre": "Cemento especial 25 kg", "categoriaId": 1, "subcategoria": "Cementos", "marca": "Polpaico", "unidad": "Saco", "precioVenta": 6490, "precioCompra": 3500, "stock": 40, "stockMinimo": 10} | 201: Producto creado (header Location)<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe la categoría<br>409: Ya existe un producto con ese código | Privada | Sí (JWT) | ADMINISTRADOR | Código de hasta 10 letras o números, se guarda en mayúsculas y es único. Nombre máx. 120. precioVenta > 0; precioCompra, stock y stockMinimo >= 0. Precios en pesos enteros. subcategoria, marca y unidad son opcionales. |
| PUT | `/api/v1/productos/{codigo}` | Actualiza un producto. | Path: codigo. Cuerpo JSON igual al de crear. | 200: Producto actualizado<br>400: Datos inválidos<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe el producto o la categoría | Privada | Sí (JWT) | ADMINISTRADOR | El código no se puede cambiar: el que venga en el cuerpo se ignora. |
| DELETE | `/api/v1/productos/{codigo}` | Elimina un producto. | Path: codigo | 204: Producto eliminado<br>401: Sin token, o token inválido o vencido<br>403: El rol no es ADMINISTRADOR<br>404: No existe el producto | Privada | Sí (JWT) | ADMINISTRADOR | Las boletas existentes no cambian: guardan su propia copia del nombre y del precio. |
| POST | `/api/v1/interno/stock/descuento` | Valida y descuenta el stock de varios productos (todo o nada). | Header X-API-KEY. Cuerpo JSON: {"items": [{"codigo": "MC001", "cantidad": 2}]} | 200: Stock descontado (ítems con nombre y precio unitario)<br>400: Datos inválidos<br>401: Falta X-API-KEY o es incorrecta<br>404: Un producto no existe<br>409: Stock insuficiente | Privada (interna) | Sí (clave X-API-KEY) | Solo ms-ventas | No se publica en nginx (desde internet responde 404): solo ms-ventas lo alcanza por la red interna de Docker. Descuento atómico con UPDATE ... WHERE stock >= cantidad. Suma códigos repetidos y los procesa ordenados para evitar bloqueos cruzados. Cantidad entre 1 y 999. |
| POST | `/api/v1/interno/stock/reposicion` | Devuelve stock: compensación de una compra fallida o anulación de una boleta. | Header X-API-KEY. Cuerpo JSON: {"items": [{"codigo": "MC001", "cantidad": 2}]} | 204: Stock repuesto<br>400: Datos inválidos<br>401: Falta X-API-KEY o es incorrecta | Privada (interna) | Sí (clave X-API-KEY) | Solo ms-ventas | Igual que el descuento, no se publica en nginx. Ignora los códigos de productos que ya no existen. |

### 2.3 ms-ventas (puerto 8083) — Compras (boletas) y órdenes

| Método | Ruta | Descripción | Datos de entrada | Respuestas | Pública / Privada | Autenticación | Roles | Observaciones |
|---|---|---|---|---|---|---|---|---|
| POST | `/api/v1/boletas` | Registra una compra. | Cuerpo JSON: {"comprador": {"nombre": "Juan Pérez", "correo": "juan@correo.cl", "rut": "12345678-5"}, "items": [{"codigo": "MC001", "cantidad": 2}]} | 201: Compra registrada (BoletaRespuesta, header Location)<br>400: Datos inválidos: ítems, comprador o RUT<br>401: Token inválido o vencido<br>403: El token es de VENDEDOR o ADMINISTRADOR<br>404: Un producto del carrito no existe<br>409: Stock insuficiente<br>503: El catálogo no está disponible | Pública | Opcional (invitado sin token o CLIENTE con token) | Invitado, CLIENTE | El front nunca envía precios ni totales: el total lo calcula ms-ventas con los precios de ms-catalogo. Invitado: nombre y correo obligatorios (máx. 120), RUT opcional. Con sesión CLIENTE el comprador se ignora y los datos salen del token. Si falla el guardado, repone el stock ya descontado (compensación). Cantidad entre 1 y 999. |
| GET | `/api/v1/boletas` | Lista las órdenes, más recientes primero, con filtro opcional por estado. | Query opcional: ?estado=RECIBIDA \| EN_PREPARACION \| LISTA_PARA_RETIRO \| ENTREGADA \| ANULADA | 200: Lista de órdenes<br>401: Sin token o token inválido<br>403: El rol no puede listar órdenes | Privada | Sí (JWT) | ADMINISTRADOR, VENDEDOR | El filtrado lo hace el backend; el front solo envía el estado elegido. |
| GET | `/api/v1/boletas/mias` | Compras del cliente de la sesión ("Mi cuenta"). | Header Authorization: Bearer &lt;access token> | 200: Compras del cliente<br>401: Sin token o token inválido<br>403: Solo CLIENTE | Privada | Sí (JWT) | CLIENTE | Filtra por el id del token: un cliente no puede ver compras de otra persona aunque modifique la petición. Las compras como invitado no aparecen. |
| GET | `/api/v1/boletas/{id}` | Detalle de una orden con sus ítems. | Path: id (número) | 200: La orden<br>401: Sin token o token inválido<br>403: El rol no es ADMINISTRADOR ni VENDEDOR<br>404: No existe la boleta | Privada | Sí (JWT) | ADMINISTRADOR, VENDEDOR | Cada ítem trae el nombre y el precio copiados al momento de la compra. |
| PATCH | `/api/v1/boletas/{id}/estado` | Cambia el estado de una orden. | Path: id. Cuerpo JSON: {"estado": "EN_PREPARACION"} | 200: La orden con su nuevo estado<br>400: Estado inválido o falta<br>401: Sin token o token inválido<br>403: Solo ADMINISTRADOR<br>404: No existe la boleta<br>409: Transición no permitida o catálogo caído | Privada | Sí (JWT) | ADMINISTRADOR | Flujo: RECIBIDA → EN_PREPARACION → LISTA_PARA_RETIRO → ENTREGADA. ANULADA desde cualquier estado no final. Solo se avanza al siguiente; ENTREGADA y ANULADA son finales. Anular repone el stock en ms-catalogo. |
| DELETE | `/api/v1/boletas/{id}` | Elimina una orden. | Path: id (número) | 204: Orden eliminada<br>401: Sin token o token inválido<br>403: Solo ADMINISTRADOR<br>404: No existe la boleta | Privada | Sí (JWT) | ADMINISTRADOR | Si la orden no estaba anulada, repone el stock antes de eliminarla. |

## 3. Convenciones comunes

| Tema | Detalle |
|---|---|
| URL base de la API | http://3.233.38.31/api/v1 |
| Punto de entrada | nginx en el puerto 80 reparte cada ruta a su microservicio: /auth y /usuarios a ms-usuarios, /categorias y /productos a ms-catalogo, /boletas a ms-ventas. |
| Swagger ms-usuarios | http://3.233.38.31:8081/swagger-ui.html |
| Swagger ms-catalogo | http://3.233.38.31:8082/swagger-ui.html |
| Swagger ms-ventas | http://3.233.38.31:8083/swagger-ui.html |
| Formato de datos | JSON (Content-Type: application/json) en cuerpos y respuestas. Precios en pesos chilenos enteros. |
| Autenticación | JWT firmado con HS256 y emitido por ms-usuarios (emisor ferreteria-ms-usuarios). Se envía en el header Authorization: Bearer &lt;access token>. Los tres servicios validan la firma con el mismo secreto, sin consultar a ms-usuarios. |
| Access token | Dura 15 minutos. Claims: sub (id), correo, nombre, rol, tipo = "access". |
| Refresh token | Dura 7 días, tipo = "refresh". Solo lo acepta POST /api/v1/auth/refresh, que entrega un par nuevo (rotación). |
| Roles | ADMINISTRADOR, VENDEDOR y CLIENTE. Un visitante sin sesión es "invitado". |
| Endpoints internos | /api/v1/interno/** exige el header X-API-KEY y no se publica en nginx: solo ms-ventas los llama por la red interna de Docker. |
| Formato de error | {"timestamp": "2026-12-04T10:15:30", "status": 409, "error": "Conflict", "mensaje": "Stock insuficiente para MC001: solicitado 5, disponible 3", "ruta": "/api/v1/boletas", "detalles": {"correo": "Formato de correo inválido"}}. "detalles" solo aparece en los 400 de validación. |
| 200 OK | Consulta o actualización correcta. |
| 201 Created | Recurso creado. El header Location apunta al recurso nuevo. |
| 204 No Content | Eliminación o reposición correcta, sin cuerpo. |
| 400 Bad Request | Datos inválidos. En errores de validación incluye "detalles" por campo. |
| 401 Unauthorized | Sin token, token inválido o vencido, o credenciales incorrectas. Incluso en endpoints públicos, si se envía un token inválido. |
| 403 Forbidden | El rol del token no tiene permiso para ese endpoint. |
| 404 Not Found | No existe el recurso (usuario, categoría, producto o boleta). |
| 409 Conflict | Viola una regla de negocio: duplicado, stock insuficiente, transición de estado no permitida, categoría con productos, último administrador. |
| 503 Service Unavailable | ms-ventas no pudo comunicarse con ms-catalogo al registrar una compra. |
| CORS | No se necesita: el front y la API se sirven desde el mismo origen (nginx), y el front usa rutas relativas /api/v1/... |
