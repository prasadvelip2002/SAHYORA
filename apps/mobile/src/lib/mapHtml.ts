export interface MapMarkerItem {
  slug: string;
  name: string;
  destination?: string;
  lat: number;
  lng: number;
  price: string;
}

export function buildLeafletMapHtml(
  items: MapMarkerItem[],
  activeSlug?: string,
  fallbackLat = 14.95,
  fallbackLng = 74.52
): string {
  const markersJson = JSON.stringify(items);
  const safeActiveSlug = JSON.stringify(activeSlug || "");

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #E8EFEA;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .map-search-bar {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 54px;
      max-width: 300px;
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.96);
      border: 1px solid #C8D6CE;
      border-radius: 999px;
      padding: 5px 10px;
      box-shadow: 0 4px 14px rgba(10, 27, 20, 0.16);
    }
    .map-search-input {
      border: none;
      outline: none;
      background: transparent;
      font-size: 12px;
      color: #173D32;
      font-weight: 600;
      flex: 1;
      min-width: 0;
    }
    .map-search-count {
      font-size: 10px;
      font-weight: 800;
      color: #173D32;
      background: #E5F4EC;
      padding: 2px 7px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .map-clear-btn, .map-fit-btn {
      border: none;
      background: #F1F5F3;
      color: #173D32;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
      padding: 2px 7px;
      line-height: 16px;
    }
    .map-fit-btn {
      position: absolute;
      top: 76px;
      right: 10px;
      z-index: 1000;
      background: #FFFFFF;
      border: 1px solid #C8D6CE;
      border-radius: 8px;
      width: 30px;
      height: 30px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(10, 27, 20, 0.18);
      font-size: 14px;
    }
    .price-pin {
      background: #173D32;
      color: #65E6B5;
      font-weight: 800;
      font-size: 11px;
      line-height: 14px;
      padding: 5px 9px;
      border-radius: 999px;
      border: 2px solid #FFFFFF;
      box-shadow: 0 3px 10px rgba(10, 27, 20, 0.32);
      white-space: nowrap;
      cursor: pointer;
      display: inline-block;
      transform: translate(-50%, -50%);
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .price-pin.active {
      background: #65E6B5;
      color: #0E241A;
      border-color: #173D32;
      transform: translate(-50%, -50%) scale(1.1);
      z-index: 999;
    }
    .leaflet-popup-content-wrapper {
      border-radius: 14px;
      padding: 2px;
      box-shadow: 0 8px 24px rgba(10, 27, 20, 0.22);
    }
    .leaflet-popup-content {
      margin: 10px 12px;
      min-width: 175px;
    }
    .popup-dest {
      font-size: 10px;
      font-weight: 700;
      color: #2E6F5B;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .popup-title {
      font-size: 13px;
      font-weight: 800;
      color: #173D32;
      margin: 3px 0 6px;
      line-height: 1.3;
    }
    .popup-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-top: 1px solid #EAEFED;
      padding-top: 6px;
    }
    .popup-price {
      font-size: 13px;
      font-weight: 800;
      color: #173D32;
    }
    .popup-cta {
      border: none;
      background: #173D32;
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
    }
    .popup-cta:hover { background: #0E241A; }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="searchWrap" class="map-search-bar" style="display:none;">
    <input id="mapSearchInput" class="map-search-input" type="text" placeholder="Search stay or town..." autocomplete="off" />
    <button id="mapClearBtn" class="map-clear-btn" type="button" style="display:none;">&#10005;</button>
    <span id="mapCountBadge" class="map-search-count"></span>
  </div>
  <button id="mapFitBtn" class="map-fit-btn" type="button" title="Fit all sanctuaries" style="display:none;">&#8982;</button>

  <script>
    const allItems = ${markersJson};
    let currentActiveSlug = ${safeActiveSlug};
    const initialLat = allItems.length > 0 ? allItems[0].lat : ${fallbackLat};
    const initialLng = allItems.length > 0 ? allItems[0].lng : ${fallbackLng};

    const map = L.map('map', { zoomControl: false }).setView([initialLat, initialLng], allItems.length === 1 ? 13 : 9);
    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function postToHost(payload) {
      const msg = JSON.stringify(payload);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(msg);
      } else if (window.parent && window.parent !== window) {
        window.parent.postMessage(payload, '*');
      }
    }

    window.openStayFromMap = function(slug) {
      postToHost({ type: 'KARAVALIGO_OPEN_STAY', slug: slug });
    };

    const markersLayer = L.layerGroup().addTo(map);
    const markersBySlug = {};

    function createPinIcon(item, isActive) {
      return L.divIcon({
        className: '',
        html: '<div class="price-pin' + (isActive ? ' active' : '') + '">' + escapeHtml(item.price) + '</div>',
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      });
    }

    function updateActiveIcons(nextSlug) {
      currentActiveSlug = nextSlug;
      Object.keys(markersBySlug).forEach(function(slug) {
        const entry = markersBySlug[slug];
        entry.marker.setIcon(createPinIcon(entry.item, slug === currentActiveSlug));
      });
    }

    function renderMarkers(filteredItems, shouldFit) {
      markersLayer.clearLayers();
      Object.keys(markersBySlug).forEach(function(k) { delete markersBySlug[k]; });

      const bounds = [];
      filteredItems.forEach(function(item) {
        bounds.push([item.lat, item.lng]);
        const isActive = currentActiveSlug && item.slug === currentActiveSlug;
        const marker = L.marker([item.lat, item.lng], {
          icon: createPinIcon(item, isActive),
          title: item.name
        });

        const destText = item.destination ? '<div class="popup-dest">' + escapeHtml(item.destination) + '</div>' : '';
        const popupHtml =
          destText +
          '<div class="popup-title">' + escapeHtml(item.name) + '</div>' +
          '<div class="popup-footer">' +
            '<span class="popup-price">' + escapeHtml(item.price) + '<small style="font-weight:500;color:#596A61"> /night</small></span>' +
            '<button class="popup-cta" type="button" onclick="window.openStayFromMap(' + JSON.stringify(item.slug).replace(/"/g, '&quot;') + ')">View Resort &rarr;</button>' +
          '</div>';

        marker.bindPopup(popupHtml, { offset: [0, -10], maxWidth: 230 });
        marker.on('click', function() {
          updateActiveIcons(item.slug);
          postToHost({ type: 'SAHYORA_SELECT_PIN', slug: item.slug });
          if (filteredItems.length > 1) {
            map.panTo([item.lat, item.lng], { animate: true });
          }
        });

        marker.addTo(markersLayer);
        markersBySlug[item.slug] = { marker: marker, item: item };
      });

      const badge = document.getElementById('mapCountBadge');
      if (badge) {
        badge.textContent = filteredItems.length === allItems.length
          ? allItems.length + ' stays'
          : filteredItems.length + '/' + allItems.length;
      }

      if (shouldFit) {
        if (bounds.length > 1) {
          map.fitBounds(bounds, { padding: [38, 38], maxZoom: 13 });
        } else if (bounds.length === 1) {
          map.setView(bounds[0], 13);
        }
      }
    }

    renderMarkers(allItems, true);

    if (allItems.length > 1) {
      const searchWrap = document.getElementById('searchWrap');
      const searchInput = document.getElementById('mapSearchInput');
      const clearBtn = document.getElementById('mapClearBtn');
      const fitBtn = document.getElementById('mapFitBtn');

      searchWrap.style.display = 'flex';
      fitBtn.style.display = 'flex';

      const applySearch = function() {
        const q = (searchInput.value || '').trim().toLowerCase();
        clearBtn.style.display = q ? 'inline-block' : 'none';
        if (!q) {
          renderMarkers(allItems, true);
          return;
        }
        const matched = allItems.filter(function(it) {
          return (it.name && it.name.toLowerCase().indexOf(q) !== -1) ||
                 (it.destination && it.destination.toLowerCase().indexOf(q) !== -1);
        });
        renderMarkers(matched, matched.length > 0);
      };

      searchInput.addEventListener('input', applySearch);
      clearBtn.addEventListener('click', function() {
        searchInput.value = '';
        applySearch();
      });
      fitBtn.addEventListener('click', function() {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        renderMarkers(allItems, true);
      });
    }
  </script>
</body>
</html>`;
}
