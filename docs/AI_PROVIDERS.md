# Proveedores de IA — DataLens AI

El enrutador `server/provider.mjs` centraliza el acceso a los modelos mediante variables de entorno en `DataLens AI/.env` (nunca expuestas al navegador):

| Proveedor | Variable de API Key | Modelo por defecto | Estado |
|---|---|---|---|
| **Groq** *(predeterminado)* | `DATALENS_API_KEY` | `openai/gpt-oss-20b` (`DATALENS_DEFAULT_MODEL`) | Implementado y probado con mocks; live devolvió `HTTP 401` (clave requiere renovación) |
| **Gemini** *(opcional)* | `GEMINI_API_KEY` | `gemini-2.0-flash` (`GEMINI_MODEL`) | Implementado y cubierto por pruebas unitarias |
| **DeepSeek** *(opcional)* | `DEEPSEEK_API_KEY` | `deepseek-chat` (`DEEPSEEK_MODEL`) | Implementado y cubierto por pruebas unitarias |
| **Local** *(determinista)* | — | `gramática local` / `regla local` | Implementado y verificado end-to-end |

### Configuración por rol
- `DATALENS_INTERPRETER_MODEL`: sobrescribe el modelo del `Query Interpreter`.
- `DATALENS_REPORT_MODEL`: sobrescribe el modelo del `Generative Report Agent`.

Todos los adaptadores aplican `temperature: 0`, formato JSON estricto, timeout de `15 s` por intento, 1 reintento automático ante `429` o `5xx`, captura de consumo de tokens y sanitización de errores.
