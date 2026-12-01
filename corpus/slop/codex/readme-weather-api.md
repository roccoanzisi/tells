# Weather API

API HTTP en Python para consultar las condiciones meteorológicas actuales de una ubicación. Expone una respuesta uniforme y separa el servidor del proveedor de datos para facilitar pruebas y cambios de integración.

## Requisitos e instalación

Requiere Python 3.11 o posterior.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[dev]'
```

Para iniciar con datos de ejemplo, sin credenciales externas:

```bash
WEATHER_PROVIDER=mock uvicorn weather_api.main:app --reload
```

La documentación interactiva queda disponible en `http://127.0.0.1:8000/docs`.

## Consulta

```bash
curl 'http://127.0.0.1:8000/v1/weather?lat=-34.60&lon=-58.38'
```

Ejemplo de respuesta del proveedor de demostración:

```json
{
  "location": {"lat": -34.6, "lon": -58.38},
  "observed_at": "2026-07-18T14:00:00Z",
  "temperature_c": 16.4,
  "wind_speed_kmh": 12.0,
  "condition_code": "cloudy",
  "source": "mock"
}
```

El modo `mock` devuelve una muestra fija, incluida su fecha de observación. Sirve para desarrollo; no representa el tiempo real en las coordenadas solicitadas.

## Endpoints

| Método y ruta | Uso |
| --- | --- |
| `GET /v1/weather?lat=…&lon=…` | Condiciones actuales en las coordenadas indicadas. |
| `GET /health` | Comprobación de vida del proceso. |
| `GET /docs` | Documentación OpenAPI interactiva. |

`lat` acepta valores finitos entre −90 y 90; `lon`, entre −180 y 180. Ambos son obligatorios. Las temperaturas se expresan en grados Celsius, el viento en km/h y las fechas en UTC con formato ISO 8601.

`condition_code` puede ser `clear`, `cloudy`, `rain`, `snow`, `storm` o `unknown`. Una medición que el proveedor no entregue se devuelve como `null`; nunca se reemplaza por cero.

## Configuración

| Variable | Predeterminado | Descripción |
| --- | --- | --- |
| `WEATHER_PROVIDER` | `mock` | `mock` o `openmeteo`. |
| `WEATHER_TIMEOUT_SECONDS` | `5` | Tiempo máximo positivo por consulta externa. |
| `WEATHER_CACHE_TTL_SECONDS` | `300` | Duración de caché; `0` la desactiva. |

El adaptador `openmeteo` consulta las condiciones actuales de Open-Meteo y normaliza sus campos. Revisa las condiciones y límites del proveedor antes de desplegarlo para tu caso de uso.

La caché vive en memoria, usa las coordenadas exactas como clave y almacena únicamente respuestas exitosas. Cada proceso mantiene su propia caché. `observed_at` es la fecha de la medición del proveedor, no la hora de lectura de caché.

## Errores

Los errores de aplicación usan un código estable y un mensaje legible:

```json
{"error": {"code": "provider_timeout", "message": "El proveedor no respondió a tiempo"}}
```

- `422`: parámetros ausentes, fuera de rango o no numéricos. Usa el formato `detail` de validación de FastAPI.
- `502`: respuesta externa inválida o fallo del proveedor (`provider_error`).
- `504`: venció el tiempo de espera externo (`provider_timeout`).

`/health` devuelve `{"status":"ok"}` cuando el proceso responde; no consulta al proveedor ni comprueba su disponibilidad.

## Desarrollo y despliegue

```bash
pytest
uvicorn weather_api.main:app --host 0.0.0.0 --port 8000
```

Las pruebas sustituyen el proveedor para verificar validación, conversión de unidades, caché y errores sin depender de la red. Antes de exponer el servicio públicamente, configura autenticación o límites de uso en tu infraestructura según quién deba acceder. No uses `--reload` en producción.
