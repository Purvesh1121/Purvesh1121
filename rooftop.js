// Draws the rooftop as one SVG string. Same function runs on the page and in the GitHub Action.
// opts: {minutes: 0-1439 local time, days: [364 daily commit counts, oldest first], place: 'Gujarat'}
function rooftop({minutes, days, lanterns = 1, place = 'Gujarat'}) {
  const W = 1200, H = 480, LEDGE = 408;
  const T = 24, S = [.5, 5, 9.2, 14, 19], END = 23.4, isLate = minutes < 360 || minutes > 1150;
  const CMD = [['whoami', 'the guy on the roof'], ['wake cat', "cat: permission denied. ok fine, he's up"], [isLate ? 'release lanterns' : 'release kites', 'one for everyone who starred this'], ['lights on', 'one window for every day I showed up'], ['why', 'good question. nobody knows.']];
  const pc = t => (Math.max(0, Math.min(T, t)) / T * 100).toFixed(2) + '%';
  const onoff = (name, a, b, d = .35) => `@keyframes ${name}{0%,${pc(a)}{opacity:0}${pc(a + d)},${pc(b)}{opacity:1}${pc(b + .25)},100%{opacity:0}}.${name}{animation:${name} ${T}s linear infinite both}`;
  let css = '';
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + (b - a) * R();
  const f = n => +n.toFixed(1);
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  // sky x4, cloud lit/mid/shade, city far/mid/near, dark window, lit window, rim light
  const NIGHT = '#0A0E33 #1D1C5E #46307F #8A4A92 #A08BD0 #5D4A9C #33296F #433480 #2B2162 #140F38 #2A2358 #FFD27A #FFE2AE';
  const DAWN  = '#2B3A84 #8C62AE #F2939A #FFD6A6 #FFE6D2 #F6AFA6 #AE72AE #B8749F #774C8C #2B1D52 #45326F #FFE08A #FFD0A0';
  const DAY   = '#1F6FD0 #4FA3E8 #97D0F6 #DDF2FC #FFFFFF #E4F0FB #AFCBE8 #A3C4E4 #6C94C4 #27446F #3C5F90 #E9FBFF #FFFFFF';
  const DUSK  = '#141650 #55308E #DB5F88 #FFB67C #FFDCC4 #EE8A9E #9C4F9F #BC5E93 #70408C #251850 #3E2A6C #FFD27A #FFC489';
  const keys = [[0, NIGHT], [310, NIGHT], [385, DAWN], [500, DAY], [980, DAY], [1105, DUSK], [1200, NIGHT], [1440, NIGHT]];
  const k = keys.findIndex(x => x[0] > minutes), [t0, p0] = keys[k - 1], [t1, p1] = keys[k];
  const u = (minutes - t0) / (t1 - t0), P1 = p1.split(' ');
  const [s0, s1, s2, s3, cl, cm, cs, far, mid, near, dark, lit, rim] = p0.split(' ').map((c, i) => mix(c, P1[i], u));
  const night = minutes < 310 || minutes > 1200 ? 1 : minutes < 420 ? (420 - minutes) / 110 : minutes > 1080 ? (minutes - 1080) / 120 : 0;
  const isMoon = minutes < 330 || minutes > 1130;
  const MX = 1010, sunY = minutes < 740 ? 330 - (minutes - 330) / 410 * 240 : 90 + (minutes - 740) / 390 * 240;
  let o = '';
  const c = (x, y, r, fill, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${more}/>`;
  // stars
  if (night > .05) {
    let s = '';
    for (let i = 0; i < 170; i++) { const y = Math.pow(R(), 1.6) * 260; s += c(R() * W, y, [.7, .9, 1.2, 1.7][i % 4], '#FFF4DE', ` opacity="${f(rr(.4, 1) * (1 - y / 330))}"` + (i % 7 ? '' : ` class="tw" style="animation-delay:-${f(R() * 5)}s"`)); }
    o += `<g opacity="${f(night)}">${s}<g class="shoot"><path d="M0 0L-120 40" stroke="url(#sh)" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
  }
  // moon or sun
  if (isMoon) {
    o += c(MX, 178, 330, 'url(#mg)') + c(MX, 178, 124, 'url(#mo)');
    for (const [x, y, r] of [[-52, -46, 26], [-14, -74, 15], [50, -56, 21], [74, -4, 16], [-80, 16, 17], [22, -16, 12], [-34, 34, 13]]) o += c(MX + x, 178 + y, r, '#EFC68C', ' opacity=".4"');
  } else o += c(MX, sunY, 300, 'url(#sg)') + c(MX - 10, sunY, 62 + 62 * Math.min(1, Math.abs(minutes - 740) / 350) ** 3, mix('#FFFFFF', '#FFDf9A'.toUpperCase(), Math.min(1, Math.abs(minutes - 740) / 380)));
  // clouds
  const cloud = (cx, base, w, h, n, sec) => {
    const T = [0, 1, 2, 3].map(() => [rr(-.7, .7), rr(.5, 1), rr(.22, .4)]); let q = [];
    for (let i = 0; i < n; i++) {
      const t = rr(-1, 1), env = Math.max(.24 * (1 - t * t), ...T.map(a => a[1] * Math.exp(-(((t - a[0]) / a[2]) ** 2)))) * (1 - Math.abs(t) ** 6), d = R();
      q.push([cx + t * w / 2, base - env * (1 - d ** 1.6) * h, h * [.08, .11, .15, .19][i % 4] * (.6 + .7 * d)]);
    }
    q = q.filter(a => q.filter(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < (a[2] + b[2]) * .8).length > 5);
    q.sort((a, b) => a[1] + a[2] * .35 - b[1] - b[2] * .35);
    return `<g class="dr" style="animation-duration:${sec}s">${q.map(a => c(a[0], a[1], a[2], 'url(#cl)')).join('')}</g>`;
  };
  o += `<g mask="url(#cf)">${cloud(130, 376, 560, 84, 130, 90)}${cloud(660, 376, 560, 128, 150, 120)}${cloud(1120, 380, 420, 170, 130, 100)}</g>`;
  // far city
  const city = (mn, mx, a, b, col) => { let x = -8, d = ''; while (x < W) { const w = rr(a, b), h = rr(mn, mx); d += `M${f(x)} ${H}V${f(H - h)}H${f(x + w)}V${H}`; if (R() < .3) d += `M${f(x + w * .6)} ${f(H - h)}v-${f(rr(10, 24))}h1.6V${f(H - h)}`; x += w + (R() < .3 ? rr(0, 5) : 0); } return `<path d="${d}" fill="${col}"/>`; };
  o += city(118, 176, 24, 52, far) + city(96, 142, 30, 60, mid);
  // one kite (day) or paper lantern (night) for every "why?" answered; he holds the newest one
  {
    let q = 41; const K = () => (q = (q * 16807) % 2147483647) / 2147483647, spots = [];
    const n = Math.max(1, Math.min(lanterns, 44)), COL = [['#FF5C7A', '#FFD23F'], ['#FF8A2B', '#FFF1C9'], ['#17B890', '#FFF6D6'], ['#7A4DFF', '#FFB3D1'], ['#FF3D6E', '#FFFFFF'], ['#00A6D6', '#FFE066']];
    for (let i = 0; i < n; i++) {
      let best, bd = -1;
      for (let j = 0; j < 40; j++) {
        const x = 715 + K() * 465, y = 26 + K() * 190; if (y > 176 && (x < 760 || (x > 905 && x < 1085))) continue;
        const d = spots.length ? Math.min(...spots.map(a => Math.hypot(a[0] - x, (a[1] - y) * 1.3))) : 99 - Math.abs(x - 840) / 9 - Math.abs(y - 90) / 9;
        if (d > bd) { bd = d; best = [x, y]; }
      }
      spots.push(best);
    }
    let a = ''; const isNight = isLate; css += `@keyframes up{0%,${pc(S[2] + 1)}{opacity:0;transform:translateY(300px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}${pc(S[2] + 1.5)}{opacity:1}${pc(S[2] + 4)},${pc(END - 3.6)}{opacity:1;transform:none}${pc(END - 3)},100%{opacity:0;transform:translateY(-30px)}}.up{animation:up ${T}s linear infinite both}` + onoff('str', S[2] + 4, END - 3.6);
    spots.forEach(([x, y], i) => {
      const z = i === 0 ? 1.5 : [.62, .8, 1, .7][i % 4], [p, q2] = COL[i % 6], tilt = (i * 53 % 40) - 20;
      if (i === 0) a += `<path d="M${f(x)} ${f(y + 14)}Q${f(x + 50)} 270 962 322" fill="none" stroke="#fff" stroke-width="1.3" class="str"/>`;
      a += `<g class="up" style="animation-delay:${(i * .07).toFixed(2)}s"><g transform="translate(${f(x)} ${f(y)}) scale(${z})"><g class="bob" style="animation-delay:-${(i * 1.7 % 6).toFixed(1)}s">` + (isNight
        ? `<circle r="30" fill="url(#lg)"/><path d="M-8 -11Q0 -16 8 -11L10 8Q0 12 -10 8Z" fill="url(#lb)"/><path d="M-6 9.4Q0 11.6 6 9.4" stroke="#8A3A1C" stroke-width="1.6" fill="none"/>`
        : `<g transform="rotate(${tilt})"><path d="M0 -17L15 0L0 19L-15 0Z" fill="${p}"/><path d="M0 -17L15 0L0 19Z" fill="${q2}"/><path d="M0 -17V19M-15 0Q0 -9 15 0" stroke="#2A2050" stroke-width="1" fill="none" opacity=".55"/><path d="M0 19l-5 8h10z" fill="${p}"/></g>`) + '</g></g></g>';
    });
    o += a;
  }
  // near city: 8 buildings, 52 x 7 windows. One window per day, and one letter per building.
  const G = { P: '11110,10001,10001,11110,10000,10000,10000', U: '10001,10001,10001,10001,10001,10001,01110', R: '11110,10001,10001,11110,10100,10010,10001', V: '10001,10001,10001,10001,10001,01010,00100', E: '11111,10000,10000,11110,10000,10000,11111', S: '01111,10000,10000,01110,00001,00001,11110', H: '10001,10001,10001,11111,10001,10001,10001', B: '11110,10001,10001,11110,10001,10001,11110', T: '11111,00100,00100,00100,00100,00100,00100', W: '10001,10001,10001,10101,10101,11011,10001', Y: '10001,10001,01010,00100,00100,00100,00100', '?': '01110,10001,00001,00110,00100,00000,00100', '_': '00000,00000,00000,00000,00000,00000,11111', ' ': '0,0,0,0,0,0,0' };
  const cols = [6, 7, 6, 7, 6, 7, 6, 7], TALL = [22, 58, 10, 40, 70, 18, 52, 84], PX = 13.6, PY = 14.2, WY = 372; let x = 7, d = 0, col = 0, dim = '', gate = '', name = '', why = ''; const lights = [];
  cols.forEach((n, b) => {
    const w = n * PX + 12, y = WY - 16 - TALL[b], off = Math.floor((n - 5) / 2), A = G['PURVESH_'[b]].split(','), B = G['BUT WHY?'[b]].split(',');
    o += `<path d="M${f(x)} ${H}V${f(y)}H${f(x + w)}V${H}Z" fill="${near}"/>` + (b % 3 === 1 ? `<path d="M${f(x + w * .22)} ${f(y)}v-12h${f(w * .26)}v12z" fill="${near}"/>` : `<path d="M${f(x + w * .7)} ${f(y)}v-26h2.4v26z" fill="${near}"/>`);
    if (TALL[b] > 30) for (let yy = y + 12; yy < WY - 14; yy += PY) dim += `M${f(x + 9)} ${f(yy)}h${f(w - 18)}v2h-${f(w - 18)}z`;
    for (let i = 0; i < n; i++, col++) { let g = ''; for (let j = 0; j < 7; j++) {
      const wx = f(x + 8.4 + i * PX), wy = f(WY + j * PY), p = `M${wx} ${wy}h9v10h-9z`, v = days[d++] || 0; dim += p;
      if ((A[j] || '')[i - off] === '1') name += p; if ((B[j] || '')[i - off] === '1') why += p;
      if (v) g += `<path d="${p}" opacity="${v > 4 ? 1 : v > 2 ? .85 : .65}"/>`;
    } if (g) lights.push(`<g class="wv" style="animation-delay:${f(col * .035 * 10) / 10}s">${g}</g>`); }
    x += w + 3;
  });
  css += onoff('nm', S[0] + .9, S[3] + .7) + onoff('wv', S[3] + .8, S[4] + .4, .15) + onoff('wy', S[4] + .8, END);
  o += `<path d="${dim}" fill="${dark}"/><g fill="${lit}"><path class="nm" d="${name}"/>${lights.join('')}<path class="wy" d="${why}" fill="${isLate ? '#FF9CC2' : '#FFFFFF'}"/></g>`;
  // roof
  o += `<path d="M846 ${LEDGE}H${W}V${H}H846Z" fill="url(#rf)"/><path d="M838 ${LEDGE - 8}H${W}v10H838Z" fill="${mix(near, '#5A4590', .35)}"/><path d="M838 ${LEDGE - 8}H${W}" stroke="${rim}" stroke-width="2"/>`;
  // person
  const A1 = 'M-8 -84C-34 -96 -52 -74 -78 -88C-94 -96 -108 -88 -124 -98C-116 -82 -104 -76 -90 -74C-66 -62 -44 -66 -8 -70Z', A2 = 'M-8 -84C-34 -84 -52 -92 -78 -80C-94 -72 -108 -84 -126 -76C-116 -64 -104 -62 -90 -64C-66 -70 -44 -58 -8 -70Z';
  const B1 = 'M-6 -78C-30 -74 -46 -58 -70 -62C-82 -64 -90 -58 -100 -60C-88 -46 -70 -46 -54 -48C-34 -50 -22 -60 -4 -66Z', B2 = 'M-6 -78C-30 -66 -46 -68 -70 -54C-82 -48 -90 -54 -102 -46C-88 -36 -70 -38 -54 -44C-34 -54 -22 -54 -4 -66Z';
  const wave = (a, b, s) => `<animate attributeName="d" dur="${s}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${a};${b};${a}"/>`;
  const hair = 'M-17 -84L-27 -88L-22 -94L-36 -97L-27 -104L-41 -113L-28 -117L-36 -130L-22 -129L-22 -144L-9 -136L-2 -150L7 -137L20 -143L20 -131L31 -128L25 -117L33 -108L25 -103L29 -93L20 -93L17 -83L9 -88L3 -80L-4 -88L-11 -79Z';
  o += `<g transform="translate(1000 ${LEDGE - 5}) scale(1.36)"><path d="${A1}" fill="url(#sc)">${wave(A1, A2, 3.4)}</path><path d="${B1}" fill="#B92E33">${wave(B1, B2, 2.9)}</path>
<path d="M-13 -80C-30 -77 -38 -68 -41 -50C-46 -28 -50 -14 -47 2H47C50 -14 46 -28 41 -50C38 -68 30 -77 13 -80Z" fill="url(#bd)" stroke="${rim}" stroke-width="1.8"/><path d="M-31 -46C-30 -30 -32 -14 -29 2M31 -46C30 -30 32 -14 29 2" stroke="#0D0826" stroke-width="1.6" fill="none"/><path d="M-22 -74C-20 -44 20 -44 22 -74C12 -82 -12 -82 -22 -74Z" fill="#1B1242" stroke="#4A3486" stroke-width="1.6"/><path d="M-20 -80C-14 -68 14 -68 20 -80C18 -92 -18 -92 -20 -80Z" fill="#EE5236"/>
<g transform="translate(0 -84) scale(1.22 1.16) translate(0 84)"><path d="${hair}" fill="#1C1342" stroke="${rim}" stroke-width="1.7" stroke-linejoin="round"/></g><path d="M-28.5 -119A29 29 0 0 1 28.5 -119" fill="none" stroke="#F4F0FF" stroke-width="4.5"/>${[-1, 1].map(s => `<ellipse cx="${s * 29}" cy="-108" rx="6.6" ry="12" fill="#F4F0FF"/><ellipse cx="${s * 29}" cy="-108" rx="3.9" ry="7" fill="#FFB224"/>`).join('')}</g>`;
  // cat
css += onoff('cw', S[1] + 1, END, .12) + `@keyframes cs{0%,${pc(S[1] + 1)}{opacity:1}${pc(S[1] + 1.12)},${pc(END)}{opacity:0}${pc(END + .25)},100%{opacity:1}}.cs{animation:cs ${T}s linear infinite}`;
  o += `<g transform="translate(1122 ${LEDGE - 7}) scale(1.16)"><g class="cw"><path class="tail" d="M14 -3C34 -1 40 -14 34 -25C30 -33 38 -40 44 -35" fill="none" stroke="#1C1342" stroke-width="6" stroke-linecap="round"/><path d="M-17 0C-23 -20 -14 -34 -9 -40C-15 -46 -15 -54 -13 -66L-5 -58C-2 -59 2 -59 5 -58L13 -66C15 -54 15 -46 9 -40C14 -34 23 -20 17 0Z" fill="#1C1342" stroke="${rim}" stroke-width="1.6"/></g><g class="cs"><path d="M-34 0C-42 -22 -14 -33 8 -30C32 -27 42 -12 34 0Z" fill="#1C1342" stroke="${rim}" stroke-width="1.6"/><path d="M-40 -1C-46 -12 -42 -20 -38 -30L-30 -22C-27 -23 -24 -23 -21 -22L-13 -29C-10 -18 -9 -8 -16 -1Z" fill="#1C1342" stroke="${rim}" stroke-width="1.6"/><path d="M34 -4C44 -2 40 6 22 1" fill="none" stroke="#1C1342" stroke-width="6" stroke-linecap="round"/><g fill="#fff" font-weight="700"><text class="z" x="-22" y="-40" font-size="15">z</text><text class="z" style="animation-delay:-1.2s" x="-10" y="-54" font-size="20">z</text><text class="z" style="animation-delay:-2.4s" x="4" y="-72" font-size="26">z</text></g></g></g>`;
  // terminal
  const FS = 42, CW = FS * .6, TX = 72, BX = TX + CW * 2, CY = 134;
  let k1 = ''; const cmds = CMD.map(([c, out], i) => {
    const a = S[i], b = i < 4 ? S[i + 1] - .1 : END;
    for (let n = 0; n <= c.length; n++) k1 += `${pc(a + n * .065)}{transform:translateX(${f(n * CW)}px)}`;
    k1 += `${pc(b)}{transform:none}`;
    css += onoff('c' + i, a - .02, b, .01) + onoff('r' + i, a + .95, b, .12);
    return [`<text class="c${i}" x="${BX}" y="${CY}" font-size="${FS}" fill="#fff">${c}</text>`, `<text class="r${i}" x="${TX}" y="176" font-size="21" fill="#FF9CC2">${out}</text>`];
  });
  css += `@keyframes ty{0%{transform:none}${k1}100%{transform:none}}.ty{animation:ty ${T}s step-end infinite}@keyframes bl{50%{opacity:0}}.bl{animation:bl 1s step-end infinite}`;
  o += `<g class="term"><rect x="40" y="34" width="640" height="172" rx="15" fill="#120D30" fill-opacity=".8" stroke="#fff" stroke-opacity=".24"/>${['#FF6B5E', '#FFC24B', '#4FD39A'].map((q, i) => c(65 + i * 21, 58, 6.5, q)).join('')}<text x="360" y="64" font-size="17" text-anchor="middle" fill="#CFC8EC">purvesh@rooftop</text><text x="${TX}" y="${CY}" font-size="${FS}" fill="#FFC24B">$</text><g clip-path="url(#tc)">${cmds.map(a => a[0]).join('')}</g><g class="ty"><rect class="bl" x="${BX + 3}" y="${CY - 34}" width="4.5" height="44" fill="#FFC24B"/></g>${cmds.map(a => a[1]).join('')}</g>`;
  const g = (id, a, more = '') => `<linearGradient id="${id}" ${more || 'x2="0" y2="1"'}>${a.map(([p, q, z = 1]) => `<stop offset="${p}" stop-color="${q}" stop-opacity="${z}"/>`).join('')}</linearGradient>`;
  const rg = (id, a) => `<radialGradient id="${id}">${a.map(([p, q, z]) => `<stop offset="${p}" stop-color="${q}" stop-opacity="${z}"/>`).join('')}</radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="An anime rooftop controlled by a terminal. Commands wake the cat, release lanterns and make the city windows spell PURVESH and BUT WHY?"><style>@font-face{font-family:J;src:url(data:font/woff2;base64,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)}text{font-family:J,ui-monospace,Menlo,Consolas,monospace;font-weight:700}${css}
.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{50%{opacity:.1}}.dr{animation:dr 90s ease-in-out infinite alternate}@keyframes dr{to{transform:translateX(46px)}}.new{animation:nw 2.6s ease-in-out infinite}@keyframes nw{50%{opacity:.35}}
.tail{transform-origin:14px -3px;animation:tl 3.2s ease-in-out infinite}@keyframes tl{50%{transform:rotate(14deg)}}.z{opacity:0;animation:z 3.6s linear infinite}@keyframes z{20%{opacity:.95}100%{opacity:0;transform:translate(8px,-16px)}}
.bob{animation:bob 6s ease-in-out infinite}@keyframes bob{50%{transform:translate(4px,-6px)}}
.shoot{opacity:0;animation:sh 9s linear infinite}@keyframes sh{0%{opacity:0;transform:translate(840px,20px)}2%{opacity:1}9%{opacity:0;transform:translate(560px,113px)}100%{opacity:0;transform:translate(560px,113px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.cs,.wy,.wv,.c1,.c2,.c3,.c4,.r1,.r2,.r3,.r4,.z{opacity:0}.ty{transform:translateX(${6 * CW}px)}}</style><defs><clipPath id="tc"><rect class="ty" x="${BX - 900}" y="${CY - 50}" width="900" height="70"/></clipPath><clipPath id="cp"><rect width="${W}" height="${H}" rx="16"/></clipPath>${g('sk', [[0, s0], [.36, s1], [.68, s2], [.95, s3]])}${rg('sd', [[0, '#0A1040', .42], [.55, '#0A1040', .28], [1, '#0A1040', 0]])}${g('fg', [[0, mid, 0], [1, mid, .75]])}${g('cl', [[0, cl], [.3, cl], [.68, cm], [1, cs]], 'x1=".8" y1="0" x2=".25" y2="1"')}${g('cg', [[0, '#fff'], [.72, '#fff'], [1, '#fff', 0]])}${g('rf', [[0, mix(near, '#000000', .1)], [1, mix(near, '#000000', .5)]])}${g('bd', [[0, '#2D2060'], [1, '#150F36']])}${g('sc', [[0, '#FF7A3D'], [1, '#E8432F']], 'x2="1" y2="0"')}${g('sh', [[0, '#fff', 0], [1, '#fff']], 'x1="0" x2="1" y2="0"')}${g('mo', [[0, '#FFF9E6'], [.6, '#FFE9B8'], [1, '#FFCB92']])}${rg('mg', [[0, '#FFD9A0', .75], [.36, '#FFB98A', .42], [1, '#FF8E8E', 0]])}${rg('lg', [[0, '#FFC766', .75], [.4, '#FF9A3D', .3], [1, '#FF9A3D', 0]])}${g('lb', [[0, '#FFB24D'], [1, '#FFF0B8']])}${rg('sg', [[0, '#FFF3C8', .95], [.24, '#FFE2A0', .55], [1, '#FFD28A', 0]])}<mask id="cf"><rect y="150" width="${W}" height="250" fill="url(#cg)"/></mask></defs><g clip-path="url(#cp)"><rect width="${W}" height="${H}" fill="url(#sk)"/>${o}</g></svg>`;
}
if (typeof module !== 'undefined') module.exports = rooftop;
