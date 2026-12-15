const byId = id => document.getElementById(id);
const smallScreen = window.matchMedia('(max-width: 480px)');
// Lead with a mix of the author's must-do spots before the full directory.
const featured = [33, 12, 2, 26, 32, 10, 6, 9];
const spots = [
    ...featured.map(id => SPOTS_DATA.find(s => s.id === id)).filter(Boolean),
    ...SPOTS_DATA.filter(s => !featured.includes(s.id))
];
const categoryColors = {
    Classics: { hex: '#ffcb39', es: 'Clásicos', en: 'Classics' },
    Nightlife: { hex: '#be99ff', es: 'De noche', en: 'Nightlife' },
    Food: { hex: '#ff7752', es: 'Mercados y comida', en: 'Markets & food' },
    Rooftops: { hex: '#74baff', es: 'Azoteas', en: 'Rooftops' },
    Parks: { hex: '#74d585', es: 'Parques', en: 'Parks' },
    Relax: { hex: '#fa9dc0', es: 'Relax', en: 'Relax' }
};
let map, routeLayer, userLocationMarker;
let markers = [];
let currentFilter = 'all';
let region = 'all';
let currentPage;
let currentLang = readSetting('language') === 'en' ? 'en' : 'es';
const stored = readSetting('route');
let savedSpots = new Set(Array.isArray(stored) ? stored.filter(id => spots.some(s => s.id === id)) : []);

function readSetting(key) {
    try { return JSON.parse(localStorage.getItem('mibkk.' + key)); }
    catch { return null; }
}

function writeSetting(key, value) {
    try { localStorage.setItem('mibkk.' + key, JSON.stringify(value)); }
    catch { /* The guide still works in memory when storage is disabled. */ }
}

const es = {
    explore: 'Explorar', navFood: 'Comida', navTips: 'Consejos', navData: 'Datos', route: 'Mi ruta',
    my: 'Mi', intro: 'Soy Pablo. Viví años en Bangkok y estos son los sitios a los que llevo a mis amigos cuando vienen. Espero que te gusten.',
    seeMap: 'Ver el mapa', surprise: 'Sorpréndeme', spotsTitle: 'Lugares',
    list: 'Ver lista', backToMap: 'Volver al mapa', nearMe: 'Cerca de mí', search: 'Buscar un lugar o un barrio…',
    foodStamp: '21 platos', foodTitle: 'Qué pedir', foodIntro: 'Puedes buscar los platos por región o por nivel de picante. Si no sabes cómo pronunciar el nombre, enseña la foto al pedir.',
    foodNote: 'Si pasas por Mo Chit, te recomiendo el pad kra pao que prepara la madre de Trim a la entrada de su café. A mí me gusta con huevo frito.',
    saved: 'Guardados', emptyRoute: 'Pulsa el corazón de un lugar para añadirlo a tu ruta.',
    routeHint: 'Arrastra las paradas o usa las flechas para ordenarlas. La línea de puntos del mapa indica el orden de las visitas.',
    showRoute: 'Ver mi ruta en el mapa',
    tipsTitle: 'Tus primeros días', tipsIntro: 'Algunas recomendaciones para moverte por Bangkok, visitar los templos y hacer tus compras.',
    dataTitle: 'Ambiente y precios', dataIntro: 'Puedes comparar el ambiente de cada lugar y hacerte una idea de cuánto gastarás. Selecciona un punto para abrir su ficha.',
    chartEnergy: 'Comparación de lugares', chartCategory: 'Lugares por categoría',
    sign: '¡Sawasdee Bangkok!', credits: 'Créditos de las fotos'
};
const tr = (spanish, english) => currentLang === 'es' ? spanish : english;
const local = (obj, key) => currentLang === 'es' ? obj[key + '_es'] || obj[key] : obj[key];
const category = spot => categoryColors[spot.category][currentLang];
const spotById = id => spots.find(s => s.id === id);

function updateSearchLabel() {
    const label = tr(es.search, 'Search for places, areas…');
    byId('search-input').placeholder = smallScreen.matches ? tr('Buscar…', 'Search…') : label;
    byId('search-input').setAttribute('aria-label', label);
}

function translate() {
    document.documentElement.lang = currentLang;
    byId('language').value = currentLang;
    updateSearchLabel();
    byId('center-map').title = tr('Centrar el mapa', 'Center map');
    byId('center-map').setAttribute('aria-label', byId('center-map').title);
    byId('map').setAttribute('aria-label', tr('Mapa de Bangkok', 'Bangkok map'));
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.dataset.en ??= el.textContent;
        el.textContent = tr(es[el.dataset.i18n], el.dataset.en);
    });
    renderFilters();
    renderCards();
    renderItinerary();
    renderFoodFilters();
    renderTips();
    if (currentPage === 'food-guide') renderFood();
    if (currentPage === 'vibe-check') renderCharts();
    setTitle();
}

function setTitle() {
    const page = byId(currentPage || 'explore');
    document.title = `${page.querySelector('h1').textContent.trim().replace(/\s+/g, ' ')} · Pablo’s Bangkok`;
}

// Each tab has a shareable hash. Keep the old map and directory anchors working.
function navigate() {
    const hash = location.hash.slice(1);
    const isDirectory = ['map-section', 'explorer'].includes(hash);
    const sharedPlace = spotById(Number(/^lugar-(\d+)$/.exec(hash)?.[1]));
    currentPage = byId(hash)?.hasAttribute('data-page') ? hash : 'explore';
    if (byId('spot-dialog').open) byId('spot-dialog').close();
    document.querySelectorAll('[data-page]').forEach(el => el.hidden = el.id !== currentPage);
    document.querySelectorAll('.tabs a, .saved-badge').forEach(a => {
        if (a.hash === '#' + currentPage) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    if (currentPage === 'explore') {
        if (!map) initMap();
        map?.invalidateSize({ animate: false });
    }
    if (currentPage === 'food-guide') renderFood();
    if (currentPage === 'vibe-check') renderCharts();
    setTitle();
    if (sharedPlace) {
        byId('explorer').scrollIntoView();
        openModal(sharedPlace.id);
    } else if (isDirectory) byId(hash).scrollIntoView();
    else window.scrollTo(0, 0);
    if (hash === 'explorer') byId(hash).focus({ preventScroll: true });
}

function haversine(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180;
    const a = Math.sin((lat2-lat1)*r/2)**2 + Math.cos(lat1*r) * Math.cos(lat2*r) * Math.sin((lon2-lon1)*r/2)**2;
    return 12742 * Math.asin(Math.sqrt(a));
}

function renderFilters() {
    const options = ['all', ...Object.keys(categoryColors), 'Saved'];
    byId('filter-container').innerHTML = options.map(key => {
        const info = categoryColors[key];
        const label = info?.[currentLang] || (key === 'all' ? tr('Todos', 'All') : tr('Guardados', 'Saved'));
        const glyph = key === 'all' ? '' : icon(pinGlyphs[key] || 'heart');
        return `<button class="filter-btn" data-filter="${key}" aria-pressed="${currentFilter === key}"
            style="--accent:${info?.hex || '#ff4c38'}">${glyph}${label}</button>`;
    }).join('');
}

function setFilter(key) {
    currentFilter = key;
    const strip = byId('filter-container');
    strip.querySelectorAll('button').forEach(btn => {
        const active = btn.dataset.filter === key;
        btn.setAttribute('aria-pressed', active);
        if (active) strip.scrollLeft = btn.offsetLeft - strip.offsetLeft - (strip.clientWidth - btn.clientWidth) / 2;
    });
    renderCards();
    centerMap();
}

const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

function renderCards() {
    const grid = byId('cards-grid');
    const query = normalize(byId('search-input').value.trim());
    const source = currentFilter === 'Saved' ? [...savedSpots].map(spotById) : spots;
    const filtered = source.filter(s => {
        if (!['all', 'Saved', s.category].includes(currentFilter)) return false;
        return !query || normalize([s.name, category(s), s.category, s.location, s.vibe, s.tagline,
            s.tagline_es, s.description, s.description_es].join(' ')).includes(query);
    });
    byId('spot-count').textContent = filtered.length;
    syncMapMarkers(filtered);
    grid.innerHTML = filtered.map(spot => `
        <article class="spot-card" style="--accent:${categoryColors[spot.category].hex}">
            <div class="photo"><img src="${spot.image}" alt="" loading="lazy"></div>
            <div class="spot-text">
                <span class="category">${icon(pinGlyphs[spot.category])}${category(spot)}</span>
                <h3><button class="open-card" onclick="openModal(${spot.id})">${spot.name}</button></h3>
                <p>${local(spot, 'tagline')}</p>
                <small>${icon('pin')}${spot.location}${spot._distance != null ? ` · ${spot._distance.toFixed(1)} km` : ''}</small>
            </div>
            <button class="save-btn round-btn" data-save="${spot.id}" onclick="toggleSave(${spot.id})"></button>
        </article>`).join('') || `<div class="empty">
        <p>${currentFilter === 'Saved' && !savedSpots.size ? tr(es.emptyRoute, 'Tap a heart to save a place here.') : tr('No hay lugares que coincidan con tu búsqueda.', 'No places match your search.')}</p>
        <button class="btn" onclick="clearSearch()">${tr('Ver todos', 'Show all')}</button></div>`;
    updateSaveButtons();
}

function clearSearch(key = 'all') {
    byId('search-input').value = '';
    setFilter(key);
}

function updateSaveButtons() {
    byId('saved-count').textContent = savedSpots.size;
    document.querySelectorAll('[data-save]').forEach(btn => {
        const id = Number(btn.dataset.save);
        const saved = savedSpots.has(id);
        const action = saved ? tr('Quitar de mi ruta', 'Remove from route') : tr('Guardar en mi ruta', 'Save to route');
        btn.setAttribute('aria-pressed', saved);
        btn.title = action;
        btn.setAttribute('aria-label', `${action} · ${spotById(id).name}`);
        btn.innerHTML = icon('heart') + (btn.classList.contains('btn') ? action : '');
    });
}

function toggleSave(id) {
    if (savedSpots.has(id)) savedSpots.delete(id);
    else savedSpots.add(id);
    writeSetting('route', [...savedSpots]);
    if (currentFilter === 'Saved') renderCards();
    else {
        updateSaveButtons();
        drawRoute();
    }
    renderItinerary();
}

// Persist the chosen order independently of search and geolocation sorting.
function renderItinerary() {
    byId('itinerary-empty').hidden = savedSpots.size > 0;
    byId('itinerary-content').hidden = !savedSpots.size;
    const list = byId('itinerary-list');
    list.innerHTML = [...savedSpots].map((id, i) => {
        const s = spotById(id);
        return `<article draggable="true" data-index="${i}">
            <b class="step">${i+1}</b>
            <img src="${s.image}" alt="" draggable="false" loading="lazy">
            <div><button class="stop" onclick="openModal(${id})">${s.name}</button>
            <small>${category(s)} · ${s.location}</small></div>
            <button class="move" onclick="moveStop(${i},${i-1})" title="${tr('Subir','Move up')}" ${i ? '' : 'disabled'}>${icon('up')}</button>
            <button class="move" onclick="moveStop(${i},${i+1})" title="${tr('Bajar','Move down')}" ${i === savedSpots.size-1 ? 'disabled' : ''}>${icon('down')}</button>
            <button class="remove" onclick="toggleSave(${id})" title="${tr('Quitar','Remove')}">${icon('close')}</button>
        </article>`;
    }).join('');
    list.querySelectorAll('article').forEach(row => {
        row.ondragstart = e => e.dataTransfer.setData('application/x-stop', row.dataset.index);
        row.ondragover = e => e.preventDefault();
        row.ondrop = e => {
            e.preventDefault();
            const from = e.dataTransfer.getData('application/x-stop');
            if (from !== '') moveStop(Number(from), Number(row.dataset.index));
        };
    });
}

function moveStop(from, to) {
    const order = [...savedSpots];
    if (!order[from] || !order[to] || from === to) return;
    order.splice(to, 0, order.splice(from, 1)[0]);
    savedSpots = new Set(order);
    writeSetting('route', order);
    renderItinerary();
    if (currentFilter === 'Saved') renderCards();
    else drawRoute();
}

// Native dialog handles focus, escape and returning to the opener.
let gallery = [];
let slide = 0;
function changePhoto(delta) {
    slide = (slide + delta + gallery.length) % gallery.length;
    byId('gallery-img').src = gallery[slide];
    byId('photo-count').textContent = `${slide + 1} / ${gallery.length}`;
}

function openModal(id) {
    const spot = spotById(id);
    const dialog = byId('spot-dialog');
    const nearby = spots.filter(s => s.id !== id)
        .map(s => ({ ...s, distance: haversine(spot.lat, spot.lng, s.lat, s.lng) }))
        .filter(s => s.distance <= 2.5)
        .sort((a,b) => a.distance - b.distance).slice(0, 5);
    gallery = spot.images || [spot.image];
    slide = 0;
    byId('modal-body').innerHTML = `
        <div class="gallery">
            <img id="gallery-img" src="${gallery[0]}" alt="${spot.name}">
            <button class="round-btn close" autofocus onclick="byId('spot-dialog').close()" aria-label="${tr('Cerrar','Close')}">${icon('close')}</button>
            ${gallery.length > 1 ? `
            <button class="round-btn prev" onclick="changePhoto(-1)" aria-label="${tr('Anterior','Previous')}">${icon('left')}</button>
            <button class="round-btn next" onclick="changePhoto(1)" aria-label="${tr('Siguiente','Next')}">${icon('right')}</button>
            <span id="photo-count">1 / ${gallery.length}</span>` : ''}
        </div>
        <div class="details">
            <div class="eyebrow">${category(spot)} ${spot.mustDo ? tr(' · ★ Destacado', ' · ★ Highlight') : ''}</div>
            <h2 id="spot-title">${spot.name}</h2>
            <small>${icon('pin')}${spot.location}</small>
            <p>${local(spot, 'description')}</p>
            <div class="tip"><strong>${tr('Apuntes personales', 'Personal notes')}</strong> ${local(spot, 'insiderTip')}</div>
            <div class="actions">
                <button class="btn" data-save="${id}" onclick="toggleSave(${id})"></button>
                <a class="btn primary" href="${spot.mapLink}" target="_blank" rel="noopener">Google Maps ${icon('arrow')}</a>
            </div>
            ${spot.article ? `<a class="article-link" href="${spot.article}" target="_blank" rel="noopener">${tr('Fotos y reseña de Austin Bush', 'Photos and review by Austin Bush')} ${icon('arrow')}</a>` : ''}
            ${nearby.length ? `<h3>${tr('Lugares cercanos', 'Nearby places')}</h3>
            <div class="nearby">${nearby.map(n => `
                <button onclick="openModal(${n.id})">
                    <img src="${n.image}" alt="" loading="lazy">${n.name}<small>${Math.round(n.distance * 1000)} m</small>
                </button>`).join('')}</div>` : ''}
        </div>`;
    updateSaveButtons();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('.close').focus({ preventScroll: true });
}

function renderTips() {
    byId('tips-grid').innerHTML = TIPS.map((tip, i) => `
        <article><h2><span>0${i+1}</span>${local(tip, 'title')}</h2>
        ${local(tip, 'items').map(content => `<p>${content}</p>`).join('')}</article>
    `).join('');
}

const regions = {
    all: ['Todos', 'All'], central: ['Centro', 'Central'], isaan: ['Isaan', 'Isaan'],
    north: ['Norte', 'North'], south: ['Sur', 'South'], dessert: ['Postres', 'Desserts']
};

const regionNotes = {
    central: ['En la cocina del centro de Tailandia se suelen combinar sabores dulces, ácidos, salados y picantes.', 'Central Thai cooking often combines sweet, sour, salty and spicy flavors.'],
    isaan: ['En el noreste, prueba el pollo a la brasa con arroz glutinoso y una ensalada de papaya para compartir.', 'In the northeast, try grilled chicken with sticky rice and a papaya salad to share.'],
    north: ['Dos especialidades del norte son el khao soi y la salchicha a la brasa con hierbas aromáticas.', 'Two northern specialties are khao soi and grilled sausage with fresh herbs.'],
    south: ['Muchos curris del sur llevan cúrcuma y bastante chile. Si prefieres algo suave, pregunta antes de pedir.', 'Many southern curries use turmeric and plenty of chili. If you prefer a milder dish, ask before ordering.'],
    dessert: ['En los mercados encontrarás dulces de coco, pandán y azúcar de palma.', 'At the markets, look for sweets made with coconut, pandan and palm sugar.']
};

function renderFoodFilters() {
    const heat = byId('heat');
    const value = heat.value;
    const levels = tr(['Nivel de picante', 'Sin picante', 'Suave (1–2)', 'Picante (3)', 'Muy picante (4–5)'],
        ['All heat levels', 'No chili', 'Mild (1–2)', 'Hot (3)', 'Very hot (4–5)']);
    heat.innerHTML = levels.map((label, index) => `<option value="${index}">${label}</option>`).join('');
    heat.value = value || '0';
    heat.setAttribute('aria-label', tr('Filtrar por picante', 'Filter by spice level'));
    byId('regions').innerHTML = Object.entries(regions).map(([key, label]) =>
        `<button class="filter-btn" data-region="${key}" aria-pressed="${key === region}">${tr(...label)}</button>`).join('');
}

function dishLocations(dish) {
    const places = dish.recommendations || [dish];
    return places.map(place => {
        const name = local(place, 'where') || spotById(place.spotId).name;
        const link = place.spotId ? `<button class="place-link" onclick="openModal(${place.spotId})">${name}</button>` : name;
        return `<small>${icon('pin')}${link}</small>`;
    }).join('');
}

function renderFood() {
    byId('region-note').hidden = region === 'all';
    if (regionNotes[region]) byId('region-note').textContent = tr(...regionNotes[region]);
    const spiceLevels = [[0,1,2,3,4,5], [0], [1,2], [3], [4,5]][byId('heat').value];
    const filtered = DISHES.filter(d => (region === 'all' || region === d.region) && spiceLevels.includes(d.spice));
    byId('dishes').innerHTML = filtered.map(d => `
        <article class="dish">
            <div class="photo">
                <img src="${d.image}" alt="${d.name}" loading="lazy" width="768" height="512">
                <span class="spice" aria-label="${tr('Picante', 'Spice')} ${d.spice}/5">${icon('chili')} ${d.spice}/5</span>
            </div>
            <div class="dish-text">
                <div class="eyebrow">${tr(...regions[d.region])}</div>
                <h2>${d.name}</h2>
                <p>${local(d,'desc')}</p>
                <div class="dish-locations">${dishLocations(d)}</div>
            </div>
        </article>`).join('') || `<div class="empty"><p>${tr('No hay platos que coincidan con los filtros que has elegido.', 'No dishes match these filters.')}</p>
        <button class="btn" onclick="byId('heat').value = 0; renderFood()">${tr('Quitar filtro de picante','Clear spice filter')}</button></div>`;
}

function renderCharts() {
    if (!window.Chart) return;
    Chart.defaults.font.family = 'DM Sans, sans-serif';
    Chart.defaults.color = '#343333';
    ['vibeChart','categoryChart'].forEach(id => Chart.getChart(id)?.destroy());
    const points = spots.map(s => ({x: s.chaosScore, y: s.costScore, r: s.mustDo ? 10 : 7, spot: s}));
    const axis = text => ({min: -1, max: 11, title: { display: true, text }, ticks: { stepSize: 1, callback: v => v >= 0 && v <= 10 ? v : '' }});
    new Chart(byId('vibeChart'), {
        type: 'bubble',
        data: {datasets: [{
            data: points, backgroundColor: spots.map(s => categoryColors[s.category].hex),
            borderColor: '#1a1918', borderWidth: 1.5
        }]},
        options: {
            maintainAspectRatio: false,
            scales: { x: axis(tr('Ambiente · de tranquilo a animado', 'Atmosphere · quiet to lively')), y: axis(tr('Precio · de gratis a caro', 'Price · free to expensive')) },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.raw.spot.name } } },
            onClick: (_, hits) => { if (hits.length) openModal(points[hits[0].index].spot.id); }
        }
    });
    const keys = Object.keys(categoryColors);
    new Chart(byId('categoryChart'), {
        type: 'doughnut',
        data: {labels: keys.map(key => categoryColors[key][currentLang]), datasets: [{
            data: keys.map(key => spots.filter(s => s.category === key).length),
            backgroundColor: keys.map(key => categoryColors[key].hex), borderColor: '#1a1918', borderWidth: 2
        }]},
        options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
    });
}

byId('spot-dialog').addEventListener('click', e => {
    if (e.target === byId('spot-dialog')) e.target.close();
});
byId('spot-dialog').addEventListener('close', () => {
    if (!byId('spot-dialog').open && location.hash.startsWith('#lugar-')) {
        history.replaceState(null, '', '#explorer');
    }
});
byId('spot-dialog').addEventListener('keydown', e => {
    if (gallery.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) changePhoto(e.key === 'ArrowLeft' ? -1 : 1);
});
byId('language').onchange = e => {
    currentLang = e.target.value;
    writeSetting('language', currentLang);
    translate();
};
byId('filter-container').onclick = e => {
    const btn = e.target.closest('[data-filter]');
    if (btn) setFilter(btn.dataset.filter);
};
byId('search-input').oninput = renderCards;
smallScreen.addEventListener('change', updateSearchLabel);
byId('regions').onclick = e => {
    const button = e.target.closest('[data-region]');
    if (!button) return;
    region = button.dataset.region;
    byId('regions').querySelectorAll('button').forEach(btn => btn.setAttribute('aria-pressed', btn === button));
    renderFood();
};
byId('heat').onchange = renderFood;
byId('random').onclick = () => openModal(spots[Math.floor(Math.random() * spots.length)].id);
byId('show-route').onclick = () => {
    history.pushState(null, '', '#map-section');
    navigate();
    clearSearch('Saved');
};
document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate();
}));
window.addEventListener('hashchange', navigate);

translate();
navigate();
