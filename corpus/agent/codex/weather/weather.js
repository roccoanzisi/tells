#!/usr/bin/env node
'use strict';

// Requires Node.js 18+. Usage: OPENWEATHER_API_KEY=... node weather.js "London,GB"
async function getTemperature(city, apiKey, fetchImpl = fetch) {
  if (!city?.trim()) throw new Error('Usage: node weather.js "City[,country code]"');
  if (!apiKey?.trim()) throw new Error('Set the OPENWEATHER_API_KEY environment variable.');

  async function request(path, params) {
    const url = new URL(path, 'https://api.openweathermap.org');
    url.search = new URLSearchParams({ ...params, appid: apiKey.trim() });
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) {
        const messages = {
          401: 'Invalid or inactive OpenWeatherMap API key.',
          429: 'OpenWeatherMap rate limit exceeded. Try again later.',
        };
        throw new Error(messages[response.status] || `OpenWeatherMap request failed (HTTP ${response.status}).`);
      }
      return await response.json();
    } catch (error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        throw new Error('OpenWeatherMap request timed out. Try again.');
      }
      if (error instanceof TypeError) throw new Error('Could not connect to OpenWeatherMap. Check your network.');
      if (error instanceof SyntaxError) throw new Error('OpenWeatherMap returned invalid JSON.');
      throw error;
    }
  }

  const locations = await request('/geo/1.0/direct', { q: city.trim(), limit: '1' });
  if (!Array.isArray(locations)) throw new Error('OpenWeatherMap returned invalid location data.');
  if (locations.length === 0) throw new Error(`City not found: ${city.trim()}`);
  const location = locations[0];
  if (!Number.isFinite(location?.lat) || !Number.isFinite(location?.lon)) {
    throw new Error('OpenWeatherMap returned invalid coordinates.');
  }

  const weather = await request('/data/2.5/weather', {
    lat: String(location.lat), lon: String(location.lon), units: 'metric',
  });
  if (!Number.isFinite(weather?.main?.temp)) throw new Error('OpenWeatherMap returned no valid temperature.');
  const label = [location.name || city.trim(), location.state, location.country].filter(Boolean).join(', ');
  return `${label}: ${weather.main.temp} °C`;
}

if (require.main === module) {
  getTemperature(process.argv.slice(2).join(' '), process.env.OPENWEATHER_API_KEY)
    .then(result => console.log(result))
    .catch(error => {
      console.error(`Error: ${error.message}`);
      process.exitCode = 1;
    });
}

module.exports = { getTemperature };
