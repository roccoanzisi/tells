Requires Node.js 18 or later; no packages to install.

Get an API key from [OpenWeatherMap](https://home.openweathermap.org/api_keys), then run:

```sh
export OPENWEATHER_API_KEY='your-api-key'
node weather.js "Buenos Aires,AR"
```

Prints the current temperature in Celsius. Multiword city names also work without quotes.
The first matching location is used; add a country code (or US state and country,
such as `Portland,OR,US`) to narrow the search. Errors go to stderr with exit code 1.

Uses OpenWeatherMap's [Geocoding API](https://openweathermap.org/api/geocoding-api)
and [Current Weather API](https://openweathermap.org/api/current), with a 10-second timeout per request.

Run the automated checks with `node weather.test.js` (or `node --test weather.test.js`).
