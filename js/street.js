// Pixel effects use the scene's design coordinates, scaled at the same ratio as the artwork.
(() => {
    const canvas = document.querySelector('.street canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toggle = byId('motion');
    const { width, height } = canvas;
    let paused = motion.matches;
    let inView = false;
    let timer;
    let tick = 0;
    const lamps = [[358,64],[362,60],[368,58],[375,57],[383,56],[392,56],[400,57],[407,59],[414,61]];
    const reflections = [[231,132],[261,122],[288,129],[322,115],[340,121],[461,165],[508,132]];
    const drops = Array.from({ length: 96 }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        speed: 3 + Math.random() * 4
    }));
    const rect = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };

    function sparkle(x, y, size) {
        rect(x - size, y, 2 * size + 1, 1, '#fff9c4');
        rect(x, y - size, 1, 2 * size + 1, '#fff9c4');
    }

    function frame() {
        ctx.clearRect(0,0,width,height);
        tick++;
        // Chaser bulbs around the tuk-tuk canopy, and the occasional glint of chrome.
        lamps.forEach(([x,y], i) => {
            if ((i + Math.floor(tick / 2)) % 4 === 0) sparkle(x, y, 2);
            else rect(x-1,y-1,3,3,'#cf2a0055');
        });
        const phase = tick % 80;
        if (phase < 10) sparkle(402,114, Math.round(5 - Math.abs(phase-5)));
        if (phase > 36 && phase < 46) sparkle(347,114, Math.round(5 - Math.abs(phase-41)));

        // Separate neon circuits, each with its own rhythm.
        if (tick % 72 < 9) rect(336,27,17,51,'#4a0b313d');
        if (tick % 100 > 82) rect(476,0,17,48,'#47032256');
        if (tick % 32 < 14) rect(224,106,13,4,'#ff978b8c');
        [[234,52],[263,57],[280,63],[296,67]].forEach(([x,y],i) => {
            if (Math.sin(tick/7+i)>0) rect(x-1,y-1,3,3,'#fff4a1a3');
        });
        // Rain sliding past the lamps and broken reflections in the puddles.
        for (const drop of drops) {
            drop.x -= 1;
            drop.y += drop.speed;
            if (drop.y > height) { drop.y = -3; drop.x = Math.random()*width; }
            rect(drop.x,drop.y,1,3,drop.x < 190 ? '#aba1ff13' : '#c5cafe41');
            if (drop.speed > 6) rect(drop.x-1,drop.y+3,1,2,'#dbebff31');
        }
        reflections.forEach(([x,y],i) => {
            for (let j = 0; j < 5; j++) {
                const step = (tick + j*13 + i*3) % 52;
                const drift = Math.sin(tick/3 + j * 20) * (2+j);
                rect(x+drift-4, y+step, 4+j, 1, i%2 ? '#fff99290' : '#ff7d9c80');
            }
        });
        // Rising puffs above the street vendor's wok.
        for (let i = 0; i < 8; i++) {
            const life = (tick + i * 4) % 32;
            const x = 493 + Math.sin((life+i*5)*.25)*2 + life*.21;
            rect(x,95-life*.75,3+i%4,3,`rgba(255,232,210,${.4-life*.012})`);
        }
    }

    function refresh() {
        clearInterval(timer);
        if (!paused && inView && !document.hidden) timer = setInterval(frame, 1000 / 12);
        toggle.hidden = false;
        toggle.innerHTML = icon(paused ? 'play' : 'pause');
        toggle.title = paused ? tr('Animar la calle','Animate the street') : tr('Pausar animación','Pause animation');
        toggle.setAttribute('aria-label', toggle.title);
    }

    toggle.onclick = () => { paused = !paused; refresh(); };
    motion.addEventListener('change', () => {
        paused = motion.matches;
        if (paused) ctx.clearRect(0,0,width,height);
        refresh();
    });
    document.addEventListener('visibilitychange', refresh);
    byId('language').addEventListener('change', refresh);
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; refresh(); }).observe(canvas);
})();
