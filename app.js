const ISS_API_URL = "https://api.wheretheiss.at/v1/satellites/25544";
const POLL_INTERVAL_MS = 3000;

const map = L.map("map", { worldCopyJump: true }).setView([0, 0], 2);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const issMarker = L.circleMarker([0, 0], {
  radius: 8,
  color: "#0284c7",
  weight: 2,
  fillColor: "#38bdf8",
  fillOpacity: 0.95
}).addTo(map);

const trailPoints = [];
const trailLine = L.polyline(trailPoints, {
  color: "#38bdf8",
  weight: 2,
  opacity: 0.7,
  dashArray: "4 6"
}).addTo(map);

let centeredOnce = false;

const elLat = document.getElementById("lat");
const elLon = document.getElementById("lon");
const elAlt = document.getElementById("alt");
const elVel = document.getElementById("vel");
const elStatus = document.getElementById("status");

async function updateISS() {
  try {
    const response = await fetch(ISS_API_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const lat = Number(data.latitude);
    const lon = Number(data.longitude);
    const altKm = Number(data.altitude);
    const velKmh = Number(data.velocity);

    const coords = [lat, lon];
    issMarker.setLatLng(coords);
    issMarker.bindPopup(
      `<strong>ISS (ZARYA)</strong><br/>Lat: ${lat.toFixed(4)}°<br/>Lon: ${lon.toFixed(4)}°<br/>Alt: ${altKm.toFixed(1)} km`
    );

    // Avoid drawing a long line across the map when crossing the antimeridian
    const prev = trailPoints[trailPoints.length - 1];
    if (prev && Math.abs(prev[1] - lon) > 180) {
      trailPoints.length = 0;
    }
    trailPoints.push(coords);
    if (trailPoints.length > 120) {
      trailPoints.shift();
    }
    trailLine.setLatLngs(trailPoints);

    if (!centeredOnce) {
      map.setView(coords, 3);
      centeredOnce = true;
    }

    elLat.textContent = `${lat.toFixed(4)}°`;
    elLon.textContent = `${lon.toFixed(4)}°`;
    elAlt.textContent = `${altKm.toFixed(1)} km`;
    elVel.textContent = `${Math.round(velKmh).toLocaleString()} km/h`;
    elStatus.textContent = "Live";
  } catch (err) {
    elStatus.textContent = `Retry (${err.message})`;
  }
}

updateISS();
setInterval(updateISS, POLL_INTERVAL_MS);