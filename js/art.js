/* Art: inline SVG illustrations used instead of photos (CSS-shape alternative).
   Scenes are drawn on a 200 x 150 canvas unless a custom viewBox is listed in VIEWS. */
const Art = (() => {
    let counter = 0;
    const uid = () => 'art' + (++counter);
    const svg = (viewBox, inner, align = 'xMidYMid meet') =>
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="${align}" style="width:100%;height:100%" aria-hidden="true">${inner}</svg>`;
    const shadow = (cx, cy, rx) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${(rx * 0.12).toFixed(1)}" fill="#2A2522" opacity=".13"/>`;
    const hgrad = (id, c1, c2) =>
        `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;

    /* ---- basic pieces ---- */
    const orange = (cx, cy, r, c1 = '#F7842B', leaf = true) => {
        const g = uid(), d = uid(), p = uid();
        return `<defs>
      <radialGradient id="${g}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFC27F"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c1}"/></radialGradient>
      <radialGradient id="${d}" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
      <pattern id="${p}" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#9A3F05" opacity=".25"/></pattern></defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p})"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${d})"/>
      <ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" rx="${r * 0.22}" ry="${r * 0.13}" fill="#fff" opacity=".4" transform="rotate(-30 ${cx - r * 0.35} ${cy - r * 0.4})"/>
      ${leaf ? `<path d="M${cx} ${cy - r} q${r * 0.3} ${-r * 0.35} ${r * 0.55} ${-r * 0.1} q${-r * 0.3} ${r * 0.3} ${-r * 0.55} ${r * 0.1}z" fill="#5E7F3A"/>` : ''}`;
    };

    const slice = (cx, cy, r) => {
        let rays = '';
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            rays += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * (r - 3)}" y2="${cy + Math.sin(a) * (r - 3)}" stroke="#fff" stroke-width="${Math.max(1, r / 18)}"/>`;
        }
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${r - r * 0.1}" fill="#F7842B"/>${rays}<circle cx="${cx}" cy="${cy}" r="${r * 0.1}" fill="#fff"/>`;
    };

    const wedge = (cx, cy, r) =>
        `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}Z" fill="#fff"/><path d="M${cx - r + 3} ${cy} A${r - 3} ${r - 3} 0 0 1 ${cx + r - 3} ${cy}Z" fill="#F7842B"/>` +
        [-60, -30, 0, 30, 60].map((a) => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.sin((a * Math.PI) / 180) * (r - 4)}" y2="${cy - Math.cos((a * Math.PI) / 180) * (r - 4)}" stroke="#fff" stroke-width="1"/>`).join('');

    const sphere = (cx, cy, r, c1 = '#FFFFFF', c2 = '#D9D5CF') => {
        const g = uid();
        return `<defs><radialGradient id="${g}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
    };

    const box = (x, y, w, h, rx, c1, c2) => {
        const g = uid();
        return `<defs>${hgrad(g, c1, c2)}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${g})"/>`;
    };

    // Peach clay uses the CSS variable --finish so the hero finish picker can recolour it
    const peach = (x, y, w, h, rx = 3) => {
        const g = uid();
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" style="fill:var(--finish,#F4B99A)"/>
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".13"/></linearGradient></defs>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${g})"/>`;
    };

    const stems = (x, y) =>
        [[-22, -62, -30], [0, -78, 0], [24, -58, 35]].map(([dx, dy, rot]) =>
            `<path d="M${x} ${y} Q${x + dx * 0.3} ${y + dy * 0.6} ${x + dx} ${y + dy}" stroke="#3F5B2E" stroke-width="1.4" fill="none"/>
       <ellipse cx="${x + dx}" cy="${y + dy - 5}" rx="3.2" ry="8" fill="#5E7F3A" transform="rotate(${rot} ${x + dx} ${y + dy - 5})"/>
       <ellipse cx="${x + dx * 0.6}" cy="${y + dy * 0.6}" rx="3" ry="7" fill="#6F8F46" transform="rotate(${rot + 60} ${x + dx * 0.6} ${y + dy * 0.6})"/>`).join('');

    const wheat = (x, y, h = 70, tilt = 0) => {
        let grains = '';
        for (let i = 0; i < 9; i++) {
            const yy = y - h + i * 5;
            grains += `<ellipse cx="${x - 3}" cy="${yy}" rx="2.2" ry="4" fill="#D9B16C" transform="rotate(-25 ${x - 3} ${yy})"/><ellipse cx="${x + 3}" cy="${yy + 2}" rx="2.2" ry="4" fill="#E8C98A" transform="rotate(25 ${x + 3} ${yy + 2})"/>`;
        }
        return `<g transform="rotate(${tilt} ${x} ${y})"><line x1="${x}" y1="${y}" x2="${x}" y2="${y - h + 40}" stroke="#C9A468" stroke-width="1.2"/>${grains}</g>`;
    };

    const pampas = (x, y) =>
        [[-14, -56, -12], [0, -68, 0], [14, -52, 12]].map(([dx, dy, r]) =>
            `<path d="M${x} ${y} L${x + dx} ${y + dy}" stroke="#C9A468" stroke-width="1.2"/>
       <ellipse cx="${x + dx}" cy="${y + dy - 10}" rx="9" ry="20" fill="#EAD7B3" opacity=".9" transform="rotate(${r} ${x + dx} ${y + dy - 10})"/>
       <ellipse cx="${x + dx}" cy="${y + dy - 10}" rx="4" ry="17" fill="#F6EAD0" opacity=".8" transform="rotate(${r} ${x + dx} ${y + dy - 10})"/>`).join('');

    const bud = (cx, base, color = '#D79C6A') => {
        const g = uid();
        return `<defs><radialGradient id="${g}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${cx}" cy="${base - 32}" rx="17" ry="32" fill="${color}"/>
      <ellipse cx="${cx}" cy="${base - 32}" rx="17" ry="32" fill="url(#${g})"/>
      <rect x="${cx - 5}" y="${base - 70}" width="10" height="9" rx="1.5" fill="#8A4B22"/>`;
    };

    const bowl = (cx, y, w) => {
        const g = uid();
        return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E2DED8"/></linearGradient></defs>
      <path d="M${cx - w / 2} ${y} Q${cx} ${y + w * 0.62} ${cx + w / 2} ${y}Z" fill="url(#${g})"/>`;
    };

    /* ---- product scenes (200 x 150) ---- */
    const scenes = {
        'amber-bud-vase': () => shadow(100, 128, 26) +
            `<path d="M100 58 q-2 -14 6 -24" stroke="#3F5B2E" stroke-width="1.4" fill="none"/><ellipse cx="108" cy="32" rx="3.5" ry="8" fill="#5E7F3A" transform="rotate(30 108 32)"/>` + bud(100, 128),
        'chalk-moon-vase': () => shadow(100, 128, 40) + stems(100, 92) + sphere(100, 98, 30),
        'peach-column-vase': () => shadow(100, 128, 28) + wheat(92, 84, 74, -10) + wheat(100, 84, 84, 0) + wheat(108, 84, 74, 10) + peach(86, 78, 28, 50, 3),
        'citrus-fruit-bowl': () => shadow(100, 128, 56) + orange(80, 88, 13) + orange(120, 88, 13) + orange(100, 82, 14) + bowl(100, 94, 104),
        'morning-cup': () => shadow(100, 128, 48) + `<ellipse cx="92" cy="122" rx="34" ry="4" fill="#EFEBE5"/>` + box(78, 92, 28, 30, 4, '#fff', '#E6E2DC') + wedge(134, 126, 16),
        'trinket-dish': () => shadow(100, 128, 48) + `<ellipse cx="95" cy="118" rx="38" ry="10" fill="#fff"/><ellipse cx="95" cy="116" rx="30" ry="6" fill="#EEEAE5"/>` + orange(95, 108, 9) + slice(150, 110, 17),
        'golden-hour-candle': () => shadow(100, 128, 40) + peach(76, 76, 26, 52, 3) + peach(108, 98, 24, 30, 3) +
            `<line x1="89" y1="76" x2="89" y2="68" stroke="#6B4A2A" stroke-width="1.5"/><line x1="120" y1="98" x2="120" y2="91" stroke="#6B4A2A" stroke-width="1.5"/>` + orange(150, 116, 10),
        'orange-peel-tin': () => shadow(100, 128, 48) + box(66, 104, 54, 24, 4, '#fff', '#E9E4DC') + `<ellipse cx="93" cy="104" rx="27" ry="4" fill="#F4F0E9"/><line x1="93" y1="104" x2="93" y2="97" stroke="#6B4A2A" stroke-width="1.4"/>` + wedge(142, 126, 16),
        'dried-pampas-bundle': () => shadow(100, 128, 30) + pampas(100, 120) + box(88, 104, 24, 24, 3, '#fff', '#E6E2DC'),
        'olive-stem-bunch': () => shadow(100, 128, 30) + stems(100, 104) + sphere(100, 112, 18),
        'dried-citrus-garland': () => shadow(100, 128, 50) + slice(84, 84, 30) + slice(120, 98, 25) + sphere(66, 116, 13),
        'morning-set': () => shadow(100, 128, 60) + box(52, 58, 16, 70, 2, '#F4F2EE', '#E2DED8') +
            `<path d="M60 58 L60 40" stroke="#3F5B2E" stroke-width="1.4"/>` + orange(104, 112, 15) + orange(126, 120, 8) + slice(150, 104, 20)
    };

    /* ---- special scenes with their own canvas size ---- */
    const hero = () =>
        `<rect x="0" y="222" width="520" height="80" fill="#F8F6F4"/>` +
        shadow(160, 252, 84) + `<g transform="translate(160 150) scale(1.25)">${stems(0, 0)}</g>` + sphere(160, 196, 56) +
        `<rect x="330" y="206" width="140" height="9" rx="2" fill="#F5CDB3"/>` +
        wheat(404, 150, 70, -8) + wheat(414, 150, 80, 0) + wheat(424, 150, 70, 8) +
        `<g transform="translate(442 152) scale(.6)">${stems(0, 0)}</g>` + peach(392, 146, 44, 60, 4) +
        shadow(255, 256, 56) + orange(232, 232, 22) + orange(266, 228, 26) +
        peach(402, 224, 30, 32, 4) + wedge(478, 256, 24) + orange(112, 262, 9);

    const slices = () => slice(76, 66, 36) + slice(122, 54, 30) + slice(128, 96, 28) +
        shadow(64, 148, 34) + sphere(62, 130, 20);

    const pick = () =>
        shadow(92, 214, 84) + orange(50, 164, 20) + orange(132, 164, 20) + orange(90, 150, 22) + orange(66, 140, 18) + orange(116, 138, 17) + bowl(92, 168, 150) +
        shadow(190, 214, 16) + orange(190, 196, 15) +
        `<rect x="216" y="150" width="70" height="52" fill="#fff"/>` + wheat(250, 130, 70, 0) + wheat(258, 130, 60, 12) + wheat(242, 130, 60, -12) + bowl(250, 138, 56) +
        `<g transform="translate(290 190) scale(.6)">${stems(0, 0)}</g>` + bowl(290, 196, 56);

    const look = () => box(30, 14, 16, 70, 2, '#F4F2EE', '#DAD6D0') + `<line x1="38" y1="14" x2="38" y2="4" stroke="#3F5B2E" stroke-width="1.4"/>` +
        shadow(110, 86, 30) + orange(108, 70, 14) + orange(130, 78, 8) + slice(172, 62, 22);

    const shopHero = () =>
        shadow(120, 196, 56) + `<g transform="translate(120 112) scale(.9)">${stems(0, 0)}</g>` + sphere(120, 150, 46) +
        shadow(238, 198, 32) + wheat(228, 112, 70, -8) + wheat(238, 112, 80, 0) + wheat(248, 112, 70, 8) + peach(216, 108, 44, 90, 4) +
        shadow(320, 198, 16) + orange(320, 182, 15);

    const plant = () =>
        `<g fill="none" stroke="#F7842B" stroke-width="1.4" stroke-linecap="round"><path d="M40 118 Q44 70 46 20"/>
     <path d="M46 36 q-14 -8 -12 -26 q16 6 12 26z"/><path d="M45 56 q18 -6 28 -22 q-2 20 -28 22z"/>
     <path d="M43 78 q-18 -4 -26 -20 q18 2 26 20z"/><path d="M44 96 q16 -2 26 -16 q-4 16 -26 16z"/></g>`;

    const orangeBig = (c1 = '#F7842B') => shadow(70, 144, 42) + orange(70, 84, 56, c1);

    const sliceIcon = () => slice(50, 50, 46);

    const minis = {
        cup: () => box(12, 8, 20, 24, 3, '#fff', '#DDD9D3'),
        dish: () => shadow(22, 34, 16) + `<path d="M6 22 Q22 42 38 22Z" fill="#fff"/>`,
        candle: () => peach(15, 4, 14, 30, 2),
        tin: () => box(8, 18, 28, 16, 3, '#fff', '#E3DFD8'),
        stem: () => wheat(22, 38, 40, 0),
        slice: () => slice(22, 22, 14)
    };

    const VIEWS = { hero: '0 0 520 300', slices: '0 0 200 160', pick: '0 0 340 230', look: '0 0 200 90', shopHero: '0 0 360 200', plant: '0 0 90 130', orange: '0 0 140 150', sliceIcon: '0 0 100 100' };
    const ALIGN = { hero: 'xMaxYMax slice', shopHero: 'xMaxYMax meet' };
    const specials = { hero, slices, pick, look, shopHero, plant, orange: () => orangeBig(), sliceIcon };

    const render = (name) => {
        const draw = specials[name] || scenes[name];
        if (!draw) return '';
        return svg(VIEWS[name] || '25 0 150 135', draw(), ALIGN[name]);
    };

    return {
        scene: render,
        orangeBig: (color) => svg(VIEWS.orange, orangeBig(color)),
        budSvg: (color) => svg('0 0 60 90', bud(30, 86, color)),
        mini: (type) => svg('0 0 44 44', (minis[type] || minis.cup)()),
        mount: (root = document) => root.querySelectorAll('[data-art]').forEach((el) => { el.innerHTML = render(el.dataset.art); })
    };
})();