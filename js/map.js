// Leaflet is loaded via CDN as a global `L`

/** Shared coordinates state — updated on marker place/drag */
export let coordinates = { lat: null, lng: null };

/** Module-level marker reference so it can be managed programmatically */
let activeMarker = null;

/**
 * Initializes the Leaflet map.
 *
 * @param {string} containerId   - ID of the DOM element to mount the map in.
 * @param {Function} onCoordinatesChange - Called with (lat, lng) whenever the marker moves.
 * @returns {{ map: L.Map, osmLayer: L.TileLayer, satLayer: L.TileLayer }}
 */
export function initMap(containerId, onCoordinatesChange) {
  const map = L.map(containerId).setView([0, 0], 2);

  const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  });

  const satLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      attribution:
        'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      maxZoom: 19,
    }
  );

  // OSM active by default
  osmLayer.addTo(map);

  // Delegate map clicks to the external placeMarker function
  map.on('click', (e) => {
    placeMarker(map, e.latlng.lat, e.latlng.lng, onCoordinatesChange);
  });

  return { map, osmLayer, satLayer };
}

/**
 * Programmatically places or moves the marker and updates coordinates.
 * 
 * @param {L.Map} map 
 * @param {number} lat 
 * @param {number} lng 
 * @param {Function} onCoordinatesChange 
 */
export function placeMarker(map, lat, lng, onCoordinatesChange) {
  // Remove existing marker if present
  if (activeMarker) {
    map.removeLayer(activeMarker);
  }

  activeMarker = L.marker([lat, lng], { draggable: true }).addTo(map);

  // Zoom in on the new pin location
  map.setView([lat, lng], 16);

  // Update state on initial placement
  coordinates.lat = lat;
  coordinates.lng = lng;
  onCoordinatesChange(lat, lng);

  // Update state when marker is dragged
  activeMarker.on('dragend', (dragEvent) => {
    const pos = dragEvent.target.getLatLng();
    coordinates.lat = pos.lat;
    coordinates.lng = pos.lng;
    onCoordinatesChange(pos.lat, pos.lng);
  });
}

/**
 * Swaps tile layers on the map.
 *
 * @param {L.Map} map
 * @param {L.TileLayer} oldLayer
 * @param {L.TileLayer} newLayer
 */
export function switchLayer(map, oldLayer, newLayer) {
  map.removeLayer(oldLayer);
  newLayer.addTo(map);
}

/**
 * Binds the Standard / Satellite toggle buttons.
 *
 * @param {HTMLElement} btnStandard
 * @param {HTMLElement} btnSatellite
 * @param {L.Map} map
 * @param {L.TileLayer} osmLayer
 * @param {L.TileLayer} satLayer
 */
export function bindToggleButtons(btnStandard, btnSatellite, map, osmLayer, satLayer) {
  let currentLayer = osmLayer; // OSM active by default

  // Reflect initial state in the UI
  btnStandard.classList.add('active');
  btnSatellite.classList.remove('active');

  btnStandard.addEventListener('click', () => {
    if (currentLayer === osmLayer) return;
    switchLayer(map, currentLayer, osmLayer);
    currentLayer = osmLayer;
    btnStandard.classList.add('active');
    btnSatellite.classList.remove('active');
  });

  btnSatellite.addEventListener('click', () => {
    if (currentLayer === satLayer) return;
    switchLayer(map, currentLayer, satLayer);
    currentLayer = satLayer;
    btnSatellite.classList.add('active');
    btnStandard.classList.remove('active');
  });
}
