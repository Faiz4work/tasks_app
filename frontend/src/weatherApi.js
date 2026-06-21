// Open-Meteo: free, no API key required, CORS-enabled.
// Docs: https://open-meteo.com/en/docs

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// Search place names -> coordinates.
export async function geocodeLocation(name) {
  const url = `${GEO_URL}?name=${encodeURIComponent(
    name
  )}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Location search failed");
  const data = await res.json();
  return (data.results || []).map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

// Current conditions + hourly (today) + 7-day daily forecast.
export async function fetchForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day",
    hourly: "temperature_2m,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error("Weather fetch failed");
  return res.json();
}

// WMO weather interpretation codes -> label, emoji, and a gradient group.
const CODE_MAP = {
  0: { label: "Clear sky", icon: "☀️", group: "clear" },
  1: { label: "Mainly clear", icon: "🌤️", group: "clear" },
  2: { label: "Partly cloudy", icon: "⛅", group: "clouds" },
  3: { label: "Overcast", icon: "☁️", group: "clouds" },
  45: { label: "Fog", icon: "🌫️", group: "fog" },
  48: { label: "Rime fog", icon: "🌫️", group: "fog" },
  51: { label: "Light drizzle", icon: "🌦️", group: "rain" },
  53: { label: "Drizzle", icon: "🌦️", group: "rain" },
  55: { label: "Dense drizzle", icon: "🌧️", group: "rain" },
  56: { label: "Freezing drizzle", icon: "🌧️", group: "rain" },
  57: { label: "Freezing drizzle", icon: "🌧️", group: "rain" },
  61: { label: "Light rain", icon: "🌦️", group: "rain" },
  63: { label: "Rain", icon: "🌧️", group: "rain" },
  65: { label: "Heavy rain", icon: "🌧️", group: "rain" },
  66: { label: "Freezing rain", icon: "🌧️", group: "rain" },
  67: { label: "Freezing rain", icon: "🌧️", group: "rain" },
  71: { label: "Light snow", icon: "🌨️", group: "snow" },
  73: { label: "Snow", icon: "❄️", group: "snow" },
  75: { label: "Heavy snow", icon: "❄️", group: "snow" },
  77: { label: "Snow grains", icon: "🌨️", group: "snow" },
  80: { label: "Light showers", icon: "🌦️", group: "rain" },
  81: { label: "Showers", icon: "🌧️", group: "rain" },
  82: { label: "Violent showers", icon: "⛈️", group: "rain" },
  85: { label: "Snow showers", icon: "🌨️", group: "snow" },
  86: { label: "Snow showers", icon: "🌨️", group: "snow" },
  95: { label: "Thunderstorm", icon: "⛈️", group: "storm" },
  96: { label: "Thunderstorm + hail", icon: "⛈️", group: "storm" },
  99: { label: "Thunderstorm + hail", icon: "⛈️", group: "storm" },
};

export function describeWeather(code) {
  return CODE_MAP[code] || { label: "Unknown", icon: "❓", group: "clouds" };
}
