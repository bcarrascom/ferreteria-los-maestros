# Ferretería Los Maestros · Tienda online

Tienda online de **Ferretería Los Maestros**, negocio familiar con 22 años en Rengifo 320, La Serena (Región de Coquimbo). Proyecto semestral de **DSY1104 Desarrollo Fullstack II**, Duoc UC.

Resuelve el problema principal del negocio: 30 a 50 llamadas diarias solo para preguntar por stock. La tienda muestra el stock real, permite comprar con o sin cuenta y da a la ferretería un panel para administrar productos, usuarios y órdenes.

## Arquitectura

```
Navegador ──> nginx :80 ──┬── /                                     → frontend (React, build de Vite)
                          ├── /api/v1/auth, /api/v1/usuarios        → ms-usuarios :8081
                          ├── /api/v1/productos, /api/v1/categorias → ms-catalogo :8082
                          └── /api/v1/boletas                       → ms-ventas   :8083
ms-ventas ──(red interna, X-API-KEY)──> ms-catalogo /api/v1/interno
Cada microservicio ──> MySQL 8 (su propio schema)
```

| Carpeta | Contenido | Stack |
|---|---|---|
| [`frontend/`](frontend/) | Tienda, panel de administrador y panel de vendedor | React 19, Vite, React Router, React Bootstrap, Vitest |
| [`backend/ms-usuarios/`](backend/ms-usuarios/) | Registro, login, emisión y renovación de JWT, administración de usuarios | Java 17, Spring Boot 4, Spring Security, JPA |
| [`backend/ms-catalogo/`](backend/ms-catalogo/) | Categorías, productos y stock (descuento atómico) | Java 17, Spring Boot 4, Spring Security, JPA |
| [`backend/ms-ventas/`](backend/ms-ventas/) | Compras (invitado o cliente), órdenes y sus estados | Java 17, Spring Boot 4, Spring Security, JPA |
| [`despliegue/`](despliegue/) | Docker Compose (MySQL + 3 servicios + nginx) y guía de AWS | Docker, nginx, AWS EC2 |

Cada carpeta tiene su propio README con endpoints, variables y tests.

## Roles

| Rol | Acceso |
|---|---|
| Invitado | Navegar la tienda y comprar sin cuenta |
| CLIENTE | La tienda, sus datos y sus compras |
| VENDEDOR | Solo ver productos (lista y detalle) y órdenes (lista y detalle) |
| ADMINISTRADOR | Todo el sistema |

Usuarios de demostración (contraseña `Maestros2026`): `admin@ferreteria.cl`, `vendedor@ferreteria.cl`, `cliente@ferreteria.cl`.

## Levantar todo

Con Docker Desktop abierto:

```bash
cd despliegue
cp .env.example .env        # completar contraseñas y secretos
docker compose up -d --build
```

Tienda en http://localhost/ · Swagger en http://localhost:8081/swagger-ui.html, `:8082` y `:8083`.

Despliegue en AWS: [despliegue/GUIA-AWS-LEARNER-LAB.md](despliegue/GUIA-AWS-LEARNER-LAB.md).

## Desarrollo por partes

```bash
# Front (http://localhost:5173, con proxy de Vite hacia los servicios)
cd frontend && npm install && npm run dev
npm run test:run            # pruebas unitarias (Vitest)
npm run coverage            # cobertura

# Un microservicio (necesita MySQL y su .env)
cd backend/ms-catalogo
./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
./mvnw test
```

## Historia del repositorio

El proyecto partió como repositorios separados (front y un repo por microservicio). Para el examen se unieron en este repositorio con `git subtree`, **conservando el historial completo y la autoría de cada commit**:

- `frontend/`: historia original de este repositorio (Pull Requests #1 a #63).
- `backend/ms-usuarios/`: desde [NotKyaru/ferreteria-ms-usuarios](https://github.com/NotKyaru/ferreteria-ms-usuarios).
- `backend/ms-catalogo/`: desde [bcarrascom/ferreteria-ms-catalogo](https://github.com/bcarrascom/ferreteria-ms-catalogo).
- `backend/ms-ventas/`: desde [dzynss/ferreteria-ms-ventas](https://github.com/dzynss/ferreteria-ms-ventas).
