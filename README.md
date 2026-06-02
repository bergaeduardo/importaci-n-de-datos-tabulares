# Importador de Datos Tabulares (Django + React)

Proyecto full‑stack para importar datos tabulares y ejecutar un procedimiento almacenado en SQL Server. 
Backend en Django REST Framework y frontend en React (Vite).

## Requisitos

- Python 3.10+
- Node.js 18+ y npm/pnpm

## Configuración de entorno

1) Crea un archivo `.env` en la raíz del repositorio basado en `.env.example`.

Variables principales:
- `DJANGO_SECRET_KEY`: Clave secreta de Django.
- `DJANGO_DEBUG`: `True`/`False`.
- `DJANGO_ALLOWED_HOSTS`: Lista separada por comas (ej. `localhost,127.0.0.1`).
- `DB_ENGINE`: `sqlite` (local) o `mssql` (SQL Server).
- `DB_*`: Parámetros de la BBDD (si usas `mssql`).
- `VITE_API_BASE_URL`: URL base del backend para el frontend.

Notas:
- El backend carga `.env` desde la raíz del repo.
- El frontend (Vite) también lee `.env` de la raíz (variables `VITE_*`).

## Instalación y ejecución

Cree y active un entorno virtual:
```bash
python -m venv venv
# En Windows:
venv\Scripts\activate
# En Unix o MacOS:
source venv/bin/activate
```

Backend (Django):
- Ubicación: `backend/`
- Instalar dependencias: `pip install -r backend/requirements.txt`
- Migraciones: `cd backend && python manage.py migrate`
- Ejecutar: `python manage.py runserver` (por defecto en `http://localhost:8000`)

Frontend (Vite):
- Instalar dependencias: `npm install` (o `pnpm install`)
- Ejecutar: `npm run dev` (o `pnpm run dev`) — por defecto en `http://localhost:5173`

## Variables de entorno (resumen)

- Backend
  - `DJANGO_SECRET_KEY`
  - `DJANGO_DEBUG`
  - `DJANGO_ALLOWED_HOSTS`
  - `DJANGO_CORS_ALLOWED_ORIGINS`
  - `DB_ENGINE` (`sqlite` o `mssql`)
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_DRIVER` (si `mssql`)
- Frontend
  - `VITE_API_BASE_URL` (ej. `http://localhost:8000`)

## Seguridad

- No publiques tu `.env`. Este repo incluye `.gitignore` para ignorarlo.
- `SECRET_KEY`, credenciales de DB, hosts permitidos y CORS vienen de `.env`.

## Uso

1) Inicia backend y frontend.
2) En la página principal pega datos tabulares (separados por tabulaciones) y pulsa “Importar Datos”.

Por ejemplo:
AREA	CODIGO	CANTIDAD
A0501001	OT2SNW01H0107XL	-1
A0501001	OU-AS-32000	-1
A0501001	OU-AS-45000	-1

3) En la vista de tabla puedes ejecutar el procedimiento almacenado y ver resultados/errores.

## Endpoints relevantes (backend)

- `POST /api/import_data/`
- `POST /api/execute_procedure/`

## Logs

- Se guardan en `backend/debug.log` y consola.

## Estructura

- `backend/` — Proyecto Django (`tabular_importer`, app `importer`)
- `src/` — Frontend React (Vite)
- `.env.example` — Plantilla de configuración

