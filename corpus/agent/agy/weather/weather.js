#!/usr/bin/env node
'use strict';

const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

async function fetchCurrentTemperature(city, apiKey, fetchFn = fetch) {
  const url = new URL(API_URL);
  url.searchParams.set('q', city);
  url.searchParams.set('appid', apiKey);
  url.searchParams.set('units', 'metric');

  const response = await fetchFn(url);
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data && data.message ? `: ${data.message}` : '';
    throw new Error(`OpenWeatherMap API error (${response.status})${detail}`);
  }

  if (typeof data?.main?.temp !== 'number') {
    throw new Error('Unexpected API response: missing temperature value');
  }

  return {
    city: data.name || city,
    temperature: data.main.temp,
  };
}

async function main() {
  const city = process.argv.slice(2).join(' ').trim();
  if (!city) {
    console.error('Usage: node weather.js <city>');
    process.exitCode = 1;
    return;
  }

  const apiKey =
    process.env.OPENWEATHERMAP_API_KEY ||
    process.env.OPENWEATHER_API_KEY ||
    process.env.OWM_API_KEY;

  if (!apiKey) {
    console.error(
      'Error: Missing OpenWeatherMap API key. Set OPENWEATHERMAP_API_KEY in your environment.'
    );
    process.exitCode = 1;
    return;
  }

  try {
    const { city: resolvedCity, temperature } = await fetchCurrentTemperature(
      city,
      apiKey
    );
    console.log(`${resolvedCity}: ${temperature}°C`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { fetchCurrentTemperature, main };
