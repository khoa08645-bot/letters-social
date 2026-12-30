import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const DEFAULT_CENTER = [106.7009, 10.7769];
const OSM_STYLE = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

function isAuthError(error) {
  const message = error?.message || String(error || '');
  return error?.status === 401 || /access token|unauthorized|401/i.test(message);
}

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const [mapError, setMapError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [useOsmFallback, setUseOsmFallback] = useState(false);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const activeToken = useOsmFallback ? '' : token;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  function selectCoordinates(lng, lat) {
    const parsedLng = Number(lng);
    const parsedLat = Number(lat);
    if (!Number.isFinite(parsedLng) || !Number.isFinite(parsedLat)) return;

    markerRef.current?.setLngLat([parsedLng, parsedLat]);
    mapRef.current?.flyTo({ center: [parsedLng, parsedLat], zoom: 13 });
    callbackRef.current?.({ lng: parsedLng, lat: parsedLat });
    setResults([]);
  }

  useEffect(() => {
    if (!containerRef.current) return undefined;

    let cancelled = false;
    let geocoder = null;
    let handleGeocoderResult = null;

    function handleMapClick(event) {
      selectCoordinates(event.lngLat.lng, event.lngLat.lat);
    }

    function handleMapError(event) {
      if (cancelled) return;
      if (activeToken && isAuthError(event?.error)) {
        setMapError('Token Mapbox không hợp lệ. Đang dùng bản đồ OpenStreetMap thay thế.');
        setUseOsmFallback(true);
        return;
      }
      setMapError('Không tải được bản đồ. Hãy kiểm tra kết nối mạng hoặc token Mapbox.');
    }

    async function initMap() {
      try {
        setMapError('');
        if (activeToken) {
          const [{ default: mapboxgl }, { default: MapboxGeocoder }] = await Promise.all([
            import('mapbox-gl'),
            import('@mapbox/mapbox-gl-geocoder'),
          ]);
          if (cancelled) return;

          const map = new mapboxgl.Map({
            accessToken: activeToken,
            container: containerRef.current,
            style: 'mapbox://styles/mapbox/streets-v12',
            center: DEFAULT_CENTER,
            zoom: 11,
          });
          const marker = new mapboxgl.Marker({ color: '#db5b45' })
            .setLngLat(DEFAULT_CENTER)
            .addTo(map);
          geocoder = new MapboxGeocoder({
            accessToken: activeToken,
            mapboxgl,
            marker: false,
            placeholder: 'Tìm địa điểm...',
          });
          handleGeocoderResult = (event) => {
            const center = event.result?.center;
            if (center) selectCoordinates(center[0], center[1]);
          };
          map.addControl(new mapboxgl.NavigationControl(), 'top-right');
          map.addControl(geocoder, 'top-left');
          map.on('click', handleMapClick);
          map.on('error', handleMapError);
          geocoder.on('result', handleGeocoderResult);
          mapRef.current = map;
          markerRef.current = marker;
        } else {
          const map = new maplibregl.Map({
            container: containerRef.current,
            style: OSM_STYLE,
            center: DEFAULT_CENTER,
            zoom: 11,
          });
          const marker = new maplibregl.Marker({ color: '#db5b45' })
            .setLngLat(DEFAULT_CENTER)
            .addTo(map);
          map.addControl(new maplibregl.NavigationControl(), 'top-right');
          map.on('click', handleMapClick);
          map.on('error', handleMapError);
          mapRef.current = map;
          markerRef.current = marker;
        }
      } catch (error) {
        if (!cancelled) {
          if (activeToken && isAuthError(error)) {
            setMapError('Token Mapbox không hợp lệ. Đang dùng bản đồ OpenStreetMap thay thế.');
            setUseOsmFallback(true);
          } else {
            setMapError('Không thể khởi tạo bản đồ. Hãy thử tải lại trang.');
          }
        }
      }
    }

    initMap();

    return () => {
      cancelled = true;
      const map = mapRef.current;
      if (map) {
        map.off('click', handleMapClick);
        map.off('error', handleMapError);
        if (geocoder && handleGeocoderResult) {
          geocoder.off('result', handleGeocoderResult);
          map.removeControl(geocoder);
        }
        markerRef.current?.remove();
        map.remove();
      }
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [activeToken]);

  async function handleSearch(event) {
    event.preventDefault();
    const keyword = query.trim();
    if (!keyword) return;

    setSearching(true);
    setMapError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(keyword)}`
      );
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      setResults(Array.isArray(data) ? data : []);
    } catch {
      setMapError('Không tìm được địa điểm. Hãy thử lại sau.');
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  return (
    <>
      {mapError && <p className="map-alert" role="alert">{mapError}</p>}
      {!activeToken && (
        <form className="map-search" onSubmit={handleSearch} role="search">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm địa điểm (OpenStreetMap)..."
            aria-label="Tìm địa điểm"
          />
          <button type="submit" disabled={searching || !query.trim()}>
            {searching ? 'Đang tìm...' : 'Tìm'}
          </button>
        </form>
      )}
      {results.length > 0 && (
        <ul className="map-search-results">
          {results.map((item) => (
            <li key={item.place_id}>
              <button
                type="button"
                onClick={() => selectCoordinates(item.lon, item.lat)}
              >
                {item.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div ref={containerRef} className="map-container" aria-label="Bản đồ chọn vị trí" />
    </>
  );
}

export default MapView;
