import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Lightweight Leaflet map. Uses a divIcon (emoji) pin so we avoid the
// classic bundler issue with Leaflet's default marker image assets.
export default function WeatherMap({ lat, lon, label }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  // Create the map once.
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;
    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
    }).setView([lat, lon], 9);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    // Ensure correct sizing after the container settles into layout.
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Recenter + move the marker whenever the location changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView([lat, lon], 9);

    const icon = L.divIcon({
      className: "map-pin",
      html: "📍",
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -26],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
    } else {
      markerRef.current = L.marker([lat, lon], { icon }).addTo(map);
    }
    if (label) markerRef.current.bindPopup(label);
    setTimeout(() => map.invalidateSize(), 100);
  }, [lat, lon, label]);

  return <div ref={containerRef} className="weather-map" />;
}
