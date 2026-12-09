/* Atlas Interativo de São Paulo — páginas "Analisar" (carregadas sob demanda).
   Estrutura de cada página: visão geral com números-chave e ano · mapa específico · gráficos e tabelas com ano no título ·
   recortes por município, região ou RM · nota de metodologia e lacunas. */
(function () {
  'use strict';
  let A, NF, esc, fmtV, IND;
  const isNum = (v) => typeof v === 'number' && isFinite(v);
  const $ = (s, r) => (r || document).querySelector(s);
  let estado = { pg: null, rec: '' };

  // ---------------------------------------------------------------- recortes da página
  function recortes() {
    const out = [{ id: '', n: 'Estado de São Paulo (645 municípios)', m: null }];
    (A.RECORTES || []).filter((r) => /metropolitana|aglomera/i.test(r.tipo)).forEach((r) => out.push({ id: 'r:' + r.id, n: `${r.nome}`, m: r.membros }));
    const g = new Map(); A.MUN.forEach((m) => { const k = m.d.rgint; if (!k) return; let x = g.get(k); if (!x) g.set(k, (x = { n: m.d.nm_rgint, s: new Set() })); x.s.add(m.c); });
    [...g.entries()].sort((a, b) => a[1].n.localeCompare(b[1].n, 'pt')).forEach(([k, x]) => out.push({ id: 'g:' + k, n: `Região intermediária de ${x.n}`, m: x.s }));
    return out;
  }
  function munsRec() { const r = recortes().find((x) => x.id === estado.rec); return r && r.m ? A.MUN.filter((m) => r.m.has(m.c)) : A.MUN; }
  function nomeRec() { const r = recortes().find((x) => x.id === estado.rec); return r && r.m ? r.n : 'Estado de São Paulo'; }
  function emRec() { const n = nomeRec(); return (n.startsWith('Estado') ? 'No ' : /^Região|^Aglomeração/.test(n) ? 'Na ' : 'Em ') + esc(n); }
  const v = (m, id) => { const x = m.d[id]; return isNum(x) ? x : null; };
  const temInd = (id) => !!IND[id];

  // ---------------------------------------------------------------- componentes
  function kpi(rot, val, nota, cor) { return `<div class="an-kpi" style="--c:${cor || '#17603f'}"><div class="rot">${rot}</div><div class="val${String(val).length > 11 ? ' longo' : ''}">${val}</div><div class="nota">${nota || ''}</div></div>`; }
  function kpiInd(id, rows, cor, nota) { const i = IND[id]; if (!i) return ''; return kpi(`${i.nome}, ${i.ano}`, fmtV(i, A.wavg(rows, id)), nota || `média ponderada · ${esc(String(i.fonte || '').split(/[(;]/)[0].replace(/,\s*Agregados.*$/, '').trim())}`, cor); }
  function figura(t, corpo, fonte, id) { return `<figure class="cartao"${id ? ` id="${id}"` : ''}><figcaption>${t}</figcaption><div class="chart">${corpo}</div>${fonte ? `<div class="fig-f">${fonte}</div>` : ''}</figure>`; }

  function barrasH(dados, o = {}) {
    const W = 620, lh = o.lh || 22, pad = 190, H = dados.length * lh + 28; const max = o.max != null ? o.max : Math.max(...dados.map((d) => d.v), 0) || 1; const min = Math.min(0, ...dados.map((d) => d.v));
    const x = (val) => pad + (val - min) / (max - min || 1) * (W - pad - 70);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">`;
    dados.forEach((d, k) => { const y = 8 + k * lh; s += `<text x="${pad - 8}" y="${y + lh * 0.62}" text-anchor="end" font-size="12" fill="#14231b">${esc(d.n.length > 30 ? d.n.slice(0, 29) + '…' : d.n)}</text><rect x="${x(Math.min(0, d.v))}" y="${y + 3}" width="${Math.max(1, Math.abs(x(d.v) - x(0)))}" height="${lh - 7}" rx="2" fill="${d.cor || o.cor || '#17603f'}"/><text x="${x(Math.max(0, d.v)) + 5}" y="${y + lh * 0.62}" font-size="11.5" fill="#33413a" font-family="IBM Plex Mono,monospace">${esc(d.t != null ? d.t : NF(d.v, o.casas != null ? o.casas : 1))}</text>`; });
    if (o.ref != null) { const xr = x(o.ref); s += `<line x1="${xr}" x2="${xr}" y1="4" y2="${H - 18}" stroke="#a8781c" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${xr}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#a8781c">${esc(o.refT || '')}</text>`; }
    return s + '</svg>';
  }
  function colunas(dados, o = {}) {
    const W = 620, H = o.h || 260, pb = 46, pl = 54, pt = 16; const max = Math.max(...dados.map((d) => d.v), 0) * 1.12 || 1; const bw = (W - pl - 10) / dados.length;
    const y = (val) => H - pb - (val / max) * (H - pb - pt);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">`;
    for (let k = 0; k <= 4; k++) { const vv = max * k / 4; s += `<line x1="${pl}" x2="${W - 6}" y1="${y(vv)}" y2="${y(vv)}" stroke="#e3e8e5"/><text x="${pl - 6}" y="${y(vv) + 4}" text-anchor="end" font-size="10.5" fill="#56645d" font-family="IBM Plex Mono,monospace">${NF(vv, o.casasEixo != null ? o.casasEixo : 0)}</text>`; }
    dados.forEach((d, k) => { const x = pl + k * bw + bw * 0.14; s += `<rect x="${x}" y="${y(d.v)}" width="${bw * 0.72}" height="${H - pb - y(d.v)}" rx="2" fill="${d.cor || o.cor || '#17603f'}"/><text x="${x + bw * 0.36}" y="${y(d.v) - 4}" text-anchor="middle" font-size="10.5" fill="#33413a" font-family="IBM Plex Mono,monospace">${esc(d.t != null ? d.t : NF(d.v, o.casas != null ? o.casas : 1))}</text><text x="${x + bw * 0.36}" y="${H - pb + 15}" text-anchor="middle" font-size="11" fill="#14231b">${esc(d.n)}</text>${d.n2 ? `<text x="${x + bw * 0.36}" y="${H - pb + 29}" text-anchor="middle" font-size="10" fill="#56645d">${esc(d.n2)}</text>` : ''}`; });
    if (o.titY) s += `<text x="${pl}" y="11" font-size="10.5" fill="#56645d">${esc(o.titY)}</text>`;
    return s + '</svg>';
  }
  function dispersao(pts, o) {
    const W = 620, H = 360, pl = 56, pb = 44, pt = 14, pr = 14; const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const q = (arr, f) => { const s = arr.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * f))]; };
    const x0 = o.x0 != null ? o.x0 : Math.min(...xs), x1 = o.x1 != null ? o.x1 : q(xs, 0.995), y0 = o.y0 != null ? o.y0 : Math.min(0, ...ys), y1 = o.y1 != null ? o.y1 : q(ys, 0.99) * 1.05;
    const X = (val) => pl + (Math.min(x1, Math.max(x0, val)) - x0) / (x1 - x0 || 1) * (W - pl - pr), Y = (val) => H - pb - (Math.min(y1, Math.max(y0, val)) - y0) / (y1 - y0 || 1) * (H - pb - pt);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">`;
    for (let k = 0; k <= 4; k++) { const vx = x0 + (x1 - x0) * k / 4, vy = y0 + (y1 - y0) * k / 4; s += `<line x1="${X(vx)}" x2="${X(vx)}" y1="${pt}" y2="${H - pb}" stroke="#eef1ef"/><text x="${X(vx)}" y="${H - pb + 15}" text-anchor="middle" font-size="10.5" fill="#56645d" font-family="IBM Plex Mono,monospace">${NF(vx, o.cx || 0)}</text><line x1="${pl}" x2="${W - pr}" y1="${Y(vy)}" y2="${Y(vy)}" stroke="#eef1ef"/><text x="${pl - 6}" y="${Y(vy) + 4}" text-anchor="end" font-size="10.5" fill="#56645d" font-family="IBM Plex Mono,monospace">${NF(vy, o.cy || 0)}</text>`; }
    // tamanho pela população (raiz)
    const pmax = Math.max(...pts.map((p) => p.w || 1));
    pts.slice().sort((a, b) => (b.w || 0) - (a.w || 0)).forEach((p) => { const r = 2 + 12 * Math.sqrt((p.w || 1) / pmax); s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${r.toFixed(1)}" fill="${p.cor || 'rgba(23,96,63,.45)'}" stroke="#fff" stroke-width=".6"><title>${esc(p.n)}: ${NF(p.x, o.cx || 0)} · ${NF(p.y, o.cy || 0)}</title></circle>`; });
    // reta de tendência ponderada
    let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach((p) => { const w = p.w || 1; sw += w; sx += w * p.x; sy += w * p.y; sxx += w * p.x * p.x; sxy += w * p.x * p.y; });
    const b = (sw * sxy - sx * sy) / (sw * sxx - sx * sx), a = (sy - b * sx) / sw; if (isFinite(b)) s += `<line x1="${X(x0)}" y1="${Y(a + b * x0)}" x2="${X(x1)}" y2="${Y(a + b * x1)}" stroke="#a8781c" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    s += `<text x="${(pl + W - pr) / 2}" y="${H - 6}" text-anchor="middle" font-size="11.5" fill="#14231b">${esc(o.tx)}</text><text x="12" y="${(pt + H - pb) / 2}" transform="rotate(-90 12 ${(pt + H - pb) / 2})" text-anchor="middle" font-size="11.5" fill="#14231b">${esc(o.ty)}</text>`;
    return s + '</svg>';
  }
  function tabela(cols, linhas, o = {}) {
    return `<div class="rola" style="max-height:${o.h || 380}px"><table><thead><tr>${cols.map((c) => `<th${c.num ? ' class="num"' : ''}>${c.t}</th>`).join('')}</tr></thead><tbody>${linhas.map((l) => `<tr${l._cls ? ` class="${l._cls}"` : ''}>${cols.map((c, k) => `<td${c.num ? ' class="num"' : ''}>${l[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  // mapa municipal estático (mesma malha do mapa principal)
  function miniMapa(canvas, id, rows, legEl) {
    const i = IND[id]; const dpr = Math.min(2, devicePixelRatio || 1); const r = canvas.getBoundingClientRect(); const W = r.width || 600, H = r.height || 390;
    canvas.width = W * dpr; canvas.height = H * dpr; const c = canvas.getContext('2d');
    const sel = new Set(rows.map((m) => m.c)); const bb = rows.reduce((b, m) => [Math.min(b[0], m.bb[0]), Math.min(b[1], m.bb[1]), Math.max(b[2], m.bb[2]), Math.max(b[3], m.bb[3])], [180, 90, -180, -90]);
    const k = Math.cos(((bb[1] + bb[3]) / 2) * Math.PI / 180); const s = Math.min(W / ((bb[2] - bb[0]) * k), H / (bb[3] - bb[1])) * 0.94; const cx0 = (bb[0] + bb[2]) / 2, cy0 = (bb[1] + bb[3]) / 2;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#dfe8ec'; c.fillRect(0, 0, W, H);
    const T = () => c.setTransform(dpr * k * s, 0, 0, -dpr * s, dpr * (W / 2 + (A.O[0] - cx0) * k * s), dpr * (H / 2 + (cy0 - A.O[1]) * s));
    T(); A.UFS.forEach((u) => { c.fillStyle = '#f4f3ef'; c.fill(u.path); });
    const pal = A.paleta(i); const vals = A.MUN.map((m) => v(m, id)); const q = A.classes(vals, 'qui');
    const cont = [0, 0, 0, 0, 0]; let sd = 0;
    A.MUN.forEach((m, j) => { const x = vals[j]; let cor; if (x == null) { cor = '#cfd5d2'; if (sel.has(m.c)) sd++; } else { let ci = 0; while (ci < q.length && x > q[ci]) ci++; cor = pal[ci]; if (sel.has(m.c)) cont[ci]++; } c.fillStyle = cor; c.globalAlpha = sel.has(m.c) ? 1 : 0.25; c.fill(m.path); });
    c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.4 / s; A.MUN.forEach((m) => c.stroke(m.path));
    if (A.UFS.sp) { c.strokeStyle = '#0d2b3e'; c.lineWidth = 1.2 / s; c.stroke(A.UFS.sp.path); }
    if (sel.size < A.MUN.length) { c.strokeStyle = '#0d2b3e'; c.lineWidth = 1.1 / s; A.MUN.forEach((m) => { if (sel.has(m.c)) c.stroke(m.path); }); }
    // norte e escala simples
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0d2b3e'; c.font = '700 11px Inter,sans-serif'; c.textAlign = 'center'; c.fillText('NG', W - 22, 16); c.beginPath(); c.moveTo(W - 22, 22); c.lineTo(W - 27, 34); c.lineTo(W - 17, 34); c.closePath(); c.fill(); c.fillRect(W - 23, 34, 2, 14);
    const kmPx = 111.32 / s; const alvo = 90 * kmPx; const p10 = Math.pow(10, Math.floor(Math.log10(alvo))); const km = [1, 2, 5].map((x) => x * p10).filter((x) => x <= alvo).pop() || p10; const px = km / kmPx;
    c.fillRect(12, H - 16, px, 3); c.textAlign = 'left'; c.font = '10px IBM Plex Mono,monospace'; c.fillText(NF(km, 0) + ' km (aprox.)', 12, H - 21);
    if (legEl) { const lim = [-Infinity, ...q, Infinity]; legEl.innerHTML = `<div class="leg-t">${esc(A.tituloInd(i))}</div>` + pal.map((cor, j) => (!cont[j] ? '' : `<div class="leg-l"><i style="background:${cor}"></i>${lim[j] === -Infinity ? 'até ' + NF(lim[j + 1], i.casas) : lim[j + 1] === Infinity ? 'acima de ' + NF(lim[j], i.casas) : NF(lim[j], i.casas) + ' a ' + NF(lim[j + 1], i.casas)}<span class="n">${cont[j]}</span></div>`)).join('') + `<div class="leg-l"><i style="background:#cfd5d2"></i>Sem dado<span class="n">${sd}</span></div><p class="peq">Quintis dos 645 municípios. Fonte: ${esc(i.fonte)}, ${esc(i.ano)}.</p>`; }
  }
  function blocoMapa(id, titulo) { const i = IND[id]; if (!i) return ''; return `<figure class="cartao"><figcaption>${titulo || esc(A.tituloInd(i)) + ', por município'}</figcaption><div style="display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:12px;align-items:start"><canvas class="an-mapa" data-mapa="${id}"></canvas><div data-leg="${id}"></div></div><div class="fig-f">Base: IBGE, malha municipal 2022. Coordenadas geográficas, SIRGAS 2000. <a href="#painel-tudo&i=${id}">Abrir no mapa interativo →</a></div></figure>`; }

  function porRegiao(rows, ids) {
    const g = new Map(); rows.forEach((m) => { const k = m.d.nm_rgint || '—'; let x = g.get(k); if (!x) g.set(k, (x = [])); x.push(m); });
    return [...g.entries()].map(([n, ms]) => ({ n, ms, pop: ms.reduce((a, m) => a + (m.d.p || 0), 0), v: Object.fromEntries(ids.map((id) => [id, A.wavg(ms, id)])) })).sort((a, b) => b.pop - a.pop);
  }
  function rank(rows, id, n, asc) { return rows.filter((m) => v(m, id) != null).sort((a, b) => asc ? v(a, id) - v(b, id) : v(b, id) - v(a, id)).slice(0, n); }
  function corSent(id) { const i = IND[id]; return i && i.sentido === 'pior_maior' ? '#c62828' : i && i.sentido === 'melhor_maior' ? '#17603f' : '#2a6aa6'; }

  // ---------------------------------------------------------------- páginas
  const PG = {};
  PG.evolucao = (rows) => {
    const S = A.SERIES; const pop = rows.reduce((a, m) => a + (m.d.p || 0), 0); const p10 = rows.reduce((a, m) => a + (m.d.p10 || 0), 0);
    const perd = rows.filter((m) => m.d.p10 && m.d.p < m.d.p10).length;
    let h = `<div class="an-kpis">${kpi('População residente, 2022', NF(pop, 0), 'IBGE, Censo 2022', '#234a9c')}${p10 ? kpi('Variação 2010–2022', `${pop >= p10 ? '+' : ''}${NF((pop / p10 - 1) * 100, 1)}%`, `${perd} municípios perderam população`, '#234a9c') : kpi('Municípios', NF(rows.length, 0), nomeRec(), '#234a9c')}${kpiInd('ido', rows, '#6a1b9a')}${kpiInd('cri', rows, '#00838f')}${kpiInd('ppa', rows, '#8d6e00')}${kpiInd('mor', rows, '#37474f')}</div>`;
    h += `<div class="an-grade">${blocoMapa(p10 && IND.var ? 'var' : 'ido')}`;
    // série histórica estadual (se houver)
    const serie = serieEstado(S, rows);
    if (serie.length > 1) h += figura(`População residente por censo, ${serie[0].n}–${serie[serie.length - 1].n} (${esc(nomeRec())})`, colunas(serie.map((d) => ({ n: d.n, v: d.v / 1e6, t: NF(d.v / 1e6, 2), cor: d.est ? '#9fb3d9' : '#234a9c' })), { titY: 'milhões de habitantes', casasEixo: 0, cor: '#234a9c' }), 'IBGE, Censos Demográficos 1991, 2000, 2010 (SIDRA 202) e 2022 (SIDRA 4714); estimativas da população 2024 e 2025 (SIDRA 6579), em azul-claro, não são diretamente comparáveis aos censos. Municípios instalados depois de 1991 ou 2000 não têm valor nesses anos.');
    const pir = piramide(S, rows); if (pir) h += pir;
    const cor = somaSerie(S, rows, 'cor'); if (cor && S.cor) { const nomes = { branca: 'Branca', preta: 'Preta', amarela: 'Amarela', parda: 'Parda', indigena: 'Indígena' }; const tot = cor[0]; const d = S.cor.map((k, j) => [k, cor[j]]).filter((x) => nomes[x[0]] && isNum(x[1])).map(([k, val]) => ({ n: nomes[k], v: val / tot * 100, t: NF(val / tot * 100, 1) + '%' })); h += figura(`População por cor ou raça, 2022 (${esc(nomeRec())})`, barrasH(d, { cor: '#6a1b9a', max: 100, aria: 'População por cor ou raça' }), 'IBGE, Censo 2022, SIDRA tabela 9605. Percentual da população residente.'); }
    const top = rank(rows, 'p', 15).map((m) => ({ n: m.n, v: m.d.p / 1000, t: NF(m.d.p, 0) }));
    h += figura(`Municípios mais populosos, 2022 (${esc(nomeRec())})`, barrasH(top, { cor: '#234a9c', aria: 'População dos municípios mais populosos' }), 'IBGE, Censo 2022.');
    const regs = porRegiao(rows, ['ido', 'cri', 'ppa']);
    h += figura(`Estrutura da população por região intermediária, 2022`, tabela([{ t: 'Região intermediária' }, { t: 'População', num: 1 }, { t: '% 60+', num: 1 }, { t: '% 0–9', num: 1 }, { t: '% pretos e pardos', num: 1 }], regs.map((r) => [esc(r.n), NF(r.pop, 0), NF(r.v.ido, 1), NF(r.v.cri, 1), NF(r.v.ppa, 1)])), 'IBGE, Censo 2022. Percentuais: média ponderada pela população dos setores.');
    h += '</div>';
    h += `<div class="nota-met"><b>Metodologia e lacunas.</b> A população de 2022 é a soma dos setores, igual à tabela 4714 do SIDRA (44.411.238 habitantes no estado). A variação entre censos só é calculada por município, porque os setores mudaram entre 2010 e 2022. ${serie.length > 1 ? '' : 'A série histórica 1991–2022 e a pirâmide etária por município entram quando a tabela de séries estiver publicada no atlas. '}Sexo é a variável do Censo e não mede identidade de gênero.</div>`;
    return h;
  };
  // séries por município: S.m[cod].pop alinhada com S.anos_pop; "35" = Estado
  function somaSerie(S, rows, chave) {
    if (!S || !S.m) return null; const todos = rows.length === A.MUN.length;
    if (todos && S.m['35'] && S.m['35'][chave]) return S.m['35'][chave];
    let acc = null; for (const m of rows) { const x = S.m[m.c] && S.m[m.c][chave]; if (!x) continue;
      if (Array.isArray(x)) { acc = acc || x.map(() => null); x.forEach((val, k) => { if (isNum(val)) acc[k] = (acc[k] || 0) + val; }); }
      else { acc = acc || {}; for (const [k, arr] of Object.entries(x)) { acc[k] = acc[k] || arr.map(() => 0); arr.forEach((val, j) => { acc[k][j] += +val || 0; }); } } }
    return acc;
  }
  function serieEstado(S, rows) {
    const x = somaSerie(S, rows, 'pop'); if (!x) return [];
    return (S.anos_pop || []).map((a, k) => ({ n: a.replace(/e$/, ' (est.)'), v: x[k], est: /e$/.test(a) })).filter((d) => isNum(d.v));
  }
  function piramide(S, rows) {
    const P = somaSerie(S, rows, 'piramide'); if (!P || !P.h || !S.faixas) return '';
    const acc = {}; S.faixas.forEach((f, k) => { acc[f] = { h: P.h[k] || 0, m: P.m[k] || 0 }; });
    const fx = Object.keys(acc); if (fx.length < 4) return '';
    const ordem = fx; const tot = ordem.reduce((s, k) => s + acc[k].h + acc[k].m, 0); const max = Math.max(...ordem.map((k) => Math.max(acc[k].h, acc[k].m))) / tot * 100;
    const W = 620, lh = 15, H = ordem.length * lh + 34, mid = W / 2; const sc = (W / 2 - 60) / max;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pirâmide etária">`;
    ordem.slice().reverse().forEach((k, j) => { const y = 6 + j * lh; const ph = acc[k].h / tot * 100, pm = acc[k].m / tot * 100; s += `<rect x="${mid - 24 - ph * sc}" y="${y}" width="${ph * sc}" height="${lh - 3}" fill="#2a6aa6"/><rect x="${mid + 24}" y="${y}" width="${pm * sc}" height="${lh - 3}" fill="#c2410c"/><text x="${mid}" y="${y + lh - 5}" text-anchor="middle" font-size="9.5" fill="#33413a">${esc(k)}</text>`; });
    s += `<text x="${mid - 30}" y="${H - 6}" text-anchor="end" font-size="11" fill="#2a6aa6">Homens (% do total)</text><text x="${mid + 30}" y="${H - 6}" font-size="11" fill="#c2410c">Mulheres (% do total)</text></svg>`;
    return figura(`Pirâmide etária, 2022 (${esc(nomeRec())})`, s, 'IBGE, Censo 2022, SIDRA tabela 9514. Sexo é a variável do Censo e não mede identidade de gênero.');
  }

  PG.sanea = (rows) => {
    let h = `<div class="an-kpis">${kpiInd('agu', rows, '#1f78b4')}${kpiInd('esg', rows, '#1f78b4')}${kpiInd('pre', rows, '#c62828')}${kpiInd('lix', rows, '#2e7d32')}${temInd('sies1') ? kpiInd('sies1', rows, '#0b5394') : ''}${temInd('sies7') ? kpiInd('sies7', rows, '#0b5394') : ''}</div>`;
    const meta = rows.filter((m) => v(m, 'esg') != null && v(m, 'esg') >= 90).length;
    h += `<p>${emRec()}, ${meta} de ${rows.length} municípios têm 90% ou mais dos domicílios ligados à rede de esgoto (Censo 2022), referência da meta de universalização do Marco Legal do Saneamento (Lei 14.026/2020) para 2033.</p>`;
    h += `<div class="an-grade">${blocoMapa('esg')}`;
    const faixas = [[0, 50], [50, 70], [70, 80], [80, 90], [90, 95], [95, 101]]; const dist = faixas.map(([a, b]) => { const ms = rows.filter((m) => v(m, 'esg') != null && v(m, 'esg') >= a && v(m, 'esg') < b); return { n: b > 100 ? '95–100%' : `${a}–${b}%`, v: ms.length, t: String(ms.length), n2: NF(ms.reduce((s, m) => s + (m.d.p || 0), 0) / 1e6, 2) + ' mi hab.' }; });
    h += figura('Municípios por faixa de esgoto na rede, 2022', colunas(dist, { cor: '#1f78b4', casas: 0, titY: 'número de municípios' }), 'IBGE, Censo 2022. Abaixo de cada faixa, a população somada dos municípios.');
    if (temInd('sadrsai')) { const pts = rows.filter((m) => v(m, 'esg') != null && v(m, 'sadrsai') != null).map((m) => ({ x: v(m, 'esg'), y: v(m, 'sadrsai'), w: m.d.p, n: m.n })); h += figura('Esgoto na rede (2022) e internações por DRSAI (média 2023–2025)', dispersao(pts, { tx: 'Esgoto na rede (geral, pluvial ou fossa ligada à rede) (% dos domicílios), 2022', ty: 'Internações DRSAI por 10 mil hab.', aria: 'Dispersão esgoto e DRSAI' }), 'IBGE, Censo 2022; DATASUS, SIH/SUS 2023–2025. Círculos proporcionais à população; reta de tendência ponderada pela população. Correlação não implica causalidade.'); }
    const regs = porRegiao(rows, ['agu', 'esg', 'lix', 'sies1']);
    h += figura('Saneamento por região intermediária, 2022 e 2024', tabela([{ t: 'Região intermediária' }, { t: 'População', num: 1 }, { t: 'Água rede (%) 2022', num: 1 }, { t: 'Esgoto rede (%) 2022', num: 1 }, { t: 'Lixo coletado (%) 2022', num: 1 }, { t: 'Rede de esgoto SINISA (%) 2024', num: 1 }], regs.map((r) => [esc(r.n), NF(r.pop, 0), NF(r.v.agu, 1), NF(r.v.esg, 1), NF(r.v.lix, 1), NF(r.v.sies1, 1)])), 'IBGE, Censo 2022 (média ponderada pelos domicílios); SINISA 2024 (ponderado pela população).');
    const piores = rank(rows, 'esg', 15, true).map((m) => ({ n: m.n, v: v(m, 'esg'), cor: '#c62828' }));
    h += figura(`Menor cobertura de esgoto na rede, 2022 (${esc(nomeRec())})`, barrasH(piores, { max: 100, ref: 90, refT: 'referência de 90%' }), 'IBGE, Censo 2022. Municípios com muitos domicílios rurais tendem a ter fossa séptica, considerada adequada pelo Plansab.');
    h += '</div><div class="nota-met"><b>Metodologia e lacunas.</b> Água, esgoto e lixo são declarações do morador no Censo 2022 (percentual dos domicílios particulares ocupados). O SINISA traz o que os prestadores informam e pode diferir do Censo. A qualidade da água dos rios (IQA, CETESB) e as UGRHI não foram incorporadas porque o portal da CETESB bloqueou o acesso automatizado na data da coleta.</div>';
    return h;
  };

  PG.saude = (rows) => {
    let h = `<div class="an-kpis">${['sadrsai', 'saresp', 'sadeng', 'saubs', 'saleit'].map((id, k) => temInd(id) ? kpiInd(id, rows, ['#c62828', '#8e24aa', '#ef6c00', '#17603f', '#1f78b4'][k]) : '').join('')}${temInd('dub') ? kpiInd('dub', rows, '#37474f', 'média ponderada pela população dos setores (linha reta)') : ''}</div>`;
    h += `<div class="an-grade">${blocoMapa(temInd('sadeng') ? 'sadeng' : 'dub')}${temInd('sadrsai') ? blocoMapa('sadrsai') : ''}`;
    if (temInd('dub')) { const regs = porRegiao(rows, ['dub', 'dho']); h += figura('Distância média à unidade básica de saúde por região intermediária, 2022', barrasH(regs.map((r) => ({ n: r.n, v: r.v.dub, t: NF(r.v.dub, 2) + ' km' })), { cor: '#c62828' }), 'IBGE, CNEFE 2022; distância em linha reta do centro do setor, média ponderada pela população. Não segue o trajeto viário.'); }
    if (temInd('sadeng')) h += figura(`Maior incidência de dengue, média 2023–2025 (${esc(nomeRec())})`, barrasH(rank(rows, 'sadeng', 15).map((m) => ({ n: m.n, v: v(m, 'sadeng'), t: NF(v(m, 'sadeng'), 0) })), { cor: '#ef6c00' }), 'Ministério da Saúde, SINAN; casos prováveis por 100 mil habitantes (população do Censo 2022). 2026 é parcial e não entra na média.');
    if (temInd('saubs')) { const pts = rows.filter((m) => v(m, 'saubs') != null && v(m, 'sadrsai') != null).map((m) => ({ x: v(m, 'saubs'), y: v(m, 'sadrsai'), w: m.d.p, n: m.n })); h += figura('Unidades básicas por 10 mil hab. (out./2026) e internações por DRSAI (2023–2025)', dispersao(pts, { tx: 'Postos, UBS e USF por 10 mil hab., 2026', ty: 'DRSAI por 10 mil hab.', cx: 1, aria: 'Dispersão UBS e DRSAI' }), 'DATASUS, CNES e SIH/SUS. Círculos proporcionais à população.'); }
    h += '</div><div class="nota-met"><b>Metodologia e lacunas.</b> Internações do SUS por município de residência (SIH/SUS), média anual 2023–2025 por 10 mil habitantes (dengue: casos prováveis por 100 mil); só o SUS é coberto, e municípios pequenos encaminham pacientes, o que torna as taxas instáveis. DRSAI segue a classificação da Funasa (2010). As distâncias a serviços foram calculadas com os estabelecimentos do CNEFE identificados pelo nome. A cobertura da Atenção Primária e a mortalidade (SIM) ainda não foram incorporadas.</div>';
    return h;
  };

  PG.amb = (rows) => {
    let h = `<div class="an-kpis">${['amveg', 'amvvar', 'amfoc', 'cveg', 'uvilha', 'mina'].map((id, k) => temInd(id) ? kpiInd(id, rows, ['#2e7d32', '#5d7f2a', '#c62828', '#2e7d32', '#c2410c', '#1f78b4'][k], id === 'mina' ? 'soma dos setores (estimativa)' : undefined) : '').join('')}</div>`;
    h += `<div class="an-grade">${blocoMapa('amveg')}${temInd('uvilha') ? blocoMapa('tst', 'Temperatura da superfície (°C), estiagem de 2026, média dos setores por município') : ''}`;
    const usos = [['amveg', 'Vegetação nativa (Col. 11, 2025)', '#2e7d32'], ['ampas', 'Pastagem', '#e6c86e'], ['amagr', 'Agricultura', '#e78ac3'], ['amsil', 'Silvicultura', '#7a5230'], ['amurb', 'Área urbanizada', '#c62828']].filter((x) => temInd(x[0]));
    if (usos.length > 2) { const regs = porRegiao(rows, usos.map((u) => u[0])); const W = 620, lh = 24, pad = 180, H = regs.length * lh + 50; let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Uso da terra por região">`; regs.forEach((r, k) => { let x = pad; const y = 6 + k * lh; s += `<text x="${pad - 8}" y="${y + 15}" text-anchor="end" font-size="12">${esc(r.n)}</text>`; usos.forEach((u) => { const w2 = (A.wavg(r.ms, u[0], 'area') || 0) / 100 * (W - pad - 10); s += `<rect x="${x}" y="${y + 3}" width="${Math.max(0, w2)}" height="${lh - 8}" fill="${u[2]}"><title>${esc(u[1])}: ${NF(A.wavg(r.ms, u[0], 'area'), 1)}%</title></rect>`; x += w2; }); }); let lx = 10; usos.forEach((u) => { s += `<rect x="${lx}" y="${H - 18}" width="12" height="12" fill="${u[2]}"/><text x="${lx + 16}" y="${H - 8}" font-size="11">${esc(u[1])}</text>`; lx += 30 + u[1].length * 6; }); s += '</svg>'; h += figura('Uso da terra por região intermediária (% da área), 2023–2025', s, 'MapBiomas: vegetação nativa da Coleção 11 (2025); demais classes do mapeamento de 10 m, Coleção 2 beta (2023). As duas fontes têm legendas e resoluções diferentes; a soma não fecha 100%. Média ponderada pela área.'); }
    if (temInd('amvvar')) h += figura(`Maior perda relativa de vegetação nativa, 1985–2025 (${esc(nomeRec())})`, barrasH(rank(rows, 'amvvar', 15, true).map((m) => ({ n: m.n, v: v(m, 'amvvar'), cor: v(m, 'amvvar') < 0 ? '#c62828' : '#2e7d32' }))), 'MapBiomas, Coleção 11. Variação percentual da área de vegetação nativa entre 1985 e 2025.');
    if (temInd('mina')) h += figura(`Moradores em área de suscetibilidade alta a inundação (estimativa), 2022 (${esc(nomeRec())})`, barrasH(rank(rows, 'mina', 15).map((m) => ({ n: m.n, v: v(m, 'mina'), t: NF(v(m, 'mina'), 0) })), { cor: '#1f78b4' }), 'Elaboração própria: HAND sobre o Copernicus GLO-30 e drenagem IBGE BC250, cruzado com a população dos setores (Censo 2022). Estimativa; não substitui mapeamento oficial de risco.');
    h += '</div><div class="nota-met"><b>Metodologia e lacunas.</b> Vegetação nativa e uso da terra: MapBiomas. Temperatura da superfície: Landsat 8/9 (ago.–set./2026), não é a temperatura do ar e varia com a data da cena. Focos de calor: INPE, satélite de referência. Inundação, APP e erosão são estimativas do atlas. Áreas de risco mapeadas pelo SGB/CPRM e pelo Instituto Geológico ainda não foram incorporadas.</div>';
    return h;
  };

  PG.desig = (rows) => {
    const opc = ['esg', 'agu', 'alf', 'dub', 'des', 'oni', 'arb', 'pav', 'cveg', 'uvilha', 'ivse', 'sadrsai'].filter(temInd);
    const ind = estado.desigInd && temInd(estado.desigInd) ? estado.desigInd : opc[0];
    const quint = (chave) => { const ord = rows.filter((m) => v(m, chave) != null && m.d.p).sort((a, b) => v(a, chave) - v(b, chave)); const tot = ord.reduce((s, m) => s + m.d.p, 0); const gr = [[], [], [], [], []]; let acc = 0; ord.forEach((m) => { const k = Math.min(4, Math.floor(acc / tot * 5)); gr[k].push(m); acc += m.d.p; }); return gr; };
    const gR = quint('rme'), gP = quint('ppa'); const i = IND[ind];
    let h = `<div class="an-kpis">${kpiInd('rme', rows, '#8d6e00')}${kpiInd('ppa', rows, '#6a1b9a')}${kpiInd('alf', rows, '#c62828')}${kpiInd('ivse', rows, '#37474f')}</div>`;
    h += `<p><label>Indicador para comparar entre quintis: <select class="sel" id="anDesigInd">${opc.map((id) => `<option value="${id}"${id === ind ? ' selected' : ''}>${esc(IND[id].nome)} (${esc(IND[id].ano)})</option>`).join('')}</select></label></p>`;
    const barQ = (gr, rot) => colunas(gr.map((g, k) => ({ n: `${k + 1}º quintil`, n2: rot[k], v: A.wavg(g, ind) || 0, t: NF(A.wavg(g, ind), i.casas) })), { cor: corSent(ind), casas: i.casas, titY: i.unidade });
    h += '<div class="an-grade">';
    h += figura(`${esc(i.nome)} por quintil de população segundo a renda média do município, ${esc(i.ano)}`, barQ(gR, ['renda mais baixa', '', '', '', 'renda mais alta']), 'Municípios ordenados pela renda média do responsável (Censo 2022) e agrupados em cinco grupos com população igual; valor do grupo por média ponderada.');
    h += figura(`${esc(i.nome)} por quintil de população segundo a proporção de pessoas pretas e pardas, ${esc(i.ano)}`, barQ(gP, ['menor % negra', '', '', '', 'maior % negra']), 'Cor ou raça: IBGE (preta + parda, soma das contagens). Recorte por município: a desigualdade dentro das cidades aparece no mapa por setor.');
    const pts = rows.filter((m) => v(m, 'rme') != null && v(m, ind) != null).map((m) => ({ x: v(m, 'rme'), y: v(m, ind), w: m.d.p, n: m.n }));
    h += figura(`Renda média do responsável (2022) e ${esc(i.nome.toLowerCase())} (${esc(i.ano)})`, dispersao(pts, { tx: 'Renda média do responsável (R$ de jul./2022)', ty: i.nome, cy: i.casas > 1 ? 1 : 0, aria: 'Dispersão renda e indicador' }), 'IBGE, Censo 2022. Círculos proporcionais à população.');
    const razao = (id) => { const g = quint('rme'); const a = A.wavg(g[0], id), b = A.wavg(g[4], id); return [a, b]; };
    const lin = opc.map((id) => { const [a, b] = razao(id); return [esc(IND[id].nome) + ', ' + esc(IND[id].ano), fmtV(IND[id], a), fmtV(IND[id], b), isNum(a) && isNum(b) && a ? NF(b / a, 2) : '—']; });
    h += figura('Quintil de renda mais baixa e mais alta: comparação de indicadores', tabela([{ t: 'Indicador' }, { t: '1º quintil (renda baixa)', num: 1 }, { t: '5º quintil (renda alta)', num: 1 }, { t: 'Razão 5º/1º', num: 1 }], lin), 'Quintis de população segundo a renda média municipal (Censo 2022).');
    h += '</div><div class="nota-met"><b>Metodologia.</b> Os quintis reúnem municípios até somar um quinto da população do recorte, de modo que cada grupo representa o mesmo número de pessoas. Valores de cada grupo: média ponderada (população, domicílios ou moradores do entorno, conforme o indicador). A análise é municipal; a desigualdade intraurbana deve ser lida no mapa por setor censitário.</div>';
    return h;
  };

  PG.ods = (rows) => {
    const est = (id) => A.wavg(rows, id); const pct = (f) => { const ok = rows.filter(f).length; return ok / rows.length * 100; };
    const card = (ods, cor, tit, id, meta, f) => { const i = IND[id]; if (!i) return ''; const p = f ? pct((m) => v(m, id) != null && f(v(m, id))) : null; return `<div class="ods" style="--c:${cor}"><small>ODS ${ods}</small><h4>${esc(tit)}</h4><div class="v">${fmtV(i, est(id))}</div><small>${esc(i.nome)}, ${esc(i.ano)} · média ponderada</small>${p != null ? `<div class="barra-p"><i style="width:${p.toFixed(1)}%"></i></div><small>${NF(p, 0)}% dos municípios ${esc(meta)}</small>` : ''}</div>`; };
    let h = `<p>Indicadores do atlas associados aos Objetivos de Desenvolvimento Sustentável (Agenda 2030), ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}. Os cartões mostram o valor do recorte e a parcela dos municípios que atingem uma referência indicada.</p><div class="ods-grade">`;
    h += card('1 e 10', '#e5243b', 'Renda', 'rme', 'com renda média acima de R$ 2.500', (x) => x > 2500);
    h += card('3', '#4c9f38', 'Saúde e saneamento', 'sadrsai', 'com menos de 3 internações DRSAI por 10 mil hab. ao ano', (x) => x < 3);
    h += card('3', '#4c9f38', 'Acesso à atenção básica', 'dub', 'com UBS a menos de 1 km, em média', (x) => x < 1);
    h += card('4', '#c5192d', 'Alfabetização', 'alf', 'com analfabetismo abaixo de 3%', (x) => x < 3);
    h += card('6', '#26bde2', 'Água', 'agu', 'com 99% ou mais de água da rede', (x) => x >= 99);
    h += card('6', '#26bde2', 'Esgotamento', 'esg', 'com 90% ou mais de esgoto na rede (meta 2033)', (x) => x >= 90);
    h += card('6', '#26bde2', 'Tratamento de esgoto', 'sies7', 'que tratam 90% ou mais do esgoto coletado', (x) => x >= 90);
    h += card('11', '#fd9d24', 'Vulnerabilidade urbana', 'ivse', 'com IVSA abaixo de 20', (x) => x < 20);
    h += card('11', '#fd9d24', 'Calor urbano', 'uvilha', 'sem ilha de calor média positiva', (x) => x <= 0);
    h += card('11', '#fd9d24', 'Arborização das ruas', 'arb', 'com 80% ou mais de moradores em ruas arborizadas', (x) => x >= 80);
    h += card('13', '#3f7e44', 'Focos de calor', 'amfoc', 'com menos de 1 foco por 100 km² ao ano', (x) => x < 1);
    h += card('15', '#56c02b', 'Vegetação nativa', 'amveg', 'com 20% ou mais de vegetação nativa', (x) => x >= 20);
    h += '</div>';
    const ids = ['agu', 'esg', 'alf', 'ivse', 'amveg', 'dub'].filter(temInd); const regs = porRegiao(rows, ids);
    h += `<div class="an-grade">${figura('Indicadores ODS por região intermediária, 2022 a 2025', tabela([{ t: 'Região intermediária' }, ...ids.map((id) => ({ t: `${esc(IND[id].nome)} (${esc(un(IND[id]))}), ${esc(IND[id].ano)}`, num: 1 }))], regs.map((r) => [esc(r.n), ...ids.map((id) => NF(r.v[id], IND[id].casas))])), 'Fontes: IBGE, Censo 2022 e CNEFE 2022; MapBiomas Coleção 11; elaboração própria (IVSA). Média ponderada.')}</div>`;
    h += '<div class="nota-met"><b>Metodologia.</b> As referências dos cartões são parâmetros de leitura do atlas (por exemplo, a meta de 90% de coleta de esgoto do Marco Legal do Saneamento), não metas oficiais dos ODS para cada município. A correspondência com as metas da Agenda 2030 é aproximada e deve ser lida como apoio ao planejamento.</div>';
    return h;
  };
  const un = (i) => (i.unidade || '').startsWith('%') ? '%' : i.unidade;

  // ---------------------------------------------------------------- render
  function render(id, box, api) {
    A = api; NF = A.NF; esc = A.esc; fmtV = A.fmtV; IND = A.IND;
    if (estado.pg !== id) estado.pg = id;
    const pg = A.ANALISES.find((x) => x.id === id) || A.ANALISES[0];
    const rows = munsRec();
    const recs = recortes();
    let h = `<div class="an-nav" role="navigation" aria-label="Páginas de análise">${A.ANALISES.map((x) => `<button type="button" data-pg="an-${x.id}"${x.id === pg.id ? ' aria-current="page"' : ''}>${esc(x.t)}</button>`).join('')}</div>`;
    h += `<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-end"><div><div class="peq" style="font:600 11px var(--f-m);letter-spacing:.06em;text-transform:uppercase;color:var(--gold)">Analisar · ${esc(nomeRec())}</div><h2>${esc(pg.t)}</h2><p class="peq">${esc(pg.s)}.</p></div><div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap"><label class="campo"><span>Recorte</span><select class="sel" id="anRec">${recs.map((r) => `<option value="${esc(r.id)}"${r.id === estado.rec ? ' selected' : ''}>${esc(r.n)}</option>`).join('')}</select></label><button type="button" class="btn" id="anCsv">CSV da página</button></div></div>`;
    try { h += (PG[pg.id] || PG.sanea)(rows); } catch (e) { console.error(e); h += `<p>Não foi possível montar esta análise (${esc(e.message)}).</p>`; }
    box.innerHTML = h;
    box.querySelectorAll('canvas[data-mapa]').forEach((c) => miniMapa(c, c.dataset.mapa, rows, box.querySelector(`[data-leg="${c.dataset.mapa}"]`)));
    $('#anRec', box).onchange = (e) => { estado.rec = e.target.value; render(pg.id, box, A); };
    const di = $('#anDesigInd', box); if (di) di.onchange = (e) => { estado.desigInd = e.target.value; render(pg.id, box, A); };
    $('#anCsv', box).onclick = () => csvPagina(pg, rows);
  }
  const IDS_PG = { evolucao: ['p', 'p10', 'var', 'cri', 'ido', 'ppa', 'ind', 'mor'], sanea: ['agu', 'agd', 'esg', 'pre', 'lix', 'ban', 'sies1', 'sies7', 'sadrsai'], saude: ['dub', 'dho', 'dsa', 'sadrsai', 'saresp', 'sadeng', 'saubs', 'saleit'], amb: ['amveg', 'amvvar', 'amfoc', 'amurb', 'ampas', 'amagr', 'amsil', 'cveg', 'ndvi', 'tst', 'uvilha', 'app', 'ina', 'mina', 'ero'], desig: ['rme', 'rmd', 'ppa', 'alf', 'esg', 'agu', 'dub', 'des', 'oni', 'arb', 'ivse'], ods: ['rme', 'sadrsai', 'dub', 'alf', 'agu', 'esg', 'sies7', 'ivse', 'uvilha', 'arb', 'amfoc', 'amveg'] };
  function csvPagina(pg, rows) {
    const ids = (IDS_PG[pg.id] || []).filter((id) => IND[id] || id === 'p10');
    const cab = ['cod_ibge', 'municipio', 'regiao_intermediaria', 'populacao_2022', ...ids.filter((id) => id !== 'p').map((id) => IND[id] ? `${IND[id].nome} (${IND[id].unidade}), ${IND[id].ano}` : 'populacao_2010')];
    const ls = rows.map((m) => [m.c, m.n, m.d.nm_rgint || '', m.d.p, ...ids.filter((id) => id !== 'p').map((id) => m.d[id])]);
    A.baixaCSV(cab, ls, `atlas-sp_analisar_${pg.id}${estado.rec ? '_' + estado.rec.replace(/[^a-z0-9]+/gi, '-') : ''}.csv`, A.citaItem(`Análise: ${pg.t}`, nomeRec()));
  }
  window.ANALISAR = { render };
})();
