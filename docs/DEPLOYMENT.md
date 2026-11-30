# Ejecución Local y Docker Opcional — DataLens AI

## Ejecución local en Windows (recomendada)

Requisitos: **Node.js 24+** (y opcionalmente Python 3.12+ si se usan fuentes externas CSV/Excel/SQL Server).

```powershell
# 1. Configurar .env en DataLens AI/
Copy-Item .env.example .env

# 2. Iniciar frontend + backend con un solo comando
npm run dev
```

- Interfaz web (Vite): `http://localhost:5173`
- Backend API (Node.js): `http://127.0.0.1:8787`

Para ejecutar el build de producción localmente:
```powershell
npm run build
npm start
# Abrir http://127.0.0.1:8787
```

Para modo determinista sin conexión (sin consumir API externa):
```powershell
$env:DATALENS_AI_PROVIDER="local"
npm run dev
```

## Docker (opción futura conservada)

`Dockerfile` y `compose.yaml` se conservan para portabilidad futura (origen `demo`, puerto `127.0.0.1:8787`):
```powershell
docker compose config --quiet
docker compose up --build -d
docker compose down
```
No se requiere AWS, URL pública, Firebase ni Ollama para el uso actual del proyecto.
