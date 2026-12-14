# Manual de usuario

**Sistema:** Tienda online Ferretería Los Maestros
**Asignatura:** DSY1104 Desarrollo Fullstack II, Duoc UC
**Versión del documento:** 1.0
**Fecha de creación:** 14 de diciembre de 2026
**Dirección de la tienda:** http://3.233.38.31/

> **Evidencia de la documentación.** Cada imagen de este manual se documenta con número ("Figura N"), título, imagen con borde negro de 1 px y una nota debajo. En este borrador cada figura indica el archivo de captura que se inserta en el documento Word.

---

## Índice

1. Introducción
2. Requisitos del sistema
3. Instalación y configuración
4. Comenzando
5. Uso del software
   - 5.1 Navegación por el sitio
   - 5.2 Catálogo y detalle de producto
   - 5.3 Carrito de compras
   - 5.4 Comprar como invitado
   - 5.5 Comprar con cuenta de cliente y Mi cuenta
   - 5.6 Nosotros, Blogs y Contacto
   - 5.7 Funciones del vendedor
   - 5.8 Funciones del administrador
6. Mensajes frecuentes y solución de problemas
7. Lista de figuras

---

## 1. Introducción

### Propósito del documento

Este manual explica cómo usar la tienda online de Ferretería Los Maestros. Está dirigido a cuatro tipos de usuarios:

- **Visitante (invitado):** cualquier persona que entra a la tienda sin iniciar sesión. Puede revisar el catálogo y comprar.
- **Cliente:** persona con cuenta. Compra sin volver a escribir sus datos y revisa sus compras.
- **Vendedor:** personal de la ferretería. Consulta precios, stock y órdenes, sin modificarlos.
- **Administrador:** dueño o encargado. Gestiona usuarios, productos, categorías y órdenes.

### Descripción del sistema

Ferretería Los Maestros es una ferretería familiar con 22 años de trayectoria, ubicada en Rengifo 320, La Serena. Recibía entre 30 y 50 llamadas diarias para consultar stock, y llevaba el inventario en Excel y las cuentas en un cuaderno.

La tienda online resuelve esos problemas:

- El cliente consulta el catálogo con **stock en tiempo real**, agrega productos al carrito y compra con **retiro en el local**.
- Cada compra genera una **boleta (orden)** que el personal sigue por estados: Recibida → En preparación → Lista para retiro → Entregada.
- El stock se descuenta automáticamente al comprar y vuelve al anular una orden.
- El administrador mantiene el catálogo y las cuentas desde un panel, y ve un resumen de la tienda.

La tienda también tiene páginas informativas: Nosotros (historia, equipo, valores y un video), Blogs con consejos de construcción, y Contacto.

### Cómo usar este manual

- Si es la primera vez que usa la tienda, lea las secciones **3 y 4**: cómo entrar, cómo es la pantalla principal y cómo crear una cuenta.
- La **sección 5** está ordenada por tareas. Cada tarea tiene una explicación, los pasos numerados y las capturas de pantalla correspondientes. Las de vendedor (5.7) y administrador (5.8) solo aplican a esos roles.
- Si aparece un mensaje que no entiende, revise la **sección 6**.
- Los nombres de botones y menús se escriben en **negrita**, tal como aparecen en pantalla.

---

## 2. Requisitos del sistema

### Hardware necesario

- Un computador, tablet o celular con conexión a internet.
- Pantalla desde 375 px de ancho (un celular común). La tienda se adapta a celular, tablet y escritorio.
- No se necesita hardware especial: la tienda funciona en el navegador.

### Software necesario

- Un navegador web actualizado: Google Chrome, Microsoft Edge, Mozilla Firefox o Safari (versiones de 2024 en adelante).
- JavaScript activado (viene activado por defecto).
- No hay que instalar programas ni complementos.
- Para ver el video de la página Nosotros, el navegador debe poder abrir YouTube.

---

## 3. Instalación y configuración

### 3.1 Acceso a la tienda (usuarios)

La tienda es una aplicación web. **No se instala**: basta con abrirla en el navegador.

1. Abra el navegador.
2. Escriba en la barra de direcciones **http://3.233.38.31/** y presione Enter.
3. Se muestra la página de inicio de la tienda (Figura 1).

Para volver más rápido, puede guardar la dirección en favoritos (Ctrl + D en la mayoría de los navegadores).

**Figura 1.** Página de inicio de la tienda.
*Archivo: `m01-inicio.png`*
*Nota: es la primera pantalla que se ve al abrir http://3.233.38.31/. Arriba está el encabezado con el menú, al centro la portada y los productos destacados, y abajo el pie de página con la dirección, el horario y el teléfono.*

### 3.2 Configuración inicial

El usuario no tiene que configurar nada. Al encender el sistema por primera vez, este crea solo:

- el catálogo inicial: 9 categorías y sus productos, con precios y stock;
- tres cuentas de demostración, una por rol. La contraseña de las tres es `Maestros2026`:

| Rol | Correo | Nombre |
|---|---|---|
| Administrador | admin@ferreteria.cl | Alex Muñoz |
| Vendedor | vendedor@ferreteria.cl | Valentina Soto |
| Cliente | cliente@ferreteria.cl | Camila Rojas |

Las cuentas de demostración aparecen también en la página **Iniciar sesión**. Cuando la tienda pase a uso real, el administrador debe crear las cuentas del personal desde **Administración → Usuarios** (sección 5.8) y eliminar las de demostración.

### 3.3 Instalación en el servidor (personal técnico)

Esta sección es solo para quien instala el sistema; los usuarios de la tienda pueden omitirla. El sistema corre en un servidor de AWS (EC2, Ubuntu) con Docker. El procedimiento completo está en `despliegue/GUIA-AWS-LEARNER-LAB.md` del repositorio. En resumen:

1. Instalar Docker y Git en el servidor.
2. Clonar el repositorio: `git clone https://github.com/bcarrascom/ferreteria-los-maestros.git`.
3. Dentro de la carpeta `despliegue/`, copiar `.env.example` como `.env` y completar las claves (base de datos, `JWT_SECRET`, `INTERNAL_API_KEY`). Este archivo no se sube al repositorio.
4. Levantar el sistema: `sudo docker compose up -d --build`.
5. Esperar 1 a 2 minutos a que arranquen los servicios y comprobar con `sudo docker compose ps` (Figura 2).
6. Para actualizar después de un cambio: `git pull` y de nuevo `sudo docker compose up -d --build`.

**Figura 2.** Contenedores del sistema en ejecución.
*Archivo: `i10-ec2-docker-ps.png` (por tomar)*
*Nota: el comando `sudo docker compose ps` muestra los cinco contenedores en ejecución: MySQL, ms-usuarios, ms-catalogo, ms-ventas y nginx.*

---

## 4. Comenzando

### 4.1 Interfaz de usuario inicial

La pantalla principal (Figura 1) tiene cuatro áreas:

1. **Encabezado (arriba):**
   - A la izquierda, el logo y el nombre de la tienda; un clic lleva al inicio.
   - A la derecha, el menú: **Inicio**, **Catálogo**, **Nosotros**, **Blogs**, **Contacto**, **Carrito**, **Iniciar sesión** y **Crear cuenta**. El **Carrito** tiene una insignia azul con la cantidad de productos agregados.
   - Con la sesión iniciada, en lugar de Iniciar sesión y Crear cuenta aparecen las opciones del rol, el nombre y rol del usuario, y el botón **Cerrar sesión**.
2. **Portada:** imagen principal con el nombre de la ferretería.
3. **Productos destacados:** tarjetas con imagen, nombre, marca, precio y el botón **Agregar al carrito**.
4. **Pie de página (abajo):** dirección (Rengifo 320, La Serena), horario (lunes a viernes de 8:30 a 19:00; sábados de 9:00 a 14:00), teléfono, enlaces de navegación y redes sociales.

Al pasar de una página a otra, la vista vuelve sola al principio de la nueva página.

En un celular la tienda se reorganiza en una sola columna, y el menú se pliega en un botón con tres líneas (☰). Al tocarlo se despliegan las opciones (Figuras 3 y 4).

**Figura 3.** Página de inicio en un celular.
*Archivo: `m02a-inicio-celular.png`*
*Nota: en pantallas pequeñas el contenido ocupa todo el ancho y el menú queda reducido al botón ☰ de la esquina superior derecha.*

**Figura 4.** Menú desplegado en un celular.
*Archivo: `m02b-menu-celular.png`*
*Nota: al tocar el botón ☰ se muestran las opciones del menú una debajo de otra.*

### 4.2 Crear una cuenta

Con una cuenta de cliente no hay que escribir los datos en cada compra, y se puede revisar el historial en **Mi cuenta**. Crear una cuenta no es obligatorio para comprar.

1. En el menú, haga clic en **Crear cuenta**.
2. Complete los campos obligatorios:
   - **RUT:** con guion y dígito verificador, por ejemplo `12345678-5`. Puede escribirlo con o sin puntos, y el dígito verificador puede ser K.
   - **Correo**, **Nombre** y **Apellidos**.
   - **Contraseña:** entre 8 y 64 caracteres, con al menos una letra y un número.
   - **Confirmar contraseña:** debe ser igual a la contraseña.
3. Opcionalmente, complete los **Datos de despacho**: Teléfono, Región, Comuna y Dirección.
4. Haga clic en **Crear cuenta**.

El formulario revisa cada campo al pasar al siguiente y muestra el error en rojo debajo del campo (Figura 5). El mensaje desaparece apenas se corrige el dato. Si el correo o el RUT ya están registrados, la tienda lo avisa al enviar.

**Figura 5.** Formulario de registro con errores.
*Archivo: `m03-registro-errores.png`*
*Nota: cada campo con un dato inválido se marca en rojo y muestra el motivo debajo: RUT incompleto, correo sin dominio, nombre vacío, contraseña corta y confirmación distinta.*

**Figura 6.** Formulario de registro completo.
*Archivo: `m04a-registro-completo.png`*
*Nota: con todos los datos válidos no aparecen errores y el formulario está listo para enviarse.*

**Figura 7.** Cuenta creada.
*Archivo: `m04b-registro-exitoso.png`*
*Nota: al crear la cuenta, la sesión se inicia sola y el usuario llega a Mi cuenta. En el encabezado aparecen su nombre y su rol (CLIENTE).*

### 4.3 Iniciar sesión

1. En el menú, haga clic en **Iniciar sesión**.
2. Escriba su **Correo** y su **Contraseña** (Figura 8).
3. Haga clic en **Ingresar**.

Después de ingresar, cada usuario llega a la página de su rol: el cliente a **Mi cuenta**, el vendedor al **Panel del vendedor** y el administrador al **Panel de administración**.

Si el correo o la contraseña no coinciden, aparece el mensaje "Correo o contraseña incorrectos" (Figura 9). Por seguridad, la tienda no dice cuál de los dos está mal.

**Figura 8.** Inicio de sesión.
*Archivo: `m05-login.png`*
*Nota: formulario con el correo y la contraseña del cliente de demostración. Debajo se listan las cuentas de demostración.*

**Figura 9.** Error al iniciar sesión.
*Archivo: `m06-login-error.png`*
*Nota: con una contraseña incorrecta, la tienda muestra un mensaje general sin revelar si el correo existe.*

### 4.4 Mantener y cerrar la sesión

- La sesión **se mantiene aunque recargue la página o cierre la pestaña**. Se renueva sola mientras use la tienda, y dura hasta 7 días sin necesidad de volver a ingresar.
- Para salir, haga clic en **Cerrar sesión**, a la derecha del menú. La tienda vuelve a la página de inicio. Cierre siempre la sesión en un computador compartido.

---

## 5. Uso del software

### 5.1 Navegación por el sitio

El menú muestra solo las opciones que corresponden a cada usuario:

| Opción del menú | Invitado | Cliente | Vendedor | Administrador |
|---|:---:|:---:|:---:|:---:|
| Inicio, Catálogo, Nosotros, Blogs, Contacto | ✔ | ✔ | | ✔ |
| Carrito | ✔ | ✔ | | |
| Iniciar sesión, Crear cuenta | ✔ | | | |
| Mi cuenta | | ✔ | | |
| Productos, Órdenes (solo lectura) | | | ✔ | |
| Administración | | | | ✔ |
| Cerrar sesión | | ✔ | ✔ | ✔ |

El vendedor y el administrador no tienen carrito porque la tienda está pensada para que compren los clientes.

Si alguien escribe a mano la dirección de una página que su rol no puede ver, la tienda muestra "Acceso restringido" en lugar de la página (ver Figura 30).

### 5.2 Catálogo y detalle de producto

**Qué hace:** muestra todos los productos con su precio y permite filtrarlos por categoría. Los datos vienen directamente del inventario, así que el stock que se ve es el real en ese momento.

1. En el menú, haga clic en **Catálogo** (Figura 10).
2. Para ver una sola categoría, haga clic en su botón, sobre la lista de productos (por ejemplo, **Herramientas**). **Todas** vuelve a mostrar el catálogo completo (Figura 11).
3. Para ver el detalle, haga clic en el nombre o la imagen del producto (Figura 12). El detalle muestra el código, la marca, el precio, el **stock disponible** y la **unidad de venta**.
4. Para comprar, haga clic en **Agregar al carrito**, en la tarjeta o en el detalle. El número del **Carrito** en el menú aumenta.

Si un producto no tiene stock, el botón **Agregar al carrito** aparece desactivado.

**Figura 10.** Catálogo de productos.
*Archivo: `m07-catalogo.png`*
*Nota: los productos se agrupan por categoría. Cada tarjeta muestra imagen, nombre, marca, precio y el botón para agregarlo al carrito.*

**Figura 11.** Catálogo filtrado por categoría.
*Archivo: `m08-catalogo-filtrado.png`*
*Nota: al elegir Herramientas solo se muestran los productos de esa categoría. El botón de la categoría elegida queda destacado.*

**Figura 12.** Detalle de un producto.
*Archivo: `m09-detalle-producto.png`*
*Nota: el detalle muestra el código, el precio, el stock disponible en este momento y la unidad de venta, junto al botón Agregar al carrito.*

### 5.3 Carrito de compras

**Qué hace:** guarda los productos elegidos antes de comprar. El carrito se conserva en el navegador aunque cierre la página.

1. En el menú, haga clic en **Carrito** (Figura 13).
2. Para cambiar la cantidad de un producto, use los botones **−** y **+**:
   - El **+** se desactiva al llegar al stock disponible, así que no se pueden pedir más unidades de las que hay.
   - Si baja la cantidad de 1, el producto sale del carrito.
3. Para sacar un producto, haga clic en **Quitar**. Para empezar de nuevo, **Vaciar carrito**.
4. Cuando esté listo, haga clic en **Ir a pagar**.

El carrito no repite productos: si agrega dos veces el mismo, aumenta su cantidad. El total que se muestra es referencial; el definitivo lo calcula la tienda al confirmar la compra.

**Figura 13.** Carrito de compras.
*Archivo: `m10-carrito.png`*
*Nota: el carrito muestra cada producto con su precio, la cantidad con los botones − y +, el subtotal y el total, más los botones Vaciar carrito e Ir a pagar.*

### 5.4 Comprar como invitado

**Qué hace:** permite comprar sin crear una cuenta. La compra queda registrada como una orden que el personal prepara para retiro en el local.

1. En el carrito, haga clic en **Ir a pagar**. Se abre **Finalizar compra**, con el **Resumen del pedido** a un lado y **Tus datos** al otro.
2. Complete sus datos:
   - **Nombre completo** (obligatorio).
   - **Correo** (obligatorio y con formato válido).
   - **RUT** (opcional, con guion, por ejemplo `12345678-5`).
3. Si un dato falta o es inválido, aparece el error debajo del campo (Figura 14). Corríjalo y el mensaje desaparece (Figura 15).
4. Haga clic en **Confirmar compra**. Mientras se procesa, el botón dice **Confirmando compra…** y queda desactivado, para que un doble clic no genere dos compras.

**Si la compra se realiza** (Figura 16), aparece **¡Compra realizada!** con:
- el **número de la boleta**, la fecha, sus datos y el estado (Recibida);
- el detalle de los productos con el precio cobrado y el total.

El carrito se vacía solo. Guarde o anote el número de la boleta: lo necesitará al retirar en el local.

**Si la compra no se puede realizar** (Figura 17), aparece **No se pudo completar la compra** con el motivo. Por ejemplo, si otra persona compró antes las últimas unidades: "Stock insuficiente para MC001: solicitado 5, disponible 3". En ese caso:
- No se cobra nada y **el carrito se mantiene**.
- Con **Volver al carrito** puede ajustar las cantidades; con **Reintentar** vuelve a Finalizar compra.

**Figura 14.** Finalizar compra con datos faltantes.
*Archivo: `m11-checkout-errores.png`*
*Nota: al presionar Confirmar compra sin datos, cada campo obligatorio muestra su error y la compra no se envía.*

**Figura 15.** Datos del invitado completos.
*Archivo: `m12-checkout-invitado.png`*
*Nota: con nombre, correo y RUT válidos el formulario queda sin errores. A la izquierda se ve el resumen del pedido con el total referencial.*

**Figura 16.** Compra realizada.
*Archivo: `m13-compra-exitosa.png`*
*Nota: el comprobante muestra el número de boleta, la fecha, los datos del comprador, el estado Recibida y el detalle con los precios y el total cobrados.*

**Figura 17.** Compra no realizada.
*Archivo: `m14-compra-fallida.png`*
*Nota: el pedido superaba el stock disponible. La tienda explica el motivo, no cobra nada y ofrece volver al carrito o reintentar.*

### 5.5 Comprar con cuenta de cliente y Mi cuenta

**Comprar con sesión iniciada.** Siga los mismos pasos de la sección 5.4, pero sin escribir datos: **Finalizar compra** muestra su nombre y correo, y la nota "Compras con tu cuenta: la boleta quedará en Mis compras" (Figura 18). Solo revise el pedido y haga clic en **Confirmar compra**.

**Figura 18.** Finalizar compra con sesión de cliente.
*Archivo: `m21-checkout-cliente.png`*
*Nota: los datos del cliente vienen de su cuenta y no se pueden editar aquí. La boleta quedará asociada a la cuenta.*

**Mi cuenta.** En el menú, haga clic en **Mi cuenta** (Figura 19). Ahí verá:

- **Mis datos:** nombre, correo, teléfono y dirección registrados.
- **Mis compras:** cada compra hecha con la cuenta, con su número, fecha, productos, total y **estado actual**. El estado avisa cuándo el pedido está **Lista para retiro**.

Las compras hechas como invitado no aparecen en Mis compras, porque no quedan asociadas a una cuenta.

**Figura 19.** Mi cuenta.
*Archivo: `m22-mi-cuenta.png`*
*Nota: arriba, los datos del cliente; abajo, la lista de sus compras con el estado de cada una.*

### 5.6 Nosotros, Blogs y Contacto

**Nosotros** (Figuras 20 y 21). Cuenta la historia de la ferretería en una línea de tiempo, presenta al equipo y sus valores, y tiene un video sobre morteros y mezclas de cemento. Para verlo, haga clic en el botón de reproducción.

**Figura 20.** Página Nosotros.
*Archivo: `m15-nosotros.png`*
*Nota: la historia de la ferretería desde su fundación, en orden cronológico, y el equipo de trabajo.*

**Figura 21.** Video en la página Nosotros.
*Archivo: `m16-nosotros-video.png`*
*Nota: video de YouTube insertado en la página, con un título que lo describe. Se adapta al ancho de la pantalla.*

**Blogs** (Figuras 22 y 23). Artículos con consejos prácticos. Haga clic en un artículo para leerlo completo. Cada artículo incluye un paso a paso, consejos de maestro y enlaces a los productos de la tienda que se necesitan para el trabajo.

**Figura 22.** Lista de artículos del blog.
*Archivo: `m17-blogs.png`*
*Nota: cada tarjeta muestra la imagen, el título y una descripción corta del artículo.*

**Figura 23.** Artículo del blog.
*Archivo: `m18-detalle-blog.png`*
*Nota: artículo sobre cómo preparar una mezcla de cemento, con el paso a paso numerado y los productos relacionados.*

**Contacto** (Figuras 24 y 25). Formulario para enviar consultas a la ferretería. También muestra el horario y el correo de contacto.

1. En el menú, haga clic en **Contacto**.
2. Complete los campos:
   - **Nombre:** obligatorio, hasta 100 caracteres.
   - **Correo:** obligatorio, con formato válido, hasta 100 caracteres.
   - **Comentario:** obligatorio, hasta 500 caracteres. Un contador muestra cuántos caracteres lleva.
3. Haga clic en **Enviar mensaje**. Aparece un mensaje de confirmación y el formulario se limpia.

**Figura 24.** Formulario de contacto con errores.
*Archivo: `m19-contacto-errores.png`*
*Nota: al enviar el formulario vacío, cada campo muestra qué falta.*

**Figura 25.** Mensaje de contacto enviado.
*Archivo: `m20-contacto-enviado.png`*
*Nota: la tienda confirma el envío y deja el formulario listo para otra consulta.*

### 5.7 Funciones del vendedor

El vendedor atiende en el mesón. Puede **consultar** productos y órdenes, pero **no modificarlos**.

**Panel del vendedor** (Figura 26). Al iniciar sesión, el vendedor llega a su panel, con accesos a **Productos** y **Órdenes**.

**Figura 26.** Panel del vendedor.
*Archivo: `m23-panel-vendedor.png`*
*Nota: el menú del vendedor solo tiene Productos y Órdenes; no ve el carrito ni las opciones de administración.*

**Consultar productos** (Figura 27). Responde las consultas de precio y stock de los clientes sin revisar planillas.

1. En el menú, haga clic en **Productos**.
2. Escriba en **Buscar por nombre o código** o elija una **Categoría**.
3. Active **Mostrar solo stock bajo** para ver los productos que están en su stock mínimo o bajo él.

**Figura 27.** Productos (vista del vendedor).
*Archivo: `m24-productos-vendedor.png`*
*Nota: tabla de solo lectura con código, nombre, categoría, precio y stock. Los productos con stock bajo se destacan.*

**Consultar órdenes** (Figuras 28 y 29).

1. En el menú, haga clic en **Órdenes**. Se listan las compras de la más reciente a la más antigua, con número, fecha, cliente, total y estado (con un color por estado).
2. Haga clic en **Ver detalle** para ver los datos del cliente y los productos de una orden, por ejemplo cuando llega a retirar.

**Figura 28.** Órdenes (vista del vendedor).
*Archivo: `m25-ordenes-vendedor.png`*
*Nota: lista de órdenes con su estado. El vendedor puede filtrarlas, pero no cambiarlas.*

**Figura 29.** Detalle de una orden (vista del vendedor).
*Archivo: `m26-detalle-orden-vendedor.png`*
*Nota: datos del cliente, productos y total de la orden. El vendedor no ve los botones para cambiar el estado, anular o eliminar.*

**Acceso restringido** (Figura 30). Si el vendedor escribe a mano la dirección de una página de administración, como `/admin/usuarios`, la tienda no la muestra.

**Figura 30.** Acceso restringido.
*Archivo: `m27-acceso-restringido.png`*
*Nota: el vendedor intentó abrir la administración de usuarios y la tienda muestra "Esta vista no está disponible para tu rol".*

### 5.8 Funciones del administrador

El administrador tiene acceso total. Todas sus funciones se abren desde **Administración**, en el menú.

#### Panel de administración

**Qué hace:** muestra un resumen de la tienda y los accesos a cada sección (Figura 31):

- Cuatro indicadores: **Productos en catálogo**, **Stock crítico**, **Órdenes** y **Total vendido**. El total vendido no cuenta las órdenes anuladas.
- **Órdenes por estado:** cuántas órdenes hay en cada estado, con un enlace a **Ver todas las órdenes**.
- **Productos con stock crítico:** los que están en su stock mínimo o bajo él, para reponerlos a tiempo.
- Accesos a **Usuarios**, **Productos**, **Categorías** y **Órdenes**.

**Figura 31.** Panel de administración.
*Archivo: `m28-panel-admin.png`*
*Nota: el resumen junta datos del catálogo y de las ventas. Si no hay productos bajo su mínimo, el panel lo indica.*

#### Usuarios y roles

**Qué hace:** crea cuentas con cualquier rol, cambia roles y elimina cuentas (Figuras 32 a 34).

Para **crear una cuenta**:
1. Vaya a **Administración → Usuarios**.
2. En **Nueva cuenta**, complete RUT, Nombre, Apellidos, Correo y Contraseña, y elija el **Rol**. Las reglas son las del registro (sección 4.2), y los errores se muestran igual (Figura 33).
3. Haga clic en **Crear**.

Para **cambiar el rol** de una persona, elíjalo en la lista desplegable de su fila. El cambio se guarda de inmediato.

Para **eliminar una cuenta**:
1. Haga clic en **Eliminar** en su fila.
2. Confirme en la ventana **Eliminar cuenta** (Figura 34), o haga clic en **Cancelar** para no eliminarla.

Por seguridad:
- el administrador no puede quitarse su propio rol ni eliminar su cuenta (esos controles aparecen desactivados en su fila);
- el sistema no permite quedarse sin administradores.

**Figura 32.** Usuarios y roles.
*Archivo: `m29-admin-usuarios.png`*
*Nota: formulario Nueva cuenta y tabla de usuarios con su rol y el botón Eliminar.*

**Figura 33.** Nueva cuenta con errores.
*Archivo: `m30-admin-usuarios-errores.png`*
*Nota: al presionar Crear con el formulario vacío, cada campo obligatorio muestra su error y no se crea la cuenta.*

**Figura 34.** Confirmación para eliminar una cuenta.
*Archivo: `m30b-admin-usuario-confirmar.png`*
*Nota: antes de eliminar, la tienda pide confirmar en una ventana. La cuenta no se borra hasta presionar Eliminar cuenta.*

#### Productos

**Qué hace:** agrega, edita y elimina productos del catálogo. Los cambios se ven de inmediato en la tienda (Figuras 35 a 37).

Para **agregar un producto**:
1. Vaya a **Administración → Productos**.
2. Complete el formulario:
   - **Código:** hasta 10 letras o números, sin repetir. Se guarda en mayúsculas.
   - **Nombre**, **Categoría**, Marca, Subcategoría y Unidad.
   - **Precio de venta:** mayor a 0.
   - **Precio de compra**, **Stock** y **Stock mínimo:** 0 o más.
3. Haga clic en **Agregar producto**.

Para **editar un producto**:
1. Haga clic en **Editar** en su fila. El formulario se llena con sus datos; el código no se puede cambiar.
2. Modifique lo necesario y haga clic en **Guardar cambios**.

Para **eliminar un producto**, haga clic en **Eliminar** en su fila y confirme en la ventana **Eliminar producto**. Las boletas anteriores no cambian: guardan el nombre y el precio con que se vendió.

El **precio de compra** solo lo ve el administrador. Los clientes y el vendedor no lo ven, porque revela el margen de la ferretería.

**Figura 35.** Administrar productos.
*Archivo: `m31-admin-productos.png`*
*Nota: formulario para agregar productos y tabla con precio de compra, precio de venta y stock. Los productos con stock bajo se marcan.*

**Figura 36.** Edición de un producto.
*Archivo: `m32-admin-producto-editar.png`*
*Nota: al presionar Editar, el formulario se llena con los datos del producto y el botón cambia a Guardar cambios.*

**Figura 37.** Confirmación para eliminar un producto.
*Archivo: `m32b-admin-producto-confirmar.png`*
*Nota: la ventana indica el nombre y el código del producto, y advierte que la acción no se puede deshacer.*

#### Categorías

**Qué hace:** organiza el catálogo en categorías (Figuras 38 a 40).

- **Crear:** escriba el **Nombre** (sin repetir, hasta 60 caracteres) y, si quiere, una **Descripción**. Luego haga clic en **Crear categoría**.
- **Editar:** haga clic en el botón de edición de la fila, cambie los datos y haga clic en **Guardar cambios**. **Cancelar edición** descarta los cambios.
- **Eliminar:** haga clic en el botón de eliminar de la fila y confirme. **Una categoría solo se puede eliminar si no tiene productos.** Si tiene, la tienda avisa cuántos son (Figura 40): primero hay que moverlos a otra categoría o eliminarlos.

**Figura 38.** Categorías.
*Archivo: `m33-admin-categorias.png`*
*Nota: formulario para crear categorías y tabla con la cantidad de productos de cada una.*

**Figura 39.** Confirmación para eliminar una categoría.
*Archivo: `m34a-admin-categoria-confirmar.png`*
*Nota: ventana de confirmación antes de eliminar la categoría Mat. Construcción.*

**Figura 40.** Categoría con productos.
*Archivo: `m34b-admin-categoria-error.png`*
*Nota: la categoría no se eliminó porque tiene productos. El mensaje indica cuántos.*

#### Órdenes

**Qué hace:** permite seguir cada compra hasta que el cliente la retira (Figuras 41 a 44).

Cada orden avanza en este orden: **Recibida → En preparación → Lista para retiro → Entregada**. Una orden se puede **anular** en cualquier momento antes de ser entregada. Entregada y Anulada son estados finales.

1. Vaya a **Administración → Órdenes**. Use **Filtrar por estado** para ver, por ejemplo, solo las órdenes Recibidas que hay que preparar (Figura 41).
2. Haga clic en **Ver detalle** para abrir una orden (Figura 42).
3. Elija una acción:
   - **Pasar a [siguiente estado]:** avanza la orden al estado siguiente. Por ejemplo, **Pasar a En preparación** cuando empieza a armar el pedido.
   - **Anular:** cancela la orden y **devuelve los productos al stock**.
   - **Eliminar:** borra la orden definitivamente. Si no estaba anulada, también devuelve los productos al stock.
4. Confirme en la ventana que aparece (Figura 43). El nuevo estado se ve de inmediato (Figura 44), y el cliente también lo ve en **Mis compras**.

**Figura 41.** Órdenes filtradas por estado.
*Archivo: `m35-admin-ordenes-filtro.png`*
*Nota: con el filtro Recibida, la tabla muestra solo las órdenes que aún no se preparan.*

**Figura 42.** Detalle de una orden (vista del administrador).
*Archivo: `m36a-admin-detalle-orden.png`*
*Nota: además de los datos del cliente y los productos, el administrador ve los botones Pasar a…, Anular y Eliminar.*

**Figura 43.** Confirmación del cambio de estado.
*Archivo: `m36b-admin-cambiar-estado.png`*
*Nota: la ventana indica a qué estado pasará la orden. El cambio se aplica al presionar Cambiar estado.*

**Figura 44.** Orden con su nuevo estado.
*Archivo: `m36c-admin-estado-cambiado.png`*
*Nota: la orden quedó En preparación y el botón ahora ofrece el siguiente paso.*

---

## 6. Mensajes frecuentes y solución de problemas

| Mensaje o situación | Qué significa | Qué hacer |
|---|---|---|
| "Correo o contraseña incorrectos" | El correo no tiene cuenta o la contraseña no coincide. | Revise ambos datos. Las mayúsculas cuentan en la contraseña. |
| "Tu sesión expiró. Inicia sesión nuevamente." | Pasaron más de 7 días sin usar la tienda, o la sesión se cerró en otro lugar. | Inicie sesión otra vez. |
| "Stock insuficiente para …" | Otra persona compró esas unidades antes de que usted confirmara. | Vuelva al carrito, baje la cantidad y reintente. No se cobró nada. |
| "Esta vista no está disponible para tu rol" | La página es de otro rol. | Use las opciones de su menú. |
| El botón **Agregar al carrito** está desactivado | El producto no tiene stock. | Consulte por teléfono cuándo llega o elija otro producto. |
| El botón **+** del carrito está desactivado | Ya tiene en el carrito todo el stock disponible. | No se pueden pedir más unidades de las que hay. |
| "Ocurrió un error inesperado" justo después de que el sistema se reinicia | Los servicios aún están arrancando (1 a 2 minutos). | Espere un momento y recargue la página. |
| No se pudo cargar el catálogo | Problema temporal de conexión con el servidor. | Presione **Reintentar** o recargue la página. |
| "No se puede eliminar la categoría …: tiene N productos" | La categoría todavía tiene productos. | Mueva o elimine esos productos y vuelva a intentarlo. |
| La página se ve antigua después de una actualización | El navegador guardó una versión anterior. | Recargue sin caché con Ctrl + F5. |

Para consultas sobre productos o pedidos: teléfono +56 9 1234 5678, correo contacto@ferreterialosmaestros.cl, o en el local de Rengifo 320, La Serena.

---

## 7. Lista de figuras

| Figura | Título | Archivo |
|---|---|---|
| 1 | Página de inicio de la tienda | m01-inicio.png |
| 2 | Contenedores del sistema en ejecución | i10-ec2-docker-ps.png (por tomar) |
| 3 | Página de inicio en un celular | m02a-inicio-celular.png |
| 4 | Menú desplegado en un celular | m02b-menu-celular.png |
| 5 | Formulario de registro con errores | m03-registro-errores.png |
| 6 | Formulario de registro completo | m04a-registro-completo.png |
| 7 | Cuenta creada | m04b-registro-exitoso.png |
| 8 | Inicio de sesión | m05-login.png |
| 9 | Error al iniciar sesión | m06-login-error.png |
| 10 | Catálogo de productos | m07-catalogo.png |
| 11 | Catálogo filtrado por categoría | m08-catalogo-filtrado.png |
| 12 | Detalle de un producto | m09-detalle-producto.png |
| 13 | Carrito de compras | m10-carrito.png |
| 14 | Finalizar compra con datos faltantes | m11-checkout-errores.png |
| 15 | Datos del invitado completos | m12-checkout-invitado.png |
| 16 | Compra realizada | m13-compra-exitosa.png |
| 17 | Compra no realizada | m14-compra-fallida.png |
| 18 | Finalizar compra con sesión de cliente | m21-checkout-cliente.png |
| 19 | Mi cuenta | m22-mi-cuenta.png |
| 20 | Página Nosotros | m15-nosotros.png |
| 21 | Video en la página Nosotros | m16-nosotros-video.png |
| 22 | Lista de artículos del blog | m17-blogs.png |
| 23 | Artículo del blog | m18-detalle-blog.png |
| 24 | Formulario de contacto con errores | m19-contacto-errores.png |
| 25 | Mensaje de contacto enviado | m20-contacto-enviado.png |
| 26 | Panel del vendedor | m23-panel-vendedor.png |
| 27 | Productos (vista del vendedor) | m24-productos-vendedor.png |
| 28 | Órdenes (vista del vendedor) | m25-ordenes-vendedor.png |
| 29 | Detalle de una orden (vista del vendedor) | m26-detalle-orden-vendedor.png |
| 30 | Acceso restringido | m27-acceso-restringido.png |
| 31 | Panel de administración | m28-panel-admin.png |
| 32 | Usuarios y roles | m29-admin-usuarios.png |
| 33 | Nueva cuenta con errores | m30-admin-usuarios-errores.png |
| 34 | Confirmación para eliminar una cuenta | m30b-admin-usuario-confirmar.png |
| 35 | Administrar productos | m31-admin-productos.png |
| 36 | Edición de un producto | m32-admin-producto-editar.png |
| 37 | Confirmación para eliminar un producto | m32b-admin-producto-confirmar.png |
| 38 | Categorías | m33-admin-categorias.png |
| 39 | Confirmación para eliminar una categoría | m34a-admin-categoria-confirmar.png |
| 40 | Categoría con productos | m34b-admin-categoria-error.png |
| 41 | Órdenes filtradas por estado | m35-admin-ordenes-filtro.png |
| 42 | Detalle de una orden (vista del administrador) | m36a-admin-detalle-orden.png |
| 43 | Confirmación del cambio de estado | m36b-admin-cambiar-estado.png |
| 44 | Orden con su nuevo estado | m36c-admin-estado-cambiado.png |
