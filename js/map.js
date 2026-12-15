// The local overview covers OpenFreeMap XYZ tiles x=3188…3195, y=1887…1892 at z12.
// It stays underneath the online street tiles when zooming in.
let mapSpots;
let overviewBounds;
let needsMapFit = true;

const pinGlyphs = {
    Nightlife: 'moon', Relax: 'leaf', Parks: 'tree',
    Classics: 'temple', Food: 'bowl', Rooftops: 'buildings'
};

function initMap() {
    const host = byId('map');
    if (!host || map || !window.L) return;

    map = L.map(host, {
        zoomControl: false, zoomSnap: 0.25, scrollWheelZoom: false,
        // Let a one-finger swipe scroll to the cards. Two fingers move and zoom the map.
        dragging: !window.matchMedia('(pointer: coarse)').matches,
        minZoom: 10, maxZoom: location.protocol === 'file:' ? 15 : 19,
        maxBoundsViscosity: 1
    }).setView([13.745, 100.559], 12);
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    overviewBounds = L.latLngBounds(
        map.unproject([3188 * 256, 1887 * 256], 12),
        map.unproject([3196 * 256, 1893 * 256], 12)
    );
    map.setMaxBounds(overviewBounds);
    L.imageOverlay('assets/map/bangkok.webp', overviewBounds, {
        pane: 'tilePane', zIndex: 1,
        attribution: '<a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Same vector data rendered at a larger scale, with road and station labels.
    // Leaflet only requests the image when this layer first enters the map.
    const detailBounds = L.latLngBounds(
        map.unproject([3190.5 * 256, 1888.875 * 256], 12),
        map.unproject([3193.75 * 256, 1891.375 * 256], 12)
    );
    const detail = L.imageOverlay('assets/map/bangkok-detail.webp', detailBounds, {
        pane: 'tilePane', zIndex: 2
    });
    map.on('zoomend', () => {
        if (map.getZoom() >= 13.5) detail.addTo(map);
        else detail.remove();
    });

    // OSM requires a web referrer. Opening index.html directly uses the local map.
    if (location.protocol !== 'file:') {
        const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            minZoom: 14, maxZoom: 19, zIndex: 3
        });
        let hasTiles = false;
        streets.on('loading', () => { hasTiles = false; });
        streets.on('tileload', () => { hasTiles = true; });
        streets.on('tileerror', ({ tile }) => { tile.style.visibility = 'hidden'; });
        streets.on('load', () => {
            // Avoid magnifying the overview to street level if the service is blocked.
            map.setMaxZoom(hasTiles ? 19 : 15);
        });
        streets.addTo(map);
    }

    // A tab can initially be hidden or change width without the window resizing.
    let lastWidth, lastHeight;
    const resizeMap = () => {
        if (!host.clientWidth || !host.clientHeight) return;
        const resized = lastWidth !== host.clientWidth || lastHeight !== host.clientHeight;
        lastWidth = host.clientWidth;
        lastHeight = host.clientHeight;
        map.invalidateSize({ animate: false });
        // getBoundsZoom clamps to the previous minimum, even after the screen narrows.
        if (!resized && !needsMapFit) return;
        map.setMinZoom(10);
        map.setMinZoom(map.getBoundsZoom(overviewBounds, true));
        centerMap();
    };
    mapSpots ??= spots;
    resizeMap();
    if (window.ResizeObserver) new ResizeObserver(resizeMap).observe(host);
    else window.addEventListener('resize', resizeMap);
    syncMapMarkers(mapSpots);
    map.on('zoomend', renderMapPins);
}

function centerMap() {
    if (!map) return;
    const host = map.getContainer();
    needsMapFit = !host.clientWidth || !host.clientHeight;
    if (needsMapFit) return;
    const selection = mapSpots.length ? mapSpots : spots;
    if (!selection.length) return;
    map.closePopup();
    map.fitBounds(selection.map(s => [s.lat, s.lng]), {
        paddingTopLeft: [30, 47], paddingBottomRight: [30, 37],
        maxZoom: 15, animate: false
    });
}

function syncMapMarkers(filteredSpots) {
    mapSpots = filteredSpots;
    if (!map) return;
    const host = map.getContainer();
    for (const [direction, label] of [['in', tr('Acercar', 'Zoom in')], ['out', tr('Alejar', 'Zoom out')]]) {
        const control = host.querySelector('.leaflet-control-zoom-' + direction);
        control.title = label;
        control.setAttribute('aria-label', label);
    }
    if (userLocationMarker) userLocationMarker.getElement().title = tr('Estás aquí', 'You are here');
    if (mapSpots.length && !mapSpots.some(s => map.getBounds().contains([s.lat, s.lng]))) {
        centerMap();
    }
    drawRoute();
}

// Merge pins that would cover each other at the current pixel scale.
function pinGroups() {
    const groups = [];
    for (const spot of mapSpots) {
        const members = [spot];
        const bounds = L.latLngBounds([[spot.lat, spot.lng]]);
        let point = map.project(bounds.getCenter());
        let index;
        while ((index = groups.findIndex(g => g.point.distanceTo(point) < 34)) !== -1) {
            const other = groups.splice(index, 1)[0];
            members.push(...other.members);
            bounds.extend(other.bounds);
            point = map.project(bounds.getCenter());
        }
        groups.push({ members, bounds, point });
    }
    return groups;
}

function renderMapPins() {
    markers.forEach(marker => marker.remove());
    markers = [];
    const order = [...savedSpots];
    for (const { members, bounds } of pinGroups()) {
        const spot = members[0];
        const grouped = members.length > 1;
        const showChoices = grouped && map.getZoom() >= map.getMaxZoom();
        const number = order.indexOf(spot.id) + 1;
        const color = categoryColors[spot.category]?.hex || '#ff512b';
        const title = grouped
            ? members.length + (showChoices ? tr(' lugares · Ver lista', ' places · View list') : tr(' lugares · Acercar', ' places · Zoom in'))
            : spot.name;
        const content = grouped ? members.length : number || icon(pinGlyphs[spot.category]);
        const pin = L.divIcon({
            className: 'city-marker',
            html: `<span class="city-pin ${grouped ? 'is-group' : number ? 'is-saved' : ''}" style="--pin-color:${color}"><span>${content}</span></span>`,
            iconSize: [31, 31], iconAnchor: [15, 34], popupAnchor: [0, -32]
        });
        const marker = L.marker(bounds.getCenter(), { icon: pin, title, riseOnHover: true }).addTo(map);
        marker.getElement().setAttribute('aria-label', title);
        if (showChoices) {
            // Some places are on the same block even at the maximum offline zoom.
            marker.bindPopup(() => {
                const choices = document.createElement('div');
                choices.className = 'map-choices';
                members.forEach(place => {
                    const button = document.createElement('button');
                    button.textContent = place.name;
                    button.onclick = () => openModal(place.id);
                    choices.appendChild(button);
                });
                return choices;
            }, { minWidth: 190, maxWidth: 230 });
        } else if (grouped) {
            marker.on('click', () => map.fitBounds(bounds, {
                padding: [40, 48], maxZoom: map.getZoom() + 2
            }));
            marker.getElement().addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    marker.fire('click');
                }
            });
        } else {
            marker.spotId = spot.id;
            marker.bindPopup(() => mapPopup(spot), { minWidth: 190, maxWidth: 230 });
        }
        markers.push(marker);
    }
}

function mapPopup(spot) {
    const popup = document.createElement('button');
    popup.className = 'map-popup';
    popup.innerHTML = `
        <img src="${spot.image}" alt="">
        <strong>${spot.name}</strong>
        <span>${local(spot, 'tagline')}</span>
        <b>${tr('Ver ficha', 'View details')} →</b>`;
    popup.onclick = () => openModal(spot.id);
    return popup;
}

function drawRoute() {
    if (!map) return;
    if (routeLayer) routeLayer.remove();
    routeLayer = null;
    const stops = [...savedSpots].map(id => mapSpots.find(spot => spot.id === id));
    // Never draw a shortcut through a missing stop when a filter hides it.
    if (stops.length > 1 && stops.every(Boolean)) {
        routeLayer = L.polyline(stops.map(s => [s.lat, s.lng]), {
            color: '#ff512b', weight: 4, dashArray: '8 7', interactive: false
        }).addTo(map);
    }
    renderMapPins();
}

function locateMe() {
    const button = byId('locate-btn');
    const failed = () => {
        button?.classList.remove('loading');
        alert(tr('No se ha podido obtener tu ubicación. Revisa los permisos del navegador.',
            'Could not find your location. Check your browser’s location permissions.'));
    };
    if (!navigator.geolocation) return failed();
    button?.classList.add('loading');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        button?.classList.remove('loading');
        button?.classList.add('active');
        spots.forEach(s => { s._distance = haversine(lat, lng, s.lat, s.lng); });
        spots.sort((a, b) => a._distance - b._distance);
        renderCards();
        if (!map) return;
        if (userLocationMarker) {
            userLocationMarker.remove();
            userLocationMarker = null;
        }
        if (!overviewBounds.contains([lat, lng])) return;
        userLocationMarker = L.marker([lat, lng], {
            icon: L.divIcon({ className: 'map-location', iconSize: [18, 18] }),
            title: tr('Estás aquí', 'You are here')
        }).addTo(map);
        const nearest = mapSpots[0];
        if (nearest) {
            map.fitBounds([[lat, lng], [nearest.lat, nearest.lng]], { padding: [44, 48], maxZoom: 14, animate: false });
        } else {
            map.setView([lat, lng], 13, { animate: false });
        }
    }, failed, { enableHighAccuracy: true, timeout: 10000 });
}
