# SkyPulse Weather API

A clean, developer-friendly REST API for real-time weather conditions, 7-day forecasts, and historical climate data.

## Key Capabilities

- **Current weather**: Temperature, humidity, wind speed, UV index, and pressure for any coordinates or city name.
- **Hourly & 7-day forecasts**: Granular precipitation probability and thermal sensation.
- **Air quality index (AQI)**: PM2.5, PM10, O3, and NO2 readings.
- **Fast responses**: Edge-cached responses with sub-50ms median latency.

## Authentication

Pass your API key in the `Authorization` header:

```bash
curl -H "Authorization: Bearer YOUR_API_KEY" \
  "https://api.skypulse.example/v1/current?q=Buenos+Aires"
```

## Endpoints

### `GET /v1/current`

Query parameters:
- `q`: City name (e.g., `Madrid`, `São Paulo`)
- `lat` & `lon`: Geographic coordinates
- `units`: `metric` (default) or `imperial`

Example response:

```json
{
  "location": {
    "name": "Buenos Aires",
    "country": "AR",
    "lat": -34.6037,
    "lon": -58.3816
  },
  "current": {
    "temp_c": 22.5,
    "humidity": 61,
    "wind_kph": 14.4,
    "condition": "Partly cloudy"
  }
}
```

### `GET /v1/forecast`

Returns daily and hourly forecasts for up to 7 days (`days=1..7`).

## Rate Limits

| Plan | Requests / minute | Monthly quota |
| --- | --- | --- |
| Free | 30 | 10,000 |
| Pro | 300 | 500,000 |
| Enterprise | Custom | Unlimited |

## License

Apache-2.0
