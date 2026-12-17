# Documento de cobertura del testing

**Proyecto:** Tienda online Ferretería Los Maestros
**Asignatura:** DSY1104 Desarrollo Fullstack II, Duoc UC
**Versión:** final, Examen Final Transversal
**Fecha:** diciembre de 2026
**Repositorio:** https://github.com/bcarrascom/ferreteria-los-maestros

---

## Índice

1. Introducción
2. Propuesta de pruebas
3. Herramientas
4. Cómo ejecutar las pruebas
5. Pruebas del frontend
6. Cobertura del frontend
7. Análisis de lo no cubierto en el frontend
8. Pruebas y cobertura del backend
9. Lo que la cobertura no garantiza
10. Conclusiones y mejoras

---

## 1. Introducción

Este documento presenta la propuesta de pruebas del proyecto, las herramientas usadas, los resultados de cobertura y el análisis de lo que queda sin cubrir. El foco está en las **pruebas unitarias del frontend** en React, que pide el Anexo 1 (renderizado, renderizado condicional, props, estado y eventos). También se incluyen las pruebas de los tres microservicios del backend.

**Resultados al cierre del proyecto:**

| Parte | Archivos de prueba | Pruebas | Fallidas | Cobertura de líneas | Cobertura de ramas |
|---|---|---|---|---|---|
| Frontend (React) | 58 | 337 | 0 | 99,6% | 95,3% |
| ms-usuarios | 8 clases | 57 | 0 | 92,7% | 73,8% |
| ms-catalogo | 13 clases | 143 | 0 | 95,0% | 87,0% |
| ms-ventas | 6 clases | 42 | 0 | 90,2% | 78,6% |
| **Total** | | **579** | **0** | | |

---

## 2. Propuesta de pruebas

### 2.1 Objetivo

Comprobar que cada componente muestra lo que corresponde según sus datos, que reacciona bien a lo que hace el usuario y que las reglas del negocio (carrito, sesión, validaciones, reporte) se cumplen, **sin depender de que el backend esté encendido**.

### 2.2 Tipos de prueba del frontend

| Tipo | Qué se comprueba | Cómo se prueba |
|---|---|---|
| Renderizado | El componente dibuja la información esperada: títulos, filas de una tabla, imágenes, enlaces. | Se monta el componente con `render` y se busca el contenido con consultas accesibles (`getByRole`, `getByLabelText`, `getByText`). |
| Renderizado condicional | Lo que se muestra cambia según el estado o los datos: carrito vacío, cargando, error, sin resultados, opciones por rol. | Se monta con distintos datos y se comprueba que un elemento aparece o no aparece (`queryBy...` + `not.toBeInTheDocument`). |
| Props | El componente usa lo que recibe de su padre: textos, colores, rutas, funciones. | Se pasan props distintas y se verifica el resultado; las funciones se reemplazan por funciones simuladas (`vi.fn()`). |
| Estado | El componente recuerda y actualiza datos internos: lo escrito en un formulario, el filtro elegido, los campos ya revisados. | Se simula la interacción y se comprueba cómo cambia lo que se ve. |
| Eventos | Clics, escritura, cambio de opción, salir de un campo, enviar un formulario. | Se simulan con `userEvent` (como lo haría una persona) y se verifica la reacción. |
| Lógica pura | Reglas del negocio sin interfaz: carrito, sesión, RUT, validaciones, cálculos del reporte. | Se llaman las funciones de `utils/` con distintos datos y se compara el resultado. |
| Capa de API | Que cada llamada use la ruta, el método y el cuerpo correctos, agregue el token y maneje los errores y la renovación de sesión. | Se reemplaza `fetch` por una función simulada que responde lo que el backend respondería. |
| Integración en App | Flujos que cruzan varios componentes: iniciar sesión y llegar al panel, recargar con sesión, compra completa. | Se monta `App` completa con el backend simulado. |

### 2.3 Criterios

- **Cada prueba verifica algo concreto** con `expect`: lo que la persona ve o lo que la función devuelve. Que una línea se ejecute no basta.
- **Las pruebas buscan los elementos como lo haría una persona**: por su rol y su etiqueta (`getByRole("button", { name: "Ingresar" })`, `getByLabelText("Correo")`). Esto también comprueba la accesibilidad: si un campo no tiene su etiqueta asociada, la prueba no lo encuentra.
- **El backend se simula**: las pruebas no dependen de la red ni de datos guardados. Se usa `vi.spyOn(globalThis, "fetch")` para responder como lo haría cada microservicio, o `vi.mock` para reemplazar un módulo de `api/` completo.
- **Cada prueba parte limpia**: `src/test/setup.js` vacía el localStorage antes de cada una, para que el carrito o la sesión de una prueba no afecten a la siguiente.
- **Se prueban los casos de error**, no solo el camino feliz: respuestas 400, 401, 403, 404 y 409, servidor caído y datos inválidos.

### 2.4 Pruebas del backend

| Tipo | Qué se comprueba | Herramienta |
|---|---|---|
| Unitarias de servicio | Reglas de negocio con los repositorios y clientes simulados. | JUnit 5 y Mockito |
| Controlador y seguridad | Rutas, códigos de estado, formato de error, roles y token (401 y 403). | MockMvc con Spring Boot Test |
| Repositorio | Consultas JPA, como el descuento atómico de stock, contra una base en memoria. | `@DataJpaTest` con H2 |
| Cliente HTTP entre servicios | Llamadas de ms-ventas a ms-catalogo y sus errores. | `MockRestServiceServer` |
| Contrato | Que la documentación OpenAPI exponga los endpoints y esquemas esperados. | MockMvc |

---

## 3. Herramientas

| Herramienta | Versión | Para qué se usa |
|---|---|---|
| Vitest | 5.0 | Ejecuta las pruebas del frontend. Usa la misma sintaxis que Jasmine (`describe`, `it`, `expect`) y se integra con Vite, que ya compila el proyecto. |
| @vitest/coverage-v8 | 5.0 | Mide la cobertura con el motor V8 (el mismo de Chrome y Node). |
| jsdom | 30 | Simula el navegador (DOM, eventos, localStorage) dentro de Node. |
| @testing-library/react | 16 | Monta los componentes y los consulta como lo haría una persona. |
| @testing-library/user-event | 14 | Simula clics, escritura y teclado con la secuencia real de eventos. |
| @testing-library/jest-dom | 7 | Comprobaciones legibles sobre el DOM: `toBeInTheDocument`, `toBeDisabled`, `toHaveClass`, `toHaveAccessibleDescription`. |
| JUnit 5 | (Spring Boot 4.1) | Pruebas del backend. |
| Mockito | (Spring Boot 4.1) | Simula repositorios y clientes en las pruebas de servicio. |
| MockMvc | (Spring Boot 4.1) | Envía peticiones HTTP simuladas a los controladores con toda la cadena de seguridad. |
| H2 | (Spring Boot 4.1) | Base de datos en memoria para las pruebas, en vez de MySQL. |
| JaCoCo | 0.8.13 | Mide la cobertura del backend. |

**Nota sobre Jasmine y Karma:** la pauta menciona Jasmine y Karma, pero el curso aceptó Vitest. Vitest mantiene la sintaxis de Jasmine y, a diferencia de Karma, no necesita abrir un navegador real, lo que hace las pruebas más rápidas.

---

## 4. Cómo ejecutar las pruebas

```powershell
# Frontend (carpeta frontend/)
npm run test:run       # ejecuta las 337 pruebas una vez
npm run coverage       # ejecuta y mide la cobertura; el reporte queda en frontend/coverage/index.html

# Backend (carpeta de cada servicio, por ejemplo backend/ms-catalogo)
mvnw.cmd test
# Con cobertura (JaCoCo sin modificar el pom):
mvnw.cmd org.jacoco:jacoco-maven-plugin:0.8.13:prepare-agent test org.jacoco:jacoco-maven-plugin:0.8.13:report
# El reporte queda en target/site/jacoco/index.html
```

Las pruebas del backend usan H2 en memoria y no necesitan MySQL ni Docker.

---

## 5. Pruebas del frontend

### 5.1 Distribución

| Carpeta | Qué contiene | Archivos de prueba | Pruebas |
|---|---|---|---|
| `src/` (raíz) | `App.jsx`: rutas, sesión, carrito y catálogo compartidos | 1 | 29 |
| `src/api/` | Cliente HTTP y una capa por recurso (auth, productos, categorías, usuarios, boletas) | 5 | 35 |
| `src/components/` | Piezas reutilizables (encabezado, tarjetas, campos, modal, tablas) | 16 | 47 |
| `src/pages/` | Vistas completas (tienda, compra, contenido, paneles) | 21 | 150 |
| `src/utils/` | Lógica pura (carrito, sesión, RUT, validaciones, reporte) | 15 | 76 |
| **Total** | | **58** | **337** |

### 5.2 Ejemplos por tipo de prueba

| Tipo | Archivo | Prueba | Qué verifica |
|---|---|---|---|
| Renderizado | `Nosotros.spec.jsx` | "muestra la historia como una lista ordenada, un hito por año" | La historia se dibuja en un `<ol>` con un elemento por hito. |
| Renderizado | `Nosotros.spec.jsx` | "incluye el video embebido con título y pie de figura" | El `<iframe>` existe, tiene `title` y está dentro de un `<figure>` con `<figcaption>`. |
| Renderizado condicional | `Carrito.spec.jsx` | "avisa cuando el carrito está vacío" | Sin productos aparece el aviso y no la tabla. |
| Renderizado condicional | `Carrito.spec.jsx` | "con el carrito vacío no ofrece ir a pagar" | El botón "Ir a pagar" no existe si no hay nada que pagar. |
| Renderizado condicional | `Ordenes.spec.jsx` | "si un estado no tiene órdenes lo dice" | Con una lista vacía se muestra el mensaje correspondiente. |
| Props | `InsigniaEstado.spec.jsx` | "muestra la etiqueta y el color que corresponden al estado recibido por props" | El estado `EN_PREPARACION` se traduce a su texto y color. |
| Props | `TarjetaIndicador.spec.jsx` | "sin detalle no dibuja ese párrafo, y la variante danger pinta el valor en rojo" | Props opcionales y variantes de color. |
| Props | `Ordenes.spec.jsx` | "cada orden enlaza a su detalle usando la ruta base que recibe por props" | La misma página sirve a `/admin` y a `/vendedor`. |
| Estado | `Registro.spec.jsx` | "si cambia la contraseña, la confirmación se vuelve a comparar" | El estado de errores se recalcula cuando cambia otro campo. |
| Estado | `Ordenes.spec.jsx` | "al elegir un estado pide al backend solo esas órdenes" | Cambiar el filtro (estado) vuelve a pedir la lista con `?estado=`. |
| Eventos | `TarjetaProducto.spec.jsx` | "al hacer clic en Agregar entrega su producto" | El clic llama a la función recibida con el producto correcto. |
| Eventos | `Acceso.spec.jsx` | "el error del correo aparece al salir del campo y se quita apenas se corrige" | Los eventos `blur` y `change` controlan la validación en tiempo real. |
| Lógica pura | `carrito.spec.jsx` | "si el producto ya está, suma 1 en vez de duplicarlo", "no supera el stock disponible", "bajar de 1 quita el producto" | Las reglas del carrito del negocio. |
| Capa de API | `cliente.spec.jsx` | "con un 401 renueva una vez, guarda el par nuevo y reintenta" | La renovación automática del token. |
| Capa de API | `cliente.spec.jsx` | "varias peticiones con 401 al mismo tiempo esperan una sola renovación" | Que el refresh token no se rote varias veces. |
| Integración | `App.spec.jsx` | "crear una cuenta inicia sesión y abre la cuenta del cliente" | Registro, sesión y navegación trabajando juntos. |

### 5.3 Ejemplo comentado

**Figura 1.** Prueba de evento de `TarjetaProducto`.

```jsx
it("al hacer clic en Agregar entrega su producto", async () => {
  const funcionFalsa = vi.fn();                 // reemplaza la función que entregaría App
  renderizarTarjeta(taladro, funcionFalsa);     // monta la tarjeta con un producto y la función como props

  await userEvent.click(screen.getByRole("button", { name: "Agregar Taladro al carrito" }));

  expect(funcionFalsa).toHaveBeenCalledWith(taladro);   // la tarjeta avisó a su padre con el producto correcto
});
```

*Nota: la prueba cubre props (el producto y la función que recibe), el evento (el clic) y la accesibilidad (encuentra el botón por su nombre accesible). No necesita el carrito real: solo comprueba que la tarjeta avisa a su padre.*

### 5.4 Cómo se simula el backend

**Figura 2.** Simulación de una respuesta del backend con `vi.spyOn`.

```jsx
vi.spyOn(globalThis, "fetch").mockResolvedValue(
  respuestaDePrueba(401, { mensaje: "Correo o contraseña incorrectos" })
);
```

*Nota: `fetch` deja de ir a la red y devuelve lo que respondería ms-usuarios ante una contraseña incorrecta. Así se prueba que la pantalla muestra el mensaje del servidor sin levantar el backend. `src/test/tokens.js` genera tokens de prueba con el rol y la vigencia que cada prueba necesita.*

---

## 6. Cobertura del frontend

### 6.1 Resultados generales

Medido con `npm run coverage` (Vitest 5 y V8). Se mide todo `src/`, excepto los archivos de prueba, `src/test/` y `main.jsx`, que solo monta la aplicación.

| Métrica | Cubierto | Total | Porcentaje |
|---|---|---|---|
| Sentencias | 994 | 1.000 | 99,4% |
| Ramas | 583 | 612 | 95,3% |
| Funciones | 323 | 327 | 98,8% |
| Líneas | 960 | 964 | 99,6% |

**Figura 3.** Reporte de cobertura del frontend (`frontend/coverage/index.html`).
*Archivo: `c01-cobertura-front-html.png`*
*Nota: reporte HTML que genera `npm run coverage`. Cada fila es una carpeta de `src/` con sus porcentajes de sentencias, ramas, funciones y líneas; el verde indica cobertura alta.*

### 6.2 Cobertura por carpeta

| Carpeta | Archivos | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|---|
| `src/` (App.jsx) | 1 | 97,1% | 100% | 96,4% | 97,1% |
| `api/` | 6 | 97,4% | 95,9% | 97,0% | 98,7% |
| `components/` | 20 | 100% | 100% | 100% | 100% |
| `data/` | 2 | 100% | — | 100% | 100% |
| `pages/` | 24 | 100% | 92,1% | 98,8% | 100% |
| `utils/` | 15 | 99,0% | 98,5% | 100% | 99,5% |
| **Total** | **68** | **99,4%** | **95,3%** | **98,8%** | **99,6%** |

Los 20 componentes reutilizables tienen 100% en todas las métricas. Las vistas (`pages/`) tienen 100% de líneas; lo que falta son ramas, que se explican en la sección 7.

---

## 7. Análisis de lo no cubierto en el frontend

Quedan 4 líneas y 29 ramas sin cubrir. Todas corresponden a una de estas categorías:

| Categoría | Dónde | Por qué no se cubre | ¿Es un riesgo? |
|---|---|---|---|
| Mensajes de respaldo cuando la API no manda mensaje (`errorApi.mensaje ?? "No se pudo..."`) | `AdminCategorias`, `AdminUsuarios`, `GestionProductos`, `PanelAdministrador`, `DetalleOrden`, `Ordenes`, `Checkout`, `Registro` | Los tres microservicios siempre responden un `mensaje`, y `api/cliente.js` siempre arma un `ErrorApi` con uno. El texto de respaldo es código defensivo. | Bajo: solo cambia el texto que se muestra. |
| Valores por defecto de datos opcionales (`producto.marca ?? ""`, `categoriaId ?? ""`) | `GestionProductos` (al cargar un producto en el formulario de edición), `cuenta.js` | Los productos de prueba tienen todos sus campos. Faltaría un caso con un producto sin marca ni subcategoría. | Bajo: evitan mostrar `undefined` en un campo. |
| Bandera `vigente` (el componente se cierra antes de que la API responda) | `AdminCategorias`, `AdminUsuarios`, `PanelAdministrador`, `DetalleOrden`, `Ordenes` | Requiere desmontar el componente en medio de una petición. En `Ordenes` falta el caso de cambiar el filtro dos veces antes de que responda la primera. | Medio: protege contra mostrar datos de un filtro anterior. Es la mejora más útil para agregar. |
| Props con valor por defecto que siempre se entregan (`alCambiarCatalogo = () => {}`, `alCambiarStock = () => {}`) | `AdminCategorias`, `DetalleOrden` | Todas las pruebas entregan la función, así que nunca se usa el valor por defecto. | Bajo. |
| `completarCompra` de App (líneas 198-199) | `App.jsx` | `Checkout` se prueba por separado con esa función simulada; el flujo de compra completo dentro de `App` no está probado. | Bajo: está cubierto por partes y se verificó a mano en AWS. |
| Casos borde de la sesión | `api/cliente.js` línea 23 (renovar sin refresh token), `utils/sesion.js` línea 62 (token mal formado) | Requieren un localStorage manipulado a mano. | Bajo: en ambos casos se cierra la sesión. |
| Más de 8 productos en stock crítico | `PanelAdministrador` línea 145 ("y N productos más") | Los datos de prueba tienen menos productos críticos que el máximo que muestra el panel. | Bajo. |
| Compra de invitado en el detalle de orden | `DetalleOrden` línea 130 ("Como invitado") | Los datos de prueba de esa vista son de un cliente con cuenta. | Bajo. |
| Correo de invitado de más de 120 caracteres | `utils/comprador.js` línea 20 | El campo tiene `maxLength`, así que en la pantalla no se puede escribir más. Falta el caso en la prueba de la función. | Bajo. |

---

## 8. Pruebas y cobertura del backend

Medido con `mvnw.cmd test` y JaCoCo 0.8.13 en cada microservicio. Las 242 pruebas pasan.

### 8.1 Resumen por servicio

| Servicio | Clases de prueba | Pruebas | Instrucciones | Ramas | Líneas |
|---|---|---|---|---|---|
| ms-usuarios | 8 | 57 | 91,3% | 73,8% | 92,7% (254/274) |
| ms-catalogo | 13 | 143 | 95,5% | 87,0% | 95,0% (288/303) |
| ms-ventas | 6 | 42 | 89,7% | 78,6% | 90,2% (286/317) |
| **Total** | **27** | **242** | | | |

### 8.2 Clases de prueba

**ms-usuarios**

| Clase | Tipo | Pruebas | Qué prueba |
|---|---|---|---|
| `UsuarioServiceTest` | Mockito | 17 | Crear, actualizar y eliminar cuentas; correo y RUT duplicados; reglas del administrador (no eliminarse, no quitarse el rol, último administrador). |
| `SeguridadUsuariosTest` | MockMvc | 11 | Login con contraseña incorrecta (401), `/me` sin token o con refresh token (401), listado solo para el administrador y sin contraseñas, renovación del token, registro que ignora el rol enviado y errores 400 con detalle por campo. |
| `AuthServiceTest` | Mockito | 7 | Login, registro y renovación; mensaje genérico ante credenciales incorrectas o cuenta inactiva. |
| `JwtGeneradorTest` | Unitaria | 7 | Generación y lectura de access y refresh tokens, vencimiento y tipo. |
| `SeguridadBaseTest` | MockMvc | 6 | Swagger público, 401 sin token o con token vencido, refresh token que no sirve como access, 403 por rol y rutas no declaradas rechazadas. |
| `ValidadorRutTest` | Unitaria | 5 | Formato del RUT, con y sin puntos, con K. |
| `CargaDatosInicialesTest` | Spring Boot Test | 3 | Creación de las cuentas de demostración. |
| `MsUsuariosApplicationTests` | Spring Boot Test | 1 | La aplicación arranca. |

**ms-catalogo**

| Clase | Tipo | Pruebas | Qué prueba |
|---|---|---|---|
| `ProductoControllerTest` | MockMvc | 21 | CRUD de productos, filtros, `precioCompra` solo para el administrador, códigos 201, 204, 400, 404 y 409. |
| `ProductoServiceTest` | Mockito | 17 | `precioCompra` solo para el administrador, marca `stockBajo`, código en mayúsculas y único (409), categoría existente (404) y el código no cambia al actualizar. |
| `CategoriaControllerTest` | MockMvc | 16 | CRUD de categorías y 409 al eliminar una con productos. |
| `ProductoRepositoryTest` | `@DataJpaTest` + H2 | 16 | Búsqueda por categoría y texto, y descuento atómico de stock (`WHERE stock >= cantidad`). |
| `OpenApiContratoTest` | MockMvc | 14 | Swagger expone exactamente los 12 endpoints del contrato, con sus códigos de respuesta, como JSON. |
| `StockInternoControllerTest` | MockMvc | 13 | Endpoints internos de stock: clave `X-API-KEY`, descuento todo o nada y reposición. |
| `SeguridadBaseTest` | MockMvc | 12 | GET públicos sin token, escritura solo para el administrador (401 y 403), y 401 ante token vencido, firmado con otra clave, de otro emisor o mal formado. |
| `CategoriaServiceTest` | Mockito | 10 | Reglas de categorías: nombre único, no eliminar con productos. |
| `ProductoEntradaTest` | Validación | 9 | Anotaciones de validación del DTO de producto. |
| `StockServiceTest` | Mockito | 7 | Descuento y reposición por lote: suma códigos repetidos, los ordena para evitar bloqueos cruzados (deadlocks) y normaliza a mayúsculas. |
| `CargaDatosInicialesTest` | Spring Boot Test | 4 | Carga del catálogo inicial. |
| `ClaveInternaValidadorTest` | Unitaria | 3 | Comparación de la clave interna. |
| `MsCatalogoApplicationTests` | Spring Boot Test | 1 | La aplicación arranca. |

**ms-ventas**

| Clase | Tipo | Pruebas | Qué prueba |
|---|---|---|---|
| `BoletaServiceTest` | Mockito | 13 | Compra de invitado y de cliente, total calculado con precios de ms-catalogo, compensación de stock si falla el guardado, cambios de estado y eliminación. |
| `SeguridadVentasTest` | MockMvc | 10 | Quién puede comprar (403 para administrador y vendedor), listar, ver las propias y cambiar estado. |
| `EstadoBoletaTest` | Unitaria | 7 | Transiciones permitidas entre estados y estados finales. |
| `CatalogoClientTest` | `MockRestServiceServer` | 6 | Llamadas a ms-catalogo y traducción de sus errores (404 y 409 con el mismo mensaje, 401 que nunca llega al front, 503 si ms-catalogo está caído). |
| `ValidadorRutTest` | Unitaria | 5 | Formato del RUT del comprador. |
| `FerreteriaApplicationTests` | Spring Boot Test | 1 | La aplicación arranca. |

### 8.3 Cobertura por capa

| Capa | ms-usuarios (líneas) | ms-catalogo (líneas) | ms-ventas (líneas) |
|---|---|---|---|
| service | 95,6% | 100% | 94,4% |
| security | 100% | 97,5% | 100% |
| controller | 53,8% | 100% | 69,2% |
| repository y model | 100% | 100% | 93,3% |
| dto | 100% | 100% | 93,8% |
| config | 100% | 100% | 100% |
| exception | 77,1% | 68,6% | 65,7% |
| client y util | — | — | 88,2% y 100% |

**Figura 4.** Reporte de JaCoCo de un microservicio (`target/site/jacoco/index.html`).
*Archivo: `c02-jacoco-ms-ventas.png`*
*Nota: reporte de JaCoCo de ms-ventas, generado con el comando de la sección 4. Muestra la cobertura de instrucciones y ramas por paquete; los otros dos servicios generan el mismo reporte en su carpeta `target/site/jacoco/`.*

### 8.4 Análisis de lo no cubierto en el backend

| Qué | Dónde | Por qué | Mejora |
|---|---|---|---|
| Método `main` de cada aplicación | `*Application` (33% de líneas) | Las pruebas levantan el contexto de Spring sin pasar por `main`. | No necesaria. |
| Ramas del manejador de errores | `ManejadorErrores` de los tres servicios | Algunas excepciones (por ejemplo, JSON mal formado o un método HTTP no soportado) no se provocan en ninguna prueba. | Agregar pruebas MockMvc con un cuerpo inválido. |
| Excepciones que nunca se lanzan en las pruebas | `AccesoDenegadoException`, `SolicitudInvalidaException`, `NoAutorizadoException` | Sus constructores solo se ejecutan cuando ocurre ese error. | Probar los casos que las lanzan. |
| Controladores de usuarios y ventas | `UsuarioController` (25%), `BoletaController` (69%) | Sus reglas se prueban en la capa de servicio con Mockito, y la seguridad de sus rutas con MockMvc, pero no todas las respuestas exitosas pasan por el controlador. | Pruebas MockMvc del camino exitoso, como tiene ms-catalogo. |

La lógica de negocio, que es lo más importante, está en la capa `service`, con entre 94% y 100% de líneas cubiertas en los tres servicios.

---

## 9. Lo que la cobertura no garantiza

La cobertura indica qué líneas se ejecutaron durante las pruebas, **no que el código esté bien**. Una línea puede ejecutarse sin que ninguna prueba revise su resultado. Por eso cada prueba de este proyecto termina en un `expect` sobre lo que ve el usuario o lo que devuelve la función.

Además, algunas fallas solo aparecen en un navegador real. Un ejemplo concreto de este proyecto:

- **El clic perdido al enviar un formulario.** Con 99% de cobertura y todas las pruebas en verde, al probar el inicio de sesión a mano en Chrome se descubrió que el primer clic en "Ingresar" a veces no hacía nada. Al presionar el botón, el campo anterior perdía el foco y mostraba su error, ese texto empujaba el botón 25 px hacia abajo y, al soltar el mouse, el puntero ya no estaba sobre él.
- **Por qué no lo detectaron las pruebas:** jsdom no calcula el diseño de la página, así que en las pruebas los elementos nunca se mueven.
- **Cómo se confirmó y se corrigió:** se midió la posición del botón con Playwright en Chrome. La corrección se hizo en `CampoFormulario` y quedó cubierta con una prueba que verifica que salir del campo hacia el botón de enviar no dispara la validación.

Por eso las pruebas automáticas se complementan con **pruebas manuales** en la URL pública: compra de invitado y de cliente, stock insuficiente, cambios de estado, renovación del token, accesos por rol y diseño a 375, 768 y 1280 px.

---

## 10. Conclusiones y mejoras

- Las **579 pruebas** del proyecto pasan: 337 en el frontend y 242 en el backend.
- El frontend cubre los cinco tipos de prueba que pide el Anexo 1, con 99,6% de líneas y 95,3% de ramas. Los componentes reutilizables están al 100%.
- En el backend, la capa de servicio, donde están las reglas de negocio, tiene entre 94% y 100% de líneas cubiertas.
- Lo que queda sin cubrir es principalmente código defensivo y casos borde que no cambian el comportamiento visible.

**Mejoras propuestas:**

1. Probar la bandera `vigente` en `Ordenes`: cambiar el filtro dos veces antes de que responda la primera petición.
2. Agregar pruebas MockMvc del camino exitoso en `UsuarioController` y `BoletaController`.
3. Probar las ramas del `ManejadorErrores` con cuerpos JSON inválidos.
4. Agregar pruebas de extremo a extremo en un navegador real (por ejemplo, con Playwright) para los flujos principales, que detectarían fallas de diseño como la del clic perdido.
