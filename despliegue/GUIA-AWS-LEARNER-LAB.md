# Guía de despliegue en AWS Academy Learner Lab

Paso a paso para publicar la tienda completa (front + 3 microservicios + MySQL) en una instancia EC2 del Learner Lab, con una URL fija que se pueda compartir.

Resultado final: `http://<IP-ELÁSTICA>/` muestra la tienda, y `http://<IP-ELÁSTICA>:8081|8082|8083/swagger-ui.html` el Swagger de cada servicio.

---

## Parte A · El repositorio

Front y backend están en un solo repositorio, `bcarrascom/ferreteria-los-maestros`:

```
ferreteria-los-maestros/
├── frontend/              React + Vite (antes era la raíz del repo)
├── backend/
│   ├── ms-usuarios/       importado con su historial desde NotKyaru/ferreteria-ms-usuarios
│   ├── ms-catalogo/       importado con su historial desde bcarrascom/ferreteria-ms-catalogo
│   └── ms-ventas/         importado con su historial desde dzynss/ferreteria-ms-ventas
└── despliegue/            docker compose, nginx, MySQL y esta guía
```

Para el EC2 basta **un clone**. Antes de desplegar, la rama `main` en GitHub debe tener esta estructura (ver el plan del examen).

---

## Parte B · Prueba en tu PC (recomendada antes del EC2)

Si funciona aquí, en el EC2 es lo mismo. Así no gastas presupuesto del lab buscando errores.

1. Abre **Docker Desktop** y espera a que diga *Engine running*. Comprueba con `docker ps` (no debe dar error).
2. Genera dos secretos en **Git Bash**:
   ```bash
   openssl rand -base64 32     # → JWT_SECRET
   openssl rand -base64 32     # → INTERNAL_API_KEY
   ```
3. Crea el `.env`:
   ```bash
   cd "C:\Users\Bruno\Desktop\Examen Fullstack\ferreteria-los-maestros\despliegue"
   copy .env.example .env      # en Git Bash: cp .env.example .env
   ```
   Ábrelo con VS Code y completa `MYSQL_ROOT_PASSWORD`, `DB_PASSWORD` (inventa dos contraseñas), `JWT_SECRET` e `INTERNAL_API_KEY`. **Guarda estos valores en un lugar seguro**: usarás los mismos en el EC2.
4. Levanta todo (la primera vez tarda 10-15 minutos):
   ```bash
   docker compose up -d --build
   docker compose ps
   ```
   Si el puerto 80 está ocupado, en `docker-compose.yml` cambia `"80:80"` por `"8080:80"` y usa `http://localhost:8080`.
5. Prueba:

   | URL | Debe mostrar |
   |---|---|
   | http://localhost/ | La tienda con los 85 productos |
   | http://localhost/api/v1/productos | JSON con los productos |
   | http://localhost:8081/swagger-ui.html | Swagger de usuarios |
   | http://localhost:8082/swagger-ui.html | Swagger de catálogo |
   | http://localhost:8083/swagger-ui.html | Swagger de ventas |

   Inicia sesión en la tienda con `admin@ferreteria.cl`, `vendedor@ferreteria.cl` y `cliente@ferreteria.cl` (contraseña `Maestros2026`).
6. Para apagar: `docker compose down` (los datos se conservan).

---

## Parte C · EC2 en el Learner Lab

### C1. Iniciar el lab
1. En AWS Academy → **Learner Lab** → **Start Lab**. Espera a que el círculo junto a "AWS" esté **verde** y haz clic en **AWS**.
2. Arriba a la derecha, verifica que la región sea **N. Virginia (us-east-1)**.
3. Revisa el presupuesto que muestra el lab (*Used $X of $Y*). Esta instancia cuesta del orden de 1 USD por día encendida.

### C2. Crear la instancia
EC2 → **Launch instance**:

| Campo | Valor |
|---|---|
| Name | `ferreteria-los-maestros` |
| AMI | **Ubuntu Server 24.04 LTS** |
| Instance type | **t3.medium** (4 GB; con menos, 3 servicios Java + MySQL no caben) |
| Key pair | **vockey** |
| Network settings → Edit → Create security group | Nombre `ferreteria-sg` |
| Regla 1 | SSH · TCP 22 · Source **Anywhere (0.0.0.0/0)** (*) |
| Regla 2 | HTTP · TCP 80 · Anywhere |
| Regla 3 | Custom TCP · **8081-8083** · Anywhere (Swagger) |
| Storage | **30 GiB** gp3 (con 8 GiB las imágenes de Docker llenan el disco) |

(*) 22 abierto a todo es para que funcione **EC2 Instance Connect** desde el navegador, que entra desde IPs de AWS y no desde la tuya. El servidor solo acepta llaves, no contraseñas. **Nunca abras el 3306.**

**Launch instance**.

### C3. IP fija (Elastic IP)
Sin esto, la IP pública cambia cada vez que la instancia se detiene y el link que le das al profesor deja de funcionar.

EC2 → **Elastic IPs** → **Allocate Elastic IP address** → **Allocate**. Luego selecciónala → **Actions → Associate Elastic IP address** → Instance: `ferreteria-los-maestros` → **Associate**.

Anota la IP: tu link será `http://<esa-IP>/`. (Si el lab no te deja crearla, sigue sin ella y actualiza el link cada vez que reinicies.)

### C4. Conectarse
EC2 → Instances → selecciona la instancia → **Connect** → pestaña **EC2 Instance Connect** → **Connect**. Se abre una terminal en el navegador.

### C5. Instalar Docker (una sola vez)
```bash
sudo apt-get update
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
exit
```
Vuelve a conectarte (C4) y comprueba:
```bash
docker --version
docker compose version
```
Docker queda configurado para arrancar solo cuando la instancia se enciende, y los contenedores tienen `restart: unless-stopped`: si el lab detiene la instancia, al encenderla de nuevo la tienda vuelve sola en 1-2 minutos.

### C6. Clonar el repositorio
```bash
git clone https://github.com/bcarrascom/ferreteria-los-maestros.git ~/ferreteria-los-maestros
ls ~/ferreteria-los-maestros          # frontend  backend  despliegue ...
```

### C7. Variables
```bash
cd ~/ferreteria-los-maestros/despliegue
cp .env.example .env
nano .env
```
Pega los mismos valores que usaste en tu PC (Parte B). En nano: `Ctrl+O`, `Enter` para guardar y `Ctrl+X` para salir.

### C8. Levantar
```bash
docker compose up -d --build
```
La primera vez tarda 15-20 minutos (descarga dependencias de Maven y npm para 4 builds). Luego:
```bash
docker compose ps                          # los 5 deben decir "running" / "Up"
docker compose logs --tail=40 ms-usuarios  # repetir con ms-catalogo, ms-ventas
```

### C9. Probar desde tu navegador
Escribe la dirección con `http://` explícito (algunos navegadores intentan `https://` y fallan):

| URL | Debe mostrar |
|---|---|
| `http://<IP>/` | La tienda |
| `http://<IP>/api/v1/productos` | JSON con los productos |
| `http://<IP>:8081/swagger-ui.html` | Swagger de usuarios |
| `http://<IP>:8082/swagger-ui.html` | Swagger de catálogo |
| `http://<IP>:8083/swagger-ui.html` | Swagger de ventas |
| `http://<IP>/api/v1/interno/stock/descuento` | 404 (la API interna no se publica) |

Luego, login con los 3 roles y una compra.

---

## Parte D · Operación diaria

### Cómo funciona el Learner Lab
- La sesión dura **4 horas**. Al terminar, el lab **puede detener la instancia**: mientras esté detenida, el link no responde.
- Al volver a iniciar el lab: EC2 → Instances → si dice *Stopped*, **Instance state → Start instance**. En 1-2 minutos la tienda vuelve sola, en la misma IP elástica.
- Volver a presionar **Start Lab** durante una sesión activa reinicia el contador de 4 horas.
- **Días de revisión y presentación**: inicia el lab con anticipación, confirma que el link carga y renueva la sesión antes de que se acabe.
- Cuando no la necesites por varios días, detén la instancia para cuidar el presupuesto (los datos y la IP elástica se conservan).

### Actualizar después de un cambio
En tu PC: commit, push y merge del PR a `main`. En el EC2:
```bash
cd ~/ferreteria-los-maestros && git pull
cd despliegue
docker compose up -d --build
```
Solo se recompilan las imágenes que cambiaron.

### Datos
Los datos de MySQL viven en el volumen `mysql-datos`. `docker compose down` los conserva. **`docker compose down -v` los borra** (al volver a levantar se cargan otra vez los usuarios de demo y los 85 productos).

---

## Parte E · Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| Build: `./mvnw: Permission denied` | `mvnw` sin permiso de ejecución | Ya corregido en los 3 Dockerfiles (`chmod +x mvnw`); si reaparece: `git update-index --chmod=+x backend/<servicio>/mvnw` |
| Build se corta o `Killed` | Poca memoria | Usar t3.medium, o agregar swap: `sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile` |
| `no space left on device` | Disco de 8 GiB | EC2 → Volumes → Modify a 30 GiB, o `docker system prune -a` |
| La tienda carga pero los productos no (502) | Un servicio no arrancó | `docker compose logs --tail=80 ms-catalogo` |
| Log: `Access denied for user 'ferreteria'` | Cambiaste `DB_PASSWORD` después del primer arranque: MySQL guardó la anterior | Volver a la contraseña original, o `docker compose down -v` y levantar de nuevo (borra los datos) |
| Log: `Could not resolve placeholder 'JWT_SECRET'` | Falta la variable en `.env` | Completar `.env` y `docker compose up -d` |
| Login responde 401 en catálogo o ventas aunque el login funcionó | `JWT_SECRET` distinto entre servicios | Todos lo leen del mismo `.env`: revisar que no tenga espacios ni comillas |
| El navegador no abre la página | Puerto 80 cerrado, o el navegador fuerza https | Revisar Security Group; escribir `http://` |
| La IP cambió | La instancia se reinició sin IP elástica | Parte C3 |
