// The four navigation links and the map share this set of outline icons.
const paths = {
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-2.75 6.25-6.25 2.75 2.75-6.25z"/>',
    bowl: '<path d="M2 11h20c-.8 5.7-4.7 9-10 9S2.8 16.7 2 11ZM8 21h8M9 11l8-9m-4 9 8-8M4 11V8a3 3 0 0 1 6 0v1M7 11V8"/>',
    bulb: '<path d="M9 17v-1.5c0-2-4-3.4-4-7a7 7 0 1 1 14 0c0 3.6-4 5-4 7V17ZM10 21h4M12 17v-6m-2-2 2 2 2-2"/>',
    chart: '<rect x="3" y="12" width="4" height="9" rx=".5"/><rect x="10" y="3" width="4" height="18" rx=".5"/><rect x="17" y="8" width="4" height="13" rx=".5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    map: '<path d="m2 5 6.8-3 6.5 3L22 2v17l-6.7 3-6.5-3L2 22zM8.8 2v17m6.5-14v17"/>',
    dice: '<g transform="rotate(14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M7.7 7.7h.1M16.3 7.7h.1M12 12h.1m4.2 4.3h.1M7.7 16.3h.1"/></g>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    locate: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.25"/><rect x="14" y="3" width="7" height="7" rx="1.25"/><rect x="3" y="14" width="7" height="7" rx="1.25"/><rect x="14" y="14" width="7" height="7" rx="1.25"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.5 16.5 5 5"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
    heart: '<path d="M20.6 5.4a5.6 5.6 0 0 0-8 0l-.6.7-.6-.7a5.6 5.6 0 1 0-8 8L12 22l8.6-8.6a5.6 5.6 0 0 0 0-8Z"/>',
    heartPixel: '<path stroke-width="1.6" stroke-linejoin="miter" fill="#ff5138" d="M2 7h2V4h6v2h4V4h6v3h2v6h-2v2h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-2H2z"/><path d="M6 9V7h2" stroke="#fff" stroke-width="1.5" stroke-linecap="butt"/>',
    pause: '<path d="M9 6v12m6-12v12" stroke-width="3.5"/>',
    play: '<path fill="currentColor" d="M7 5v14l12-7z"/>',
    tree: '<path d="m12 2 6 8h-3l5 8H4l5-8H6zM12 18v4"/>',
    leaf: '<path d="M21 3C18 5 6 2 4 12c-1.5 6 4 10 10 8 6-2 7-10 7-17ZM3 22l12-12"/>',
    moon: '<path d="M20.8 14a9.2 9.2 0 0 1-11-11.1 9.3 9.3 0 1 0 11 11.1ZM17 3v6m-3-3h6"/>',
    temple: '<path d="M12 2v3M5 10l7-5 7 5H5Zm2 0v3l-4 3h18l-4-3v-3M5 16v5m14-5v5M2 21h20m-12-5v5m4-5v5"/>',
    buildings: '<path d="M2 21h20M4 21V8h6v13m0 0V3h9v18M14 7h1m-1 4h1m-1 4h1M7 12v1m0 3v1"/>',
    chili: '<path d="M16 7c-5 0-4 11-14 13 12 3 21-8 17-12-1-1-2-1-3-1ZM17 7q0-5 5-5M13 10l6 3"/>',
    bolt: '<path d="M14 2 3 14h8l-1 8 11-13h-8z"/>',
    arrow: '<path d="M5 19 19 5M7 5h12v12"/>'
};

function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]}</svg>`;
}

document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
