# Especificación de Requisitos de Software (ERS)

**Proyecto:** Tienda online Ferretería Los Maestros
**Asignatura:** DSY1104 Desarrollo Fullstack II, Duoc UC
**Versión:** 3.0 (final, Examen Final Transversal)
**Fecha:** diciembre de 2026
**URL pública:** http://3.233.38.31/
**Repositorio:** https://github.com/bcarrascom/ferreteria-los-maestros

---

## Índice

1. Introducción
2. Descripción general
3. Requisitos funcionales
4. Requisitos no funcionales
5. Reglas de negocio
6. Validación de formularios
7. Requisitos del Anexo 1 y decisiones de implementación
8. Arquitectura
9. Modelo de datos
10. Interfaces externas
11. Herramientas y tecnologías
12. Limitaciones conocidas
13. Matriz de trazabilidad

---

## 1. Introducción

### 1.1 Propósito

Este documento especifica los requisitos de la tienda online de Ferretería Los Maestros: qué debe hacer el sistema, con qué reglas y bajo qué restricciones. Es la versión final del ERS que el equipo comenzó en la Evaluación Parcial 1 y actualizó en la Evaluación Parcial 2. Sirve como referencia para la evaluación del encargo, para la defensa del proyecto y para cualquier persona que continúe su desarrollo.

### 1.2 Alcance

El sistema es una tienda online con panel de administración, compuesta por:

- Un **frontend** en React que ofrece la tienda (catálogo, carrito, compra), el contenido informativo (nosotros, blogs, contacto) y los paneles por rol.
- Tres **microservicios** en Spring Boot: usuarios y autenticación (ms-usuarios), catálogo de productos y categorías (ms-catalogo) y ventas (ms-ventas).
- Una base de datos **MySQL** con un esquema por microservicio.
- Un **despliegue** en AWS (EC2) con Docker Compose y nginx como único punto de entrada.

Queda **fuera del alcance**: pagos en línea (la compra genera una boleta y el pago y retiro se hacen en el local), despacho a domicilio, facturación electrónica ante el SII, envío de correos y carga de imágenes desde el panel.

### 1.3 Definiciones y acrónimos

| Término | Significado |
|---|---|
| API REST | Interfaz de comunicación por HTTP entre el frontend y los microservicios, con recursos y verbos (GET, POST, PUT, PATCH, DELETE). |
| Boleta | Registro de una compra: datos del comprador, productos, precios congelados al momento de la compra, total y estado. En el panel se muestra como "orden". |
| BCrypt | Algoritmo de hash para contraseñas; agrega una sal aleatoria y es lento a propósito. |
| CRUD | Crear, leer, actualizar y eliminar. |
| DTO | Objeto de transferencia de datos: lo que la API recibe o devuelve, distinto de la entidad guardada en la base. |
| JWT | JSON Web Token: token firmado que identifica al usuario y su rol. |
| Access token | JWT de vida corta (15 minutos) que acompaña cada petición autenticada. |
| Refresh token | JWT de vida larga (7 días) que solo sirve para pedir un par de tokens nuevo. |
| Microservicio | Aplicación independiente con su propia base de datos y una responsabilidad del negocio. |
| RUT | Rol Único Tributario chileno (por ejemplo, 12345678-5). |
| Stock crítico | Situación en que el stock de un producto es menor o igual a su stock mínimo. |
| Swagger / OpenAPI | Documentación interactiva de los endpoints de cada microservicio. |

### 1.4 Referencias

- DSY1104 EFT, Anexo 1: Instrucciones del Examen Final Transversal.
- DSY1104 Instrucciones y Pauta EFT (rúbrica).
- DSY1104 EFT, Anexo 2: Base HTML (template de la tienda y del panel de administración).
- IEEE 830-1998: práctica recomendada para especificaciones de requisitos de software (estructura de este documento).
- Documentos complementarios del proyecto: Documentación de APIs (Excel), Documento APIs e Integración, Documento de cobertura del testing y Manual de usuario.

### 1.5 Organización del documento

La sección 2 describe el negocio, los usuarios y las restricciones. Las secciones 3 a 6 especifican los requisitos funcionales, no funcionales, las reglas de negocio y las validaciones. La sección 7 compara los requisitos del Anexo 1 con lo implementado y justifica cada decisión. Las secciones 8 a 11 describen la arquitectura, el modelo de datos, las interfaces y las herramientas. La sección 12 lista las limitaciones conocidas y la 13 relaciona cada requisito con su implementación.

---

## 2. Descripción general

### 2.1 Contexto del negocio

Ferretería Los Maestros es una ferretería familiar con 22 años de trayectoria, ubicada en Rengifo 320, La Serena, Región de Coquimbo. Atiende a maestros de la construcción, contratistas y vecinos del sector.

### 2.2 Problema

- **Consultas telefónicas de stock:** la ferretería recibe entre 30 y 50 llamadas diarias solo para preguntar si hay un producto disponible, lo que ocupa al personal de mostrador.
- **Inventario en Excel:** el stock se lleva en planillas que se actualizan a mano y se desfasan con las ventas reales.
- **Pedidos y cuentas en cuaderno:** los encargos se anotan en papel, sin un estado claro de preparación ni de retiro.

### 2.3 Solución propuesta

Una tienda online donde cualquier persona puede consultar el **stock real** de cada producto, armar un carrito y generar una compra para retirar en el local. El personal cuenta con un panel para administrar productos, categorías, usuarios y órdenes, y el stock se descuenta automáticamente con cada compra.

### 2.4 Funciones principales

- Catálogo público con stock en tiempo real, filtro por categoría y detalle de producto.
- Carrito de compras persistente en el navegador.
- Compra como invitado o con cuenta de cliente; boleta con precios calculados por el servidor.
- Registro, inicio de sesión y sesión que se mantiene al recargar la página.
- Seguimiento de compras del cliente ("Mis compras").
- Gestión de órdenes con estados (recibida, en preparación, lista para retiro, entregada, anulada).
- Administración de productos, categorías y usuarios con roles.
- Panel de inicio del administrador con un reporte resumido.
- Contenido informativo: historia y equipo con video, blogs y formulario de contacto.

### 2.5 Actores y roles

| Actor | Descripción | Qué puede hacer |
|---|---|---|
| Invitado | Visitante sin sesión iniciada. | Ver el catálogo, usar el carrito, comprar ingresando nombre, correo y RUT opcional, leer el contenido, enviar el formulario de contacto, registrarse e iniciar sesión. |
| Cliente (CLIENTE) | Persona registrada en la tienda. | Todo lo del invitado; compra sin volver a ingresar sus datos y ve sus datos y sus compras en "Mi cuenta". |
| Vendedor (VENDEDOR) | Personal de mostrador. | Ver la lista de productos y su detalle, y la lista de órdenes y su detalle. No ve otros accesos ni puede modificar datos. |
| Administrador (ADMINISTRADOR) | Dueño o encargado. | Acceso total: reporte del panel, productos, categorías, usuarios y roles, y gestión del estado de las órdenes. No puede comprar con su cuenta de personal. |

Los roles VENDEDOR y ADMINISTRADOR no compran: la tienda está pensada para clientes y el personal administra.

### 2.6 Restricciones

- **Académicas:** frontend en React y backend en Spring Boot con base de datos; integración por API REST documentada con Swagger; autenticación con JWT y roles; pruebas unitarias del frontend; trabajo en un repositorio GitHub con ramas y Pull Requests.
- **De despliegue:** el sistema se publica en AWS Academy Learner Lab, que detiene la instancia al terminar cada sesión del laboratorio y no permite contratar un dominio ni un certificado HTTPS.
- **De idioma:** interfaz, mensajes de error y código en español.

### 2.7 Supuestos y dependencias

- El pago y la entrega se realizan presencialmente en el local; la boleta del sistema es un comprobante de pedido, no un documento tributario.
- Las imágenes de los productos se cargan junto con el frontend y se identifican por el código del producto.
- El video de la página Nosotros depende de YouTube y requiere conexión a internet.

---

## 3. Requisitos funcionales

Prioridad: **Alta** (indispensable para el negocio o la evaluación), **Media** (mejora importante), **Baja** (complementaria).

### 3.1 Tienda y catálogo

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-01 | El sistema debe mostrar el catálogo de productos con nombre, imagen, precio de venta y stock disponible obtenidos desde ms-catalogo. | Todos | Alta |
| RF-02 | El sistema debe permitir filtrar el catálogo por categoría. | Todos | Media |
| RF-03 | El sistema debe mostrar el detalle de un producto (marca, unidad, subcategoría, precio y stock) en `/catalogo/{codigo}`. | Todos | Alta |
| RF-04 | El sistema debe mostrar una página de inicio con productos destacados y accesos al catálogo. | Todos | Media |
| RF-05 | El sistema debe mostrar un mensaje de página no encontrada ante una ruta inexistente. | Todos | Baja |

### 3.2 Carrito de compras

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-06 | El sistema debe permitir agregar productos al carrito, cambiar la cantidad y quitarlos. | Invitado, Cliente | Alta |
| RF-07 | El carrito debe conservarse al recargar la página o cerrar el navegador (localStorage). | Invitado, Cliente | Alta |
| RF-08 | El carrito debe mostrar el subtotal por producto y un total referencial. | Invitado, Cliente | Alta |
| RF-09 | El carrito debe ofrecer el botón "Ir a pagar" solo si tiene productos y el usuario puede comprar. | Invitado, Cliente | Media |

### 3.3 Cuentas y sesión

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-10 | El sistema debe permitir registrar una cuenta de cliente con RUT, nombre, apellidos, correo y contraseña, y datos de contacto opcionales. | Invitado | Alta |
| RF-11 | El sistema debe permitir iniciar sesión con correo y contraseña y llevar a cada rol a su vista inicial. | Todos | Alta |
| RF-12 | La sesión debe mantenerse al recargar la página y renovarse sola cuando el access token vence, mientras el refresh token esté vigente. | Usuarios con sesión | Alta |
| RF-13 | El sistema debe permitir cerrar sesión, lo que borra los tokens del navegador. | Usuarios con sesión | Alta |
| RF-14 | El menú debe mostrar solo los accesos que corresponden al rol, y una ruta escrita a mano sin permiso debe mostrar "Acceso restringido". | Todos | Alta |

### 3.4 Compra

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-15 | El invitado debe poder comprar ingresando nombre, correo y RUT opcional. | Invitado | Alta |
| RF-16 | El cliente debe poder comprar sin volver a ingresar sus datos: el sistema los muestra desde su cuenta y el servidor los toma del token. | Cliente | Alta |
| RF-17 | Al confirmar, el sistema debe registrar la boleta, descontar el stock y mostrar el comprobante con número, fecha, productos, precios, total y estado devueltos por el servidor. | Invitado, Cliente | Alta |
| RF-18 | Si la compra falla (por ejemplo, stock insuficiente), el sistema debe mostrar el motivo y conservar el carrito para reintentar. | Invitado, Cliente | Alta |
| RF-19 | El cliente debe poder ver sus datos y la lista de sus compras con su estado en "Mi cuenta". | Cliente | Alta |

### 3.5 Contenido informativo

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-20 | La página Nosotros debe presentar la historia del negocio, el equipo, los valores y un video embebido. | Todos | Media |
| RF-21 | La página Blogs debe listar artículos con imagen, título y descripción breve, y cada uno debe tener su página de detalle. | Todos | Media |
| RF-22 | La página Contacto debe ofrecer un formulario de nombre, correo y comentario con validación y un mensaje de confirmación al enviar. | Todos | Media |
| RF-23 | El pie de página debe mostrar dirección, teléfono, correo, horario, navegación y redes sociales. | Todos | Baja |

### 3.6 Vendedor

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-24 | El vendedor debe ver la lista de productos con su stock y la alerta de stock bajo, sin poder modificarlos. | Vendedor | Alta |
| RF-25 | El vendedor debe ver la lista de órdenes, filtrarla por estado y abrir el detalle de cada una, sin poder modificarlas. | Vendedor | Alta |

### 3.7 Administrador

| ID | Requisito | Actor | Prioridad |
|---|---|---|---|
| RF-26 | El panel del administrador debe mostrar un reporte: total de productos, productos con stock crítico, órdenes por estado y total vendido (sin contar órdenes anuladas). | Administrador | Alta |
| RF-27 | El administrador debe poder crear, editar y eliminar productos, incluido el precio de compra. | Administrador | Alta |
| RF-28 | El administrador debe poder crear, editar y eliminar categorías; una categoría con productos no se puede eliminar. | Administrador | Alta |
| RF-29 | El administrador debe poder crear cuentas con cualquier rol, cambiar el rol de una cuenta y eliminarla. | Administrador | Alta |
| RF-30 | El administrador debe poder avanzar una orden al estado siguiente, anularla o eliminarla, con confirmación previa. | Administrador | Alta |
| RF-31 | Toda eliminación o acción irreversible debe pedir confirmación en una ventana modal. | Administrador | Media |

---

## 4. Requisitos no funcionales

### 4.1 Seguridad

| ID | Requisito |
|---|---|
| RNF-01 | Las contraseñas se guardan con BCrypt; nunca en texto plano ni en las respuestas de la API. |
| RNF-02 | La autenticación usa JWT firmados con HS256 y un secreto compartido entre los microservicios: access token de 15 minutos y refresh token de 7 días, con rotación del par en cada renovación. |
| RNF-03 | Cada microservicio valida el token y el rol en cada petición. Sin token o con token inválido responde 401; con un rol sin permiso responde 403. Ocultar opciones en el frontend es solo una ayuda de interfaz. |
| RNF-04 | Ante credenciales incorrectas o una cuenta inactiva, el inicio de sesión responde siempre el mismo mensaje ("Correo o contraseña incorrectos") para no revelar qué correos existen. |
| RNF-05 | Los endpoints internos de stock (`/api/v1/interno/**`) solo se aceptan con la clave `X-API-KEY` y no se publican en nginx. |
| RNF-06 | Los secretos (`JWT_SECRET`, `INTERNAL_API_KEY`, contraseñas de MySQL) se leen de variables de entorno y no se versionan. |
| RNF-07 | El precio de compra (margen del negocio) solo se entrega a usuarios con rol ADMINISTRADOR. |
| RNF-08 | El frontend nunca envía precios ni totales al comprar: el servidor los calcula con los precios vigentes de ms-catalogo. |
| RNF-09 | La API devuelve DTOs, nunca las entidades de la base de datos. |
| RNF-10 | La base de datos no tiene puerto publicado hacia internet; solo los microservicios la alcanzan por la red interna de Docker. |

### 4.2 Integridad y consistencia

| ID | Requisito |
|---|---|
| RNF-11 | El descuento de stock es atómico (`UPDATE ... WHERE stock >= cantidad`): dos compras simultáneas no pueden dejar el stock negativo. Si un producto no alcanza, no se descuenta ninguno. |
| RNF-12 | Si el stock se descontó pero la boleta no se pudo guardar, ms-ventas repone el stock (compensación). |
| RNF-13 | La boleta guarda una copia del nombre y del precio de cada producto, para que cambios posteriores del catálogo no alteren compras pasadas. |

### 4.3 Usabilidad y accesibilidad

| ID | Requisito |
|---|---|
| RNF-14 | Los formularios validan en tiempo real: cada campo se revisa al salir de él y desde ese momento en cada tecla; los mensajes aparecen junto al campo. Al enviar se revisan todos los campos y, si hay errores, no se llama al servidor. |
| RNF-15 | Cada campo tiene una etiqueta asociada, `autocomplete` cuando corresponde, y usa `aria-invalid` y `aria-describedby` para que los lectores de pantalla anuncien la ayuda y el error. |
| RNF-16 | Las imágenes tienen texto alternativo y el video embebido tiene título. |
| RNF-17 | Los mensajes de error del servidor se muestran al usuario en español y en contexto. |
| RNF-18 | Los botones que envían datos se deshabilitan mientras esperan la respuesta, para evitar envíos dobles (por ejemplo, dos boletas por un doble clic). |

### 4.4 Diseño responsivo

| ID | Requisito |
|---|---|
| RNF-19 | La interfaz se adapta a celular (desde 375 px), tablet (768 px) y escritorio (1280 px) con la grilla de Bootstrap, enfoque mobile first. |
| RNF-20 | Bajo 1200 px el menú se pliega en un botón; las tablas usan desplazamiento horizontal en vez de desbordar la página. |

### 4.5 Rendimiento

| ID | Requisito |
|---|---|
| RNF-21 | El catálogo se obtiene en una sola petición al cargar la aplicación y se comparte entre las vistas, sin volver a pedirlo en cada página. Se vuelve a pedir solo cuando cambia (compra, cambio de stock o sesión). |
| RNF-22 | El frontend se sirve como archivos estáticos compilados por Vite desde nginx. |

### 4.6 Disponibilidad y despliegue

| ID | Requisito |
|---|---|
| RNF-23 | El sistema se publica en una URL pública con IP elástica, que no cambia al reiniciar la instancia. |
| RNF-24 | Todos los componentes corren en contenedores Docker con reinicio automático (`restart: unless-stopped`). MySQL tiene un chequeo de salud y los microservicios esperan a que la base esté lista antes de arrancar. |
| RNF-25 | La caída de un microservicio no debe impedir el uso del resto: por ejemplo, si ms-ventas no responde, el panel del administrador sigue mostrando los datos de productos e informa el error. |

### 4.7 Mantenibilidad y calidad

| ID | Requisito |
|---|---|
| RNF-26 | Cada microservicio sigue capas separadas: controller (sin lógica), service (reglas de negocio y transacciones), repository, model, dto, security, config y exception. |
| RNF-27 | Los tres microservicios responden los errores con el mismo formato JSON (`timestamp`, `status`, `error`, `mensaje`, `ruta` y `detalles` en errores de validación). |
| RNF-28 | El frontend tiene pruebas unitarias de renderizado, renderizado condicional, props, estado y eventos (Vitest y Testing Library). Al cierre: 337 pruebas en 58 archivos, con 99% de cobertura de sentencias. |
| RNF-29 | Cada microservicio tiene pruebas con JUnit 5 y Mockito (242 pruebas en total). |
| RNF-30 | Los endpoints están versionados (`/api/v1/...`) y documentados con Swagger en cada microservicio. |

---

## 5. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | **Carrito:** no duplica productos (agregar uno existente suma cantidad), no supera el stock disponible, no agrega productos sin stock y bajar la cantidad de 1 quita el producto. |
| RN-02 | **Stock crítico:** un producto está en stock crítico cuando `stock <= stockMinimo`; se marca con la alerta "Stock bajo" y se cuenta en el reporte del administrador. |
| RN-03 | **Total de la compra:** lo calcula ms-ventas con los precios de ms-catalogo al momento de comprar. El total que muestra el carrito es referencial. |
| RN-04 | **Cantidad por producto en una compra:** entre 1 y 999 unidades. |
| RN-05 | **Estados de una orden:** `RECIBIDA → EN_PREPARACION → LISTA_PARA_RETIRO → ENTREGADA`. Solo se avanza al estado siguiente. Una orden se puede `ANULADA` desde cualquier estado que no sea final. `ENTREGADA` y `ANULADA` son finales. |
| RN-06 | **Anular una orden** repone el stock de sus productos. **Eliminar una orden** también lo repone, salvo que ya estuviera anulada. |
| RN-07 | **Total vendido** en el reporte: suma de las órdenes que no están anuladas. |
| RN-08 | **Quién compra:** invitados y clientes. Un administrador o vendedor que intente comprar recibe 403. |
| RN-09 | **Compra de un cliente:** los datos del comprador se toman del token, no del formulario; la boleta queda asociada a su id y aparece en "Mis compras". La compra de un invitado se guarda sin usuario asociado. |
| RN-10 | **Contraseña:** entre 8 y 64 caracteres, con al menos una letra y un número. |
| RN-11 | **RUT:** se valida por formato (7 u 8 dígitos, guion y dígito verificador número o K). Se aceptan puntos y la k minúscula, y se guarda normalizado (`12345678-K`). No se calcula el dígito verificador (ver sección 7). |
| RN-12 | **Unicidad:** correo y RUT únicos por cuenta; código de producto único; nombre de categoría único. |
| RN-13 | **Correo:** se guarda en minúsculas, así `Ana@Correo.cl` y `ana@correo.cl` son la misma cuenta. |
| RN-14 | **Código de producto:** obligatorio, hasta 10 letras y números, se guarda en mayúsculas y no se puede cambiar al editar. |
| RN-15 | **Precios y stock:** precio de venta entero mayor a 0 (pesos chilenos), precio de compra entero mayor o igual a 0, stock y stock mínimo enteros mayores o iguales a 0. |
| RN-16 | **Categorías:** una categoría con productos asociados no se puede eliminar (409, con la cantidad de productos en el mensaje). |
| RN-17 | **Administradores:** un administrador no puede eliminar su propia cuenta, quitarse el rol ni desactivarse, y siempre debe quedar al menos un administrador. |
| RN-18 | **Registro:** toda cuenta creada desde el registro público es CLIENTE; solo el administrador asigna otros roles. |
| RN-19 | **Retiro:** las compras se retiran en Rengifo 320 cuando la orden está en estado "Lista para retiro". |

---

## 6. Validación de formularios

Todas las validaciones se aplican en el frontend, para avisar mientras se escribe, y se repiten en el backend, porque no se puede confiar en lo que envía el navegador. Lo que solo el servidor puede saber (correo o RUT repetido, categoría con productos, stock insuficiente) se informa con el mensaje que devuelve la API.

### 6.1 Registro (`/registro`) y nueva cuenta del administrador (`/admin/usuarios`)

| Campo | Reglas | Autocomplete |
|---|---|---|
| RUT | Obligatorio; formato 12345678-5 (acepta puntos y K); único (lo verifica el servidor). | — |
| Nombre | Obligatorio; máximo 60 caracteres. | given-name |
| Apellidos | Obligatorio; máximo 80 caracteres. | family-name |
| Correo | Obligatorio; formato nombre@dominio.cl; máximo 120 caracteres; único (servidor). | email |
| Contraseña | Obligatoria; entre 8 y 64 caracteres, al menos una letra y un número. | new-password |
| Confirmar contraseña (solo registro) | Obligatoria; igual a la contraseña. Se vuelve a comparar si cambia la contraseña. | new-password |
| Teléfono, región, comuna, dirección (solo registro) | Opcionales; máximo 20, 60, 60 y 150 caracteres. | tel, street-address |
| Rol (solo administrador) | Obligatorio; CLIENTE, VENDEDOR o ADMINISTRADOR. | — |

### 6.2 Inicio de sesión (`/acceso`)

| Campo | Reglas | Autocomplete |
|---|---|---|
| Correo | Obligatorio; formato nombre@dominio.cl; máximo 120 caracteres. | email |
| Contraseña | Obligatoria. | current-password |

Con un campo vacío o un correo mal escrito no se llama al servidor. A la contraseña no se le aplica la regla del registro (8 a 64 caracteres): al ingresar solo importa si coincide con la guardada, y eso lo decide el servidor. Si las credenciales no corresponden, se muestra el mensaje genérico del servidor (RNF-04).

### 6.3 Compra como invitado (`/checkout`)

| Campo | Reglas | Autocomplete |
|---|---|---|
| Nombre | Obligatorio; máximo 120 caracteres. | name |
| Correo | Obligatorio; formato; máximo 120 caracteres. | email |
| RUT | Opcional; si se escribe, formato 12345678-5. | — |

### 6.4 Contacto (`/contacto`)

| Campo | Reglas | Autocomplete |
|---|---|---|
| Nombre | Obligatorio; máximo 100 caracteres. | name |
| Correo | Obligatorio; formato; máximo 100 caracteres. | email |
| Comentario | Obligatorio; máximo 500 caracteres, con contador de caracteres. | — |

### 6.5 Producto (`/admin/productos`)

| Campo | Reglas |
|---|---|
| Código | Obligatorio; hasta 10 letras y números; único; no editable. |
| Nombre | Obligatorio; máximo 120 caracteres. |
| Categoría | Obligatoria; lista de categorías obtenida de la API. |
| Subcategoría, marca, unidad | Opcionales; máximo 60, 60 y 30 caracteres. |
| Precio de venta | Obligatorio; entero mayor a 0. |
| Precio de compra | Obligatorio; entero mayor o igual a 0. |
| Stock y stock mínimo | Obligatorios; enteros mayores o iguales a 0. |

### 6.6 Categoría (`/admin/categorias`)

| Campo | Reglas |
|---|---|
| Nombre | Obligatorio; máximo 60 caracteres; único. |
| Descripción | Opcional; máximo 255 caracteres. |

---

## 7. Requisitos del Anexo 1 y decisiones de implementación

El Anexo 1 define validaciones para cada vista y permite "la adición de reglas y atributos adicionales según sea necesario", pidiendo que las decisiones se documenten. La siguiente tabla compara cada requisito con lo implementado.

| Vista y campo | Requisito del Anexo 1 | Implementación | Justificación |
|---|---|---|---|
| Inicio de sesión y Contacto: correo | Solo dominios @duoc.cl, @profesor.duoc.cl y @gmail.com. | Cualquier correo con formato válido. | Los clientes de una ferretería usan cualquier proveedor de correo (Outlook, Yahoo, correos de empresa). Restringir dominios impediría comprar o registrarse a clientes reales. |
| Inicio de sesión: contraseña | Entre 4 y 10 caracteres. | Al registrarse: entre 8 y 64 caracteres, con letra y número. Al ingresar: obligatoria. | 4 caracteres es una contraseña débil. 8 es el mínimo habitual recomendado; 64 queda bajo el límite de 72 bytes de BCrypt. |
| Contacto: nombre y comentario | Requeridos; máximo 100 y 500. | Igual. | — |
| Productos | Listar desde un arreglo de JavaScript. | Se listan desde ms-catalogo (API REST y MySQL). | El arreglo fue la etapa de la Evaluación 1; la integración con el backend lo reemplazó. |
| Carrito | Reglas propias y localStorage. | Reglas RN-01 y localStorage. | — |
| Producto: código | Requerido, texto, mínimo 3. | Requerido, hasta 10 letras y números, en mayúsculas y único. | Los códigos del negocio son cortos (por ejemplo, MC001) y deben ser únicos para identificar el producto y su imagen. No se exige un mínimo de 3. |
| Producto: nombre | Requerido, máximo 100. | Requerido, máximo 120. | Margen para nombres con medida y formato (por ejemplo, "Cable unipolar 1.5mm² (por metro)"). El mismo largo se usa en la copia del nombre que guarda la boleta. |
| Producto: descripción | Opcional, máximo 500. | No existe; se usan marca, unidad y subcategoría. | En una ferretería la información útil es estructurada (marca, unidad de venta, tipo). La categoría sí tiene descripción. |
| Producto: precio | Requerido, mínimo 0, admite decimales. | Precio de venta entero mayor a 0; precio de compra entero mayor o igual a 0. | El peso chileno no usa decimales y la ferretería no regala productos. Se agregó el precio de compra para conocer el margen. |
| Producto: stock | Requerido, entero, mínimo 0. | Igual. | — |
| Producto: stock crítico | Opcional, entero, alerta cuando el stock es igual o inferior. | Stock mínimo obligatorio (puede ser 0), alerta "Stock bajo" y conteo en el reporte. | Obligatorio para que la alerta funcione en todos los productos. |
| Producto: categoría | Requerida, select. | Igual, con categorías administrables desde el panel. | — |
| Producto: imagen | Opcional. | Imagen por código en `/img/productos/{codigo}.jpg`; sin carga desde el panel. | Cargar archivos requiere almacenamiento persistente (por ejemplo, S3), fuera del alcance. Ver sección 12. |
| Usuario: RUN | Requerido, validar que sea correcto, sin puntos ni guion, entre 7 y 9 caracteres. | Requerido, con guion (acepta puntos), validación por formato, sin cálculo del dígito verificador. | El formato con guion es el que usan las personas. Se decidió validar solo el formato para mantener una regla simple e igual en frontend y backend. Un RUT bien escrito con dígito verificador equivocado se acepta: es un riesgo asumido. |
| Usuario: nombre | Requerido, máximo 50. | Requerido, máximo 60. | Margen para nombres compuestos. |
| Usuario: apellidos | Requerido, máximo 100. | Requerido, máximo 80. | Suficiente para dos apellidos compuestos. |
| Usuario: correo | Requerido, máximo 100, dominios restringidos. | Requerido, máximo 120, cualquier dominio, único. | Igual que en inicio de sesión. |
| Usuario: fecha de nacimiento | Opcional. | No se implementó. | El negocio no la necesita para vender ni para retirar en el local. |
| Usuario: tipo de usuario | Select con Administrador, Cliente y Vendedor (solo en la vista del administrador). | Igual; el registro público siempre crea CLIENTE. | — |
| Usuario: región y comuna | Select dependiente a partir de un arreglo de JavaScript. | Campos de texto opcionales en el registro. | La tienda opera con retiro en el local y no hay despacho, así que estos datos son solo de contacto. Ver sección 12. |
| Usuario: dirección | Requerida, máximo 300. | Opcional, máximo 150. | Mismo motivo: no hay despacho. |
| Roles | Administrador con acceso total; vendedor ve productos y órdenes; cliente solo la tienda. | Igual, controlado en el frontend (menú y rutas) y en el backend (403). | — |
| Contacto | Formulario validado. | Validado, sin backend: muestra una confirmación y limpia el formulario. | El negocio no definió quién responde los mensajes. Guardarlos sin que nadie los lea no aporta. Queda como mejora futura. |

---

## 8. Arquitectura

### 8.1 Vista general

**Figura 1.** Arquitectura del sistema desplegado.

```
Navegador ──> nginx :80 ──┬── /                                      → frontend compilado (React)
                          ├── /api/v1/auth, /api/v1/usuarios         → ms-usuarios :8081
                          ├── /api/v1/productos, /api/v1/categorias  → ms-catalogo :8082
                          └── /api/v1/boletas                        → ms-ventas   :8083

ms-ventas ──(red interna de Docker, header X-API-KEY)──> ms-catalogo /api/v1/interno/**

ms-usuarios ──> MySQL db_usuarios
ms-catalogo ──> MySQL db_catalogo
ms-ventas   ──> MySQL db_ventas
```

*Nota: nginx es el único punto de entrada. El frontend y la API comparten el mismo origen, por lo que no se necesita CORS.*

### 8.2 Decisiones de arquitectura

- **Microservicios por área del negocio:** usuarios, catálogo y ventas cambian por motivos distintos y pueden desplegarse y probarse por separado.
- **Un esquema de base de datos por servicio:** ningún servicio lee las tablas de otro. La boleta guarda `usuario_id` y el código del producto como referencias lógicas, sin claves foráneas entre servicios.
- **Comunicación entre servicios:** ms-ventas llama a ms-catalogo por la red interna para validar productos, obtener precios y descontar o reponer stock, autenticándose con `X-API-KEY`.
- **Validación del token sin llamar a ms-usuarios:** los tres servicios comparten el secreto del JWT, así que ms-catalogo y ms-ventas verifican la firma por su cuenta.
- **Capas en cada servicio:** controller (recibe y responde, sin lógica), service (reglas y transacciones), repository (acceso a datos con Spring Data JPA), model (entidades), dto (records de entrada y salida), security, config y exception (manejador único de errores).

### 8.3 Frontend

- Aplicación de una sola página (SPA) con React Router.
- `App.jsx` guarda el estado compartido: carrito, catálogo, usuario de la sesión y si se está verificando la sesión.
- La capa `api/` tiene un archivo por recurso; todas las llamadas pasan por `api/cliente.js`, que agrega el token, lo renueva una vez ante un 401 y reintenta la petición.
- La lógica sin interfaz (carrito, sesión, validaciones, cálculos del reporte) vive en `utils/` como funciones puras, fáciles de probar.
- `RutaProtegida` decide si una vista se muestra según el rol.

### 8.4 Flujo de autenticación

1. `POST /api/v1/auth/login` devuelve un access token (15 min) y un refresh token (7 días).
2. El frontend guarda ambos en localStorage y lee nombre y rol desde el access token.
3. Cada petición autenticada envía `Authorization: Bearer <access token>`.
4. Si una petición responde 401 porque el token venció, el frontend llama una vez a `POST /api/v1/auth/refresh`, recibe un par nuevo y repite la petición.
5. Si la renovación falla, borra la sesión y lleva al usuario a iniciar sesión.

### 8.5 Flujo de una compra

1. El frontend envía a `POST /api/v1/boletas` solo los códigos y las cantidades (y los datos del comprador si es invitado).
2. ms-ventas pide a ms-catalogo que descuente el stock de todos los productos de forma atómica; si alguno no alcanza, responde 409 y no se descuenta nada.
3. Con los precios que devuelve ms-catalogo, ms-ventas calcula subtotales y total, y guarda la boleta con sus detalles.
4. Si guardar falla, ms-ventas repone el stock (compensación) y responde el error.
5. El frontend vacía el carrito, recarga el catálogo y muestra el comprobante.

---

## 9. Modelo de datos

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

*Nota: las líneas continuas son claves foráneas dentro de un mismo esquema y las punteadas son referencias lógicas entre esquemas, sin clave foránea. El detalle de cada tabla está en las secciones 9.1 a 9.3.*

### 9.1 Esquema db_usuarios (ms-usuarios)

**USUARIO**

| Columna | Tipo | Restricciones |
|---|---|---|
| id | BIGINT | PK, autoincremental |
| rut | VARCHAR(12) | NOT NULL, UNIQUE |
| nombre | VARCHAR(60) | NOT NULL |
| apellidos | VARCHAR(80) | NOT NULL |
| correo | VARCHAR(120) | NOT NULL, UNIQUE, en minúsculas |
| password | VARCHAR(60) | NOT NULL, hash BCrypt |
| telefono | VARCHAR(20) | |
| region | VARCHAR(60) | |
| comuna | VARCHAR(60) | |
| direccion | VARCHAR(150) | |
| rol | VARCHAR(20) | NOT NULL: ADMINISTRADOR, VENDEDOR o CLIENTE |
| activo | BOOLEAN | NOT NULL, por defecto verdadero |
| creado_en | DATETIME | NOT NULL, no se modifica |

### 9.2 Esquema db_catalogo (ms-catalogo)

**CATEGORIA**

| Columna | Tipo | Restricciones |
|---|---|---|
| id | BIGINT | PK, autoincremental |
| nombre | VARCHAR(60) | NOT NULL, UNIQUE |
| descripcion | VARCHAR(255) | |

**PRODUCTO**

| Columna | Tipo | Restricciones |
|---|---|---|
| id | BIGINT | PK, autoincremental |
| codigo | VARCHAR(10) | NOT NULL, UNIQUE, en mayúsculas |
| nombre | VARCHAR(120) | NOT NULL |
| marca | VARCHAR(60) | |
| unidad | VARCHAR(30) | |
| subcategoria | VARCHAR(60) | |
| precio_compra | INT | NOT NULL |
| precio_venta | INT | NOT NULL |
| stock | INT | NOT NULL |
| stock_minimo | INT | NOT NULL |
| categoria_id | BIGINT | NOT NULL, FK → CATEGORIA.id |

Relación: una categoría tiene muchos productos; cada producto pertenece a una categoría (1:N).

### 9.3 Esquema db_ventas (ms-ventas)

**BOLETA**

| Columna | Tipo | Restricciones |
|---|---|---|
| id | BIGINT | PK, autoincremental (número de orden) |
| fecha | DATETIME | NOT NULL |
| usuario_id | BIGINT | Nulo si compró un invitado; referencia lógica a USUARIO.id |
| nombre_cliente | VARCHAR(120) | NOT NULL |
| correo_cliente | VARCHAR(120) | NOT NULL |
| rut_cliente | VARCHAR(12) | |
| total | BIGINT | NOT NULL, calculado por el servidor |
| estado | VARCHAR(20) | NOT NULL: RECIBIDA, EN_PREPARACION, LISTA_PARA_RETIRO, ENTREGADA o ANULADA |

**DETALLE_BOLETA**

| Columna | Tipo | Restricciones |
|---|---|---|
| id | BIGINT | PK, autoincremental |
| boleta_id | BIGINT | NOT NULL, FK → BOLETA.id |
| producto_codigo | VARCHAR(10) | NOT NULL; referencia lógica a PRODUCTO.codigo |
| nombre_producto | VARCHAR(120) | NOT NULL, copia al momento de la compra |
| precio_unitario | INT | NOT NULL, copia al momento de la compra |
| cantidad | INT | NOT NULL |
| subtotal | BIGINT | NOT NULL |

Relación: una boleta tiene uno o más detalles (1:N); los detalles se guardan y se eliminan junto con su boleta.

---

## 10. Interfaces externas

### 10.1 Interfaz de usuario

Sitio web responsivo con encabezado y menú por rol, contenido principal y pie de página informativo. Las vistas se describen con capturas en el Manual de usuario.

### 10.2 Interfaz de software (API REST)

| Servicio | Endpoints principales | Swagger |
|---|---|---|
| ms-usuarios | `POST /api/v1/auth/login`, `/auth/registro`, `/auth/refresh`; `GET /api/v1/usuarios/me`; CRUD `/api/v1/usuarios` (administrador) | http://3.233.38.31:8081/swagger-ui.html |
| ms-catalogo | `GET /api/v1/productos`, `/productos/{codigo}`, `/categorias`; CRUD de productos y categorías (administrador) | http://3.233.38.31:8082/swagger-ui.html |
| ms-ventas | `POST /api/v1/boletas`; `GET /api/v1/boletas`, `/boletas/{id}` (administrador y vendedor); `GET /api/v1/boletas/mias` (cliente); `PATCH /boletas/{id}/estado` y `DELETE /boletas/{id}` (administrador) | http://3.233.38.31:8083/swagger-ui.html |

El detalle de cada endpoint (entrada, respuestas, códigos de estado, autenticación y roles) está en el documento Documentación de APIs.

Códigos de estado usados: 200, 201 (con cabecera `Location`), 204, 400 (validación, con `detalles` por campo), 401, 403, 404 y 409.

---

## 11. Herramientas y tecnologías

| Área | Herramienta | Uso |
|---|---|---|
| Frontend | React 19, Vite 8 | Interfaz y compilación. |
| Frontend | React Router 7 | Navegación entre vistas y rutas protegidas. |
| Frontend | Bootstrap 5.3, React Bootstrap 2 | Diseño responsivo y componentes (Navbar, Modal, Form, Alert). |
| Frontend | Vitest 5, Testing Library, jsdom | Pruebas unitarias y cobertura (v8). |
| Frontend | oxlint | Análisis estático del código. |
| Backend | Java 17, Spring Boot 4.1 | Microservicios REST. |
| Backend | Spring Web, Spring Data JPA (Hibernate 7), Bean Validation | Endpoints, persistencia y validación de entrada. |
| Backend | Spring Security 7, jjwt 0.12 | Autenticación con JWT y autorización por rol. |
| Backend | springdoc-openapi 3 | Documentación Swagger. |
| Backend | JUnit 5, Mockito, MockMvc, H2, JaCoCo | Pruebas y cobertura. |
| Datos | MySQL 8.4 | Base de datos relacional, un esquema por servicio. |
| Despliegue | Docker, Docker Compose, nginx | Contenedores, orquestación y proxy inverso. |
| Despliegue | AWS EC2 (t3.medium, Ubuntu 24.04), IP elástica | Servidor público. |
| Colaboración | Git, GitHub (ramas y Pull Requests) | Control de versiones e integración. |
| Desarrollo | Visual Studio Code | Editor. |

---

## 12. Limitaciones conocidas

| Limitación | Impacto | Mejora propuesta |
|---|---|---|
| El sitio se sirve por HTTP, sin certificado. | Las credenciales viajan sin cifrar en la red. | Dominio propio y certificado HTTPS (por ejemplo, Let's Encrypt). |
| El RUT se valida solo por formato. | Un RUT bien escrito con dígito verificador incorrecto se acepta. | Validar el dígito verificador (módulo 11) en frontend y backend. |
| Los tokens se guardan en localStorage. | Un script malicioso inyectado en la página podría leerlos. | Refresh token en una cookie HttpOnly. |
| El Learner Lab detiene la instancia al terminar cada sesión. | El sitio no está disponible mientras el laboratorio está apagado. | Una cuenta de AWS sin límite de sesión. |
| Las imágenes de productos no se pueden cargar desde el panel. | Un producto nuevo se muestra con el logo de la tienda hasta agregar su archivo. | Almacenamiento de imágenes (por ejemplo, S3) y un campo de carga. |
| Región y comuna son texto libre. | Puede haber diferencias de escritura. | Listas dependientes de región y comuna. |
| El formulario de contacto no guarda ni envía los mensajes. | La consulta no llega a la ferretería. | Endpoint que guarde el mensaje o lo envíe por correo. |
| No hay pago en línea. | El pago se hace al retirar. | Integración con una pasarela de pago. |

---

## 13. Matriz de trazabilidad

| Requisito | Vista o componente (frontend) | Endpoint (backend) |
|---|---|---|
| RF-01, RF-02, RF-04 | `Inicio`, `Catalogo`, `TarjetaProducto`, `BotonCategoria` | `GET /productos`, `GET /categorias` |
| RF-03 | `DetalleProducto` | `GET /productos` (catálogo ya cargado) |
| RF-06 a RF-09 | `Carrito`, `FilaCarrito`, `utils/carrito.js` | — (localStorage) |
| RF-10 | `Registro`, `utils/cuenta.js` | `POST /auth/registro` |
| RF-11 a RF-13 | `Acceso`, `utils/acceso.js`, `utils/sesion.js`, `api/cliente.js` | `POST /auth/login`, `POST /auth/refresh` |
| RF-14 | `Navegacion`, `RutaProtegida`, `AccesoRestringido` | 401 y 403 en todos los servicios |
| RF-15 a RF-18 | `Checkout`, `CompraExitosa`, `CompraFallida`, `utils/comprador.js` | `POST /boletas`, `GET /usuarios/me` |
| RF-19 | `PanelComprador`, `MisCompras` | `GET /usuarios/me`, `GET /boletas/mias` |
| RF-20 a RF-23 | `Nosotros`, `Blogs`, `DetalleBlog`, `Contacto`, `PiePagina` | — |
| RF-24 | `ProductosVendedor` | `GET /productos` |
| RF-25 | `Ordenes`, `DetalleOrden` (sin acciones) | `GET /boletas`, `GET /boletas/{id}` |
| RF-26 | `PanelAdministrador`, `TarjetaIndicador`, `utils/reporte.js` | `GET /productos`, `GET /boletas` |
| RF-27 | `GestionProductos` | `POST`, `PUT`, `DELETE /productos` |
| RF-28 | `AdminCategorias` | `POST`, `PUT`, `DELETE /categorias` |
| RF-29 | `AdminUsuarios` | `GET`, `POST`, `PUT`, `DELETE /usuarios` |
| RF-30 | `DetalleOrden` (con acciones) | `PATCH /boletas/{id}/estado`, `DELETE /boletas/{id}` |
| RF-31 | `ModalConfirmacion` | — |
