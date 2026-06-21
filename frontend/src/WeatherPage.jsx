import { useEffect, useState } from "react";
import { geocodeLocation, fetchForecast, describeWeather } from "./weatherApi";
import WeatherMap from "./WeatherMap";

const PRESETS = [
  { name: "London", country: "United Kingdom", latitude: 51.5072, longitude: -0.1276 },
  { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  { name: "Dubai", country: "UAE", latitude: 25.2048, longitude: 55.2708 },
  { name: "Karachi", country: "Pakistan", latitude: 24.8607, longitude: 67.0011 },
  { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
];

const locLabel = (loc) =>
  [loc.name, loc.admin1, loc.country].filter(Boolean).join(", ");

function formatHour(iso) {
  const h = parseInt(iso.slice(11, 13), 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${ampm}`;
}

function formatClock(iso) {
  return `${iso.slice(11, 13)}:${iso.slice(14, 16)}`;
}

function dayName(iso, index) {
  if (index === 0) return "Today";
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
  });
}

export default function WeatherPage() {
  const [location, setLocation] = useState(PRESETS[0]);
  const [view, setView] = useState("daily"); // daily | weekly
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);

  // Load forecast whenever the selected location changes.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchForecast(location.latitude, location.longitude)
      .then((d) => !cancelled && setData(d))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [location]);

  // Debounced location search.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        setResults(await geocodeLocation(q));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const selectLocation = (loc) => {
    setLocation(loc);
    setQuery("");
    setResults([]);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation isn't supported in this browser.");
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        selectLocation({
          name: "Your location",
          country: "",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setGeoBusy(false);
      },
      () => {
        setError("Couldn't get your location.");
        setGeoBusy(false);
      },
      { timeout: 10000 }
    );
  };

  const current = data?.current;
  const today = data?.daily;
  const cur = current ? describeWeather(current.weather_code) : null;

  // Next 24 hours starting from the current hour.
  const hours = (() => {
    if (!data?.hourly || !current) return [];
    const nowHour = current.time.slice(0, 13);
    let start = data.hourly.time.findIndex((t) => t.slice(0, 13) >= nowHour);
    if (start < 0) start = 0;
    return data.hourly.time.slice(start, start + 24).map((t, i) => ({
      time: t,
      temp: Math.round(data.hourly.temperature_2m[start + i]),
      code: data.hourly.weather_code[start + i],
    }));
  })();

  const week = (() => {
    if (!today) return [];
    return today.time.map((t, i) => ({
      date: t,
      code: today.weather_code[i],
      max: Math.round(today.temperature_2m_max[i]),
      min: Math.round(today.temperature_2m_min[i]),
      precip: today.precipitation_probability_max[i],
    }));
  })();

  return (
    <div className="page-content">
      <div className="page-header">
        <h2 className="page-title">Weather</h2>
        <span className="muted">Powered by Open-Meteo</span>
      </div>

      {/* Controls */}
      <div className="weather-controls">
        <div className="search-wrap">
          <input
            type="search"
            className="search"
            placeholder="Search a city…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {(results.length > 0 || searching) && query.trim().length >= 2 && (
            <ul className="search-dropdown">
              {searching && <li className="search-hint muted">Searching…</li>}
              {results.map((r) => (
                <li key={r.id}>
                  <button onClick={() => selectLocation(r)}>{locLabel(r)}</button>
                </li>
              ))}
              {!searching && results.length === 0 && (
                <li className="search-hint muted">No matches</li>
              )}
            </ul>
          )}
        </div>
        <button
          className="btn-secondary"
          onClick={useMyLocation}
          disabled={geoBusy}
        >
          {geoBusy ? "Locating…" : "📍 My location"}
        </button>
      </div>

      <div className="preset-chips">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            className={`chip ${location.name === p.name ? "active" : ""}`}
            onClick={() => selectLocation(p)}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* View toggle */}
      <div className="segmented weather-toggle">
        {["daily", "weekly"].map((v) => (
          <button
            key={v}
            className={view === v ? "active" : ""}
            onClick={() => setView(v)}
          >
            {v === "daily" ? "Daily" : "Weekly"}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {loading && !data ? (
        <p className="muted center-text">Loading weather…</p>
      ) : data && current ? (
        <>
          {/* Current conditions hero */}
          <div className={`weather-hero hero--${cur.group}`}>
            <div className="hero-main">
              <div className="hero-icon">{cur.icon}</div>
              <div>
                <div className="hero-loc">{locLabel(location)}</div>
                <div className="hero-temp">
                  {Math.round(current.temperature_2m)}°
                </div>
                <div className="hero-label">{cur.label}</div>
              </div>
            </div>
            <div className="hero-stats">
              <div>
                <span className="stat-label">Feels like</span>
                <span className="stat-value">
                  {Math.round(current.apparent_temperature)}°
                </span>
              </div>
              <div>
                <span className="stat-label">Humidity</span>
                <span className="stat-value">
                  {current.relative_humidity_2m}%
                </span>
              </div>
              <div>
                <span className="stat-label">Wind</span>
                <span className="stat-value">
                  {Math.round(current.wind_speed_10m)} km/h
                </span>
              </div>
              {today && (
                <div>
                  <span className="stat-label">Rain</span>
                  <span className="stat-value">
                    {today.precipitation_probability_max[0] ?? 0}%
                  </span>
                </div>
              )}
            </div>
            {today && (
              <div className="hero-sun">
                <span>🌅 {formatClock(today.sunrise[0])}</span>
                <span>🌇 {formatClock(today.sunset[0])}</span>
              </div>
            )}
          </div>

          {/* Daily (hourly strip) vs Weekly (7-day grid) */}
          {view === "daily" ? (
            <div className="weather-card">
              <h3 className="section-title">Next 24 hours</h3>
              <div className="hourly-strip">
                {hours.map((h) => {
                  const info = describeWeather(h.code);
                  return (
                    <div className="hour-cell" key={h.time}>
                      <span className="hour-time">{formatHour(h.time)}</span>
                      <span className="hour-icon">{info.icon}</span>
                      <span className="hour-temp">{h.temp}°</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="weather-card">
              <h3 className="section-title">7-day forecast</h3>
              <div className="week-grid">
                {week.map((d, i) => {
                  const info = describeWeather(d.code);
                  return (
                    <div className="day-cell" key={d.date}>
                      <span className="day-name">{dayName(d.date, i)}</span>
                      <span className="day-icon">{info.icon}</span>
                      <span className="day-label">{info.label}</span>
                      <span className="day-temps">
                        <strong>{d.max}°</strong>{" "}
                        <span className="muted">{d.min}°</span>
                      </span>
                      <span className="day-precip">💧 {d.precip ?? 0}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Map */}
          <div className="weather-card map-card">
            <h3 className="section-title">Location</h3>
            <WeatherMap
              lat={location.latitude}
              lon={location.longitude}
              label={locLabel(location)}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
