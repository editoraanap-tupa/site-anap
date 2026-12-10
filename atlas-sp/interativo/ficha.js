/* Atlas Interativo de São Paulo — Instituto ANAP
   Ficha do município: uma página A4 (retrato) com cabeçalho, quatro mapas de localização encadeados
   (Brasil → Estado → Município → Núcleo urbano), tabelas por tema com valor e posição entre os 645 municípios,
   fontes e créditos. A mesma rotina desenha a prévia na tela e os arquivos PNG/PDF a 300 dpi (2480 × 3508 px).
   Carregada sob demanda por atlas.js (página #ficha ou #ficha-<código IBGE>). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  let A, NF, esc, IND, MUN, MUNI;
  const LW = 794, LH = 1123; // A4 em px CSS (96 dpi); exportação ×3,1234 = 2480 × 3508 px (300 dpi)
  const PX300 = 2480;
  const M = 30; // margem
  const C = { navy: '#0d2b3e', gold: '#a8781c', gold2: '#f2c766', g: '#17603f', ink: '#14231b', mut: '#56645d', red: '#c62828', mun: '#f5b521', urb: '#e8554e', viz: '#e9edf0', vizL: '#b3bec6', est: '#dde2e6', mar: '#e6eef3', spF: '#fbf0cc', spL: '#d9c68c', nuc: '#fff3c9', tr: '#d7301f' };
  const FB = 'Inter,"Segoe UI",system-ui,sans-serif', FS = '"Source Serif 4",Georgia,serif', FM = '"IBM Plex Mono",ui-monospace,Consolas,monospace';
  // temas da ficha (indicadores ausentes do catálogo são ignorados; "area" é a área territorial)
  const TEMAS = [
    { t: 'População e território', ids: ['pop', 'dens', 'area', 'var', 'purb', 'mor', 'ido', 'ppa', 'regic'] },
    { t: 'Saneamento e serviços', ids: ['agu', 'esg', 'ade', 'lix', 'iqr', 'rsupc', 'sies1', 'sies7'] },
    { t: 'Renda e educação', ids: ['rme', 'rmd', 'alf', 'idai', 'idaf', 'idem', 'des'] },
    { t: 'Saúde', ids: ['saubs', 'saleit', 'dub', 'dho', 'sadrsai', 'saresp', 'sadeng'] },
    { t: 'Ambiente', ids: ['amveg', 'amvvar', 'amfoc', 'cveg', 'uvilha', 'acg10'] },
    { t: 'Clima e riscos', ids: ['rsPesP', 'dsT', 'dsInu', 'dsObt', 's2rec', 'seegPc'] },
    { t: 'Economia e mobilidade', ids: ['ecpib', 'ecpc', 'ecagr', 'ecind', 'mbtmed', 'mbcol'] },
    { t: 'Entorno urbano', ids: ['pav', 'cal', 'ilu', 'arb'] },
    { t: 'Gestão ambiental municipal', ids: ['va', 'igam', 'mg_cma', 'mg_fma', 'mg_clima'] },
    { t: 'Síntese', ids: ['ivsa'] }
  ];
  const UF_ROT = { RN: [-34.6, -5.0], PB: [-34.2, -7.0], PE: [-34.3, -8.7], AL: [-34.9, -10.0], SE: [-36.2, -11.5], ES: [-39.2, -20.3], RJ: [-42.0, -23.6], DF: null, SC: [-48.5, -27.5] };
  const est = { cod: null, tok: 0, dados: null, ordem: [] };
  let logo = null, RK = {};

  // ---------------------------------------------------------------- valores e posição no estado
  const num = (v) => typeof v === 'number' && isFinite(v);
  function valor(m, id) { if (id === 'area') return m.d.a; const v = A.valMun(m, id); return v === 'X' ? null : v; }
  function posicao(id, v) {
    if (!num(v) || (IND[id] && IND[id].vrot)) return null;
    let vals = RK[id]; if (!vals) { vals = MUN.map((m) => valor(m, id)).filter(num); RK[id] = vals; }
    const i = IND[id]; const sent = i ? i.sentido : 'neutro'; const menor = sent === 'pior_maior';
    let melhores = 0; for (const x of vals) if (menor ? x < v : x > v) melhores++;
    return { pos: melhores + 1, n: vals.length, dir: sent === 'melhor_maior' || sent === 'pior_maior' };
  }
  const indDe = (id) => id === 'area' ? { id: 'area', nome: 'Área territorial', unidade: 'km²', casas: 1, sentido: 'neutro', fonte: 'IBGE, Áreas territoriais 2022', ano: '2022' } : IND[id];
  function nomeF(i) { if (i.id === 'area') return 'Área territorial'; let n = A.nomeCurto(i); if (i.ano && !/2022/.test(i.ano) && !/\d{4}/.test(n)) n = /\)$/.test(n) ? n.replace(/\)$/, `, ${i.ano})`) : n + ` (${i.ano})`; return n; }
  function valorTxt(i, v) {
    if (v == null || v === '') return '—';
    if (i.vrot && num(v) && i.vrot[String(v)] != null) return i.vrot[String(v)];
    if (!num(v)) { if (i.id === 'regic') { const c = (i.classes || []).find((x) => x[0] === v); return c ? (c[1].charAt(0) + c[1].slice(1).toLowerCase()).replace(/ ([abc])$/, (x, l) => ' ' + l.toUpperCase()) : String(v); } return String(v); }
    const u = String(i.unidade || ''); const c = i.casas != null ? i.casas : 1;
    if (i.id === 'ecpib') return v >= 1e6 ? 'R$ ' + NF(v / 1e6, 2) + ' bi' : 'R$ ' + NF(v / 1e3, 1) + ' mi';
    if (u.startsWith('%') || /^sim\/não/.test(u)) return NF(v, c) + '%';
    if (u.startsWith('R$')) return 'R$ ' + NF(v, 0);
    if (u === 'hab.') return NF(v, 0);
    if (u === 'km²') return NF(v, 1) + ' km²';
    if (/^km/.test(u)) return NF(v, 2) + ' km';
    if (/^por 10 mil/.test(u)) return NF(v, 1) + ' por 10 mil';
    if (/^por 100 mil/.test(u)) return NF(v, 0) + ' por 100 mil';
    if (/^(unid\.|leitos)/.test(u)) return NF(v, 2);
    if (u === 'minutos') return NF(v, 1) + ' min';
    if (/focos/.test(u)) return NF(v, 2) + ' /100 km²';
    if (/^índice/.test(u)) return NF(v, c);
    if (u === 'pessoas') return NF(v, 2);
    return NF(v, c) + (u ? ' ' + u.replace(/\s*\(.*\)$/, '') : '');
  }
  function linhasTema(m) {
    return TEMAS.map((t) => ({ t: t.t, linhas: t.ids.map(indDe).filter(Boolean).map((i) => { const v = valor(m, i.id); return { i, nome: nomeF(i), v, txt: valorTxt(i, v), pos: i.id === 'regic' ? null : posicao(i.id, v) }; }) })).filter((t) => t.linhas.length);
  }
  function fonteCurta(i) { let f = String(i.fonte || '').split(/\s*[(;]/)[0].replace(/[,\s]+$/, ''); const a = String(i.ano || ''); if (a && !f.includes(a.slice(0, 4))) f += ', ' + a; return f; }

  // ---------------------------------------------------------------- núcleo urbano principal (setores urbanos da sede)
  function nucleo(m, pk) {
    const urb = pk.feats.filter((f) => f.p.s === 'U'); if (!urb.length) return null;
    const dist = pk.meta.distritos || []; const sede = dist.find((d) => A.norm(d.nm_dist) === A.norm(m.n));
    // sede = distrito com o nome do município; sem ele (ex.: capital, dividida em muitos distritos), todos os setores urbanos
    let base = sede ? urb.filter((f) => String(f.p.di) === String(sede.di)) : [];
    if (!base.length) base = urb;
    // descarta setores urbanos isolados longe do núcleo (distância ponderada pela população)
    const cen = (f) => [(f.bb[0] + f.bb[2]) / 2, (f.bb[1] + f.bb[3]) / 2]; const k = Math.cos(m.cx[1] * Math.PI / 180);
    let sw = 0, sx = 0, sy = 0; base.forEach((f) => { const w = (f.p.p || 0) + 1, c = cen(f); sw += w; sx += c[0] * w; sy += c[1] * w; }); const c0 = [sx / sw, sy / sw];
    const dd = base.map((f) => { const c = cen(f); return { f, d: Math.hypot((c[0] - c0[0]) * k, c[1] - c0[1]), w: (f.p.p || 0) + 1 }; }).sort((a, b) => a.d - b.d);
    let acc = 0, r90 = dd[dd.length - 1].d; for (const x of dd) { acc += x.w; if (acc >= 0.9 * sw) { r90 = x.d; break; } }
    const lim = r90 * 2.4 + 0.006; const ok = dd.filter((x) => x.d <= lim).map((x) => x.f);
    let bb = ok.reduce((b, f) => [Math.min(b[0], f.bb[0]), Math.min(b[1], f.bb[1]), Math.max(b[2], f.bb[2]), Math.max(b[3], f.bb[3])], [Infinity, Infinity, -Infinity, -Infinity]);
    // tamanho mínimo de ~1,5 km para núcleos muito pequenos
    const mn = 0.007; if (bb[2] - bb[0] < mn * 2) { const cx = (bb[0] + bb[2]) / 2; bb[0] = cx - mn; bb[2] = cx + mn; } if (bb[3] - bb[1] < mn * 2) { const cy = (bb[1] + bb[3]) / 2; bb[1] = cy - mn; bb[3] = cy + mn; }
    return { bb, c: c0, urb, nome: sede ? sede.nm_dist : m.n };
  }

  // ---------------------------------------------------------------- geometria dos painéis
  function vista(bb, w, h, folga) { const k = Math.cos((bb[1] + bb[3]) / 2 * Math.PI / 180); const s = Math.min(w / ((bb[2] - bb[0]) * k), h / (bb[3] - bb[1])) * folga; return { cx: (bb[0] + bb[2]) / 2, cy: (bb[1] + bb[3]) / 2, s, k }; }
  const proj = (b, v) => (lon, lat) => [b.x + b.w / 2 + (lon - v.cx) * v.k * v.s, b.y + b.h / 2 - (lat - v.cy) * v.s];
  const extensao = (b, v) => [v.cx - b.w / 2 / (v.k * v.s), v.cy - b.h / 2 / v.s, v.cx + b.w / 2 / (v.k * v.s), v.cy + b.h / 2 / v.s];
  const cruza = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
  function caminho(g, pl, P) { for (const p of pl) for (const r of p) { for (let i = 0; i < r.length; i++) { const [x, y] = P(r[i][0], r[i][1]); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); } }
  function preenche(g, lista, P, fill, stroke, lw) { g.beginPath(); for (const pl of lista) caminho(g, pl, P); if (fill) { g.fillStyle = fill; g.fill('evenodd'); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
  function texto(g, t, x, y, font, cor, halo, al) { g.font = font; g.textAlign = al || 'center'; g.textBaseline = 'middle'; if (halo) { g.lineJoin = 'round'; g.strokeStyle = halo; g.lineWidth = 2; g.strokeText(t, x, y); } g.fillStyle = cor; g.fillText(t, x, y); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; }
  function rotulo(m) { return m.lab || m.cx; }
  function coordTxt(v, pos, neg) { const a = Math.abs(v); let d = Math.floor(a + 1e-9), mi = Math.round((a - d) * 60 * 60) / 60; let mm = Math.floor(mi + 1e-9), ss = Math.round((mi - mm) * 60); if (ss === 60) { ss = 0; mm++; } if (mm === 60) { mm = 0; d++; } return `${d}°${mm || ss ? String(mm).padStart(2, '0') + '′' : ''}${ss ? String(ss).padStart(2, '0') + '″' : ''}${Math.abs(v) < 1e-9 ? '' : v < 0 ? neg : pos}`; }
  const PASSOS = [20, 10, 5, 2, 1, 0.5, 0.25, 10 / 60, 5 / 60, 2 / 60, 1 / 60, 30 / 3600, 15 / 3600, 10 / 3600];
  const passo = (span) => { for (const s of PASSOS) if (span / s >= 2.2) return s; return PASSOS[PASSOS.length - 1]; };
  function moldura(g, b, v, titulo) {
    const ext = extensao(b, v); const P = proj(b, v);
    g.save(); g.lineWidth = 0.5; g.strokeStyle = C.mut; g.fillStyle = C.mut; g.font = `500 5.3px ${FM}`;
    // longitudes (embaixo)
    const sx = passo(ext[2] - ext[0]); g.textAlign = 'center';
    for (let x = Math.ceil(ext[0] / sx) * sx; x <= ext[2] + 1e-9; x += sx) { const [px] = P(x, v.cy); if (px < b.x + 6 || px > b.x + b.w - 6) continue; g.beginPath(); g.moveTo(px, b.y + b.h); g.lineTo(px, b.y + b.h + 2.4); g.stroke(); g.fillText(coordTxt(x, 'L', 'O'), px, b.y + b.h + 8.2); }
    // latitudes (à esquerda, giradas)
    const sy = passo(ext[3] - ext[1]);
    for (let y = Math.ceil(ext[1] / sy) * sy; y <= ext[3] + 1e-9; y += sy) { const [, py] = P(v.cx, y); const hw = g.measureText(coordTxt(y, 'N', 'S')).width / 2 + 4; if (py - hw < b.y || py + hw > b.y + b.h) continue; g.beginPath(); g.moveTo(b.x, py); g.lineTo(b.x - 2.4, py); g.stroke(); g.save(); g.translate(b.x - 4.2, py); g.rotate(-Math.PI / 2); g.fillText(coordTxt(y, 'N', 'S'), 0, 0); g.restore(); }
    g.textAlign = 'left'; g.restore();
    // título
    g.font = `700 7.4px ${FB}`; const tw = g.measureText(titulo).width; g.fillStyle = '#fff'; g.fillRect(b.x, b.y, tw + 11, 13); g.strokeStyle = C.navy; g.lineWidth = 0.6; g.strokeRect(b.x, b.y, tw + 11, 13); g.fillStyle = C.navy; g.fillText(titulo, b.x + 5.5, b.y + 9.3);
    // norte
    const nx = b.x + b.w - 11, ny = b.y + 7; texto(g, 'N', nx, ny + 1.5, `800 6.4px ${FB}`, C.navy, 'rgba(255,255,255,.9)');
    g.beginPath(); g.moveTo(nx, ny + 5.5); g.lineTo(nx - 3.4, ny + 16); g.lineTo(nx, ny + 13.3); g.closePath(); g.fillStyle = C.navy; g.fill();
    g.beginPath(); g.moveTo(nx, ny + 5.5); g.lineTo(nx + 3.4, ny + 16); g.lineTo(nx, ny + 13.3); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = C.navy; g.lineWidth = 0.5; g.stroke();
    // escala
    const kmU = 111.32 / v.s; const alvo = b.w * 0.3 * kmU; const p10 = Math.pow(10, Math.floor(Math.log10(alvo))); const km = [1, 2, 5].map((q) => q * p10).filter((q) => q <= alvo).pop() || p10; const L = km / kmU;
    const lab = km >= 1 ? NF(km, 0) + ' km' : NF(km * 1000, 0) + ' m';
    const bx = b.x + b.w - L - 7, by = b.y + b.h - 8; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(bx - 4, by - 10.5, L + 8, 14.5);
    g.fillStyle = C.navy; g.fillRect(bx, by, L / 2, 2.4); g.fillStyle = '#fff'; g.fillRect(bx + L / 2, by, L / 2, 2.4); g.strokeStyle = C.navy; g.lineWidth = 0.5; g.strokeRect(bx, by, L, 2.4);
    g.font = `600 5.6px ${FM}`; g.fillStyle = C.navy; g.textAlign = 'center'; g.fillText(lab, bx + L / 2, by - 2.6); g.textAlign = 'left';
    // borda
    g.strokeStyle = C.navy; g.lineWidth = 0.9; g.strokeRect(b.x, b.y, b.w, b.h);
  }
  function retangulo(g, Pa, ext) { const [x0, y0] = Pa(ext[0], ext[3]), [x1, y1] = Pa(ext[2], ext[1]); const mn = 4; let w = x1 - x0, h = y1 - y0; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; w = Math.max(mn, w); h = Math.max(mn, h); return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; }

  // ---------------------------------------------------------------- folha
  function rotuloEst(u) { if (UF_ROT[u.s] !== undefined) return UF_ROT[u.s]; let best = null; for (const p of u.pl) if (!best || p[0].length > best.length) best = p[0]; let sx = 0, sy = 0; best.forEach((c) => { sx += c[0]; sy += c[1]; }); return [sx / best.length, sy / best.length]; }
  function desenhaFolha(cv, Wpx, D) {
    const F = Wpx / LW; cv.width = Math.round(Wpx); cv.height = Math.round(LH * F); const g = cv.getContext('2d');
    g.setTransform(F, 0, 0, F, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, LW, LH);
    const m = D.m; const pk = D.pk; const nuc = D.nuc;
    // cabeçalho
    g.fillStyle = C.navy; g.fillRect(0, 0, LW, 86); g.fillStyle = C.gold2; g.fillRect(0, 86, LW, 3.2);
    g.font = `600 7.2px ${FM}`; g.fillStyle = C.gold2; g.fillText('INSTITUTO ANAP  ·  ATLAS SOCIOAMBIENTAL  ·  ESTADO DE SÃO PAULO', M, 22);
    const lbW = 164; let fs = 30; g.font = `700 ${fs}px ${FS}`; while (g.measureText(m.n).width > LW - 2 * M - lbW - 20 && fs > 18) { fs -= 1; g.font = `700 ${fs}px ${FS}`; }
    g.fillStyle = '#fff'; g.fillText(m.n, M, 54);
    g.font = `600 11.5px ${FB}`; g.fillStyle = '#fff'; g.fillText('Ficha do município · Atlas Interativo de São Paulo', M, 74);
    // logo
    const lx = LW - M - lbW, ly = 13; g.fillStyle = '#fff'; rr(g, lx, ly, lbW, 60, 4); g.fill();
    if (logo && logo.complete && logo.naturalWidth) { const lh = 50, lw2 = lh * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, lx + 7, ly + 5, lw2, lh); }
    g.fillStyle = C.navy; g.font = `700 10px ${FB}`; g.fillText('Instituto ANAP', lx + 54, ly + 22); g.font = `500 6.6px ${FB}`; g.fillStyle = C.mut; g.fillText('Associação Amigos da Natureza', lx + 54, ly + 33); g.fillText('da Alta Paulista · Tupã (SP)', lx + 54, ly + 42); g.fillStyle = C.g; g.font = `600 6.4px ${FB}`; g.fillText('amigosdanatureza.org', lx + 54, ly + 52);
    // linha de identificação
    const ns = pk ? pk.feats.length : (pk === null && D.carregando ? null : null); const nu = pk ? pk.feats.filter((f) => f.p.s === 'U').length : null;
    const info = [`Código IBGE ${m.c}`, m.d.nm_rgi ? `Região imediata de ${m.d.nm_rgi}` : '', m.d.nm_rgint ? `Região intermediária de ${m.d.nm_rgint}` : '', `${NF(m.d.p, 0)} habitantes (2022)`, `${NF(m.d.a, 1)} km²`, ns ? `${NF(ns, 0)} setores censitários (${NF(nu, 0)} urbanos)` : ''].filter(Boolean).join('  ·  ');
    g.font = `500 8.2px ${FB}`; g.fillStyle = C.mut; g.fillText(info, M, 106);
    // ---------------- painéis de localização
    const py = 118, ph = 196, gap = 15, x0 = M + 10; const pw = (LW - M - x0 - 3 * gap) / 4;
    const B = [0, 1, 2, 3].map((k) => ({ x: x0 + k * (pw + gap), y: py, w: pw, h: ph }));
    const brBB = [-75.5, -34.2, -32.3, 6.0];
    const V = [vista(brBB, pw, ph, 0.98), vista(A.BB_SP, pw, ph, 0.93), vista(m.bb, pw, ph, 0.72), vista(nuc ? nuc.bb : m.bb, pw, ph, nuc ? 0.84 : 0.9)];
    const EXT = B.map((b, k) => extensao(b, V[k]));
    const sp = A.EST.find((u) => u.s === 'SP');
    // 1. Brasil
    { const b = B[0], P = proj(b, V[0]); g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.fillStyle = C.mar; g.fillRect(b.x, b.y, b.w, b.h);
      for (const u of A.EST) preenche(g, [u.pl], P, u.s === 'SP' ? C.red : '#eef0f2', '#b9c2c8', 0.35);
      for (const u of A.EST) { const r = rotuloEst(u); if (!r) continue; const [x, y] = P(r[0], r[1]); texto(g, u.s, x, y, `${u.s === 'SP' ? 800 : 600} ${u.s === 'SP' ? 6.2 : 5.2}px ${FB}`, u.s === 'SP' ? '#fff' : '#6b7780', u.s === 'SP' ? null : 'rgba(255,255,255,.7)'); }
      g.restore(); }
    // 2. Estado de São Paulo
    { const b = B[1], P = proj(b, V[1]); g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.fillStyle = C.mar; g.fillRect(b.x, b.y, b.w, b.h);
      for (const u of A.EST) if (u.s !== 'SP' && cruza(u.bb, EXT[1])) preenche(g, [u.pl], P, C.est, '#fff', 0.6);
      g.beginPath(); for (const x of MUN) caminho(g, x.pl, P); g.fillStyle = C.spF; g.fill(); g.strokeStyle = C.spL; g.lineWidth = 0.22; g.stroke();
      preenche(g, [m.pl], P, C.red, C.red, 0.5);
      if (sp) preenche(g, [sp.pl], P, null, C.navy, 0.7);
      const L = { MS: [-53.1, -20.6], MG: [-46.0, -20.3], PR: [-51.6, -24.1], RJ: [-43.9, -22.5] }; for (const [s, r] of Object.entries(L)) { const [x, y] = P(r[0], r[1]); if (x > b.x + 8 && x < b.x + b.w - 8 && y > b.y + 16 && y < b.y + b.h - 8) texto(g, s, x, y, `600 5.6px ${FB}`, '#7d8a92', null); }
      g.restore(); }
    // 3. Município
    { const b = B[2], P = proj(b, V[2]); const ext = EXT[2]; g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.fillStyle = C.mar; g.fillRect(b.x, b.y, b.w, b.h);
      for (const u of A.EST) if (u.s !== 'SP' && cruza(u.bb, ext)) preenche(g, [u.pl], P, C.est, '#fff', 0.6);
      const viz = MUN.filter((x) => x.c !== m.c && cruza(x.bb, ext)); preenche(g, viz.map((x) => x.pl), P, C.viz, C.vizL, 0.45);
      preenche(g, [m.pl], P, C.mun, null, 0);
      if (pk) { g.beginPath(); for (const f of pk.feats) if (f.p.s === 'U') caminho(g, f.pl, P); g.fillStyle = C.urb; g.fill(); g.strokeStyle = C.urb; g.lineWidth = 0.25; g.stroke(); }
      preenche(g, [m.pl], P, null, C.navy, 0.8);
      if (sp) preenche(g, [sp.pl], P, null, C.navy, 1.1);
      // nomes dos vizinhos
      const oc = []; const livre = (x, y, w, h) => { for (const o of oc) if (x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1]) return false; oc.push([x, y, w, h]); return true; };
      const [mx, my] = P(...rotulo(m)); g.font = `800 7.6px ${FB}`; const mw = g.measureText(m.n).width; livre(mx - mw / 2 - 2, my - 6, mw + 4, 12);
      livre(b.x, b.y, 60, 16); livre(b.x + b.w - 22, b.y, 22, 26); livre(b.x + b.w - 60, b.y + b.h - 20, 60, 20);
      g.font = `500 5.4px ${FB}`;
      // ponto do rótulo: o do município, ou o centro da parte visível no painel
      const ptViz = (x) => { const r0 = rotulo(x); if (r0[0] > ext[0] && r0[0] < ext[2] && r0[1] > ext[1] && r0[1] < ext[3]) return r0; let sx = 0, sy = 0, n = 0; const e2 = [ext[0] + (ext[2] - ext[0]) * 0.08, ext[1] + (ext[3] - ext[1]) * 0.08, ext[2] - (ext[2] - ext[0]) * 0.08, ext[3] - (ext[3] - ext[1]) * 0.08]; for (const pl of x.pl) for (const c of pl[0]) if (c[0] > e2[0] && c[0] < e2[2] && c[1] > e2[1] && c[1] < e2[3]) { sx += c[0]; sy += c[1]; n++; } if (n < 3) return r0; const q = [sx / n, sy / n]; return A.dentro(q[0], q[1], x.pl) ? q : r0; };
      for (const x of viz.sort((a, c) => (c.d.p || 0) - (a.d.p || 0))) { const [lx2, ly2] = P(...ptViz(x)); const w = g.measureText(x.n).width; if (lx2 - w / 2 < b.x + 3 || lx2 + w / 2 > b.x + b.w - 3 || ly2 < b.y + 6 || ly2 > b.y + b.h - 5) continue; if (!livre(lx2 - w / 2 - 1, ly2 - 4, w + 2, 8)) continue; texto(g, x.n, lx2, ly2, `500 5.4px ${FB}`, '#5f6d75', 'rgba(255,255,255,.85)'); }
      texto(g, m.n, Math.max(b.x + mw / 2 + 3, Math.min(b.x + b.w - mw / 2 - 3, mx)), my, `800 7.6px ${FB}`, C.navy, 'rgba(255,255,255,.92)');
      g.restore(); }
    // 4. Núcleo urbano
    { const b = B[3], P = proj(b, V[3]); const ext = EXT[3]; g.save(); g.beginPath(); g.rect(b.x, b.y, b.w, b.h); g.clip(); g.fillStyle = C.mar; g.fillRect(b.x, b.y, b.w, b.h);
      for (const u of A.EST) if (u.s !== 'SP' && cruza(u.bb, ext)) preenche(g, [u.pl], P, C.est, '#fff', 0.6);
      const viz = MUN.filter((x) => x.c !== m.c && cruza(x.bb, ext)); preenche(g, viz.map((x) => x.pl), P, C.viz, C.vizL, 0.5);
      preenche(g, [m.pl], P, C.nuc, null, 0);
      if (pk) { g.beginPath(); for (const f of pk.feats) if (f.p.s === 'U' && cruza(f.bb, ext)) caminho(g, f.pl, P); g.fillStyle = C.urb; g.fill(); g.strokeStyle = C.urb; g.lineWidth = 0.3; g.stroke(); }
      preenche(g, [m.pl], P, null, C.navy, 0.9);
      if (nuc) { const [x, y] = P(nuc.c[0], nuc.c[1]); texto(g, nuc.nome, Math.max(b.x + 30, Math.min(b.x + b.w - 30, x)), Math.max(b.y + 22, Math.min(b.y + b.h - 22, y)), `800 8px ${FB}`, C.navy, 'rgba(255,255,255,.92)'); }
      else { texto(g, D.carregando ? 'Carregando os setores censitários…' : 'Setores censitários indisponíveis', b.x + b.w / 2, b.y + b.h / 2, `600 6.4px ${FB}`, C.mut, '#fff'); }
      g.restore(); }
    // conectores: retângulo da extensão do painel seguinte e linhas tracejadas até ele
    g.save(); g.strokeStyle = C.tr; g.lineWidth = 0.65; g.setLineDash([2.6, 1.8]);
    for (let k = 0; k < 3; k++) { const Pa = proj(B[k], V[k]); const r = retangulo(g, Pa, EXT[k + 1]); const bn = B[k + 1];
      const rc = [Math.max(B[k].x, r[0]), Math.max(B[k].y, r[1]), Math.min(B[k].x + B[k].w, r[2]), Math.min(B[k].y + B[k].h, r[3])];
      g.strokeRect(rc[0], rc[1], rc[2] - rc[0], rc[3] - rc[1]);
      g.beginPath(); g.moveTo(rc[2], rc[1]); g.lineTo(bn.x, bn.y); g.moveTo(rc[2], rc[3]); g.lineTo(bn.x, bn.y + bn.h); g.stroke(); }
    g.restore();
    const tit = ['Brasil', 'Estado de São Paulo', 'Município', 'Núcleo urbano'];
    B.forEach((b, k) => moldura(g, b, V[k], tit[k]));
    // legenda
    let ly2 = py + ph + 22; g.font = `700 8px ${FB}`; g.fillStyle = C.navy; g.fillText('Legenda', B[0].x, ly2);
    const itens = [[C.red, `Estado de São Paulo no Brasil e ${m.n} no estado`], [C.mun, m.n], [C.urb, 'Área urbana: setores urbanos do Censo 2022'], [C.viz, 'Municípios vizinhos', C.vizL], [C.est, 'Demais estados'], ['tr', 'Área do painel seguinte']];
    let lx3 = B[0].x + 42; g.font = `500 6.9px ${FB}`;
    for (const it of itens) { const w = g.measureText(it[1]).width + 24; if (lx3 + w > LW - M) { lx3 = B[0].x + 42; ly2 += 11; }
      if (it[0] === 'tr') { g.save(); g.strokeStyle = C.tr; g.setLineDash([2.4, 1.6]); g.lineWidth = 0.8; g.strokeRect(lx3, ly2 - 6.2, 11, 7); g.restore(); }
      else { g.fillStyle = it[0]; g.fillRect(lx3, ly2 - 6.2, 11, 7); g.strokeStyle = it[2] || 'rgba(0,0,0,.18)'; g.lineWidth = 0.4; g.strokeRect(lx3, ly2 - 6.2, 11, 7); }
      g.fillStyle = C.ink; g.fillText(it[1], lx3 + 15, ly2); lx3 += w; }
    // ---------------- rodapé (medido antes, ancorado acima da faixa inferior)
    const temas = linhasTema(m);
    const partes = [{ t: 'Como ler: ', f: `700 6.6px ${FB}`, c: C.navy }, { t: `valores do município; “Nº/${MUN.length}” é a posição entre os municípios paulistas com dado. Nos indicadores com sentido definido, 1º = melhor situação (maior acesso a serviços, menor vulnerabilidade); nos demais (população, área, economia), 1º = maior valor. Ponto verde: entre os 20% em melhor situação; ponto vermelho: entre os 20% em pior situação.`, f: `400 6.6px ${FB}`, c: C.mut }];
    const fp = [{ t: 'Fontes. ', f: `700 6.4px ${FB}`, c: C.navy }];
    temas.forEach((t) => { const fs2 = [...new Set(t.linhas.map((l) => fonteCurta(l.i)))]; fp.push({ t: t.t + ': ', f: `600 6.4px ${FB}`, c: '#33413a' }, { t: fs2.join('; ') + '. ', f: `400 6.4px ${FB}`, c: C.mut }); });
    fp.push({ t: 'Mapas: ', f: `600 6.4px ${FB}`, c: '#33413a' }, { t: 'IBGE, malha municipal e unidades da federação 2022; setores censitários urbanos do Censo 2022 (situação urbana). Coordenadas geográficas, SIRGAS 2000; escalas aproximadas.', f: `400 6.4px ${FB}`, c: C.mut });
    const cred = [{ t: `Realização: Instituto ANAP. Elaboração: Profa. Dra. Sandra Medina Benini e Prof. Dr. Ricardo Miranda dos Santos. Atlas Interativo de São Paulo, ${A.dataBR}. CC BY 4.0.`, f: `700 7.2px ${FB}`, c: C.navy }];
    // como citar (ABNT NBR 6023:2018), último bloco do rodapé
    const cit = window.ABNT.item({ titulo: 'Ficha do município', lugar: `${m.n} (SP)`, atlas: 'Atlas Interativo de São Paulo', url: window.ABNT.url('atlas-sp/interativo/', '#ficha-' + m.c), data: A.hoje || new Date() }).map((x) => ({ t: x.t, f: `${x.b ? 700 : 400} 6.6px ${FB}`, c: x.b ? C.navy : '#33413a' }));
    A.ultimaCitacao = window.ABNT.texto(cit);
    const rodape = (y, so) => { y = fluxo(g, partes, M, y, LW - 2 * M, 8.7, so) + 2; y = fluxo(g, fp, M, y, LW - 2 * M, 8.4, so) + 3; y = fluxo(g, cred, M, y, LW - 2 * M, 9.2, so) + 1; return fluxo(g, cit, M, y, LW - 2 * M, 8.6, so); };
    const hRod = rodape(0, true) + 11; const fy0 = LH - 16 - 10 - hRod;
    // ---------------- tabelas por tema (duas colunas); altura da linha ajustada para ocupar a página
    const colW = (LW - 2 * M - 26) / 2; const TH = 25, GAP = 13; const ini = ly2 + 24; const disp = fy0 - 12 - ini;
    const reparte = (RH) => { const cy = [ini, ini], ps = []; for (const t of temas) { const k = cy[0] <= cy[1] ? 0 : 1; ps.push([t, k, cy[k]]); cy[k] += TH + t.linhas.length * RH + GAP; } return { ps, cy }; };
    let RH = 16.5, rep2 = reparte(RH); while (RH > 11 && Math.max(...rep2.cy) - GAP - ini > disp) { RH -= 0.25; rep2 = reparte(RH); }
    const fz = Math.min(9.2, 8.3 + (RH - 13.2) * 0.3); const yt = RH * 0.66;
    for (const [t, k, y0] of rep2.ps) {
      const x = M + k * (colW + 26); let y = y0;
      g.font = `700 11.5px ${FS}`; g.fillStyle = C.navy; g.fillText(t.t, x, y + 10); g.fillStyle = C.gold2; g.fillRect(x, y + 15, colW, 1.6); y += TH;
      for (const l of t.linhas) {
        const vx = x + colW - 44; g.font = `600 ${fz}px ${FB}`; const vw = g.measureText(l.txt).width;
        g.font = `400 ${fz}px ${FB}`; let n = l.nome; const nmax = vx - vw - 8 - x; if (g.measureText(n).width > nmax) { while (n.length > 4 && g.measureText(n + '…').width > nmax) n = n.slice(0, -1); n = n.trim() + '…'; }
        g.fillStyle = C.ink; g.fillText(n, x, y + yt);
        g.font = `600 ${fz}px ${FB}`; g.fillStyle = num(l.v) || (l.v && l.i.id === 'regic') ? C.navy : '#97a29c'; g.textAlign = 'right'; g.fillText(l.txt, vx, y + yt);
        if (l.pos) { g.font = `500 6.8px ${FM}`; g.fillStyle = C.mut; g.fillText(`${l.pos.pos}º/${l.pos.n}`, x + colW, y + yt);
          if (l.pos.dir) { const q = (l.pos.pos - 1) / Math.max(1, l.pos.n - 1); const cor = q <= 0.2 ? C.g : q >= 0.8 ? C.red : null; if (cor) { g.fillStyle = cor; g.beginPath(); g.arc(vx + 6.5, y + yt - 2.7, 1.9, 0, 7); g.fill(); } } }
        g.textAlign = 'left'; g.fillStyle = '#e8ece9'; g.fillRect(x, y + RH - 0.6, colW, 0.5); y += RH;
      }
    }
    // ---------------- rodapé
    let fy = fy0; g.fillStyle = C.navy; g.fillRect(M, fy, LW - 2 * M, 0.9); fy = rodape(fy + 11, false);
    // faixa inferior
    g.fillStyle = C.navy; g.fillRect(0, LH - 16, LW, 16); g.fillStyle = C.gold2; g.fillRect(0, LH - 16, LW, 1.4);
    g.font = `500 6.4px ${FB}`; g.fillStyle = '#dbe6e0'; g.fillText('amigosdanatureza.org/atlas-sp/interativo/#ficha-' + m.c, M, LH - 5.5); g.textAlign = 'right'; g.fillText('Instituto ANAP · Atlas Interativo de São Paulo', LW - M, LH - 5.5); g.textAlign = 'left';
    return { fim: fy };
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function fluxo(g, partes, x, y, w, lh, so) {
    let cx = x;
    for (const p of partes) { g.font = p.f; g.fillStyle = p.c; for (const pal of String(p.t).split(/(\s+)/)) { if (!pal) continue; const ww = g.measureText(pal).width; if (/^\s+$/.test(pal)) { if (cx > x) cx += ww; continue; } if (cx + ww > x + w && cx > x) { y += lh; cx = x; } if (!so) g.fillText(pal, cx, y); cx += ww; } }
    return y + lh;
  }

  // ---------------------------------------------------------------- interface
  function render(box, api, cod) {
    A = api; NF = A.NF; esc = A.esc; IND = A.IND; MUN = A.MUN; MUNI = A.MUNI;
    if (!logo) { logo = new Image(); logo.onload = () => redesenha(); logo.src = '../../img/anap/logo-anap-full.jpg'; }
    if (!est.ordem.length) est.ordem = MUN.slice().sort((a, b) => a.n.localeCompare(b.n, 'pt')).map((m) => m.c);
    if (!$('.fm', box)) {
      box.innerHTML = `<div class="fm">
        <div class="fm-cab"><div class="peq fm-ey">Analisar · Ficha do município</div><h2>Ficha do município</h2>
        <p class="peq">Um relatório de uma página com localização, população, saneamento, renda, saúde, ambiente e economia, e a posição do município entre os ${MUN.length} municípios paulistas.</p></div>
        <div class="fm-ctl" role="group" aria-label="Escolha do município e downloads">
          <div class="fm-sel"><button type="button" class="btn fm-pa" id="fmAnt" aria-label="Município anterior (ordem alfabética)" title="Município anterior">‹</button>
          <select class="sel" id="fmSel" aria-label="Município">${est.ordem.map((c) => `<option value="${c}">${esc(MUNI[c].n)}</option>`).join('')}</select>
          <button type="button" class="btn fm-pa" id="fmProx" aria-label="Próximo município (ordem alfabética)" title="Próximo município">›</button></div>
          <input type="search" id="fmBusca" class="fm-busca" list="fmLista" placeholder="Buscar município…" aria-label="Buscar município pelo nome" autocomplete="off"><datalist id="fmLista">${est.ordem.map((c) => `<option value="${esc(MUNI[c].n)}"></option>`).join('')}</datalist>
          <button type="button" class="btn escuro" id="fmPng">Baixar PNG</button><button type="button" class="btn escuro" id="fmPdf">Baixar PDF</button>
          <a class="btn" id="fmMapa" href="#">Abrir no mapa</a><span class="peq fm-st" id="fmSt" aria-live="polite"></span>
        </div>
        <div class="fm-folha"><canvas id="fmCv" role="img"></canvas></div>
        <div class="fm-dados" id="fmDados"></div>
      </div>`;
      $('#fmSel', box).onchange = (e) => mostra(e.target.value);
      $('#fmAnt', box).onclick = () => passoMun(-1); $('#fmProx', box).onclick = () => passoMun(1);
      const bu = $('#fmBusca', box); const acha = () => { const q = A.norm(bu.value); if (!q) return; const ex = MUN.find((m) => A.norm(m.n) === q) || (() => { const l = MUN.filter((m) => A.norm(m.n).startsWith(q)); return l.length === 1 ? l[0] : null; })(); if (ex) { mostra(ex.c); bu.value = ''; bu.blur(); } };
      bu.addEventListener('change', acha); bu.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); acha(); } });
      $('#fmPng', box).onclick = () => baixa('png'); $('#fmPdf', box).onclick = () => baixa('pdf');
      let rt = null; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!$('#pgFicha').hidden) redesenha(); }, 150); });
    }
    mostra(cod);
  }
  function passoMun(d) { const k = est.ordem.indexOf(est.cod); mostra(est.ordem[(k + d + est.ordem.length) % est.ordem.length]); }
  async function mostra(cod) {
    if (!MUNI[cod]) cod = est.ordem[0];
    const tok = ++est.tok; est.cod = cod; const m = MUNI[cod];
    $('#fmSel').value = cod; $('#fmMapa').href = `#painel-tudo&i=pop&m=${cod}`;
    if (location.hash !== '#ficha-' + cod) history.replaceState(null, '', '#ficha-' + cod);
    document.title = `Ficha do município: ${m.n} – Atlas Interativo de São Paulo`;
    est.dados = { m, pk: null, nuc: null, carregando: true }; redesenha(); tabelasHtml();
    $('#fmSt').textContent = 'Carregando os setores censitários…';
    try { const pk = await A.pacoteLeve(cod); if (tok !== est.tok) return; est.dados = { m, pk, nuc: nucleo(m, pk), carregando: false }; $('#fmSt').textContent = ''; }
    catch (e) { if (tok !== est.tok) return; est.dados = { m, pk: null, nuc: null, carregando: false, erro: true }; $('#fmSt').textContent = 'Setores censitários indisponíveis: a ficha segue sem a área urbana.'; }
    redesenha();
  }
  function redesenha() {
    if (!est.dados) return; const cv = $('#fmCv'); if (!cv) return; const w = cv.parentElement.clientWidth || 800; const dpr = Math.min(2.5, devicePixelRatio || 1);
    desenhaFolha(cv, w * dpr, est.dados); cv.style.width = w + 'px'; cv.style.height = (w * LH / LW) + 'px';
    const m = est.dados.m; cv.setAttribute('aria-label', `Ficha do município de ${m.n}: mapas de localização no Brasil, no estado, do município e do núcleo urbano, e tabelas de indicadores com a posição entre os ${MUN.length} municípios. Os mesmos dados estão na tabela abaixo.`);
  }
  function tabelasHtml() {
    const m = est.dados.m; const temas = linhasTema(m);
    $('#fmDados').innerHTML = `<h3>Indicadores de ${esc(m.n)}</h3>` + temas.map((t) => `<table class="fm-tab"><caption>${esc(t.t)}</caption><thead><tr><th scope="col">Indicador</th><th scope="col">Valor</th><th scope="col">Posição</th></tr></thead><tbody>${t.linhas.map((l) => `<tr><th scope="row" title="${esc(l.i.nome + ' — ' + (l.i.fonte || '') + ', ' + (l.i.ano || ''))}">${esc(l.nome)}</th><td>${esc(l.txt)}</td><td>${l.pos ? `${l.pos.pos}º/${l.pos.n}` : '—'}</td></tr>`).join('')}</tbody></table>`).join('');
  }
  async function baixa(tipo) {
    const b = tipo === 'png' ? $('#fmPng') : $('#fmPdf'); b.disabled = true; const st0 = $('#fmSt'); st0.textContent = 'Preparando o arquivo…';
    try {
      // garante setores, fontes e logotipo antes de compor a página em 300 dpi
      if (est.dados.carregando) { try { const pk = await A.pacoteLeve(est.cod); est.dados = { m: est.dados.m, pk, nuc: nucleo(est.dados.m, pk), carregando: false }; } catch (e) { /* segue sem setores */ } }
      await (document.fonts && document.fonts.ready);
      if (logo && !logo.complete) await new Promise((r) => { logo.addEventListener('load', r, { once: true }); logo.addEventListener('error', r, { once: true }); });
      const cv = document.createElement('canvas'); desenhaFolha(cv, PX300, est.dados);
      const m = est.dados.m; const nome = `ficha-municipio_${A.norm(m.n).replace(/[^a-z0-9]+/g, '-')}_${m.c}`;
      if (tipo === 'png') { const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')); A.ultimaFicha = { w: cv.width, h: cv.height, size: blob.size }; window.baixarArquivo(blob, nome + '.png'); }
      else {
        await A.carregaScript(A.VENDOR + 'jspdf.umd.min.js'); const { jsPDF } = window.jspdf; const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
        pdf.setProperties({ title: `Ficha do município: ${m.n} – Atlas Interativo de São Paulo`, author: 'Instituto ANAP; Sandra Medina Benini; Ricardo Miranda dos Santos', subject: 'Ficha do município', creator: 'Atlas Interativo de São Paulo' });
        pdf.addImage(cv.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 210, 297, undefined, 'FAST'); const blob = pdf.output('blob'); A.ultimaFicha = { w: cv.width, h: cv.height, size: blob.size, pdf: true }; window.baixarArquivo(blob, nome + '.pdf');
      }
      st0.textContent = '';
    } catch (e) { console.error(e); st0.textContent = 'Não foi possível gerar o arquivo: ' + e.message; }
    finally { b.disabled = false; }
  }
  window.FICHA_MUN = { render };
})();
