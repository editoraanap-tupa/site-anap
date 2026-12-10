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
  function kpiInd(id, rows, cor, nota) { const i = IND[id]; if (!i) return ''; const tot = A.MUN && rows.length === A.MUN.length; const E = A.CAT && A.CAT.estado; const of = tot && E && typeof E[id] === 'number'; const soma = i.pond === 'soma' || i.peso === 'soma'; const val = of ? E[id] : A.wavg(rows, id); const como = of ? 'valor do estado' : soma ? 'soma dos municípios' : 'média ponderada'; return kpi(`${i.nome}${String(i.nome).includes(i.ano) ? '' : ', ' + i.ano}`, SEMUN_K.test(i.unidade || '') ? NF(val, i.casas) : fmtV(i, val), nota || `${como} · ${esc(String(i.fonte || '').split(/[(;,]/)[0].trim())}`, cor); }
  const SEMUN_K = /^(nota|pontos|índice|instrumentos)/;
  function figura(t, corpo, fonte, id, cls) { return `<figure class="cartao${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><figcaption>${t}</figcaption><div class="chart">${corpo}</div>${fonte ? `<div class="fig-f">${fonte}</div>` : ''}</figure>`; }

  function barrasH(dados, o = {}) {
    const W = 620, lh = o.lh || 22, pad = 190, H = dados.length * lh + 28; const max = o.max != null ? o.max : Math.max(...dados.map((d) => d.v), 0) || 1; const min = Math.min(0, ...dados.map((d) => d.v));
    const x = (val) => pad + (val - min) / (max - min || 1) * (W - pad - 125);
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
  // ---------------------------------------------------------------- estatística descritiva e textos automáticos
  const todoEstado = (rows) => rows.length === A.MUN.length;
  // valor do recorte: no estado inteiro, o valor oficial do catálogo; em recortes, média ponderada (ou soma)
  function recVal(rows, id) { const E = A.CAT && A.CAT.estado; if (todoEstado(rows) && E && isNum(E[id])) return E[id]; return A.wavg(rows, id); }
  const ehSoma = (id) => IND[id] && (IND[id].pond === 'soma' || IND[id].peso === 'soma');
  const fx = (id, x) => fmtV(IND[id], x);
  const fxs = (id, x) => fmtV(IND[id], x, false);
  const SEMUN = /^(nota|pontos|índice|instrumentos)/;
  const fxv = (id, x) => { const i = IND[id]; return i && SEMUN.test(i.unidade || '') ? fxs(id, x) : fx(id, x); };
  const fxc = (id, x) => { const i = IND[id]; return i && /^(%|R\$)/.test(i.unidade || '') ? fx(id, x) : fxs(id, x); };
  const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  function qt(s, f) { if (!s.length) return null; const p = (s.length - 1) * f, a = Math.floor(p), b = Math.ceil(p); return s[a] + (s[b] - s[a]) * (p - a); }
  function est(rows, id) {
    const xs = rows.filter((m) => v(m, id) != null).map((m) => ({ m, x: v(m, id) })); if (!xs.length) return null;
    const s = xs.map((o) => o.x).sort((a, b) => a - b); const lo = xs.reduce((a, b) => (b.x < a.x ? b : a)), hi = xs.reduce((a, b) => (b.x > a.x ? b : a));
    const mean = s.reduce((a, b) => a + b, 0) / s.length; const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, s.length - 1));
    const soma = s.reduce((a, b) => a + b, 0); const top5 = s.slice(-5).reduce((a, b) => a + b, 0); const zeros = s.filter((x) => x === 0).length;
    return { n: s.length, nt: rows.length, rec: recVal(rows, id), med: qt(s, 0.5), p10: qt(s, 0.1), p25: qt(s, 0.25), p75: qt(s, 0.75), p90: qt(s, 0.9), lo, hi, nlo: xs.filter((o) => o.x === lo.x).length, nhi: xs.filter((o) => o.x === hi.x).length, mean, sd, cv: mean ? (100 * sd) / Math.abs(mean) : null, soma, top5: soma ? (100 * top5) / soma : null, zeros };
  }
  // posição do município no estado (1 = maior valor)
  function posEstado(m, id) { const x = v(m, id); if (x == null) return null; let p = 1, n = 0; for (const o of A.MUN) { const y = v(o, id); if (y == null) continue; n++; if (y > x) p++; } return [p, n]; }
  const nomeM = (o, k) => `${esc(o.m.n)}${k > 1 ? ` e mais ${k - 1} município${k > 2 ? 's' : ''}` : ''}`;
  // frase-resumo de um indicador, com números exatos
  function frase(rows, id) {
    const i = IND[id]; const s = est(rows, id); if (!i || !s) return '';
    const nm = `<b>${esc(i.nome)}</b>${String(i.nome).includes(i.ano) ? '' : ` (${esc(i.ano)})`}`; const sd = s.nt - s.n ? ` ${s.nt - s.n} município${s.nt - s.n > 1 ? 's' : ''} sem dado.` : '';
    if (ehSoma(id)) {
      const comp = s.zeros ? ` ${s.zeros} de ${s.n} municípios têm zero.` : '';
      return `${nm}: total de ${fxv(id, s.soma)} ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}. O maior valor é o de ${esc(s.hi.m.n)} (${fxs(id, s.hi.x)}), e os 5 maiores municípios somam ${NF(s.top5, 1)}% do total. A mediana municipal é ${fxs(id, s.med)}.${comp}${sd}`;
    }
    const pior = i.sentido === 'pior_maior' ? 'hi' : i.sentido === 'melhor_maior' ? 'lo' : null; const bom = pior === 'hi' ? 'lo' : 'hi';
    const ext = pior ? `O pior resultado é o de ${nomeM(s[pior], pior === 'hi' ? s.nhi : s.nlo)} (${fxc(id, s[pior].x)}) e o melhor, o de ${nomeM(s[bom], bom === 'hi' ? s.nhi : s.nlo)} (${fxc(id, s[bom].x)}).` : `Vai de ${fxc(id, s.lo.x)} (${nomeM(s.lo, s.nlo)}) a ${fxc(id, s.hi.x)} (${nomeM(s.hi, s.nhi)}).`;
    const dez = pior === 'hi' && s.p90 < s.hi.x && s.p90 > s.lo.x ? ` Os 10% piores municípios passam de ${fxc(id, s.p90)}.` : pior === 'lo' && s.p10 > s.lo.x ? ` Os 10% piores municípios ficam abaixo de ${fxc(id, s.p10)}.` : '';
    return `${nm}: ${fxv(id, s.rec)} ${todoEstado(rows) ? 'no estado' : 'no recorte (média ponderada)'}; mediana dos ${s.n} municípios de ${fxc(id, s.med)}, com metade deles entre ${fxs(id, s.p25)} e ${fxc(id, s.p75)}. ${ext}${dez}${sd}`;
  }
  function constatacoes(itens) { const l = itens.filter(Boolean).map((x) => x.replace(/\.\./g, '.')); if (!l.length) return ''; return `<div class="an-const"><h3>O que os dados mostram</h3><ol>${l.map((x) => `<li>${x}</li>`).join('')}</ol><p class="peq">Textos gerados a partir dos dados do recorte escolhido; mudam quando o recorte muda.</p></div>`; }
  // quadro estatístico
  function quadro(rows, ids, tit) {
    ids = ids.filter(temInd); if (!ids.length) return '';
    const lin = ids.map((id) => { const s = est(rows, id); const i = IND[id]; if (!s) return null; return [`${esc(i.nome)}<br><span class="peq">${esc(i.unidade || '')} · ${esc(i.ano)}${s.n < s.nt * 0.6 ? ` · estatísticas só dos ${s.n} municípios com dado${i.semDado ? ` (os demais: ${esc(i.semDado)})` : ''}` : ''}</span>`, `<b>${fxs(id, ehSoma(id) && !todoEstado(rows) ? s.soma : s.rec)}</b>${ehSoma(id) ? `<br><span class="peq">total${todoEstado(rows) && isNum(s.rec) && Math.abs(s.rec - s.soma) > Math.abs(s.soma) * 0.001 ? `; soma dos municípios: ${fxs(id, s.soma)}` : ''}</span>` : ''}`, `${fxs(id, s.med)}${s.med === 0 && ehSoma(id) ? '<br><span class="peq">a maioria não tem registro</span>' : ''}`, `${fxs(id, s.p10)} – ${fxs(id, s.p90)}`, (s.nlo > 3 ? `${fxs(id, s.lo.x)}<br><span class="peq">em ${s.nlo} municípios${s.lo.x === 0 && ehSoma(id) ? ' (sem registro)' : ''}</span>` : `${fxs(id, s.lo.x)}<br><span class="peq">${nomeM(s.lo, s.nlo)}</span>`), (s.nhi > 3 ? `${fxs(id, s.hi.x)}<br><span class="peq">em ${s.nhi} municípios</span>` : `${fxs(id, s.hi.x)}<br><span class="peq">${nomeM(s.hi, s.nhi)}</span>`), s.cv != null ? NF(s.cv, 0) + '%' : '—', `${s.n}/${s.nt}`]; }).filter(Boolean);
    return figura(tit || `Quadro estatístico (${esc(nomeRec())})`, '<div class="t-q">' + tabela([{ t: 'Indicador' }, { t: todoEstado(rows) ? 'Estado' : 'Recorte', num: 1 }, { t: 'Mediana dos municípios', num: 1 }, { t: 'P10 – P90', num: 1 }, { t: 'Mínimo', num: 1 }, { t: 'Máximo', num: 1 }, { t: 'Coef. var.', num: 1 }, { t: 'Munic. com dado', num: 1 }], lin, { h: 99999 }) + '</div>', `Estado: valor oficial da fonte ou calculado com numerador e denominador estaduais. Recortes: média ponderada (população, domicílios ou área, conforme o indicador) ou soma. Mediana, percentis (P10 = valor abaixo do qual estão 10% dos municípios) e coeficiente de variação (desvio-padrão ÷ média) tratam cada município como uma unidade, sem ponderação.`, null, 'largo');
  }
  // ranking com posição no estado
  function ranking(rows, id, n, tit) {
    const i = IND[id]; if (!i) return ''; n = n || 10; const pm = ehSoma(id) ? 0 : estado.popMin || 0; const ok = rows.filter((m) => v(m, id) != null && (m.d.p || 0) >= pm); if (ok.length < 4) return '';
    const desc = ok.slice().sort((a, b) => v(b, id) - v(a, id)); const pior = i.sentido === 'melhor_maior' ? desc.slice().reverse() : desc; const rotN = /^seeg/.test(id) ? ' emissões por habitante' : '';
    const linha = (m) => { const p = posEstado(m, id); return [esc(m.n), esc(m.d.nm_rgint || ''), fxc(id, v(m, id)), NF(m.d.p, 0), p ? `${p[0]}º de ${p[1]}` : '—']; };
    const cols = [{ t: 'Município' }, { t: 'Região intermediária' }, { t: `Valor<br><span class="peq">${esc(i.unidade || '')}</span>`, num: 1 }, { t: 'População 2022', num: 1 }, { t: 'Posição no estado (1º = maior)', num: 1 }];
    const neu = i.sentido === 'neutro' || /^seeg/.test(id); const rotA = neu ? 'Maiores valores' : i.sentido === 'pior_maior' ? 'Situação mais crítica (maiores valores)' : 'Situação mais crítica (menores valores)', rotB = neu ? 'Menores valores' : i.sentido === 'pior_maior' ? 'Menores valores' : 'Melhor situação (maiores valores)';
    const a = pior.slice(0, n), b = pior.slice(-n).reverse();
    if (ehSoma(id)) { const top = desc.slice(0, 15); return figura((tit || `${esc(i.nome)}, ${esc(i.ano)}: os 15 maiores (${esc(nomeRec())})`) + '', tabela(cols, top.map(linha), { h: 99999 }), `${esc(i.fonte)}. ${ok.length} municípios com dado; os 15 maiores somam ${NF((100 * top.reduce((x, m) => x + v(m, id), 0)) / (ok.reduce((x, m) => x + v(m, id), 0) || 1), 1)}% do total do recorte.`, null, 'largo'); }
    return figura((tit || `${esc(i.nome)}, ${esc(i.ano)}: extremos (${esc(nomeRec())})`) + (pm ? ` · só municípios com ${NF(pm, 0)} hab. ou mais` : ''), `<div class="an-dupla"><div><h4>${rotA}</h4>${tabela(cols, a.map(linha), { h: 99999 })}</div><div><h4>${rotB}</h4>${tabela(cols, b.map(linha), { h: 99999 })}</div></div>`, `${esc(i.fonte)}. ${ok.length} municípios com dado${ok.length < rows.filter((m) => (m.d.p || 0) >= pm).length ? ` (os demais ${rows.filter((m) => (m.d.p || 0) >= pm).length - ok.length} não têm valor publicado pela fonte)` : ''}; a posição no estado conta só esses.${i.sentido === 'pior_maior' && b.some((m) => v(m, id) < 0) ? ' Valores negativos vêm da própria fonte e não significam necessariamente melhor desempenho; veja a nota do indicador.' : ''}${/^seeg/.test(id) ? ' Emissões brutas = soma dos valores positivos de emissão do SEEG; o crédito de biogás dos aterros sanitários (−4,06 Mt CO2e em 13 municípios) não é descontado. Emissão baixa por habitante indica, em geral, pouca atividade econômica (cidades-dormitório), e não necessariamente melhor desempenho ambiental.' : ''}`, null, 'largo');
  }
  // correlação (Pearson ponderada pela população e Spearman sem ponderação)
  function correl(pts) {
    let sw = 0, sx = 0, sy = 0; pts.forEach((p) => { const w = p.w || 1; sw += w; sx += w * p.x; sy += w * p.y; }); const mx = sx / sw, my = sy / sw;
    let cxy = 0, cxx = 0, cyy = 0; pts.forEach((p) => { const w = p.w || 1; cxy += w * (p.x - mx) * (p.y - my); cxx += w * (p.x - mx) ** 2; cyy += w * (p.y - my) ** 2; });
    const r = cxy / Math.sqrt(cxx * cyy);
    const rk = (arr) => { const o = arr.map((x, k) => [x, k]).sort((a, b) => a[0] - b[0]); const R = new Array(arr.length); for (let k = 0; k < o.length;) { let j = k; while (j + 1 < o.length && o[j + 1][0] === o[k][0]) j++; for (let t = k; t <= j; t++) R[o[t][1]] = (k + j) / 2 + 1; k = j + 1; } return R; };
    const rx = rk(pts.map((p) => p.x)), ry = rk(pts.map((p) => p.y)); const n = pts.length; const m = (n + 1) / 2; let a = 0, b = 0, c = 0; for (let k = 0; k < n; k++) { a += (rx[k] - m) * (ry[k] - m); b += (rx[k] - m) ** 2; c += (ry[k] - m) ** 2; }
    const rho = a / Math.sqrt(b * c); return { r, rho, n };
  }
  function forca(x) { const a = Math.abs(x); return a < 0.1 ? 'praticamente nula' : a < 0.3 ? 'fraca' : a < 0.5 ? 'moderada' : a < 0.7 ? 'forte' : 'muito forte'; }
  function txtCorr(c, nx, ny) { if (!isFinite(c.r)) return ''; return `Correlação de Pearson ponderada pela população: r = ${NF(c.r, 2)} (r² = ${NF(c.r * c.r, 2)}); Spearman: ρ = ${NF(c.rho, 2)}; n = ${c.n} municípios. Associação ${forca(c.rho)} e ${c.rho >= 0 ? 'positiva' : 'negativa'} entre ${nx} e ${ny}. Correlação não implica causalidade.`; }
  function figDisp(rows, idx, idy, tit) {
    if (!temInd(idx) || !temInd(idy)) return ''; const pts = rows.filter((m) => v(m, idx) != null && v(m, idy) != null).map((m) => ({ x: v(m, idx), y: v(m, idy), w: m.d.p, n: m.n })); if (pts.length < 8) return '';
    const ix = IND[idx], iy = IND[idy]; const c = correl(pts);
    return figura(tit || `${esc(ix.nome)} (${esc(ix.ano)}) e ${esc(lc(iy.nome))} (${esc(iy.ano)})`, dispersao(pts, { tx: `${ix.nome} (${un(ix)})`, ty: `${iy.nome} (${un(iy)})`, cx: ix.casas > 1 ? 1 : ix.casas, cy: iy.casas > 1 ? 1 : iy.casas, aria: 'Gráfico de dispersão' }), `${txtCorr(c, lc(ix.nome), lc(iy.nome))} Círculos proporcionais à população; reta de tendência ponderada. Fontes: ${esc(ix.fonte)}; ${esc(iy.fonte)}.`);
  }
  // tabela por região intermediária, com a maior e a menor região de cada coluna
  function tabRegiao(rows, ids, tit, fonte) {
    ids = ids.filter(temInd); const regs = porRegiao(rows, ids); if (regs.length < 2) return '';
    const ext = Object.fromEntries(ids.map((id) => { const xs = regs.map((r) => r.v[id]).filter(isNum); return [id, [Math.min(...xs), Math.max(...xs)]]; }));
    const cel = (id, x) => { if (!isNum(x)) return '—'; const s = NF(x, IND[id].casas); const se = IND[id].sentido; const [bom, ruim] = se === 'pior_maior' ? [ext[id][0], ext[id][1]] : se === 'melhor_maior' ? [ext[id][1], ext[id][0]] : [null, null]; if (bom == null) return x === ext[id][1] ? `<b>${s}</b>` : s; return x === bom ? `<b class="an-max">${s}</b>` : x === ruim ? `<b class="an-min">${s}</b>` : s; };
    const lin = regs.map((r) => [esc(r.n), NF(r.pop, 0), ...ids.map((id) => cel(id, r.v[id]))]);
    const tot = [`<b>${esc(nomeRec())}</b>`, `<b>${NF(popT(rows), 0)}</b>`, ...ids.map((id) => `<b>${NF(recVal(rows, id), IND[id].casas)}</b>`)]; tot._cls = 'tot'; lin.push(tot);
    return figura(tit || `Por região intermediária (${esc(nomeRec())})`, '<div class="t-reg">' + tabela([{ t: 'Região intermediária' }, { t: 'População 2022', num: 1 }, ...ids.map((id) => ({ t: `${esc(nomeCurtoA(id))}<br><span class="peq">${esc(un(IND[id]))}${String(nomeCurtoA(id)).includes(IND[id].ano) ? '' : ', ' + esc(IND[id].ano)}</span>`, num: 1 }))], lin, { h: 99999 }) + '</div>', (fonte || '') + ' Em verde, a melhor situação da coluna; em vermelho, a pior; em negrito, o maior valor dos indicadores neutros. Regiões: média ponderada (ou soma, nos totais) dos municípios; última linha: valor do recorte.', null, 'largo');
  }
  const nomeCurtoA = (id) => (A.nomeCurto ? A.nomeCurto(IND[id]) : IND[id].nome);
  function refs(lista) { return `<div class="an-refs"><h3>Referências</h3><ul>${lista.map((r) => `<li>${r}</li>`).join('')}</ul></div>`; }
  // municípios e população que cumprem uma condição
  function conta(rows, id, f) { const ms = rows.filter((m) => v(m, id) != null && f(v(m, id))); return { n: ms.length, pop: ms.reduce((a, m) => a + (m.d.p || 0), 0), ms }; }
  const popT = (rows) => rows.reduce((a, m) => a + (m.d.p || 0), 0);
  const pctPop = (rows, c) => NF((100 * c.pop) / popT(rows), 1) + '%';
  // blocos assíncronos (camadas de pontos)
  const ASYNC = []; const CACHE = {};
  function bloco(fn) { const k = 'as' + ASYNC.length; ASYNC.push([k, fn]); return `<div data-async="${k}" class="an-async"><p class="peq">Carregando os pontos de monitoramento…</p></div>`; }
  async function camada(id) { if (!CACHE[id]) CACHE[id] = fetch((window.ATLAS_COMVER || ((u) => u))(`data/camadas/${id}.json`)).then((r) => r.json()).then((d) => (d.features || d).map((f) => f.properties || f)); return CACHE[id]; }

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

  // ---------------------------------------------------------------- referências (ABNT NBR 6023:2018)
  const R = window.REFS_ATLAS.R;
  const met = (txt, ref) => `<div class="nota-met"><b>Metodologia, limitações e cuidados de leitura.</b> ${txt}</div>${ref ? refs(ref) : ''}`;
  const kpis = (rows, lst) => `<div class="an-kpis">${lst.filter((x) => temInd(x[0])).map(([id, cor, nota]) => kpiInd(id, rows, cor, nota)).join('')}</div>`;

  // ---------------------------------------------------------------- páginas
  const PG = {};
  PG.evolucao = (rows) => {
    const S = A.SERIES; const pop = popT(rows); const p10 = rows.reduce((a, m) => a + (m.d.p10 || 0), 0);
    const perd = rows.filter((m) => m.d.p10 && m.d.p < m.d.p10); const perdP = perd.reduce((a, m) => a + (m.d.p10 - m.d.p), 0);
    const cres = rank(rows.filter((m) => m.d.p10), 'var', 5).map((m) => `${esc(m.n)} (${NF(v(m, 'var'), 1)}%)`).join(', ');
    const qued = rank(rows.filter((m) => m.d.p10), 'var', 5, true).map((m) => `${esc(m.n)} (${NF(v(m, 'var'), 1)}%)`).join(', ');
    const s1 = est(rows, 'ido');
    let h = `<div class="an-kpis">${kpi('População residente, 2022', NF(pop, 0), 'IBGE, Censo 2022 (SIDRA 4714)', '#234a9c')}${p10 ? kpi('Variação 2010–2022', `${pop >= p10 ? '+' : ''}${NF((pop / p10 - 1) * 100, 2)}%`, `${NF(pop - p10, 0)} pessoas; ${perd.length} municípios perderam população`, '#234a9c') : ''}${kpiInd('ido', rows, '#6a1b9a')}${kpiInd('cri', rows, '#00838f')}${kpiInd('p017', rows, '#00838f')}${kpiInd('ppa', rows, '#8d6e00')}</div>`;
    h += constatacoes([
      p10 ? `Entre os Censos de 2010 e 2022, a população ${todoEstado(rows) ? 'do estado' : 'do recorte'} passou de ${NF(p10, 0)} para ${NF(pop, 0)} habitantes (${pop >= p10 ? '+' : ''}${NF((pop / p10 - 1) * 100, 2)}%, ou ${NF(((pop / p10) ** (1 / 12) - 1) * 100, 2)}% ao ano). ${perd.length} de ${rows.length} municípios perderam população, somando ${NF(perdP, 0)} moradores a menos.` : '',
      p10 && cres ? `Maiores crescimentos: ${cres}. Maiores perdas: ${qued}.` : '',
      s1 ? `O envelhecimento é desigual: as pessoas de 60 anos ou mais são ${fx('ido', s1.rec)} da população, mas passam de ${fx('ido', s1.p90)} em 10% dos municípios; o máximo é ${esc(s1.hi.m.n)}, com ${fx('ido', s1.hi.x)}. Municípios pequenos do oeste e do Vale do Ribeira tendem a ser os mais envelhecidos.` : '',
      frase(rows, 'cri'), frase(rows, 'ppa'), frase(rows, 'mor')]);
    h += `<div class="an-grade">${blocoMapa(p10 && IND.var ? 'var' : 'ido')}${blocoMapa('ido')}`;
    const serie = serieEstado(S, rows);
    if (serie.length > 1) h += figura(`População residente por censo, ${serie[0].n}–${serie[serie.length - 1].n} (${esc(nomeRec())})`, colunas(serie.map((d) => ({ n: d.n, v: d.v / 1e6, t: NF(d.v / 1e6, 2), cor: d.est ? '#9fb3d9' : '#234a9c' })), { titY: 'milhões de habitantes', casasEixo: 0, cor: '#234a9c' }), 'IBGE, Censos Demográficos 1991, 2000, 2010 (SIDRA 202) e 2022 (SIDRA 4714); estimativas da população 2024 e 2025 (SIDRA 6579), em azul-claro, não são diretamente comparáveis aos censos. Municípios instalados depois de 1991 ou 2000 não têm valor nesses anos.');
    const pir = piramide(S, rows); if (pir) h += pir;
    if (temInd('pc03')) { const fx2 = [['pc03', '0 a 3 anos'], ['pc45', '4 e 5 anos'], ['pc614', '6 a 14 anos'], ['pc1517', '15 a 17 anos'], ['pc1824', '18 a 24 anos']]; h += figura(`Crianças, adolescentes e jovens por faixa de idade escolar, 2022 (${esc(nomeRec())})`, colunas(fx2.map(([id, n]) => ({ n, v: rows.reduce((a, m) => a + (v(m, id) || 0), 0) / 1e3, t: NF(rows.reduce((a, m) => a + (v(m, id) || 0), 0), 0) })), { cor: '#00838f', titY: 'mil pessoas', casasEixo: 0 }), 'IBGE, Censo 2022, SIDRA 9514. Faixas que correspondem à creche, pré-escola, fundamental, médio e superior.'); }
    const cor = somaSerie(S, rows, 'cor'); if (cor && S.cor) { const nomes = { branca: 'Branca', preta: 'Preta', amarela: 'Amarela', parda: 'Parda', indigena: 'Indígena' }; const tot = cor[0]; const d = S.cor.map((k, j) => [k, cor[j]]).filter((x) => nomes[x[0]] && isNum(x[1])).map(([k, val]) => ({ n: nomes[k], v: (val / tot) * 100, t: NF((val / tot) * 100, 2) + '% (' + NF(val, 0) + ')' })); h += figura(`População por cor ou raça, 2022 (${esc(nomeRec())})`, barrasH(d, { cor: '#6a1b9a', max: 100, aria: 'População por cor ou raça' }), 'IBGE, Censo 2022, SIDRA tabela 9605. Percentual e número de pessoas.'); }
    h += ranking(rows, 'var', 10);
    h += tabRegiao(rows, ['ido', 'cri', 'p017', 'ppa', 'mor', 'var'], null, 'IBGE, Censos 2010 e 2022.');
    h += quadro(rows, ['var', 'ido', 'cri', 'p017', 'ppa', 'ind', 'qui', 'mor', 'purb', 'dens']);
    h += '</div>';
    h += met(`A população de 2022 é o total oficial da SIDRA 4714 (44.411.238 habitantes no estado), igual à soma dos setores. A variação 2010–2022 é calculada por município (SIDRA 202 e 4714), porque a malha de setores mudou entre os censos; a taxa anual é geométrica: (P2022/P2010)<sup>1/12</sup> − 1. Os percentuais por grupo de idade e cor ou raça vêm dos Agregados por Setores; recortes somam numeradores e denominadores. "Sexo" é a variável do Censo e não mede identidade de gênero. Em municípios pequenos, presídios, asilos e alojamentos podem alterar a estrutura etária.`, [R.censo, R.sidra('202, 4714, 6579, 9514 e 9605')]);
    return h;
  };

  PG.sanea = (rows) => {
    let h = kpis(rows, [['agu', '#1f78b4'], ['esg', '#1f78b4'], ['ade', '#1f78b4'], ['pre', '#c62828'], ['lix', '#2e7d32'], ['sies7', '#0b5394'], ['iqr', '#00796b']]);
    const meta = conta(rows, 'esg', (x) => x >= 90), sem = conta(rows, 'sies7', (x) => x < 50), iqrI = conta(rows, 'iqr', (x) => x <= 7);
    const sAgu = conta(rows, 'agu', (x) => x < 90);
    const gap = rows.filter((m) => v(m, 'esg') != null && v(m, 'sies1') != null && Math.abs(v(m, 'esg') - v(m, 'sies1')) >= 20);
    h += constatacoes([
      `${meta.n} de ${rows.length} municípios (${pctPop(rows, meta)} da população) têm 90% ou mais dos domicílios ligados à rede de esgoto segundo o Censo 2022, a referência de cobertura do Marco Legal do Saneamento para 2033. Outros ${rows.length - meta.n} municípios, com ${NF(popT(rows) - meta.pop, 0)} habitantes, ainda estão abaixo dela.`,
      frase(rows, 'esg'), frase(rows, 'pre'),
      sAgu.n ? `Em ${sAgu.n} municípios menos de 90% dos domicílios recebem água da rede geral; nesses lugares predominam poço ou nascente na propriedade, comuns em áreas rurais.` : '',
      temInd('sies7') ? `Tratamento: ${sem.n} municípios informaram ao SINISA que menos da metade dos domicílios tem esgoto coletado e tratado (2024). ${frase(rows, 'sies7')}` : '',
      gap.length ? `Em ${gap.length} municípios a cobertura de esgoto do Censo (declarada pelo morador) e a do SINISA (declarada pelo prestador) diferem em 20 pontos ou mais, por exemplo ${gap.slice(0, 4).map((m) => `${esc(m.n)} (${NF(v(m, 'esg'), 1)}% × ${NF(v(m, 'sies1'), 1)}%)`).join(', ')}. Diferenças assim pedem conferência local.` : '',
      temInd('iqr') ? `Resíduos: ${iqrI.n} municípios mandam o lixo para aterros com IQR até 7,0, faixa que a CETESB classifica como inadequada (IQR 2025). ${frase(rows, 'rsupc')}` : '']);
    h += `<div class="an-grade">${blocoMapa('esg')}${blocoMapa(temInd('sies7') ? 'sies7' : 'pre')}`;
    const faixas = [[0, 50], [50, 70], [70, 80], [80, 90], [90, 95], [95, 101]]; const dist = faixas.map(([a, b]) => { const ms = rows.filter((m) => v(m, 'esg') != null && v(m, 'esg') >= a && v(m, 'esg') < b); return { n: b > 100 ? '95–100%' : `${a}–${b}%`, v: ms.length, t: String(ms.length), n2: NF(ms.reduce((s, m) => s + (m.d.p || 0), 0) / 1e6, 2) + ' mi hab.' }; });
    h += figura('Municípios por faixa de esgoto na rede, 2022', colunas(dist, { cor: '#1f78b4', casas: 0, titY: 'número de municípios' }), 'IBGE, Censo 2022. Abaixo de cada faixa, a população somada dos municípios.');
    h += figDisp(rows, 'esg', 'sadrsai', 'Esgoto na rede (2022) e internações por DRSAI (média 2023–2025)');
    h += figDisp(rows, 'esg', 'sies1', 'Esgoto na rede: Censo 2022 (morador) × SINISA 2024 (prestador)');
    h += ranking(rows, 'esg', 10);
    if (temInd('iqr')) h += ranking(rows, 'iqr', 10);
    h += tabRegiao(rows, ['agu', 'esg', 'ade', 'pre', 'lix', 'sies1', 'sies7', 'iqr'], 'Saneamento por região intermediária, 2022 a 2025', 'IBGE, Censo 2022; SINISA 2024; CETESB, IQR 2025.');
    h += quadro(rows, ['agu', 'agd', 'esg', 'ade', 'fos', 'pre', 'ban', 'lix', 'sies1', 'sies7', 'iqr', 'rsupc', 'mg_pmsb']);
    h += '</div>';
    h += met(`Água, esgoto, banheiro e lixo são declarações do morador no Censo 2022, em percentual dos domicílios particulares permanentes ocupados; recortes somam numeradores e denominadores dos setores. "Esgoto na rede" inclui rede geral, rede pluvial e fossa ligada à rede; "esgotamento adequado" segue o Plansab e soma a fossa séptica não ligada à rede. O SINISA (ano de referência 2024) reúne o que os prestadores e prefeituras informam e mede outra coisa: população atendida (IES0001) e domicílios com coleta e tratamento (IES0007). O IQR (0 a 10) é a nota que a CETESB dá ao aterro que recebe o lixo do município: até 7,0 inadequado, acima de 7,0 adequado. A qualidade da água dos rios está na página "Qualidade ambiental". A comparação Censo × SINISA é descritiva: as duas fontes podem estar certas e medir coisas diferentes.`, [R.censo, R.sinisa, R.iqr, R.plansab, R.marco]);
    return h;
  };

  PG.saude = (rows) => {
    let h = kpis(rows, [['smInf', '#ad1457'], ['smDcnt', '#6d4c41'], ['sadrsai', '#c62828'], ['saresp', '#8e24aa'], ['sadeng', '#ef6c00'], ['acubs', '#17603f'], ['smEsf', '#17603f'], ['saleit', '#1f78b4'], ['smMed', '#1f78b4'], ['dub', '#37474f', 'média ponderada pela população (linha reta)']]);
    const longe = conta(rows, 'acubs', (x) => x < 80); const semLeito = conta(rows, 'saleit', (x) => x === 0);
    const infAlta = conta(rows, 'smInf', (x) => x > 12), pre7 = conta(rows, 'smPre7', (x) => x < 80);
    h += constatacoes([
      temInd('smInf') ? `Mortalidade infantil de 2022 a 2024: ${fx('smInf', recVal(rows, 'smInf'))}. ${infAlta.n} municípios passam de 12 óbitos por mil nascidos vivos; em cidades pequenas, poucos casos pesam muito. ${frase(rows, 'smInf')}` : '',
      temInd('smPre7') ? `${pre7.n} municípios têm menos de 80% dos bebês com 7 ou mais consultas de pré-natal. ${frase(rows, 'smPre7')}` : '',
      frase(rows, 'smAdol'), frase(rows, 'smDcnt'), frase(rows, 'smMed'), frase(rows, 'smEsf'),
      frase(rows, 'sadrsai'), frase(rows, 'sadeng'), frase(rows, 'saresp'),
      temInd('acubs') ? `${longe.n} municípios têm menos de 80% da população a até 2 km de uma unidade básica de saúde (linha reta). ${frase(rows, 'acubs')}` : '',
      temInd('saleit') ? `${semLeito.n} municípios (${NF(semLeito.pop, 0)} habitantes) não têm leito de internação do SUS no próprio território e dependem de hospitais de outros municípios. ${frase(rows, 'saleit')}` : '']);
    h += `<div class="an-grade">${temInd('smInf') ? blocoMapa('smInf') : ''}${temInd('smDcnt') ? blocoMapa('smDcnt') : ''}${blocoMapa(temInd('sadeng') ? 'sadeng' : 'dub')}${temInd('sadrsai') ? blocoMapa('sadrsai') : ''}`;
    h += figDisp(rows, 'saubs', 'sadrsai', 'Unidades básicas por 10 mil hab. (out./2026) e internações por DRSAI (2023–2025)');
    h += figDisp(rows, 'rme', 'sadrsai', 'Renda média do responsável (2022) e internações por DRSAI (2023–2025)');
    h += figDisp(rows, 'smPre7', 'smInf', 'Pré-natal com 7 ou mais consultas e mortalidade infantil (2022–2024)');
    h += ranking(rows, 'smInf', 10); h += ranking(rows, 'smDcnt', 10); h += ranking(rows, 'sadeng', 10); h += ranking(rows, 'sadrsai', 10);
    h += tabRegiao(rows, ['smInf', 'smNeo', 'smPre7', 'smBpn', 'smDcnt', 'sadrsai', 'saresp', 'sadeng', 'acubs', 'saubs', 'saleit', 'smMed', 'smEnf', 'smEsf'], 'Saúde por região intermediária', 'DATASUS (SIM, SINASC, SIH, SINAN, CNES); IBGE, Censo 2022 e CNEFE.');
    h += quadro(rows, ['smInf', 'smNeo', 'smPre7', 'smAdol', 'smBpn', 'smDcnt', 'sadrsai', 'saresp', 'sadeng', 'acubs', 'saubs', 'saleit', 'smMed', 'smEnf', 'smEsf', 'dub', 'dho']);
    h += '</div>';
    h += met(`Mortalidade infantil e nascimentos: SIM e SINASC, por residência, 2022 a 2024 somados. Mortes prematuras por doenças crônicas: indicador 3.4.1 dos ODS (taxa bruta, 30 a 69 anos). Profissionais e equipes: CNES out./2026, contando vínculos. Internações do SUS por município de residência (SIH/SUS), média anual de 2023 a 2025 por 10 mil habitantes da população do Censo 2022. Só o SUS é coberto; quem usa plano de saúde não entra. DRSAI segue a classificação da Funasa (2010): diarreias, febres entéricas, hepatite A, dengue, leptospirose, esquistossomose, entre outras. Dengue: casos prováveis notificados no SINAN (exclui descartados), por 100 mil habitantes; 2026 é parcial e não entra na média. Em municípios com menos de 10 mil habitantes, poucos casos mudam muito a taxa: leia junto com o número absoluto. UBS, postos e USF: CNES, competência out./2026. Distâncias em linha reta do centro do setor censitário ao estabelecimento; não seguem o trajeto viário. Cobertura da Atenção Primária e mortalidade (SIM) ainda não foram incorporadas.`, [R.sih, R.sinan, R.cnes, R.funasa, R.cnefe]);
    return h;
  };

  PG.educacao = (rows) => {
    let h = kpis(rows, [['idai', '#6a1b9a'], ['idaf', '#6a1b9a'], ['idem', '#6a1b9a'], ['tf03', '#00838f'], ['tf1517', '#00838f'], ['alf', '#c62828'], ['gradMil', '#234a9c']]);
    const cre = conta(rows, 'tf03', (x) => x >= 50), pre = conta(rows, 'tf45', (x) => x < 95), med = conta(rows, 'tf1517', (x) => x < 85);
    const metaI = conta(rows, 'idai', (x) => x >= 6), metaF = conta(rows, 'idaf', (x) => x >= 5.5), metaM = conta(rows, 'idem', (x) => x >= 5.2);
    h += constatacoes([
      temInd('tf03') ? `Creche: ${fx('tf03', recVal(rows, 'tf03'))} das crianças de 0 a 3 anos frequentavam creche ou escola em 2022. ${cre.n} de ${rows.length} municípios atingiam a meta 1 do PNE (50%). ${frase(rows, 'mtCreC')}` : '',
      temInd('tf45') ? `Pré-escola (obrigatória): ${fx('tf45', recVal(rows, 'tf45'))} das crianças de 4 e 5 anos frequentavam escola; em ${pre.n} municípios a taxa ficava abaixo de 95%, longe da universalização prevista para 2016.` : '',
      temInd('tf1517') ? `Adolescentes de 15 a 17 anos: ${fx('tf1517', recVal(rows, 'tf1517'))} frequentavam escola em 2022; em ${med.n} municípios a taxa era menor que 85%. ${frase(rows, 'abEm')}` : '',
      temInd('idai') ? `IDEB 2023 da rede pública: ${metaI.n} municípios alcançam 6,0 nos anos iniciais (referência nacional para 2021), ${metaF.n} alcançam 5,5 nos anos finais e ${metaM.n} alcançam 5,2 no ensino médio. ${frase(rows, 'idem')}` : '',
      frase(rows, 'tdiEm'),
      temInd('grad') ? (() => { const o = est(rows, 'supM'); return `Ensino superior: ${NF(rows.reduce((a, m) => a + (v(m, 'grad') || 0), 0), 0)} moradores cursavam graduação em 2022 (${fx('gradMil', recVal(rows, 'gradMil'))}). As ${NF(o.soma, 0)} matrículas em cursos presenciais de 2024 ficam em só ${o.n - o.zeros} municípios; ${esc(o.hi.m.n)} tem ${NF(o.hi.x, 0)} (${NF((100 * o.hi.x) / o.soma, 1)}%). ${frase(rows, 'gradMil')}`; })() : '',
      frase(rows, 'alf')]);
    h += `<div class="an-grade">${blocoMapa(temInd('tf03') ? 'tf03' : 'alf')}${blocoMapa(temInd('idem') ? 'idem' : 'alf')}`;
    if (temInd('tf03')) { const fx2 = [['tf03', '0 a 3'], ['tf45', '4 e 5'], ['tf614', '6 a 14'], ['tf1517', '15 a 17'], ['tf1824', '18 a 24']]; h += figura(`Taxa bruta de frequência escolar por idade, 2022 (${esc(nomeRec())})`, colunas(fx2.map(([id, n]) => ({ n: n + ' anos', v: recVal(rows, id), t: NF(recVal(rows, id), 1) + '%' })), { cor: '#00838f', titY: '% da faixa de idade', casasEixo: 0 }), `IBGE, Censo 2022, SIDRA 10056. ${todoEstado(rows) ? 'Valores do estado publicados pelo IBGE.' : 'Recorte: média ponderada pela população total (aproximação).'}`); }
    if (temInd('mtBas')) { const et = [['mtCre', 'Creche'], ['mtPre', 'Pré-escola'], ['mtEm', 'Ensino médio'], ['mtProf', 'Profissional'], ['mtEja', 'EJA'], ['mtEsp', 'Especial']]; const tot = rows.reduce((a, m) => a + (v(m, 'mtBas') || 0), 0); h += figura(`Matrículas por etapa, 2025 (${esc(nomeRec())}): ${NF(tot, 0)} na educação básica`, barrasH(et.map(([id, n]) => { const s = rows.reduce((a, m) => a + (v(m, id) || 0), 0); return { n, v: s / 1e3, t: NF(s, 0) }; }), { cor: '#6a1b9a', aria: 'Matrículas por etapa' }), 'INEP, Sinopse Estatística da Educação Básica 2025, tabela 1.1. Todas as redes, pelo município da escola. O ensino fundamental (o restante do total) não aparece para não achatar as barras.'); }
    h += figDisp(rows, 'rme', 'idai', 'Renda média do responsável (2022) e IDEB dos anos iniciais (2025)');
    h += figDisp(rows, 'tf03', 'mtCreC', 'Frequência à creche no Censo 2022 e matrículas em creche por 100 crianças (2025)');
    h += ranking(rows, 'idem', 10); h += ranking(rows, 'tf03', 10);
    h += tabRegiao(rows, ['tf03', 'tf45', 'tf1517', 'idai', 'idaf', 'idem', 'abEm', 'gradMil'], 'Educação por região intermediária', 'IBGE, Censo 2022; INEP, IDEB 2025 e Indicadores 2025.');
    h += quadro(rows, ['tf03', 'tf45', 'tf614', 'tf1517', 'tf1824', 'mtCreC', 'idai', 'idaf', 'idem', 'tdiEf', 'tdiEm', 'abEf', 'abEm', 'alf', 'gradMil', 'des']);
    h += '</div>';
    h += met(`Taxa bruta de frequência (Censo 2022, SIDRA 10056): pessoas de uma idade que frequentam escola ou creche, em qualquer etapa, ÷ população da mesma idade. É a medida do IBGE comparável com as metas 1, 2 e 3 do PNE (Lei 13.005/2014). Matrículas (INEP 2025) contam vagas ocupadas no município da escola, de todas as redes; dividi-las pela população de 0 a 3 anos de 2022 é uma aproximação, porque os anos diferem e há crianças que estudam em outro município. O IDEB 2025 (divulgado pelo INEP em 05/08/2026) é da rede pública (municipal + estadual) e combina o SAEB com a aprovação; municípios com poucos alunos avaliados ficam sem nota. As referências 6,0 / 5,5 / 5,2 são as metas nacionais do IDEB para 2021, usadas aqui só como parâmetro de leitura. No estado, a rede pública passou de 6,2 para 6,5 nos anos iniciais e de 5,1 para 5,2 nos anos finais entre 2023 e 2025. Graduação: Censo 2022 conta o morador que estuda (em qualquer lugar e modalidade); o Censo da Educação Superior 2024 conta a matrícula presencial no município do curso, o que revela os polos regionais.`, [R.sidra('9514, 10056 e 10324'), R.sinopse, R.ideb, R.indic, R.sup, R.pne]);
    return h;
  };

  PG.social = (rows) => {
    let h = kpis(rows, [['bfFam', '#c2410c'], ['bfMil', '#c2410c'], ['bfMed', '#c2410c'], ['desoc', '#c62828'], ['rendOc', '#8d6e00'], ['rme', '#8d6e00'], ['ivsa', '#37474f']]);
    const bf = est(rows, 'bfMil'); const top5 = rank(rows, 'bfFam', 5).map((m) => `${esc(m.n)} (${NF(v(m, 'bfFam'), 0)})`).join(', ');
    const topP = rank(rows, 'bfMil', 8).map((m) => `${esc(m.n)} (${NF(v(m, 'bfMil'), 1)})`).join(', ');
    const regsBF = porRegiao(rows, ['bfMil']).sort((a, b) => b.v.bfMil - a.v.bfMil);
    h += constatacoes([
      temInd('bfFam') ? `Em outubro de 2026, ${NF(rows.reduce((a, m) => a + (v(m, 'bfFam') || 0), 0), 0)} famílias receberam o Bolsa Família ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}, num total de R$ ${NF(rows.reduce((a, m) => a + (v(m, 'bfVal') || 0), 0) / 1e3, 1)} milhões no mês. Em número de famílias, os maiores são ${top5}.` : '',
      bf ? `Em proporção da população, o programa pesa mais em ${topP} famílias por mil habitantes, contra ${fx('bfMil', bf.rec)} ${todoEstado(rows) ? 'no estado' : 'no recorte'}. A região intermediária com maior proporção é ${esc(regsBF[0].n)} (${NF(regsBF[0].v.bfMil, 1)}) e a menor, ${esc(regsBF[regsBF.length - 1].n)} (${NF(regsBF[regsBF.length - 1].v.bfMil, 1)}).` : '',
      frase(rows, 'bfMed'), frase(rows, 'desoc'), frase(rows, 'rendOc'),
      temInd('bfMil') && temInd('rme') ? (() => { const pts = rows.filter((m) => v(m, 'bfMil') != null && v(m, 'rme') != null).map((m) => ({ x: v(m, 'rme'), y: v(m, 'bfMil'), w: m.d.p })); const c = correl(pts); return `Quanto menor a renda média do município, maior a presença do Bolsa Família: ρ de Spearman = ${NF(c.rho, 2)} entre a renda média do responsável (2022) e as famílias beneficiárias por mil habitantes (associação ${forca(c.rho)}).`; })() : '']);
    h += `<div class="an-grade">${blocoMapa(temInd('bfMil') ? 'bfMil' : 'rme')}${blocoMapa(temInd('desoc') ? 'desoc' : 'ivsa')}`;
    h += figDisp(rows, 'rme', 'bfMil', 'Renda média do responsável (2022) e famílias no Bolsa Família por mil habitantes (out./2026)');
    h += figDisp(rows, 'desoc', 'bfMil', 'Desocupação (2022) e famílias no Bolsa Família por mil habitantes (out./2026)');
    h += ranking(rows, 'bfMil', 15, `Onde o Bolsa Família alcança mais famílias em proporção da população, out./2026 (${esc(nomeRec())})`);
    h += ranking(rows, 'desoc', 10);
    h += tabRegiao(rows, ['bfMil', 'bfMed', 'desoc', 'partic', 'rendOc', 'rme', 'ivsa'], 'Proteção social, trabalho e renda por região intermediária', 'CGU, Bolsa Família out./2026; IBGE, Censo 2022.');
    h += quadro(rows, ['bfFam', 'bfMil', 'bfVal', 'bfMed', 'desoc', 'partic', 'rendOc', 'rme', 'rmd', 'ivsa']);
    h += '</div>';
    h += met(`Bolsa Família: famílias com parcela paga em outubro de 2026 (mês mais recente publicado pela CGU na data da coleta), somadas por município; o arquivo usa o código SIAFI, convertido para o código do IBGE (dois nomes com grafia diferente foram conferidos à mão). Famílias por mil habitantes usam a população do Censo 2022: é um indicador de peso relativo do programa, não a proporção de pessoas atendidas (o arquivo não traz o número de pessoas). O CadÚnico (famílias inscritas e em pobreza) não foi incorporado porque o VIS DATA do MDS não oferece download automatizado. Desocupação e participação: Censo 2022, pessoas de 14 anos ou mais na semana de referência (25 a 31/07/2022); presídios podem alterar a taxa em municípios pequenos (ex.: Tremembé). Rendimento dos ocupados: rendimento habitual de todos os trabalhos, em R$ de julho de 2022.`, [R.bf, R.sidra('10299'), R.censo]);
    return h;
  };

  PG.emprego = (rows) => {
    let h = kpis(rows, [['rais', '#234a9c'], ['raisPc', '#234a9c'], ['cag25', '#17603f'], ['cag26', '#17603f'], ['desoc', '#c62828'], ['ecpc', '#8d6e00']]);
    const neg = conta(rows, 'cag25', (x) => x < 0); const polo = rank(rows, 'raisPc', 6).map((m) => `${esc(m.n)} (${NF(v(m, 'raisPc'), 1)})`).join(', ');
    const conc = est(rows, 'rais');
    h += constatacoes([
      conc ? `${NF(conc.soma, 0)} empregos formais ativos em 31/12 (RAIS 2023) ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}; só ${esc(conc.hi.m.n)} tem ${NF(conc.hi.x, 0)} (${NF((100 * conc.hi.x) / conc.soma, 1)}%), e os 5 maiores municípios somam ${NF(conc.top5, 1)}%.` : '',
      temInd('raisPc') ? `Polos de emprego (vínculos por 100 habitantes, acima da média por atraírem trabalhadores de fora): ${polo}. ${frase(rows, 'raisPc')}` : '',
      temInd('cag25') ? `Em 2025 o saldo do CAGED foi de ${NF(rows.reduce((a, m) => a + (v(m, 'cag25') || 0), 0), 0)} vagas celetistas e, de janeiro a outubro de 2026, de ${NF(rows.reduce((a, m) => a + (v(m, 'cag26') || 0), 0), 0)}. ${neg.n} municípios fecharam 2025 com mais desligamentos que admissões. ${frase(rows, 'cag25r')}` : '',
      frase(rows, 'salMed'), frase(rows, 'agVal'),
      frase(rows, 'rAdm'), frase(rows, 'rInd'), frase(rows, 'ecpc')]);
    h += `<div class="an-grade">${blocoMapa(temInd('raisPc') ? 'raisPc' : 'ecpc')}${blocoMapa(temInd('cag25r') ? 'cag25r' : 'ecind')}`;
    if (temInd('rais')) { const st2 = [['rInd', 'Indústria'], ['rCom', 'Comércio'], ['rSer', 'Serviços'], ['rAdm', 'Adm. pública'], ['rAgr', 'Agropecuária']]; const tot = rows.reduce((a, m) => a + (v(m, 'rais') || 0), 0); h += figura(`Empregos formais por grande setor, RAIS 2023 (${esc(nomeRec())})`, barrasH(st2.map(([id, n]) => { const s = rows.reduce((a, m) => a + ((v(m, id) || 0) / 100) * (v(m, 'rais') || 0), 0); return { n, v: (100 * s) / tot, t: NF((100 * s) / tot, 1) + '% (' + NF(s, 0) + ')' }; }), { cor: '#234a9c', max: 100 }), 'MTE, RAIS, arquivo de estabelecimentos. Construção civil é o restante. Percentuais calculados sobre os vínculos do recorte.'); }
    h += figDisp(rows, 'rAdm', 'bfMil', 'Peso da administração pública no emprego formal e famílias no Bolsa Família por mil habitantes');
    h += ranking(rows, 'cag25r', 10); h += ranking(rows, 'rAdm', 10);
    if (temInd('salMed')) h += ranking(rows, 'salMed', 10); if (temInd('agVal')) h += ranking(rows, 'agVal', 10);
    h += tabRegiao(rows, ['raisPc', 'rInd', 'rSer', 'rAdm', 'rAgr', 'cag25r', 'desoc', 'ecpc'], 'Emprego e economia por região intermediária', 'MTE, RAIS e CAGED; IBGE, Censo 2022 e PIB dos Municípios.');
    h += quadro(rows, ['rais', 'raisPc', 'rInd', 'rCom', 'rSer', 'rAdm', 'rAgr', 'cag25', 'cag26', 'cag25r', 'salMed', 'salSM', 'empMil', 'assPc', 'desoc', 'partic', 'rendOc', 'ecpib', 'ecpc', 'agVal', 'agValHa', 'agCana', 'pcBov', 'pcLeite', 'pcVal'].filter(temInd));
    h += '</div>';
    h += met(`RAIS: vínculos ativos em 31 de dezembro, somados por município de localização do estabelecimento (não de moradia do trabalhador); inclui setor público e privado. O arquivo soma 55.316.614 vínculos no Brasil, exatamente o estoque de 31/12/2023 que o MTE usa como base na RAIS 2024 (57.132.156 vínculos em 31/12/2024, alta de 1.815.542): é a RAIS 2023 revisada. Grandes setores do IBGE: indústria inclui extrativa e serviços industriais de utilidade pública. CAGED: saldo = admissões − desligamentos de celetistas, com declarações fora do prazo e exclusões; não inclui servidores estatutários nem informais. O crescimento relativo divide o saldo de 2025 pelos vínculos da RAIS de 31/12/2023. PIB por habitante: PIB 2023 ÷ população de 2022; municípios com refinarias, usinas ou grandes indústrias têm valores altos que não refletem a renda dos moradores. Salário médio: IBGE, CEMPRE 2024 (SIDRA 9509), salário médio mensal do pessoal assalariado, com 13º, no município da empresa. Produção agropecuária: IBGE, Produção Agrícola Municipal e Pesquisa da Pecuária Municipal 2025 (SIDRA 5457, 3939 e 74), valores correntes.`, [R.rais, R.caged, R.pib, R.sidra('10299'), R.cempre, R.pam, R.ppm].filter(Boolean));
    return h;
  };

  PG.amb = (rows) => {
    let h = kpis(rows, [['amveg', '#2e7d32'], ['amvvar', '#5d7f2a'], ['amfoc', '#c62828'], ['cveg', '#2e7d32'], ['uvilha', '#c2410c'], ['ina', '#1f78b4']]);
    const v20 = conta(rows, 'amveg', (x) => x < 20), perdeu = conta(rows, 'amvvar', (x) => x < 0);
    h += constatacoes([frase(rows, 'amveg'),
      temInd('amveg') ? `${v20.n} municípios têm menos de 20% do território com vegetação nativa, o percentual mínimo de Reserva Legal exigido dos imóveis rurais na Mata Atlântica e no Cerrado fora da Amazônia (Lei 12.651/2012, art. 12). A comparação é só uma referência: a Reserva Legal se aplica a cada imóvel, não ao município.` : '',
      temInd('amvvar') ? `Entre 1985 e 2025, ${perdeu.n} municípios perderam vegetação nativa e ${rows.filter((m) => v(m, 'amvvar') > 0).length} ganharam (regeneração). ${frase(rows, 'amvvar')}` : '',
      frase(rows, 'amfoc'), frase(rows, 'uvilha'), frase(rows, 'cveg')]);
    h += `<div class="an-grade">${blocoMapa('amveg')}${blocoMapa('amfoc')}`;
    const usos = [['amveg', 'Vegetação nativa', '#2e7d32'], ['ampas', 'Pastagem', '#e6c86e'], ['amagr', 'Agricultura', '#e78ac3'], ['amsil', 'Silvicultura', '#7a5230'], ['amurb', 'Área urbanizada', '#c62828']].filter((x) => temInd(x[0]));
    if (usos.length > 2) { const regs = porRegiao(rows, usos.map((u) => u[0])); const W = 620, lh = 24, pad = 180, H = regs.length * lh + 50; let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Uso da terra por região">`; regs.forEach((r, k) => { let x = pad; const y = 6 + k * lh; s += `<text x="${pad - 8}" y="${y + 15}" text-anchor="end" font-size="12">${esc(r.n)}</text>`; usos.forEach((u) => { const pv = A.wavg(r.ms, u[0], 'area') || 0; const w2 = (pv / 100) * (W - pad - 10); s += `<rect x="${x}" y="${y + 3}" width="${Math.max(0, w2)}" height="${lh - 8}" fill="${u[2]}"><title>${esc(r.n)} · ${esc(u[1])}: ${NF(pv, 1)}%</title></rect>`; if (w2 > 26) s += `<text x="${x + w2 / 2}" y="${y + 15}" text-anchor="middle" font-size="9.5" fill="#fff">${NF(pv, 0)}</text>`; x += w2; }); }); let lx = 10; usos.forEach((u) => { s += `<rect x="${lx}" y="${H - 18}" width="12" height="12" fill="${u[2]}"/><text x="${lx + 16}" y="${H - 8}" font-size="11">${esc(u[1])}</text>`; lx += 30 + u[1].length * 6; }); s += '</svg>'; h += figura('Uso e cobertura da terra por região intermediária (% da área)', s, 'MapBiomas: vegetação nativa da Coleção 11 (2025); pastagem, agricultura, silvicultura e área urbanizada do MapBiomas 10 m, Coleção 2 beta (2023). Média ponderada pela área. O restante é água, mineração e outras classes.'); }
    h += figDisp(rows, 'amveg', 'amfoc', 'Vegetação nativa (2025) e focos de queimadas (2020–2025)');
    h += ranking(rows, 'amvvar', 10); h += ranking(rows, 'amfoc', 10);
    h += tabRegiao(rows, ['amveg', 'amvvar', 'ampas', 'amagr', 'amsil', 'amurb', 'amfoc'], 'Natureza e território por região intermediária', 'MapBiomas; INPE.');
    h += quadro(rows, ['amveg', 'amvvar', 'amagr', 'ampas', 'amsil', 'amurb', 'amfoc', 'cveg', 'tst', 'uvilha', 'app', 'ina', 'erv']);
    h += '</div>';
    h += met(`Vegetação nativa e sua variação 1985–2025: MapBiomas Coleção 11 (30 m), área de formações florestais, savânicas, campestres e áreas úmidas naturais ÷ área do município. Pastagem, agricultura, silvicultura e área urbanizada: MapBiomas 10 m, Coleção 2 (beta, 2023): resolução maior, mas ainda em teste. Focos de queimadas: INPE, satélite de referência (AQUA-MT), média anual 2020–2025 por 100 km²; um foco não é um incêndio, e incêndios pequenos ou sob nuvens não são detectados. Temperatura da superfície: Landsat 8/9 (estiagem de 2026), não é a temperatura do ar. Cobertura vegetal (NDVI ≥ 0,45) do Sentinel-2 inclui vegetação plantada. APP, inundação e erosão são estimativas do atlas e não substituem mapeamento oficial; as áreas de risco oficiais (SGB) estão na página "Riscos e clima".`, [R.mapb, R.inpe, R.landsat]);
    return h;
  };

  PG.qamb = (rows) => {
    const set = new Set(rows.map((m) => m.c));
    let h = kpis(rows, [['acg', '#6d4c41'], ['acg10', '#6d4c41'], ['iqr', '#00796b'], ['rsupc', '#00796b'], ['va', '#2e7d32'], ['sies7', '#1f78b4']]);
    const soma = (k) => rows.reduce((a, m) => a + (m.d[k] || 0), 0);
    const tot = soma('acTot'), rea = soma('acRea'), pos = soma('acPos');
    const vaA = conta(rows, 'va', (x) => x >= 80), iqrI = conta(rows, 'iqr', (x) => x <= 7);
    h += constatacoes([
      tot ? `O cadastro da CETESB lista ${NF(tot, 0)} áreas contaminadas ou reabilitadas ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}: ${NF(tot - rea, 0)} ainda em gerenciamento e ${NF(rea, 0)} reabilitadas para o uso declarado. Postos de combustível respondem por ${NF((100 * pos) / tot, 1)}% dos casos (${NF(pos, 0)}), seguidos pela indústria (${NF(soma('acInd'), 0)}).` : '',
      tot ? `Das áreas em gerenciamento, ${NF(soma('acInv'), 0)} estão sob investigação, ${NF(soma('acRc'), 0)} com risco confirmado, ${NF(soma('acRem'), 0)} em remediação, ${NF(soma('acReu'), 0)} em processo de reutilização e ${NF(soma('acMon'), 0)} em monitoramento para encerramento.` : '',
      frase(rows, 'acg10'),
      temInd('iqr') ? `${iqrI.n} municípios (${NF(iqrI.pop, 0)} habitantes) dispõem o lixo em aterros com IQR inadequado (até 7,0) em 2025.` : '',
      temInd('va') ? `Programa Município VerdeAzul (ciclo 2025–2026): ${vaA.n} municípios receberam nota 80 ou mais. ${frase(rows, 'va')}` : '']);
    h += bloco(async () => {
      const P = (await camada('bIqa')).filter((p) => set.has(String(p.cm))); if (!P.length) return '<p>Nenhum ponto de monitoramento da qualidade da água no recorte.</p>';
      const CL = ['Ótima', 'Boa', 'Regular', 'Ruim', 'Péssima'], COR = { 'Ótima': '#1565c0', 'Boa': '#2e7d32', 'Regular': '#f9a825', 'Ruim': '#e65100', 'Péssima': '#b71c1c' };
      const c24 = CL.map((t) => ({ n: t, v: P.filter((p) => p.t === t).length })); const nc = P.filter((p) => p.q != null).length;
      const anos = [2018, 2019, 2020, 2021, 2022, 2023, 2024]; const med = anos.map((a) => { const xs = P.map((p) => (p.s || []).find((s) => s[0] === a)).filter(Boolean).map((s) => s[1]); return { n: String(a), v: xs.length ? xs.reduce((x, y) => x + y, 0) / xs.length : 0, t: xs.length ? NF(xs.reduce((x, y) => x + y, 0) / xs.length, 1) : '—', n2: xs.length + ' pts' }; });
      const ambos = P.filter((p) => (p.s || []).some((s) => s[0] === 2018) && (p.s || []).some((s) => s[0] === 2024)); const dif = ambos.map((p) => p.s.find((s) => s[0] === 2024)[1] - p.s.find((s) => s[0] === 2018)[1]);
      const mel = dif.filter((d) => d >= 5).length, pio = dif.filter((d) => d <= -5).length;
      const ug = new Map(); P.forEach((p) => { if (p.q == null) return; const k = p.u || '—'; const x = ug.get(k) || { n: 0, s: 0, r: 0 }; x.n++; x.s += p.q; if (p.t === 'Ruim' || p.t === 'Péssima') x.r++; ug.set(k, x); });
      const piores = P.filter((p) => p.q != null).sort((a, b) => a.q - b.q).slice(0, 12);
      let o = `<div class="an-const"><h3>Qualidade da água dos rios (CETESB)</h3><ol><li>${nc} pontos com IQA em 2024 no recorte: ${c24.map((c) => `${c.v} ${c.n.toLowerCase()}`).join(', ')}. ${NF((100 * (c24[3].v + c24[4].v)) / nc, 1)}% estão em condição ruim ou péssima.</li>${ambos.length ? `<li>Comparando 2018 e 2024 nos ${ambos.length} pontos com os dois anos, ${mel} melhoraram 5 pontos ou mais no IQA, ${pio} pioraram 5 pontos ou mais e ${ambos.length - mel - pio} ficaram estáveis.</li>` : ''}<li>Pior ponto: ${esc(piores[0].r)} em ${esc(piores[0].m)} (${esc(piores[0].c)}), IQA ${piores[0].q}.</li></ol></div><div class="an-grade">`;
      o += figura('Pontos de monitoramento por classe do IQA, 2024', colunas(c24.map((c) => ({ ...c, t: String(c.v), cor: COR[c.n] })), { casas: 0, titY: 'pontos' }), 'CETESB, Rede Básica. IQA 2024 calculado pelo atlas com o método da CETESB (DBO estimada a partir do COT); conferência: em 2023, 98% dos pontos ficaram a até 3 pontos do valor oficial.');
      o += figura('IQA médio dos pontos, 2018–2024', colunas(med, { cor: '#1f78b4', casas: 1, titY: 'IQA médio' }), 'CETESB, Qualidade das águas interiores 2023 (Apêndice M) para 2018–2023; 2024 calculado pelo atlas. O conjunto de pontos muda de um ano para outro (número de pontos abaixo de cada ano).');
      o += figura('IQA por unidade de gerenciamento de recursos hídricos (UGRHI), 2024', tabela([{ t: 'UGRHI' }, { t: 'Pontos', num: 1 }, { t: 'IQA médio', num: 1 }, { t: 'Ruim ou péssimo', num: 1 }], [...ug.entries()].sort((a, b) => a[1].s / a[1].n - b[1].s / b[1].n).map(([k, x]) => [esc(k), x.n, NF(x.s / x.n, 1), `${x.r} (${NF((100 * x.r) / x.n, 0)}%)`])), 'CETESB. Média simples dos pontos; UGRHI segundo a Lei estadual 16.337/2016 (Plano Estadual de Recursos Hídricos).');
      o += figura('Pontos com a pior qualidade da água, 2024', tabela([{ t: 'Ponto' }, { t: 'Corpo d’água' }, { t: 'Município' }, { t: 'IQA', num: 1 }, { t: 'Classe' }], piores.map((p) => [esc(p.c), esc(p.r), esc(p.m), p.q, esc(p.t)])), 'CETESB, Rede Básica.');
      return o + '</div>';
    });
    h += bloco(async () => {
      const P = (await camada('bAr')).filter((p) => set.has(String(p.cm))); if (!P.length) return '<p>Nenhuma estação de qualidade do ar da CETESB no recorte.</p>';
      const g = new Map(); P.forEach((p) => g.set(p.t, (g.get(p.t) || 0) + 1));
      const lin = [...g.entries()].sort((a, b) => b[1] - a[1]);
      return `<div class="an-grade">${figura(`Estações de qualidade do ar pela pior média anual de 2025 (${P.length} estações)`, tabela([{ t: 'Situação frente ao Decreto 59.113/2013' }, { t: 'Estações', num: 1 }], lin.map(([t, n]) => [esc(t), n])), 'CETESB, Qualidade do ar no estado de São Paulo 2025, Apêndice 4. Pior situação entre MP10, MP2,5 e NO₂ (médias anuais) frente aos padrões intermediários (MI1 a MI3) e final (PF). O ozônio, avaliado por máxima de 8 horas, aparece na ficha de cada estação.')}${figura('Estações e situação', tabela([{ t: 'Estação' }, { t: 'Município' }, { t: 'Rede' }, { t: 'Situação' }], P.slice().sort((a, b) => a.m.localeCompare(b.m, 'pt')).map((p) => [esc(p.n), esc(p.m), esc(p.r || ''), esc(p.t)]), { h: 420 }), 'CETESB.')}</div>`;
    });
    h += `<div class="an-grade">${blocoMapa('acg10')}${blocoMapa(temInd('iqr') ? 'iqr' : 'va')}`;
    if (tot) { const at = [['acPos', 'Postos de combustível'], ['acInd', 'Indústria'], ['acCom', 'Comércio'], ['acRes', 'Resíduos (aterros e afins)'], ['acOut', 'Outras atividades']]; h += figura(`Áreas contaminadas e reabilitadas por atividade (${esc(nomeRec())})`, barrasH(at.map(([k, n]) => ({ n, v: soma(k), t: NF(soma(k), 0) + ` (${NF((100 * soma(k)) / tot, 1)}%)` })), { cor: '#6d4c41', casas: 0 }), 'CETESB, cadastro de áreas contaminadas e reabilitadas (SIGAM), consulta de 09/12/2026. Classificação de atividade da CETESB.'); const et = [['acInv', 'Sob investigação'], ['acRc', 'Risco confirmado'], ['acRem', 'Em remediação'], ['acReu', 'Em reutilização'], ['acMon', 'Monitoramento p/ encerramento'], ['acRea', 'Reabilitada']]; h += figura('Etapa do gerenciamento', barrasH(et.map(([k, n]) => ({ n, v: soma(k), t: NF(soma(k), 0) })), { cor: '#8d6e63', casas: 0 }), 'CETESB. Etapas definidas pela Lei estadual 13.577/2009 e pelo Decreto 59.263/2013.'); }
    h += ranking(rows, 'acg', 10); h += ranking(rows, 'va', 10);
    h += figDisp(rows, 'va', 'igam', 'Nota no VerdeAzul (2025–2026) e instrumentos de gestão ambiental (MUNIC)');
    h += tabRegiao(rows, ['acg10', 'iqr', 'rsupc', 'va', 'sies7', 'igam'], 'Qualidade ambiental por região intermediária', 'CETESB; Semil; SINISA; IBGE, MUNIC.');
    h += quadro(rows, ['acg', 'acg10', 'iqr', 'rsupc', 'va', 'va24', 'sies7', 'igam', 'finAmb', 'finAmbP']);
    h += '</div>';
    h += met(`Água: Índice de Qualidade das Águas (IQA, 0 a 100) da CETESB, que combina 9 parâmetros (oxigênio dissolvido, coliformes termotolerantes, pH, DBO, temperatura, nitrogênio total, fósforo total, turbidez e sólidos totais) para avaliar a água bruta destinada ao abastecimento após tratamento convencional. Classes: ótima (79–100), boa (51–79), regular (36–51), ruim (19–36), péssima (≤ 19). Ar: médias anuais de 2025 comparadas aos padrões do Decreto estadual 59.113/2013; estações com dados insuficientes estão sinalizadas na ficha. Áreas contaminadas: cadastro da CETESB; a contagem por habitante não mede o risco, que depende do contaminante e do uso do local. IQR: nota do aterro (0 a 10). VerdeAzul: nota do programa estadual (0 a 100), que depende da adesão e da entrega de informações pelo município.`, [R.iqa, R.ar, R.dec, R.ac, R.iqr, R.va, R.munic]);
    return h;
  };

  PG.desas = (rows) => {
    const set = new Set(rows.map((m) => m.c));
    let h = kpis(rows, [['dsT', '#0b6e99'], ['dsObt', '#b71c1c'], ['rsPes', '#c62828'], ['s2rec', '#0b6e99'], ['seegB', '#37474f'], ['seegPc', '#37474f']]);
    const sgb = conta(rows, 'rsSet', (x) => x > 0); const tipos = [['dsInu', 'Inundações, enxurradas e alagamentos'], ['dsTemp', 'Tempestades'], ['dsSeca', 'Estiagens e secas'], ['dsMm', 'Deslizamentos e erosão'], ['dsFogo', 'Incêndios florestais']].filter((t) => temInd(t[0]));
    const S = (k) => rows.reduce((a, m) => a + (v(m, k) || 0), 0);
    const nenhum = conta(rows, 'dsT', (x) => x === 0);
    h += constatacoes([
      temInd('dsT') ? `De 1991 a 2025 foram registrados ${NF(S('dsT'), 0)} desastres naturais ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')} (sem epidemias), ${NF(S('dsT10'), 0)} deles de 2016 a 2025. Por tipo: ${tipos.map(([k, n]) => `${n.toLowerCase()} ${NF(S(k), 0)}`).join('; ')}. ${nenhum.n} municípios não têm nenhum registro, o que pode indicar ausência de desastres ou de notificação.` : '',
      temInd('dsT') && todoEstado(rows) ? (() => { const o = est(rows, 'dsT'); return `${esc(o.hi.m.n)} lidera o número de registros (${NF(o.hi.x, 0)}), à frente da capital. Isso reflete, provavelmente, quanto cada prefeitura registra no S2iD, e não que lá ocorram mais desastres: compare municípios com cautela.`; })() : '',
      temInd('dsObt') ? (() => { const o = est(rows, 'dsObt'); return o ? `Os registros somam ${NF(o.soma, 0)} mortes. O maior número é o de ${esc(o.hi.m.n)} (${NF(o.hi.x, 0)}); os 5 municípios com mais mortes somam ${NF(o.top5, 1)}% do total, e ${o.zeros} de ${o.n} municípios não registraram nenhuma.` : ''; })() : '',
      temInd('rsPes') ? `O Serviço Geológico do Brasil setorizou ${NF(S('rsSet'), 0)} áreas de risco geológico alto ou muito alto em ${sgb.n} municípios do recorte, onde vivem cerca de ${NF(S('rsPes'), 0)} pessoas. Municípios não setorizados, como a capital, aparecem sem dado: isso não significa ausência de risco.` : '',
      frase(rows, 's2rec'),
      temInd('seegB') ? `Emissões brutas de gases de efeito estufa em 2025: ${todoEstado(rows) ? `${NF(recVal(rows, 'seegB') / 1e3, 1)} milhões de t CO2e no estado (SEEG), ${fx('seegPc', recVal(rows, 'seegPc'))}; desse total, ${NF(S('seegB') / 1e3, 1)} milhões são atribuídos a municípios e o restante (transporte aéreo e hidroviário, parte da energia e dos processos industriais) o SEEG só aloca ao estado` : `${NF(S('seegB') / 1e3, 1)} milhões de t CO2e atribuídos aos municípios do recorte, ${fx('seegPc', recVal(rows, 'seegPc'))}`}. ${(() => { const ng = rows.filter((m) => (v(m, 'seegB') || 0) < 0); return ng.length ? `Em ${ng.length} município${ng.length > 1 ? 's' : ''} (${ng.map((m) => esc(m.n)).join(', ')}) o total sai negativo porque o SEEG registra valores negativos na disposição final de resíduos em aterros sanitários, o que abate as demais emissões do município.` : ''; })()} ${frase(rows, 'seegPc')}` : '',
      temInd('dc_inst') ? (() => { const c = conta(rows, 'dc_prr', (x) => x > 0); const a = conta(rows, 'dc_alerta', (x) => x > 0); return `Pela MUNIC 2025, ${c.n} de ${rows.length} municípios têm plano municipal de redução de riscos e ${a.n} têm sistema de alerta antecipado de desastres. ${frase(rows, 'dc_inst')}`; })() : '',
      temInd('mg_clima') ? (() => { const c = conta(rows, 'mg_clima', (x) => x > 0); return `${c.n} de ${rows.length} municípios declararam ter lei ou plano sobre mudança do clima (MUNIC 2023/2025), cobrindo ${pctPop(rows, c)} da população.`; })() : '']);
    h += `<div class="an-grade">${blocoMapa('dsInu')}${blocoMapa(temInd('rsPesP') ? 'rsPesP' : 'dsMm')}`;
    if (tipos.length) h += figura(`Desastres registrados por tipo, 1991–2025 (${esc(nomeRec())})`, barrasH(tipos.map(([k, n]) => ({ n, v: S(k), t: NF(S(k), 0) })), { cor: '#0b6e99', casas: 0 }), 'Atlas Digital de Desastres no Brasil v1.1 (MIDR/SEDEC e UFSC/Ceped), a partir do S2iD. Exclui epidemias.');
    h += bloco(async () => {
      const P = (await camada('bRisco')).filter((p) => set.has(String(p.cm))); if (!P.length) return '';
      const tp = new Map(); P.forEach((p) => { const k = p.t || 'Outro'; const x = tp.get(k) || { n: 0, p: 0, ma: 0 }; x.n++; x.p += p.ps || 0; if (/muito/i.test(p.gr)) x.ma++; tp.set(k, x); });
      return `<div class="an-grade">${figura(`Setores de risco geológico do SGB por processo (${P.length} setores)`, tabela([{ t: 'Processo' }, { t: 'Setores', num: 1 }, { t: 'Grau muito alto', num: 1 }, { t: 'Pessoas estimadas', num: 1 }], [...tp.entries()].sort((a, b) => b[1].n - a[1].n).map(([k, x]) => [esc(k), x.n, x.ma, NF(x.p, 0)])), 'SGB, Setorização de Áreas de Risco Geológico, 2012–2026 (consulta de 09/12/2026). Pessoas estimadas pelo SGB em cada setor no ano do mapeamento.')}</div>`;
    });
    h += figDisp(rows, 'dsInu', 'dsDes10', 'Inundações registradas e desabrigados e desalojados por 10 mil habitantes, 1991–2025');
    h += ranking(rows, 'dsT', 10); h += ranking(rows, 'rsPes', 10); h += ranking(rows, 'seegPc', 10);
    if (temInd('seegB')) { const se = [['seegEne', 'Energia'], ['seegAgro', 'Agropecuária'], ['seegMut', 'Mudança de uso da terra'], ['seegRes', 'Resíduos']]; const tot = S('seegB'); h += figura(`Emissões brutas por setor, 2025 (${esc(nomeRec())})`, barrasH(se.map(([k, n]) => { const s = rows.reduce((a, m) => a + ((v(m, k) || 0) / 100) * (v(m, 'seegB') || 0), 0); return { n, v: (100 * s) / tot, t: NF((100 * s) / tot, 1) + '%' }; }), { cor: '#37474f', max: 100 }), 'SEEG 14.0, emissões brutas atribuídas aos municípios (GWP-AR5). Processos industriais são o restante; parte das emissões do estado não é alocada a municípios pelo SEEG.'); }
    { const g = new Map(); rows.forEach((m) => { const k = m.d.nm_rgint || '—'; const x = g.get(k) || [0, 0]; x[1]++; if (v(m, 'rsSet') != null) x[0]++; g.set(k, x); }); const cob = [...g.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt')).map(([k, x]) => `${esc(k)} ${x[0]} de ${x[1]}`).join('; ');
      h += tabRegiao(rows, ['dsT', 'dsInu', 'dsMm', 'dsObt', 'rsPes', 'rsPesP', 's2rec', 'seegPc'], 'Riscos, desastres e emissões por região intermediária', `Desastres e mortes: Atlas Digital de Desastres v1.1, 1991–2025; exclui 7 registros de doenças infecciosas (13 óbitos), que somariam 2.788 registros e 790 mortes no estado. Reconhecimentos: S2iD, 2013–2025, sem os de doenças infecciosas. Emissões: SEEG 14.0, emissões brutas atribuídas aos municípios. Pessoas em áreas de risco: só municípios setorizados pelo SGB, que por região são: ${cob}. Região com poucos municípios setorizados aparece com valor baixo por falta de mapeamento, não por ausência de risco.`); }
    h += quadro(rows, ['dsT', 'dsT10', 'dsInu', 'dsMm', 'dsSeca', 'dsTemp', 'dsFogo', 'dsObt', 'dsDes10', 'dsPrej', 's2rec', 'rsSet', 'rsPes', 'rsPesP', 'seegB', 'seegPc', 'seegVar']);
    h += '</div>';
    h += met(`Desastres: registros oficiais compilados pelo Atlas Digital de Desastres no Brasil (v1.1), 1991–2025, a partir de formulários FIDE/AVADAN e do S2iD; contam o que o município notificou ao governo federal, por isso municípios que notificam menos aparecem com menos desastres. Epidemias foram excluídas. Danos e prejuízos em valores corrigidos pelo IGP-DI para dezembro de 2022, como o Atlas Digital os publica. Reconhecimentos: portarias federais de situação de emergência ou estado de calamidade pública (S2iD, 2013–2025). Áreas de risco: setorização do SGB (risco geológico alto e muito alto a deslizamentos, inundações, enxurradas e erosão), feita em 102 municípios paulistas de 2012 a 2026; não inclui os mapeamentos do IPT e da Defesa Civil estadual, nem os da capital. Emissões: SEEG coleção 14.0, emissões brutas (sem remoções) em CO2e pelo GWP do AR5 do IPCC.`, [R.atlasd, R.s2id, R.sgb, R.seeg, R.munic]);
    return h;
  };

  PG.desig = (rows) => {
    const opc = ['esg', 'agu', 'alf', 'dub', 'des', 'oni', 'arb', 'pav', 'cveg', 'uvilha', 'ivse', 'sadrsai', 'idai', 'tf03', 'bfMil', 'desoc', 'rsPesP'].filter(temInd);
    const ind = estado.desigInd && temInd(estado.desigInd) ? estado.desigInd : opc[0];
    const quint = (chave) => { const ord = rows.filter((m) => v(m, chave) != null && m.d.p).sort((a, b) => v(a, chave) - v(b, chave)); const tot = ord.reduce((s, m) => s + m.d.p, 0); const gr = [[], [], [], [], []]; let acc = 0; ord.forEach((m) => { const k = Math.min(4, Math.floor((acc / tot) * 5)); gr[k].push(m); acc += m.d.p; }); return gr; };
    const gR = quint('rme'), gP = quint('ppa'); const i = IND[ind];
    const lin = opc.map((id) => { const a = A.wavg(gR[0], id), b = A.wavg(gR[4], id); return { id, a, b, r: isNum(a) && isNum(b) && a ? b / a : null }; });
    const pioresRaz = lin.filter((l) => l.r != null && IND[l.id].sentido !== 'neutro' && l.id !== 'rsPesP').map((l) => ({ ...l, gap: IND[l.id].sentido === 'pior_maior' ? l.a / l.b : l.b / l.a })).sort((x, y) => y.gap - x.gap).slice(0, 3);
    const rq = gR.map((g) => [g.length, A.wavg(g, 'rme')]);
    let h = kpis(rows, [['rme', '#8d6e00'], ['rmd', '#8d6e00'], ['ppa', '#6a1b9a'], ['alf', '#c62828'], ['ivse', '#37474f'], ['bfMil', '#c2410c']]);
    h += constatacoes([
      `Os municípios foram ordenados pela renda média do responsável e divididos em cinco grupos com a mesma população. O grupo mais pobre reúne ${rq[0][0]} municípios com renda média de R$ ${NF(rq[0][1], 0)}; o mais rico, ${rq[4][0]} municípios com R$ ${NF(rq[4][1], 0)} (${NF(rq[4][1] / rq[0][1], 2)} vezes mais).`,
      pioresRaz.length ? `As maiores distâncias entre o quintil mais pobre e o mais rico estão em: ${pioresRaz.map((l) => `${esc(lc(IND[l.id].nome))} (${fx(l.id, l.a)} × ${fx(l.id, l.b)})`).join('; ')}.` : '',
      (() => { const a = A.wavg(gP[4], 'rme'), b = A.wavg(gP[0], 'rme'); return isNum(a) && isNum(b) ? `Nos municípios com maior proporção de pessoas pretas e pardas (último quintil), a renda média do responsável é R$ ${NF(a, 0)}, contra R$ ${NF(b, 0)} no quintil com menor proporção.` : ''; })(),
      frase(rows, 'ivsa')]);
    h += `<p><label>Indicador para comparar entre quintis: <select class="sel" id="anDesigInd">${opc.map((id) => `<option value="${id}"${id === ind ? ' selected' : ''}>${esc(IND[id].nome)} (${esc(IND[id].ano)})</option>`).join('')}</select></label></p>`;
    const barQ = (gr, rot) => colunas(gr.map((g, k) => ({ n: `${k + 1}º quintil`, n2: rot[k] || `${g.length} munic.`, v: A.wavg(g, ind) || 0, t: NF(A.wavg(g, ind), i.casas) })), { cor: corSent(ind), casas: i.casas, titY: i.unidade });
    h += '<div class="an-grade">';
    h += figura(`${esc(i.nome)} por quintil de população segundo a renda média do município, ${esc(i.ano)}`, barQ(gR, ['renda mais baixa', '', '', '', 'renda mais alta']), 'Municípios ordenados pela renda média do responsável (Censo 2022) e agrupados em cinco grupos com população igual; valor do grupo por média ponderada.');
    h += figura(`${esc(i.nome)} por quintil de população segundo a proporção de pessoas pretas e pardas, ${esc(i.ano)}`, barQ(gP, ['menor % negra', '', '', '', 'maior % negra']), 'Cor ou raça: IBGE (preta + parda). Recorte por município: a desigualdade dentro das cidades aparece no mapa por setor.');
    h += figDisp(rows, 'rme', ind);
    h += figura('Quintil de renda mais baixa e mais alta: comparação de indicadores', tabela([{ t: 'Indicador' }, { t: '1º quintil (renda baixa)', num: 1 }, { t: '5º quintil (renda alta)', num: 1 }, { t: 'Razão 5º/1º', num: 1 }], lin.map((l) => [esc(IND[l.id].nome) + ', ' + esc(IND[l.id].ano), fx(l.id, l.a), fx(l.id, l.b), l.r != null ? NF(l.r, 2) : '—'])), 'Quintis de população segundo a renda média municipal (Censo 2022).');
    h += quadro(rows, ['rme', 'rmd', 'ppa', 'alf', 'ivsa', 'ivse', 'bfMil', 'desoc']);
    h += '</div>';
    h += met(`Os quintis reúnem municípios em ordem de renda até somar um quinto da população do recorte; assim cada grupo representa o mesmo número de pessoas (a cidade de São Paulo, sozinha, ocupa mais de um quarto do estado e fica inteira no grupo em que cai). Valores de cada grupo: média ponderada (população, domicílios ou moradores do entorno, conforme o indicador). A análise é municipal: médias municipais escondem a desigualdade dentro das cidades, que deve ser lida no mapa por setor censitário. Renda média do responsável: rendimento nominal mensal do responsável pelo domicílio, em R$ de julho de 2022.`, [R.censo, R.bf]);
    return h;
  };

  PG.ods = (rows) => {
    const pct = (f) => (rows.filter(f).length / rows.length) * 100;
    const card = (ods, cor, tit, id, meta, f) => { const i = IND[id]; if (!i) return ''; const c = conta(rows, id, f); const p = (c.n / rows.length) * 100; return `<div class="ods" style="--c:${cor}"><small>ODS ${ods}</small><h4>${esc(tit)}</h4><div class="v">${fxv(id, recVal(rows, id))}</div><small>${esc(i.nome)}, ${esc(i.ano)}</small><div class="barra-p"><i style="width:${p.toFixed(1)}%"></i></div><small>${c.n} de ${rows.length} municípios (${NF(p, 0)}%; ${pctPop(rows, c)} da população) ${esc(meta)}</small></div>`; };
    let h = `<p>Indicadores do atlas associados aos Objetivos de Desenvolvimento Sustentável (Agenda 2030), ${emRec().replace(/^N/, 'n').replace(/^E/, 'e')}. Cada cartão mostra o valor do recorte e quantos municípios (e qual parcela da população) atingem a referência indicada.</p><div class="ods-grade">`;
    h += card('1', '#e5243b', 'Proteção social', 'bfMil', 'com até 30 famílias no Bolsa Família por mil hab.', (x) => x <= 30);
    h += card('1 e 10', '#e5243b', 'Renda', 'rme', 'com renda média acima de R$ 2.500', (x) => x > 2500);
    h += card('3', '#4c9f38', 'Saúde e saneamento', 'sadrsai', 'com menos de 3 internações DRSAI por 10 mil hab. ao ano', (x) => x < 3);
    h += card('3', '#4c9f38', 'Acesso à atenção básica', 'acubs', 'com 90% ou mais da população a até 2 km de UBS', (x) => x >= 90);
    h += card('4', '#c5192d', 'Creche (meta 1 do PNE)', 'tf03', 'com 50% ou mais das crianças de 0 a 3 anos na creche', (x) => x >= 50);
    h += card('4', '#c5192d', 'Ensino médio', 'idem', 'com IDEB 5,2 ou mais (rede pública)', (x) => x >= 5.2);
    h += card('4', '#c5192d', 'Alfabetização', 'alf', 'com analfabetismo abaixo de 3%', (x) => x < 3);
    h += card('6', '#26bde2', 'Água', 'agu', 'com 99% ou mais de água da rede', (x) => x >= 99);
    h += card('6', '#26bde2', 'Esgotamento', 'esg', 'com 90% ou mais de esgoto na rede (meta 2033)', (x) => x >= 90);
    h += card('6', '#26bde2', 'Tratamento de esgoto', 'sies7', 'que tratam 90% ou mais do esgoto (SINISA)', (x) => x >= 90);
    h += card('8', '#a21942', 'Trabalho', 'desoc', 'com desocupação abaixo de 5%', (x) => x < 5);
    h += card('11', '#fd9d24', 'Vulnerabilidade urbana', 'ivsa', 'com IVSA abaixo de 20', (x) => x < 20);
    h += card('11', '#fd9d24', 'Resíduos', 'iqr', 'com aterro adequado (IQR acima de 7,0)', (x) => x > 7);
    h += card('11', '#fd9d24', 'Arborização das ruas', 'arb', 'com 80% ou mais de moradores em ruas arborizadas', (x) => x >= 80);
    h += card('13', '#3f7e44', 'Política climática', 'mg_clima', 'com lei ou plano de mudança do clima', (x) => x > 0);
    h += card('13', '#3f7e44', 'Focos de calor', 'amfoc', 'com menos de 1 foco por 100 km² ao ano', (x) => x < 1);
    h += card('15', '#56c02b', 'Vegetação nativa', 'amveg', 'com 20% ou mais de vegetação nativa', (x) => x >= 20);
    h += '</div>';
    const ids = ['agu', 'esg', 'tf03', 'idem', 'desoc', 'bfMil', 'ivsa', 'amveg'].filter(temInd);
    h += `<div class="an-grade">${tabRegiao(rows, ids, 'Indicadores ODS por região intermediária, 2022 a 2026', 'Fontes: IBGE, Censo 2022; INEP; CGU; MapBiomas; elaboração própria (IVSA).')}</div>`;
    h += met(`As referências dos cartões são parâmetros de leitura do atlas, escolhidos por terem base legal ou programática (Marco Legal do Saneamento, PNE, metas nacionais do IDEB, Código Florestal), e não metas oficiais dos ODS para cada município. A correspondência com as metas da Agenda 2030 é aproximada e deve ser lida como apoio ao planejamento.`, [R.agenda, R.marco, R.pne, R.censo]);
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
    h += `<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-end"><div><div class="peq" style="font:600 11px var(--f-m);letter-spacing:.06em;text-transform:uppercase;color:var(--gold)">Analisar · ${esc(nomeRec())}</div><h2>${esc(pg.t)}</h2><p class="peq">${esc(pg.s)}.</p></div><div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap"><label class="campo"><span>Recorte</span><select class="sel" id="anRec">${recs.map((r) => `<option value="${esc(r.id)}"${r.id === estado.rec ? ' selected' : ''}>${esc(r.n)}</option>`).join('')}</select></label><label class="campo"><span>Rankings de taxas</span><select class="sel" id="anPop"><option value="0"${!estado.popMin ? ' selected' : ''}>Todos os municípios</option><option value="20000"${estado.popMin === 20000 ? ' selected' : ''}>20 mil hab. ou mais</option><option value="50000"${estado.popMin === 50000 ? ' selected' : ''}>50 mil hab. ou mais</option><option value="100000"${estado.popMin === 100000 ? ' selected' : ''}>100 mil hab. ou mais</option></select></label><button type="button" class="btn" id="anCsv">CSV da página</button><button type="button" class="btn" id="anPdf">Baixar PDF (A4)</button><button type="button" class="btn" id="anPrint">Imprimir</button></div></div>`;
    ASYNC.length = 0;
    try { h += (PG[pg.id] || PG.sanea)(rows); } catch (e) { console.error(e); h += `<p>Não foi possível montar esta análise (${esc(e.message)}).</p>`; }
    let citaTxt = ''; try { citaTxt = window.ABNT.texto(A.citaItem(`Análise: ${pg.t}`, nomeRec())).replace(/^\s*Como citar:\s*/i, ''); } catch (e) { citaTxt = ''; }
    h += `<div class="an-cite"><b>Como citar esta análise</b><p>${esc(citaTxt)}</p><p class="peq">Elaboração: Profa. Dra. Sandra Medina Benini e Prof. Dr. Ricardo Miranda dos Santos. Instituto ANAP, Tupã-SP.</p></div>`;
    box.innerHTML = h;
    box.querySelectorAll('canvas[data-mapa]').forEach((c) => miniMapa(c, c.dataset.mapa, rows, box.querySelector(`[data-leg="${c.dataset.mapa}"]`)));
    $('#anRec', box).onchange = (e) => { estado.rec = e.target.value; render(pg.id, box, A); };
    const di = $('#anDesigInd', box); if (di) di.onchange = (e) => { estado.desigInd = e.target.value; render(pg.id, box, A); };
    $('#anCsv', box).onclick = () => csvPagina(pg, rows);
    $('#anPrint', box).onclick = () => { document.body.classList.add('imp-an'); const sai = () => { document.body.classList.remove('imp-an'); removeEventListener('afterprint', sai); }; addEventListener('afterprint', sai); window.print(); };
    $('#anPdf', box).onclick = (e) => pdfPagina(pg, box, e.currentTarget, citaTxt);
    $('#anPop', box).onchange = (e) => { estado.popMin = +e.target.value; render(pg.id, box, A); };
    ASYNC.splice(0).forEach(([k, fn]) => { const el = box.querySelector(`[data-async="${k}"]`); if (!el) return; fn().then((x) => { el.innerHTML = x || ''; }).catch((e) => { console.error(e); el.innerHTML = `<p class="peq">Não foi possível carregar os pontos (${esc(e.message)}).</p>`; }); });
  }

  // PDF A4 retrato da página de análise: blocos inteiros por página (não corta gráfico nem tabela), cabeçalho, rodapé e "Como citar"
  async function pdfPagina(pg, box, bt, citaTxt) {
    const rot = bt.textContent; bt.disabled = true; bt.textContent = 'Gerando PDF…';
    const wOld = box.style.width, mOld = box.style.maxWidth;
    const temaOld = document.documentElement.dataset.tema; delete document.documentElement.dataset.tema; // PDF sempre no tema claro
    try {
      await A.carregaScript(A.VENDOR + 'html2canvas.min.js'); await A.carregaScript(A.VENDOR + 'jspdf.umd.min.js');
      box.style.width = '1000px'; box.style.maxWidth = '1000px'; await new Promise((r) => setTimeout(r, 120));
      const tit = box.querySelector('h2') ? box.querySelector('h2').parentElement : null;
      const els = [tit, ...box.querySelectorAll('.an-kpis, .an-const, figure.cartao, .ods-grade, .nota-met, .an-refs')].filter(Boolean).filter((e, i, arr) => !arr.some((o) => o !== e && o.contains(e)));
      const { jsPDF } = window.jspdf; const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const M = 10, W = 190, TOP = M + 10, BASE = 297 - M - 8, PX = W / 1000; let y = TOP, x = M, linhaH = 0, pag = 1;
      const cab = `Atlas Interativo de São Paulo · Analisar: ${pg.t} · ${nomeRec()}`;
      const moldura = () => { pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8.5); pdf.setTextColor(13, 43, 62); pdf.text(cab, M, M + 4); pdf.setDrawColor(168, 120, 28); pdf.setLineWidth(0.4); pdf.line(M, M + 6.5, 210 - M, M + 6.5); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(90, 100, 95); pdf.text('Elaboração: Profa. Dra. Sandra Medina Benini e Prof. Dr. Ricardo Miranda dos Santos · Instituto ANAP, Tupã-SP', M, 297 - M - 2); };
      const novaPag = () => { pdf.addPage(); pag++; moldura(); y = TOP; x = M; linhaH = 0; };
      moldura();
      for (const el of els) {
        const cv = await window.html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
        const wmm = Math.min(W, (cv.width / 2) * PX), hmm = (cv.height / 2) * PX; const meia = wmm < W * 0.6;
        if (meia && x > M && x + wmm <= M + W + 0.5) { /* ao lado do anterior */ } else { y += linhaH ? linhaH + 3 : 0; x = M; linhaH = 0; }
        if (y + Math.min(hmm, BASE - TOP) > BASE) { novaPag(); }
        if (hmm <= BASE - y) { pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', x, y, wmm, hmm); linhaH = Math.max(linhaH, hmm); x += wmm + 3; if (!meia) { y += hmm + 3; x = M; linhaH = 0; } continue; }
        // bloco maior que a página: fatia
        let ini = 0; const pxPorMm = cv.height / hmm;
        while (ini < cv.height - 1) { const cabe = (BASE - y) * pxPorMm; const alt = Math.min(cabe, cv.height - ini); const pc = document.createElement('canvas'); pc.width = cv.width; pc.height = Math.round(alt); pc.getContext('2d').drawImage(cv, 0, -Math.round(ini)); pdf.addImage(pc.toDataURL('image/jpeg', 0.92), 'JPEG', M, y, wmm, alt / pxPorMm); ini += alt; y += alt / pxPorMm + 3; if (ini < cv.height - 1) novaPag(); }
        x = M; linhaH = 0;
      }
      y += linhaH ? linhaH + 4 : 4; if (y > BASE - 40) novaPag();
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10.5); pdf.setTextColor(13, 43, 62); pdf.text('Como citar', M, y + 4);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(30, 40, 35); const lin = pdf.splitTextToSize(citaTxt || '', W); pdf.text(lin, M, y + 10);
      pdf.setFontSize(8); pdf.setTextColor(90, 100, 95); pdf.text(pdf.splitTextToSize('Os textos de "O que os dados mostram" são gerados a partir dos dados do recorte escolhido. Fontes, fórmulas e limitações de cada indicador: https://amigosdanatureza.org/atlas-sp/interativo/#fontes', W), M, y + 12 + lin.length * 4.2);
      const tot = pdf.getNumberOfPages(); for (let k = 1; k <= tot; k++) { pdf.setPage(k); pdf.setFontSize(7.5); pdf.setTextColor(90, 100, 95); pdf.text(`${k}/${tot}`, 210 - M, 297 - M - 2, { align: 'right' }); }
      const nome = `atlas-sp_analise_${pg.id}${estado.rec ? '_' + estado.rec.replace(/[^a-z0-9]+/gi, '-') : ''}.pdf`;
      window.baixarArquivo(pdf.output('blob'), nome);
    } catch (e) { console.error(e); alert('Não foi possível gerar o PDF: ' + e.message); }
    finally { if (temaOld) document.documentElement.dataset.tema = temaOld; box.style.width = wOld; box.style.maxWidth = mOld; bt.disabled = false; bt.textContent = rot; }
  }
  const IDS_PG = { evolucao: ['p', 'p10', 'var', 'cri', 'ido', 'p017', 'pc03', 'pc45', 'pc614', 'pc1517', 'pc1824', 'ppa', 'ind', 'qui', 'mor', 'purb'], sanea: ['agu', 'agd', 'esg', 'ade', 'fos', 'pre', 'lix', 'ban', 'sies1', 'sies7', 'iqr', 'rsupc', 'sadrsai'], saude: ['dub', 'dho', 'acubs', 'saubs', 'saleit', 'sadrsai', 'saresp', 'sadeng', 'smInf', 'smNeo', 'smPre7', 'smAdol', 'smBpn', 'smDcnt', 'smMed', 'smEnf', 'smEsf', 'rme'], educacao: ['tf03', 'tf45', 'tf614', 'tf1517', 'tf1824', 'mtBas', 'mtCre', 'mtCreC', 'mtPre', 'mtEm', 'mtProf', 'mtEja', 'mtEsp', 'idai', 'idaf', 'idem', 'tdiEf', 'tdiEm', 'abEf', 'abEm', 'alf', 'grad', 'gradMil', 'supM', 'supSede'], social: ['bfFam', 'bfMil', 'bfVal', 'bfMed', 'desoc', 'partic', 'rendOc', 'rme', 'rmd', 'ivsa'], emprego: ['rais', 'raisPc', 'rInd', 'rCom', 'rSer', 'rAdm', 'rAgr', 'cag25', 'cag26', 'cag25r', 'salMed', 'salSM', 'empMil', 'assPc', 'desoc', 'partic', 'rendOc', 'ecpib', 'ecpc', 'agVal', 'agValHa', 'pcBov', 'pcLeite'], amb: ['amveg', 'amvvar', 'amfoc', 'amurb', 'ampas', 'amagr', 'amsil', 'cveg', 'ndvi', 'tst', 'uvilha', 'app', 'ina', 'erv'], qamb: ['acg', 'acg10', 'acTot', 'acRea', 'acPos', 'acInd', 'iqr', 'rsupc', 'va', 'va24', 'sies7', 'igam', 'finAmb', 'finAmbP'], desas: ['dsT', 'dsT10', 'dsInu', 'dsMm', 'dsSeca', 'dsTemp', 'dsFogo', 'dsObt', 'dsDes10', 'dsPrej', 's2rec', 'rsSet', 'rsPes', 'rsPesP', 'seegB', 'seegPc', 'seegVar', 'mg_clima', 'dc_inst', 'dc_prr', 'dc_carta', 'dc_alerta'], desig: ['rme', 'rmd', 'ppa', 'alf', 'esg', 'agu', 'dub', 'des', 'oni', 'arb', 'ivse', 'ivsa', 'idai', 'tf03', 'bfMil', 'desoc'], ods: ['bfMil', 'rme', 'sadrsai', 'acubs', 'tf03', 'idem', 'alf', 'agu', 'esg', 'sies7', 'desoc', 'ivsa', 'iqr', 'arb', 'mg_clima', 'amfoc', 'amveg'] };
  function csvPagina(pg, rows) {
    const ids = (IDS_PG[pg.id] || []).filter((id) => IND[id] || id === 'p10');
    const cab = ['cod_ibge', 'municipio', 'regiao_intermediaria', 'populacao_2022', ...ids.filter((id) => id !== 'p').map((id) => IND[id] ? `${IND[id].nome} (${IND[id].unidade}), ${IND[id].ano}` : 'populacao_2010')];
    const ls = rows.map((m) => [m.c, m.n, m.d.nm_rgint || '', m.d.p, ...ids.filter((id) => id !== 'p').map((id) => m.d[id])]);
    A.baixaCSV(cab, ls, `atlas-sp_analisar_${pg.id}${estado.rec ? '_' + estado.rec.replace(/[^a-z0-9]+/gi, '-') : ''}.csv`, A.citaItem(`Análise: ${pg.t}`, nomeRec()));
  }
  window.ANALISAR = { render };
})();
