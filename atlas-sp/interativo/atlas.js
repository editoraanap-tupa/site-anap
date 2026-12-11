/* Atlas Interativo de São Paulo — Instituto ANAP
   Motor do mapa em canvas (sem Leaflet/OpenLayers), seguindo o modelo do Atlas Interativo de Mato Grosso:
   vista estadual por município, setores censitários sob demanda (pacotes ../mun/), legenda com ano, seta de norte NG/NM
   com declinação WMM-2025, escala dinâmica, coordenadas GMS e UTM, quintis/intervalos iguais, "sem dado" ≠ "oculto pelo IBGE",
   ficha, comparativo com média ponderada, painéis temáticos, link no hash, tema claro/escuro, PNG/PDF A4 300 dpi e CSV. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const VENDOR = '../../vendor/', PKG = '../mun/', CTX = '../contexto.json', HIDRO_SP = '../hidro_sp.json';
  const OC = 'X'; // valor oculto pelo IBGE (sigilo)
  const R_TERRA = 6371.0088;
  const O = [-48.5, -22.4]; // origem local das geometrias do estado
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const NF = (v, d = 1) => (v == null || v === '' || isNaN(v)) ? '—' : Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pausa = () => new Promise((r) => setTimeout(r, 0));
  const hoje = new Date();
  const dataBR = hoje.toLocaleDateString('pt-BR');
  const isNum = (v) => typeof v === 'number' && isFinite(v);

  // ---------------------------------------------------------------- Estado
  const st = {
    painel: null, ind: null, mun: null, rec: null, foco: null, urb: false, classe: 'qui', vis: 'estado',
    cb: false, view: null, sel: null, cmpModo: 'dist', ord: { col: 'v', dir: -1 },
    cam: {}, opa: {}, medir: null, loc: true, ferr: null, pins: [], fundo: 'neutro'
  };
  const A = (window.ATLAS = { st });

  // ---------------------------------------------------------------- Paletas
  const PAL = {
    neu: ['#dbe8f3', '#a6c8e2', '#5d9bcb', '#2a6aa6', '#0b3d6b'],
    car: ['#ffeda0', '#fec25c', '#fd8a3c', '#e3301e', '#9e0326'],
    div: ['#2166ac', '#92c5de', '#f2f0ea', '#f4a582', '#b2182b'],
    cbSeq: ['#fde725', '#7ad151', '#22a884', '#2a788e', '#414487'],
    cbCar: ['#fcfdbf', '#fc9f6b', '#de4968', '#8c2981', '#3b0f70'],
    cbDiv: ['#2d004b', '#8073ac', '#f2f0ea', '#e08214', '#7f3b08']
  };
  const DIVERG = new Set(['la', 'vegv', 'uvilha', 'amvvar']);
  function paleta(ind) {
    if (!ind) return PAL.neu;
    if (DIVERG.has(ind.id)) { const p = st.cb ? PAL.cbDiv : PAL.div; return ind.sentido === 'melhor_maior' ? p.slice().reverse() : p; }
    if (ind.sentido === 'neutro' || !ind.sentido) return st.cb ? PAL.cbSeq : PAL.neu;
    const p = st.cb ? PAL.cbCar : PAL.car;
    return ind.sentido === 'melhor_maior' ? p.slice().reverse() : p;
  }
  const COR_SEMDADO = '#cfd5d2', COR_CTX = '#e6eae8';

  // ---------------------------------------------------------------- Declinação (WMM-2025, grade 2°, NOAA/BGS; recorte de SP)
  const DECL = { lats: [-16, -18, -20, -22, -24, -26, -28], lons: [-56, -54, -52, -50, -48, -46, -44, -42, -40],
    g: [[-18.82, -19.84, -20.74, -21.5, -22.13, -22.64, -23.02, -23.29, -23.46], [-18.55, -19.63, -20.58, -21.4, -22.09, -22.65, -23.1, -23.43, -23.66], [-18.19, -19.33, -20.33, -21.2, -21.94, -22.56, -23.06, -23.46, -23.75], [-17.73, -18.91, -19.97, -20.89, -21.68, -22.36, -22.91, -23.37, -23.72], [-17.15, -18.39, -19.49, -20.46, -21.31, -22.03, -22.64, -23.15, -23.56], [-16.46, -17.74, -18.9, -19.92, -20.81, -21.58, -22.24, -22.79, -23.25], [-15.66, -16.98, -18.18, -19.24, -20.18, -21.0, -21.71, -22.3, -22.81]],
    va: [[-0.153, -0.133, -0.112, -0.089, -0.066, -0.042, -0.018, 0.006, 0.03], [-0.156, -0.137, -0.115, -0.093, -0.07, -0.047, -0.023, 0, 0.023], [-0.158, -0.138, -0.118, -0.096, -0.073, -0.05, -0.027, -0.004, 0.018], [-0.158, -0.139, -0.118, -0.096, -0.074, -0.051, -0.029, -0.006, 0.015], [-0.156, -0.137, -0.117, -0.096, -0.074, -0.051, -0.029, -0.007, 0.014], [-0.153, -0.134, -0.114, -0.093, -0.071, -0.049, -0.027, -0.006, 0.015], [-0.148, -0.13, -0.11, -0.089, -0.068, -0.046, -0.024, -0.003, 0.018]] };
  function declinacao(lon, lat) {
    const fy = Math.max(0, Math.min(5.999, (DECL.lats[0] - lat) / 2)), fx = Math.max(0, Math.min(7.999, (lon - DECL.lons[0]) / 2));
    const i = Math.floor(fy), j = Math.floor(fx), ty = fy - i, tx = fx - j;
    const bil = (G) => G[i][j] * (1 - tx) * (1 - ty) + G[i][j + 1] * tx * (1 - ty) + G[i + 1][j] * (1 - tx) * ty + G[i + 1][j + 1] * tx * ty;
    // grade calculada para 06/12/2026; ajuste pela variação anual até hoje
    const anos = (hoje - new Date(2026, 11, 6)) / 3.15576e10;
    return { d: bil(DECL.g) + bil(DECL.va) * anos, va: bil(DECL.va) };
  }
  const gms = (v, pos, neg) => { const a = Math.abs(v); let g = Math.floor(a), m = Math.floor((a - g) * 60), s = Math.round(((a - g) * 60 - m) * 60); if (s === 60) { s = 0; m++; } if (m === 60) { m = 0; g++; } return `${g}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″ ${v < 0 ? neg : pos}`; };
  const declTxt = (d) => { const a = Math.abs(d); const g = Math.floor(a), m = Math.round((a - g) * 60); return `${g}°${String(m).padStart(2, '0')}′ ${d < 0 ? 'O' : 'L'}`; };

  // ---------------------------------------------------------------- UTM (SIRGAS 2000 ≈ GRS80), fusos 22S e 23S
  function utm(lon, lat) {
    const zona = lon < -48 ? 22 : 23; const a = 6378137, f = 1 / 298.257222101, k0 = 0.9996; const e2 = f * (2 - f), ep2 = e2 / (1 - e2);
    const l0 = (zona - 1) * 6 - 180 + 3, p = lat * Math.PI / 180, l = (lon - l0) * Math.PI / 180;
    const N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2), T = Math.tan(p) ** 2, C = ep2 * Math.cos(p) ** 2, Aa = Math.cos(p) * l;
    const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p));
    const E = k0 * N * (Aa + (1 - T + C) * Aa ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * Aa ** 5 / 120) + 500000;
    const Nn = k0 * (M + N * Math.tan(p) * (Aa * Aa / 2 + (5 - T + 9 * C + 4 * C * C) * Aa ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * Aa ** 6 / 720)) + 1e7;
    return { zona: zona + 'S', E, N: Nn };
  }
  const hav = (a, b) => { const r = Math.PI / 180, dl = (b[0] - a[0]) * r, dp = (b[1] - a[1]) * r; const h = Math.sin(dp / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dl / 2) ** 2; return 2 * R_TERRA * Math.asin(Math.sqrt(h)); };
  const areaEsf = (pts) => { if (pts.length < 3) return 0; const r = Math.PI / 180; let s = 0; for (let i = 0; i < pts.length; i++) { const p1 = pts[i], p2 = pts[(i + 1) % pts.length]; s += (p2[0] - p1[0]) * r * (2 + Math.sin(p1[1] * r) + Math.sin(p2[1] * r)); } return Math.abs(s * R_TERRA * R_TERRA / 2); };

  // ---------------------------------------------------------------- Utilidades de dados
  // versão do atlas (do ?v= deste script): vai também nos JSON, para o navegador não usar dados antigos do cache depois de uma publicação
  const VER = ((document.currentScript && document.currentScript.src.match(/[?&]v=(\w+)/)) || [])[1] || '';
  const comVer = (u) => (VER && !/^(https?:)?\/\//.test(u) && !u.includes('?')) ? u + '?v=' + VER : u;
  window.ATLAS_VER = VER; window.ATLAS_COMVER = comVer;
  async function jget(u) { try { const r = await fetch(comVer(u)); if (!r.ok) return null; return await r.json(); } catch (e) { return null; } }
  function carregaScript(src) { return new Promise((ok, err) => { if ($(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = err; document.head.appendChild(s); }); }

  let CAT, IND = {}, PAINEIS, MUN = [], MUNI = {}, UFS = [], REG = null, RECORTES = [], SERIES = null, EXTRA = null, MANI = {};
  let BB_SP;

  // ---------------------------------------------------------------- Geometria
  function aneis(geom) { if (!geom) return []; if (geom.type === 'Polygon') return [geom.coordinates]; if (geom.type === 'MultiPolygon') return geom.coordinates; return []; }
  function linhas(geom) { if (!geom) return []; if (geom.type === 'LineString') return [geom.coordinates]; if (geom.type === 'MultiLineString') return geom.coordinates; if (geom.type === 'Polygon') return geom.coordinates; if (geom.type === 'MultiPolygon') return geom.coordinates.flat(); return []; }
  function bbPolys(polys) { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const pl of polys) for (const r of pl) for (const c of r) { if (c[0] < b[0]) b[0] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] > b[3]) b[3] = c[1]; } return b; }
  function uneBB(a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }
  function caminhoPoly(polys, ox, oy, path) { const p = path || new Path2D(); for (const pl of polys) for (const r of pl) { for (let i = 0; i < r.length; i++) { const x = r[i][0] - ox, y = r[i][1] - oy; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); } return p; }
  function caminhoLin(ls, ox, oy, path) { const p = path || new Path2D(); for (const r of ls) for (let i = 0; i < r.length; i++) { const x = r[i][0] - ox, y = r[i][1] - oy; i ? p.lineTo(x, y) : p.moveTo(x, y); } return p; }
  function dentro(x, y, polys) { let d = false; for (const pl of polys) for (const r of pl) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; }
  function centroBB(b) { return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }

  // ---------------------------------------------------------------- Catálogo e valores
  const ALIAS = { pop: 'p', dens: 'den', ppa: 'pp', mor: 'md', rme: 'ren', alf: 'anf', agu: 'ag', pre: 'esp', ban: 'sb', arb: 'arv', dho: 'dup', ivsa: 'ie' };
  function chaveSetor(ind, K) { if (ind.chave) return ind.chave; if (!K || K[ind.id]) return ind.id; return ALIAS[ind.id] && K[ALIAS[ind.id]] ? ALIAS[ind.id] : ind.id; }
  function valMun(m, id) { const v = m.d[id]; if (v === -1 && IND[id] && IND[id].oculto_m1) return OC; return v == null || v === '' ? null : v; }
  function valSetor(f, ind) {
    const pr = f.p; let v;
    if (ind.origem === 'extra' || (ind.origem == null && EXTRA && EXTRA.idx[ind.id] != null && pr[ind._k || ind.id] === undefined)) {
      if (!EXTRA || EXTRA.idx[ind.id] == null) return null; const x = EXTRA.v[pr.id]; v = x ? x[EXTRA.idx[ind.id]] : (ind.tipo === 'binario' ? 0 : null); if (v === -1) return OC;
    } else {
      const k = ind._k || ind.id; v = pr[k];
      if ((v === undefined || v === null) && EXTRA && EXTRA.oc[k] && EXTRA.oc[k].has(pr.id)) return OC;
    }
    if (v === undefined || v === null || v === '') return null;
    if (ind.tipo === 'binario') return v === 1 || v === true ? 'sim' : 'não';
    if (ind.fator && typeof v === 'number') v = v * ind.fator;
    return v;
  }
  // indicadores categóricos: hierarquia REGIC (município) e favela/comunidade urbana (setor) viram 5 classes fixas
  const REGIC_GR = ['Centro local', 'Centro de zona', 'Centro sub-regional', 'Capital regional', 'Metrópole'];
  function categorico(ind, nivel) {
    if (!ind) return null;
    if (Array.isArray(ind.faixas)) return { cls: (v) => { if (typeof v !== 'number') return null; const k = ind.faixas.findIndex((f) => v <= f[0]); return k < 0 ? ind.faixas.length - 1 : k; }, rot: ind.faixas.map((f) => f[1]), pal: ind.cores || paleta(ind), nota: ind.notaLeg };
    if (ind.tipo === 'classe') return { cls: (v) => typeof v === 'string' && /^[1-5]/.test(v) ? 5 - +v[0] : null, rot: REGIC_GR };
    if (ind.tipo === 'binario' && nivel === 'setor') return { cls: (v) => v === 'sim' ? 4 : v === 'não' ? 0 : null, rot: ['Fora de favela ou comunidade urbana', '', '', '', 'Em favela ou comunidade urbana'] };
    return null;
  }
  function rotClasse(ind, v) { if (ind && ind.classes && typeof v === 'string') { const c = ind.classes.find((x) => x[0] === v); if (c) return v + ' · ' + c[1]; } return v; }
  function un(ind) { const u = ind.unidade || ''; return u.startsWith('%') ? '%' : u; }
  function fmtV(ind, v, comUn = true) {
    if (v === OC) return 'oculto (IBGE)'; if (v == null || (typeof v === 'number' && isNaN(v))) return '—';
    if (ind && ind.vrot && typeof v === 'number' && ind.vrot[String(v)] != null) return ind.vrot[String(v)];
    if (typeof v !== 'number') return esc(rotClasse(ind, v));
    const c = ind ? (ind.casas != null ? ind.casas : 1) : 1; const u = ind ? un(ind) : '';
    const s = NF(v, c);
    if (!comUn || !u || u === 'índice' || u.startsWith('índice')) return s;
    if (u === '%') return s + '%';
    if (u.startsWith('R$')) return 'R$ ' + s;
    return s + ' ' + u.replace(/\s*\(.*\)$/, '');
  }
  // nomes curtos (lista lateral e ficha do município); o nome completo fica no título e na legenda
  const CURTO = { rsPes: 'Pessoas em áreas de risco (SGB)', rsPesP: 'População em áreas de risco (SGB)', rsSet: 'Setores de risco (SGB)', dsT: 'Desastres registrados 1991–2025', dsT10: 'Desastres 2016–2025', dsInu: 'Inundações, enxurradas e alagamentos', dsMm: 'Deslizamentos e erosão', dsSeca: 'Estiagens e secas', dsTemp: 'Tempestades', dsFogo: 'Incêndios florestais (desastre)', dsObt: 'Mortes em desastres', dsDes10: 'Desabrigados e desalojados', dsPrej: 'Danos e prejuízos em desastres', s2rec: 'Emergências reconhecidas 2013–2025', seegPc: 'Emissões por habitante', seegB: 'Emissões brutas', seegVar: 'Variação das emissões 2015–2025', seegEne: 'Energia nas emissões', seegAgro: 'Agropecuária nas emissões', seegMut: 'Uso da terra nas emissões', seegRes: 'Resíduos nas emissões', idai: 'IDEB anos iniciais', idaf: 'IDEB anos finais', idem: 'IDEB ensino médio', tdiEf: 'Distorção idade-série (fundamental)', tdiEm: 'Distorção idade-série (médio)', abEf: 'Abandono (fundamental)', abEm: 'Abandono (médio)', acg: 'Áreas contaminadas em gerenciamento', acg10: 'Áreas contaminadas por 10 mil hab.', va: 'Nota VerdeAzul', va24: 'Nota VerdeAzul', igam: 'Instrumentos de gestão ambiental', mg_cma: 'Conselho de Meio Ambiente', mg_fma: 'Fundo de Meio Ambiente', mg_pmsb: 'Plano de Saneamento Básico', mg_pgirs: 'Plano de Resíduos Sólidos', mg_csel: 'Coleta seletiva', mg_pea: 'Política de Educação Ambiental', mg_clima: 'Lei ou plano de clima', mg_psa: 'Pagamento por serviços ambientais', iqr: 'Qualidade do aterro do lixo (IQR)', rsupc: 'Lixo gerado por habitante', pop: 'População', dens: 'Densidade demográfica', cri: 'Crianças de 0 a 9 anos', ido: 'Pessoas de 60 anos ou mais', mor: 'Moradores por domicílio', purb: 'População em setores urbanos', var: 'Variação da população 2010–2022', ppa: 'População negra (preta + parda)', inc: 'Cor ou raça indígena', ind: 'Pessoas indígenas', qui: 'Pessoas quilombolas', rme: 'Rendimento médio do responsável', rmd: 'Rendimento mediano do responsável', alf: 'Analfabetismo (15 anos ou mais)', agu: 'Água da rede geral', agd: 'Água encanada dentro de casa', esg: 'Esgoto na rede (geral, pluvial ou fossa ligada à rede)', fos: 'Fossa séptica não ligada à rede', ade: 'Esgotamento adequado (Plansab)', pre: 'Esgoto precário', lix: 'Lixo coletado', ban: 'Sem banheiro de uso exclusivo', sies1: 'População com rede de esgoto (SINISA)', sies7: 'Esgoto coletado e tratado (SINISA)', pav: 'Via pavimentada no entorno', cal: 'Calçada no entorno', ram: 'Rampa para cadeirante no entorno', ilu: 'Iluminação pública no entorno', oni: 'Ponto de ônibus no entorno', bue: 'Bueiro ou boca de lobo no entorno', arb: 'Arborização no entorno', arbd: 'Arborização densa no entorno', fav: 'Favelas e comunidades urbanas', regic: 'Hierarquia urbana (REGIC)', dub: 'Distância à UBS', dho: 'Distância ao hospital ou UPA', des: 'Distância à escola', acubs: 'População a até 2 km de UBS', saubs: 'Postos, UBS e USF por 10 mil habitantes', saleit: 'Leitos SUS por mil habitantes', sadrsai: 'Internações por DRSAI', saresp: 'Internações respiratórias', sadeng: 'Dengue: casos prováveis', mbtmed: 'Tempo médio até o trabalho', mb1h: 'Mais de 1 hora até o trabalho', mbcol: 'Vão ao trabalho de transporte coletivo', mbati: 'Vão ao trabalho a pé ou de bicicleta', mbind: 'Vão ao trabalho de automóvel ou moto', ecpib: 'PIB municipal', ecpc: 'PIB por habitante', ecagr: 'Agropecuária no valor adicionado', ecind: 'Indústria no valor adicionado', ecser: 'Serviços no valor adicionado', ecadm: 'Administração pública no valor adicionado', uvilha: 'Ilha de calor relativa', tst: 'Temperatura de superfície', cveg: 'Cobertura vegetal', vhab: 'Vegetação por habitante', ndvi: 'NDVI médio', app: 'APP estimada', ina: 'Suscetibilidade alta a inundação', erv: 'Vulnerabilidade à erosão', amveg: 'Vegetação nativa', amvvar: 'Variação da vegetação nativa 1985–2025', amfoc: 'Focos de queimadas', amagr: 'Agricultura', ampas: 'Pastagem', amsil: 'Silvicultura', amurb: 'Área urbanizada', ivsa: 'Índice de vulnerabilidade socioambiental', ivse: 'IVSA do setor (escala estadual)' };
  const nomeCurto = (i) => (i && (i.nome_curto || CURTO[i.id])) || (i && i.nome) || '';
  const nomeLista = (i) => (i.nome.length > 44 ? nomeCurto(i) : i.nome);
  const tituloInd = (i) => { const u = String(i.unidade || '').replace(/\s*\((.*)\)/, ', $1'); return u && u !== 'classe' ? `${i.nome} (${u}), ${i.ano}` : `${i.nome}, ${i.ano}`; };

  // ---------------------------------------------------------------- Camadas
  const CAMADAS = [
    { id: 'tema', g: 'Mapa temático', nome: 'Indicador por setor ou município', fonte: 'ver legenda', ano: 'ano do indicador', esc: 'município ou setor censitário', on: true, op: 0.92, fixo: true },
    { id: 'bDiv', g: 'Limites e territórios', nome: 'Divisa municipal', fonte: 'IBGE, malha municipal', ano: '2022', esc: '1:250.000', on: true, op: 1, cor: '#0d2b3e', fixo: true },
    { id: 'bSet', g: 'Limites e territórios', nome: 'Malha de setores censitários (contorno branco)', fonte: 'IBGE, malha de setores', ano: '2022', esc: 'setor, simplificação 4–20 m', on: true, op: 0.75, req: 'mun', cor: '#ffffff', fixo: true },
    { id: 'bDis', g: 'Limites e territórios', nome: 'Distritos', fonte: 'IBGE, malha de setores', ano: '2022', esc: 'setor', on: false, op: 1, req: 'mun', cor: '#6a1b9a', vet: 'distritos' },
    { id: 'bFcum', g: 'Limites e territórios', nome: 'Favelas e comunidades urbanas (detalhe do município)', fonte: 'IBGE, Censo 2022', ano: '2022', esc: 'polígonos do IBGE', on: false, op: 0.9, req: 'mun', cor: '#d81b60', vet: 'fcu' },
    { id: 'bRgi', g: 'Limites e territórios', nome: 'Regiões geográficas imediatas', fonte: 'IBGE, Divisão regional', ano: '2017', esc: 'malha municipal 1:250.000', on: false, op: 1, cor: '#00838f' },
    { id: 'bRgint', g: 'Limites e territórios', nome: 'Regiões geográficas intermediárias', fonte: 'IBGE, Divisão regional', ano: '2017', esc: 'malha municipal 1:250.000', on: false, op: 1, cor: '#8d3b00' },
    { id: 'bRa', g: 'Limites e territórios', nome: 'Regiões administrativas do Estado (SEADE)', fonte: 'Fundação SEADE, Limites e Regiões', url: 'https://repositorio.seade.gov.br/dataset/limites-e-regioes', ano: '2026', esc: 'união dos municípios', on: false, op: 1, cor: '#ad1457' },
    { id: 'bRg', g: 'Limites e territórios', nome: 'Regiões de governo do Estado (SEADE)', fonte: 'Fundação SEADE, Limites e Regiões', url: 'https://repositorio.seade.gov.br/dataset/limites-e-regioes', ano: '2026', esc: 'união dos municípios', on: false, op: 1, cor: '#6d4c41' },
    { id: 'bRm', g: 'Limites e territórios', nome: 'Regiões metropolitanas e aglomerações urbanas', fonte: 'Leis complementares estaduais', ano: 'vigente', esc: 'malha municipal', on: false, op: 0.9, cor: '#c2410c', req: 'recortes' },
    { id: 'bHidro', g: 'Água e meio ambiente', nome: 'Rede hídrica oficial', fonte: 'IBGE, BC250', ano: '2025', esc: '1:250.000', on: false, op: 1, cor: '#1f78b4' },
    { id: 'bBac', g: 'Água e meio ambiente', nome: 'Bacias hidrográficas (ottobacias nível 5)', fonte: 'IBGE, BHB250', ano: '2021', esc: '1:250.000', on: false, op: 1, req: 'mun', cor: '#0b5394', vet: 'bacias' },
    { id: 'bSub', g: 'Água e meio ambiente', nome: 'Sub-bacias (ottobacias nível 6)', fonte: 'IBGE, BHB250', ano: '2021', esc: '1:250.000', on: false, op: 1, req: 'mun', cor: '#3d85c6', vet: 'subbacias' },
    { id: 'bMdt', g: 'Água e meio ambiente', nome: 'Microbacias delineadas no MDS (estimativa)', fonte: 'Elaboração própria, Copernicus GLO-30', ano: '2026', esc: '30 m', on: false, op: 1, req: 'mun', cor: '#6fa8dc', vet: 'microbacias' },
    { id: 'bApp', g: 'Água e meio ambiente', nome: 'APP hídrica (estimativa)', fonte: 'Elaboração própria sobre IBGE BC250', ano: '2025', esc: '1:250.000', on: false, op: 0.6, req: 'mun', cor: '#2e7d32', vet: 'app' },
    { id: 'bNdvi', g: 'Vegetação e uso', nome: 'Vegetação (NDVI)', fonte: 'Copernicus Sentinel-2 L2A', ano: 'estiagem 2026', esc: '10 m (exibição ≈ 40 m)', on: false, op: 0.85, req: 'mun', rk: 'ndvi' },
    { id: 'bTst', g: 'Clima', nome: 'Temperatura da superfície (detalhe do município)', fonte: 'USGS, Landsat 8/9 C2 L2', ano: 'ago.–set./2026', esc: '30 m (exibição ≈ 40 m)', on: false, op: 0.85, req: 'mun', rk: 'lst' },
    { id: 'bSolm', g: 'Meio físico', nome: 'Solos (raster do município)', fonte: 'IBGE, BDiA', ano: '2026', esc: '1:250.000', on: false, op: 0.85, req: 'mun', rk: 'solos' },
    { id: 'bEro', g: 'Pressão ambiental', nome: 'Vulnerabilidade à erosão (Crepani)', fonte: 'Elaboração própria (IBGE BDiA, GLO-30)', ano: '2026', esc: '30 m (exibição ≈ 60 m)', on: false, op: 0.85, req: 'mun', rk: 'erosao' },
    { id: 'bHand', g: 'Água e meio ambiente', nome: 'Suscetibilidade a inundação (HAND, estimativa)', fonte: 'Elaboração própria (GLO-30, IBGE BC250)', ano: '2026', esc: '30 m (exibição ≈ 60 m)', on: false, op: 0.85, req: 'mun', rk: 'hand_mds' },
    { id: 'cUf', g: 'Referência e entorno', nome: 'Limites e nomes das UFs vizinhas (só contexto)', fonte: 'IBGE', ano: '2022', esc: '1:250.000', on: true, op: 1, cor: '#7d8a84' },
    { id: 'bNomes', g: 'Nomes no mapa', nome: 'Nomes dos municípios', fonte: 'IBGE, malha municipal', ano: '2022', esc: '—', on: true, op: 1 },
    { id: 'bGrade', g: 'Referência e entorno', nome: 'Grade de coordenadas geográficas', fonte: 'calculada, SIRGAS 2000', ano: '—', esc: 'conforme o zoom', on: false, op: 0.8, cor: '#5c6f68' },
    { id: 'bUtm', g: 'Referência e entorno', nome: 'Grade UTM (quilômetros)', fonte: 'calculada, SIRGAS 2000 / UTM 22S e 23S', ano: '—', esc: '1 ou 2 km', on: false, op: 0.8, req: 'mun', cor: '#6d4c41', vet: 'utm' }
  ];
  const CAM = {};
  function registraCamadas() { CAMADAS.forEach((c) => { CAM[c.id] = c; if (!(c.id in st.cam)) st.cam[c.id] = !!c.on; if (!(c.id in st.opa)) st.opa[c.id] = c.op; }); }
  const GRUPO_COR = { 'Mapa temático': '#0d2b3e', 'Limites e territórios': '#6a1b9a', 'Água e meio ambiente': '#1f78b4', 'Vegetação e uso': '#2e7d32', 'Pressão ambiental': '#e6550d', 'Meio físico': '#8d6e00', 'Clima': '#de2d26', 'Nomes no mapa': '#252525', 'Ruas e transporte': '#c2410c', 'Infraestrutura e produção': '#5d4037', 'Patrimônio': '#7b1fa2', 'Relevo': '#795548', 'Referência e entorno': '#546e7a' };

  // Camadas estaduais (data/camadas/index.json) — carregadas sob demanda
  const CB = {}; // id -> {carregando, feats | tiles}
  const MANTER = new Set(['tema', 'bDiv', 'bSet', 'bRgi', 'bRgint', 'bRa', 'bRg', 'bHidro', 'bRm', 'cUf', 'bNomes', 'bGrade', 'bUtm', 'bApp', 'bDis', 'bFcum', 'bMdt', 'bTst', 'bSolm']);
  const RK_B = { bNdvi: 'ndvi', bEro: 'erosao', bHand: 'hand_mds', bTst: 'lst', bSolm: 'solos' };
  function registraCamadasB(lista) {
    const grupos = (lista && lista.grupos) || [];
    if (!Array.isArray(lista)) lista = (lista && (lista.camadas || lista.layers)) || [];
    if (grupos.length) grupos.forEach((g) => { if (g.nome && g.cor && !GRUPO_COR[g.nome]) GRUPO_COR[g.nome] = g.cor; });
    for (const d of lista) {
      if (!d || !d.id) continue;
      if (/cbers/i.test(d.id + ' ' + (d.nome || ''))) continue; // imagem CBERS-4A excluída a pedido
      const tp = String(d.tipo || '').toLowerCase();
      if (!d.arquivo || /pacote municipal/.test(tp) || MANTER.has(d.id)) continue; // já desenhada por este site (pacotes municipais e limites)
      const e = d.estilo || {};
      const cor = e.cor || (typeof e.linha === 'string' ? e.linha : null) || (typeof e.preenchimento === 'string' && /^#/.test(e.preenchimento) ? e.preenchimento : null) || (Array.isArray(d.legenda) && d.legenda[0] && d.legenda[0].cor) || '#455a64';
      const ex = CAM[d.id];
      const c = { ...(ex || {}), id: d.id, b: d, g: d.grupo || (ex && ex.g) || 'Outras camadas', nome: d.nome || d.id, fonte: d.fonte || '—', url: d.url || (ex && ex.url), ano: d.ano || d.data || '—', esc: d.escala || d.resolucao || '—', on: false, op: e.opacidade != null && /raster|ladrilho/.test(tp) ? e.opacidade : (/raster|ladrilho/.test(tp) ? 0.8 : 1), cor, tipo: tp, legenda: Array.isArray(d.legenda) ? d.legenda : null };
      delete c.req; if (RK_B[d.id]) c.rk = RK_B[d.id];
      const k = CAMADAS.findIndex((x) => x.id === c.id);
      if (k >= 0) CAMADAS[k] = c; else CAMADAS.splice(CAMADAS.findIndex((x) => x.g === 'Referência e entorno'), 0, c);
      CAM[c.id] = c; if (!(c.id in st.cam)) st.cam[c.id] = false; st.opa[c.id] = c.op;
    }
  }
  function fonteCurta(c) { let f = String(c.fonte || '').replace(/\s*\([^)]*\)/g, '').replace(/^EUROPEAN SPACE AGENCY\.?/i, 'ESA,').replace(/^INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA/i, 'IBGE'); if (f.length > 70) f = f.slice(0, f.lastIndexOf(' ', 68)) + '…'; return f; }
  function corHex(h, a) { return a == null || a >= 1 ? h : hexA(h, a); }
  // estilo de cada feição a partir do "estilo" do índice de camadas
  function estiloB(d) {
    const e = d.estilo || {}; const leg = Array.isArray(d.legenda) ? d.legenda : [];
    const base = { fill: null, stroke: typeof e.linha === 'string' ? e.linha : (e.linha === null ? null : (e.cor || null)), w: typeof e.espessura === 'number' ? e.espessura : 0.8, dash: Array.isArray(e.tracejado) ? e.tracejado : null, raio: e.raio || 3, pt: e.cor || null };
    const op = e.opacidade != null ? e.opacidade : 0.6;
    const pf = String(e.preenchimento || '');
    // classes por ano (PRODES)
    const anos = leg.map((l) => { const m = /^(\d{4})\D+(\d{4})$/.exec(l.classe || ''); return m ? [+m[1], +m[2], l.cor] : null; });
    if (/ano/.test(String(e.valor || '')) && anos.every(Boolean) && anos.length) return (pr) => { const a = +pr.a; const k = anos.find((x) => a >= x[0] && a <= x[1]) || anos[anos.length - 1]; return { ...base, fill: hexA(k[2], 0.8), stroke: k[2], w: 0.4 }; };
    // grade com classes por faixa (focos de calor)
    if (Array.isArray(e.classes)) return (pr) => { const v = pr.tot != null ? pr.tot : pr.med; const k = e.classes.find((x) => v >= x.min && (x.max == null || v <= x.max)); return k ? { ...base, fill: hexA(k.cor, 0.75), stroke: null } : null; };
    // classes por propriedade
    if (e.por && e.classes) return (pr) => { const k = e.classes[pr[e.por]] || {}; const cr = k.preenchimento || k.cor || base.stroke || '#666'; return { ...base, fill: k.preenchimento ? hexA(k.preenchimento, k.opacidade != null ? k.opacidade : op) : null, stroke: k.linha || k.cor || cr, w: k.espessura || base.w, raio: k.raio || base.raio, pt: k.cor || cr }; };
    // pontos e linhas por tipo (aeroportos, usinas, hidrovias)
    const porT = Object.keys(e).filter((k) => e[k] && typeof e[k] === 'object' && !Array.isArray(e[k]) && (e[k].cor || e[k].linha || e[k].ponto));
    if (porT.length) return (pr) => { const k = e[pr.t] || e[porT[0]]; return { ...base, stroke: k.linha || k.cor || base.stroke, w: k.espessura || base.w, dash: k.tracejado || null, raio: k.raio || base.raio, pt: k.cor || k.ponto || k.linha }; };
    if (/propriedade cor/.test(pf)) return (pr) => ({ ...base, fill: pr.cor ? hexA(pr.cor, op) : null });
    if (/categ/.test(pf) && Array.isArray(e.paleta)) return (pr) => ({ ...base, fill: hexA(e.paleta[(+pr.k || 0) % e.paleta.length], op) });
    if (/^#/.test(pf)) { const f = hexA(pf, op); return () => ({ ...base, fill: f }); }
    return () => base;
  }
  async function garanteCamadaB(c) {
    if (CB[c.id]) return CB[c.id];
    const o = (CB[c.id] = { carregando: true });
    const d = c.b; const tipo = String(d.tipo || '').toLowerCase(); const arq = String(d.arquivo || '');
    try {
      if (/^tiles\//.test(arq) || /raster|ladrilho/.test(tipo)) {
        const base = 'data/' + arq.replace(/index\.json$/, '').replace(/\/?$/, '/');
        const ix = await jget(base + 'index.json');
        o.base = base; o.tiles = []; o.terrarium = c.id === 'bCur';
        for (const t of (ix && (ix.ladrilhos || ix.tiles)) || []) { const b = t.bounds || t.bbox; if (b) o.tiles.push({ b, arq: t.arquivo || t.file, img: null }); }
        o.multiply = d.estilo && d.estilo.mistura === 'multiply';
        if (ix && Array.isArray(ix.legenda) && !c.legenda) c.legenda = ix.legenda;
      } else {
        const gj = await jget('data/' + arq.replace(/^data\//, ''));
        const est = estiloB(d); o.feats = [];
        if (gj && gj.features) for (const f of gj.features) { const g = f.geometry; if (!g) continue; const pr = f.properties || {}; const s = est(pr); if (!s) continue;
          if (g.type === 'Point' || g.type === 'MultiPoint') { (g.type === 'Point' ? [g.coordinates] : g.coordinates).forEach((pt) => o.feats.push({ pt, pr, s })); }
          else if (/Polygon/.test(g.type)) { const pl = aneis(g); o.feats.push({ pl, pr, s, bb: bbPolys(pl), path: caminhoPoly(pl, O[0], O[1]) }); }
          else { const ls = linhas(g); o.feats.push({ ls, pr, s, bb: bbPolys([ls]), path: caminhoLin(ls, O[0], O[1]) }); } }
      }
    } catch (e) { o.erro = true; }
    o.carregando = false; return o;
  }
  // curvas de nível a partir dos ladrilhos de altitude (Terrarium), por marching squares
  function curvasTile(t, passo) {
    t.cur = t.cur || {}; if (t.cur[passo]) return t.cur[passo];
    const im = t.img; const w = im.naturalWidth, h = im.naturalHeight; const cv0 = document.createElement('canvas'); cv0.width = w; cv0.height = h; const g = cv0.getContext('2d'); g.drawImage(im, 0, 0);
    const px = g.getImageData(0, 0, w, h).data; const z = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) z[i] = px[i * 4 + 3] < 128 ? NaN : px[i * 4] * 256 + px[i * 4 + 1] + px[i * 4 + 2] / 256 - 32768;
    const [W0, S0, E0, N0] = t.b; const dx = (E0 - W0) / w, dy = (N0 - S0) / h;
    const X = (i) => W0 + (i + 0.5) * dx - O[0], Y = (j) => N0 - (j + 0.5) * dy - O[1];
    const fina = new Path2D(), mestra = new Path2D();
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = z[j * w + i], b = z[j * w + i + 1], c = z[(j + 1) * w + i + 1], d = z[(j + 1) * w + i]; if (isNaN(a + b + c + d)) continue;
      const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d); for (let lv = Math.ceil(lo / passo) * passo; lv <= hi; lv += passo) {
        if (lv === hi) continue; const pts = [];
        const ed = (v1, v2, x1, y1, x2, y2) => { if ((v1 < lv) !== (v2 < lv)) { const f = (lv - v1) / (v2 - v1); pts.push([x1 + (x2 - x1) * f, y1 + (y2 - y1) * f]); } };
        ed(a, b, X(i), Y(j), X(i + 1), Y(j)); ed(b, c, X(i + 1), Y(j), X(i + 1), Y(j + 1)); ed(c, d, X(i + 1), Y(j + 1), X(i), Y(j + 1)); ed(d, a, X(i), Y(j + 1), X(i), Y(j));
        const pa = lv % (passo * 5) === 0 ? mestra : fina; for (let k = 0; k + 1 < pts.length; k += 2) { pa.moveTo(pts[k][0], pts[k][1]); pa.lineTo(pts[k + 1][0], pts[k + 1][1]); }
      }
    }
    return (t.cur[passo] = { fina, mestra });
  }

  // ---------------------------------------------------------------- Painéis e páginas Analisar
  const ANALISES = [
    { id: 'evolucao', t: 'População', s: 'Censos, idade, cor ou raça' },
    { id: 'sanea', t: 'Saneamento', s: 'Água, esgoto, tratamento e lixo' },
    { id: 'saude', t: 'Saúde', s: 'Acesso, internações e dengue' },
    { id: 'educacao', t: 'Educação', s: 'Creche à faculdade, IDEB e fluxo' },
    { id: 'social', t: 'Proteção social e renda', s: 'Bolsa Família, desocupação e renda' },
    { id: 'emprego', t: 'Emprego e economia', s: 'RAIS, CAGED e PIB' },
    { id: 'amb', t: 'Natureza e território', s: 'Vegetação, uso da terra, queimadas e calor' },
    { id: 'qamb', t: 'Qualidade ambiental', s: 'Rios, ar, áreas contaminadas e resíduos' },
    { id: 'desas', t: 'Riscos e clima', s: 'Desastres, áreas de risco e emissões' },
    { id: 'desig', t: 'Desigualdades', s: 'Renda, cor ou raça e serviços' },
    { id: 'ods', t: 'Síntese ODS', s: 'Indicadores associados aos ODS' }
  ];
  const ICONES = {
    censo: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15.5c.6-.3 1.3-.5 2-.5 3 0 6 2 6 5"/>',
    sanea: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    saude: '<path d="M12 21s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.2-8 11-8 11z"/><path d="M12 9v5M9.5 11.5h5"/>',
    educ: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6"/>',
    mobil: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M8 21l1-4M16 21l-1-4"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>',
    cidades: '<path d="M3 21V9l5-3v15M8 21V4l7 3v14M15 21V11l6 2v8M2 21h20"/>',
    econ: '<path d="M3 20h18M6 16v-5M11 16V8M16 16v-7M20 16V5"/>',
    verde: '<path d="M12 22V12"/><path d="M12 12c-5 0-8-3-8-8 5 0 8 3 8 8zM12 14c4 0 7-2.5 7-7-4 0-7 2.5-7 7z"/>',
    amb: '<path d="M3 20l6-11 4 7 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>',
    gestao: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    clima: '<path d="M7 16a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.5 3.5 3.5 0 0 1 17 16z"/><path d="M11 13l-2 4h3l-2 4"/>',
    qamb: '<path d="M12 3s5 5.5 5 9.5a5 5 0 0 1-10 0C7 8.5 12 3 12 3z"/><path d="M4 20h4M10 20h4M16 20h4"/>',
    tudo: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>'
  };
  const FOTOS = { censo: '../../img/atlas/painel-censo.w800.webp', sanea: '../../img/canva/hero-rio.w800.webp', saude: '../../img/anap/cidade-encosta.w800.webp', educ: '../../img/canva/page-educacao.w800.webp', mobil: '../../img/atlas/painel-mobil.w800.webp', econ: '../../img/atlas/painel-econ.w800.webp', cidades: '../../img/anap/cidade-rio.w800.webp', verde: '../../img/atlas/painel-verde.w800.webp', amb: '../../img/anap/floresta-neblina.w800.webp', qamb: '../../img/atlas/painel-qamb.w800.webp', clima: '../../img/atlas/painel-clima.w800.webp', gestao: '../../img/atlas/painel-gestao.w800.webp', tudo: '../../img/atlas/card-sp.w800.webp' };

  function indsPainel(p) { p = p === undefined ? st.painel : p; if (!p || p.ind === '*') return CAT.inds; return p.ind.map((id) => IND[id]).filter(Boolean); }
  function camsPainel() {
    const p = st.painel; const base = ['tema', 'bDiv', 'bSet', 'cUf', 'bNomes', 'bGrade', 'bUtm'];
    return CAMADAS.filter((c) => !p || p.cam === '*' || base.includes(c.id) || (p.cam || []).includes(c.id) || (c.b && c.b.painel && [].concat(c.b.painel).includes(p.id)));
  }

  // ---------------------------------------------------------------- Carga inicial
  async function inicia() {
    MANI = (await jget('manifesto.json')) || {};
    const fx = (k, d) => MANI[k] === undefined ? d : MANI[k];
    const [ctx, cat, mun, reg] = await Promise.all([jget(CTX), jget(fx('catalogo', 'data/catalogo.json')), jget(fx('municipios', 'data/municipios.json')), jget('base/regioes.json')]);
    if (!ctx || !cat || !mun) { $('#tNome').textContent = 'Não foi possível carregar os dados do atlas.'; return; }
    CAT = cat; REG = reg;
    const PESO = { pop: 'p', dom: 'dom', ent: 'me', urbpop: 'urbpop', area: 'area', soma: 'soma', razao: 'p' };
    CAT.inds.forEach((i) => { IND[i.id] = i; if (i.casas == null) i.casas = 1; if (!i.ano && i.ano_ref) i.ano = i.ano_ref; if (!i.grupo) i.grupo = 'Outros';
      if (!i.pond && 'peso' in i) i.pond = PESO[i.peso] || 'p';
      if (i.origem && i.origem !== 'pacote') delete i.chave; // valor por setor fora dos pacotes (setores_extra) ou só municipal
      if (i.tipo === 'binario') i.unidade = '% da população (no setor: sim ou não)'; });
    PAINEIS = mergePaineis(CAT.paineis || []);
    // municípios: geometria do contexto + valores
    const PM = CAT.pesos_municipio || {};
    const VAL = {}; (Array.isArray(mun) ? mun : mun.mun || []).forEach((r) => { if (r.den == null && r.d != null) r.den = r.d; const w = PM[String(r.c)]; if (w) { if (r.dom == null) r.dom = w.dom; if (r.me == null) r.me = w.ent; if (r.urbpop == null) r.urbpop = w.urbpop; if (r.a == null) r.a = w.area; } VAL[String(r.c)] = r; });
    for (const f of ctx.mun.features) {
      const c = String(f.properties.c); const pl = aneis(f.geometry); const d = VAL[c] || { c, n: f.properties.n };
      const m = { c, n: d.n || f.properties.n, pl, bb: bbPolys(pl), path: caminhoPoly(pl, O[0], O[1]), d };
      m.cx = centroBB(m.bb); MUN.push(m); MUNI[c] = m;
    }
    MUN.forEach((m) => { m.lab = rotuloPos(m); });
    BB_SP = MUN.reduce((b, m) => uneBB(b, m.bb), [Infinity, Infinity, -Infinity, -Infinity]);
    UFS = (ctx.est.features || []).filter((f) => f.properties.s !== 'SP').map((f) => { const pl = aneis(f.geometry); return { s: f.properties.s, n: f.properties.n, pl, bb: bbPolys(pl), path: caminhoPoly(pl, O[0], O[1]) }; }).filter((u) => u.bb[2] > BB_SP[0] - 6 && u.bb[0] < BB_SP[2] + 6 && u.bb[3] > BB_SP[1] - 6 && u.bb[1] < BB_SP[3] + 6);
    const sp = ctx.est.features.find((f) => f.properties.s === 'SP'); if (sp) { const pl = aneis(sp.geometry); UFS.sp = { pl, path: caminhoPoly(pl, O[0], O[1]) }; }
    if (REG) for (const k of ['rgi', 'rgint', 'ra', 'rg']) if (REG[k]) REG[k].features.forEach((f) => { f.path = caminhoLin(linhas(f.geometry), O[0], O[1]); });
    registraCamadas();
    // opcionais (A e B)
    if (MANI.recortes) { const r = await jget(MANI.recortes); if (r) RECORTES = normalizaRecortes(r); }
    if (!RECORTES.length && MANI.recortes === undefined) { /* sem recortes legais: só regiões do IBGE */ }
    if (MANI.camadas) { const ci = await jget(MANI.camadas); if (ci) registraCamadasB(ci); }
    if (MANI.series) jget(MANI.series).then((s) => { SERIES = s; A.SERIES = s; });
    A.MUN = MUN; A.MUNI = MUNI; A.IND = IND; A.CAT = CAT; A.RECORTES = RECORTES; A.NF = NF; A.fmtV = fmtV; A.esc = esc; A.paleta = paleta; A.classes = classes; A.ANALISES = ANALISES; A.wavg = wavgMun; A.UFS = UFS; A.O = O; A.declinacao = declinacao; A.baixaCSV = baixaCSV; A.carregaScript = carregaScript; A.VENDOR = VENDOR; A.REG = REG; A.tituloInd = tituloInd; A.citaItem = citaItem; A.hoje = hoje;
    A.valMun = valMun; A.nomeCurto = nomeCurto; A.pacoteLeve = pacoteLeve; A.BB_SP = BB_SP; A.gms = gms; A.norm = norm; A.dataBR = dataBR; A.aneis = aneis; A.bbPolys = bbPolys; A.dentro = dentro; A.isNum = isNum; A.PAINEIS = PAINEIS;
    A.EST = (ctx.est.features || []).map((f) => { const pl = aneis(f.geometry); return { s: f.properties.s, n: f.properties.n, pl, bb: bbPolys(pl) }; });
    montaKPIs(); montaPortal(); montaMenuAnalisar(); montaFontes();
    ligaEventos();
    addEventListener('hashchange', leHash);
    await leHash();
  }
  function mergePaineis(pa) {
    // usa os painéis do catálogo; completa cor, camadas e páginas pelos padrões deste site
    const base = { censo: 1, sanea: 1, saude: 1, educ: 1, mobil: 1, cidades: 1, econ: 1, verde: 1, amb: 1, gestao: 1, tudo: 1 };
    const out = pa.filter((p) => p && p.id).map((p) => ({ ...p }));
    // páginas temáticas do catálogo -> páginas Analisar deste site; camadas estaduais -> camadas de detalhe do pacote municipal
    const PG = { vitais: 'evolucao', evolucao: 'evolucao', sanea: 'sanea', saude: 'saude', amb: 'amb', verde: 'amb', parques: 'amb', ameac: 'amb', desas: 'amb', social: 'desig', segur: 'desig', desig: 'desig', educacao: 'desig', gestao: 'ods', gov: 'ods', ods: 'ods', lab: 'ods', emprego: 'desig', mobil: 'desig' };
    const EXTRA_CAM = { bFav: ['bFcum'], bBac: ['bMdt'], bMic: ['bMdt'], bSol: ['bSolm'], bRgi: ['bDis'], bNdvi: ['bTst'], bApp: [], bHidro: ['bApp'] };
    out.forEach((p) => { if (Array.isArray(p.pg)) p.pg = [...new Set(p.pg.map((g) => PG[g]).filter(Boolean))]; if (Array.isArray(p.cam)) { const ex = []; p.cam.forEach((c) => (EXTRA_CAM[c] || []).forEach((x) => ex.push(x))); p.cam = [...new Set([...p.cam, ...ex])]; } });
    out.forEach((p) => { if (Array.isArray(p.ind)) p.ind = p.ind.filter((id) => IND[id]); if (!p.cam) p.cam = []; if (!p.pg) p.pg = []; if (!p.met) p.met = []; if (typeof p.met === 'string') p.met = [p.met]; if (!p.ini || !IND[p.ini]) p.ini = (Array.isArray(p.ind) && p.ind[0]) || (IND.ivse ? 'ivse' : 'ie'); });
    // indicador fora de todos os painéis entra no Atlas completo (sempre); painel sem indicador some, exceto "tudo"
    return out.filter((p) => p.id === 'tudo' || (Array.isArray(p.ind) && p.ind.length) || base[p.id]);
  }
  function normalizaRecortes(r) {
    const out = []; const TIP = { rm: 'Região metropolitana', rms: 'Região metropolitana', regioes_metropolitanas: 'Região metropolitana', au: 'Aglomeração urbana', aglomeracoes: 'Aglomeração urbana', aglomeracoes_urbanas: 'Aglomeração urbana', ra: 'Região administrativa', regioes_administrativas: 'Região administrativa', ugrhi: 'UGRHI', rgi: 'Região imediata', rgint: 'Região intermediária', rg: 'Região de governo', drs: 'Departamento Regional de Saúde', conurbacoes: 'Conurbação', ap: 'Arranjo populacional (IBGE)', cu: 'Concentração urbana (IBGE)' };
    const pegaLista = (o) => o.municipios || o.mun || o.codigos || o.membros || o.cods;
    const visita = (k, v) => {
      if (Array.isArray(v)) v.forEach((o, i) => { if (o && typeof o === 'object' && Array.isArray(pegaLista(o))) out.push({ tipo: o.tipo_nome || TIP[o.tipo] || TIP[k] || o.tipo || k, id: String(o.id || o.sigla || o.cod || (k + i)), nome: o.nome || o.n || o.sigla || o.id, lei: o.lei || o.legislacao || (Array.isArray(o.leis) ? o.leis.map((l) => l.lei).filter(Boolean).join('; ') : ''), membros: new Set(pegaLista(o).map(String)), k }); });
      else if (v && typeof v === 'object') { if (Array.isArray(pegaLista(v)) && (v.nome || v.n)) out.push({ tipo: TIP[k] || k, id: String(v.id || k), nome: v.nome || v.n, lei: v.lei || '', membros: new Set(pegaLista(v).map(String)), k }); else for (const [k2, v2] of Object.entries(v)) if (!k2.startsWith('_')) visita(k2, v2); }
    };
    visita('', r);
    return out.filter((x) => !/^(rgi|rgint)$/.test(x.k) && x.membros.size > 1); // regiões do IBGE já vêm da tabela municipal; arranjos de um só município paulista ficam de fora
  }
  function rotuloPos(m) {
    // ponto interno aproximado: centro do bbox se estiver dentro; senão, ponto médio do maior anel
    let [x, y] = m.cx; if (dentro(x, y, m.pl)) return [x, y];
    let best = null; for (const pl of m.pl) { const r = pl[0]; if (!best || r.length > best.length) best = r; }
    let sx = 0, sy = 0; best.forEach((c) => { sx += c[0]; sy += c[1]; }); x = sx / best.length; y = sy / best.length;
    if (dentro(x, y, m.pl)) return [x, y];
    // varredura horizontal no meio do bbox
    const yy = (m.bb[1] + m.bb[3]) / 2; for (let t = 1; t < 20; t++) { const xx = m.bb[0] + (m.bb[2] - m.bb[0]) * t / 20; if (dentro(xx, yy, m.pl)) return [xx, yy]; }
    return m.cx;
  }

  // ---------------------------------------------------------------- KPIs da abertura (calculados dos dados)
  function wavgMun(rows, id, pond) {
    const ind = IND[id]; pond = pond || (ind && ind.pond) || 'p';
    let sw = 0, sv = 0, n = 0, sp = 0, sa = 0;
    for (const m of rows) { const d = m.d || m; const v = d[id]; if (!isNum(v)) continue; n++;
      if (pond === 'soma') { sv += v; sw = 1; continue; }
      if (id === 'den' || id === 'dens') { sp += d.p || 0; sa += d.a || 0; continue; }
      const w = pond === 'urbpop' ? (d.urbpop != null ? d.urbpop : d.p || 0) : pond === 'area' ? (d.a || 0) : pond === 'dom' ? (d.dom || d.p || 0) : pond === 'me' ? (d.me || d.p || 0) : (d.p || 0);
      sw += w; sv += v * w; }
    if (id === 'den' || id === 'dens') return sa ? sp / sa : null; if (!n) return null; if (pond === 'soma') return sv; return sw ? sv / sw : null;
  }
  function montaKPIs() {
    const tot = MUN.reduce((a, m) => a + (m.d.p || 0), 0); const p10 = MUN.reduce((a, m) => a + (m.d.p10 || 0), 0);
    const area = MUN.reduce((a, m) => a + (m.d.a || 0), 0); const ns = MUN.reduce((a, m) => a + (m.d.ns || m.d.n_setores || 0), 0);
    const k = (rot, val, nota) => `<div class="kpi"><div class="rot">${rot}</div><div class="val">${val}</div><div class="nota">${nota}</div></div>`;
    const ag = wavgMun(MUN, IND.ag ? 'ag' : 'agu', 'dom'), es = wavgMun(MUN, 'esg', 'dom'), an = wavgMun(MUN, IND.anf ? 'anf' : 'alf', 'p');
    const indId = IND.ind ? 'ind' : null; const indg = indId ? wavgMun(MUN, indId, 'p') : null;
    $('#kpis').innerHTML =
      k('População, 2022', NF(tot, 0), p10 ? `${(tot / p10 - 1) * 100 >= 0 ? '+' : ''}${NF((tot / p10 - 1) * 100, 1)}% desde 2010` : 'IBGE, Censo 2022') +
      k('Densidade, 2022', NF(tot / area, 1) + ' hab./km²', NF(area, 0) + ' km² · ' + MUN.length + ' municípios') +
      k('Água da rede geral, 2022', NF(ag, 1) + '%', 'dos domicílios ocupados') +
      k('Esgoto na rede, 2022', NF(es, 1) + '%', 'dos domicílios (rede geral ou pluvial)') +
      k('Analfabetismo 15+, 2022', NF(an, 1) + '%', 'média ponderada pela população') +
      k('Pessoas indígenas, 2022', indg == null ? '—' : NF(indg, 2) + '%', indg == null ? '' : '≈ ' + NF(tot * indg / 100, 0) + ' pessoas');
    if (ns) $('#selo').textContent = `Atlas socioambiental · Censo IBGE 2022 · ${NF(ns, 0)} setores censitários · ${MUN.length} municípios`;
  }

  // ---------------------------------------------------------------- Portal
  function montaPortal() {
    $('#portalGrade').innerHTML = PAINEIS.map((p) => {
      const n = p.ind === '*' ? CAT.inds.length : p.ind.length; const foto = FOTOS[p.id];
      return `<button type="button" class="p-card${foto ? '' : ' sem-foto'}${p.id === 'tudo' ? ' tudo' : ''}" style="--c:${p.cor};${foto ? `--foto:url('${foto}')` : ''}" data-p="${p.id}" aria-label="Abrir o painel ${esc(p.t)}">
        <span class="foto" aria-hidden="true"></span>
        <span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[p.ic || p.id] || ICONES.tudo}</svg></span>
        <span class="p-n">${n} indicadores</span>
        <span class="conteudo"><span class="p-anos">${esc(p.anos || '')}</span><h3>${esc(p.t)}</h3><span class="p-sub">${esc(p.sub || '')}</span></span></button>`;
    }).join('');
  }
  function montaMenuAnalisar() {
    $('#subAnalisar').innerHTML = `<button type="button" role="menuitem" data-pg="ficha">Ficha do município<small>Uma página com mapas de localização, indicadores e posição no estado</small></button>` + ANALISES.map((a) => `<button type="button" role="menuitem" data-pg="an-${a.id}">${esc(a.t)}<small>${esc(a.s)}</small></button>`).join('');
  }
  function montaFontes() {
    const F = window.FONTES_ATLAS || { bases: [], notas: [] };
    $('#fontesBases').innerHTML = F.bases.map((b) => `<div class="base"><b>${esc(b.t)}.</b> ${b.txt}</div>`).join('');
    $('#fontesNotas').innerHTML = F.notas.map((t) => `<p>${t}</p>`).join('');
    $('#citarData').textContent = window.ABNT.acesso(hoje);
    montaFontesPaineis();
  }
  // fontes e métodos por painel: gerado do catálogo (cada indicador traz fonte, ano, unidade, cálculo e forma de agregação)
  const AGREG = { pop: 'média ponderada pela população', dom: 'média ponderada pelos domicílios', ent: 'média ponderada pelos moradores do entorno pesquisado', urbpop: 'média ponderada pela população urbana', area: 'média ponderada pela área', soma: 'soma dos municípios', razao: 'razão entre as somas do numerador e do denominador' };
  function montaFontesPaineis() {
    const box = $('#fontesPaineis'); const RF = window.REFS_ATLAS; if (!box || !RF) return;
    const ps = PAINEIS.filter((p) => p.id !== 'tudo' && Array.isArray(p.ind));
    box.innerHTML = `<nav class="fp-sum" aria-label="Painéis">${ps.map((p) => `<a href="#fontes" data-fp="${p.id}" style="--c:${p.cor || '#17603f'}">${esc(p.t)}</a>`).join('')}</nav>` + ps.map((p) => {
      const inds = p.ind.map((id) => IND[id]).filter(Boolean); const refs = new Set(); inds.forEach((i) => RF.refsDe(i.fonte || '').forEach((k) => refs.add(k)));
      const lin = inds.map((i) => `<tr><td><b>${esc(i.nome)}</b><br><span class="peq">${esc(i.unidade || '')}</span></td><td>${esc(i.ano || '')}</td><td>${esc(i.fonte || '')}${i.url ? `<br><a class="lk-fonte" href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : ''}</td><td>${esc(i.nota || '')}${i.nivel === 'setor' ? ' <i>Disponível por setor censitário.</i>' : ''}</td><td>${esc(AGREG[i.peso] || AGREG.pop)}${CAT.estado && isNum(CAT.estado[i.id]) ? `<br><span class="peq">Estado: ${fmtV(i, CAT.estado[i.id])}</span>` : ''}</td></tr>`).join('');
      const lac = (p.lacunas || []).map((l) => `<li><b>${esc(l.nome)}</b>: ${esc(l.motivo || '')}</li>`).join('');
      return `<details class="fp" id="fp-${p.id}" style="--c:${p.cor || '#17603f'}"><summary><b>${esc(p.t)}</b> <span>${inds.length} indicadores · ${esc(p.anos || '')}</span></summary>${(p.met || []).map((t) => `<p>${esc(t)}</p>`).join('')}<div class="rola"><table class="fp-t"><thead><tr><th>Indicador e unidade</th><th>Ano de referência</th><th>Fonte</th><th>Cálculo, cobertura e limitações</th><th>Agregação (regiões e estado)</th></tr></thead><tbody>${lin}</tbody></table></div>${lac ? `<h4>Lacunas</h4><ul>${lac}</ul>` : ''}<h4>Referências (ABNT NBR 6023:2018)</h4><ul class="fp-ref">${[...refs].map((k) => RF.refTexto(k)).filter(Boolean).sort((x, y) => x.localeCompare(y, 'pt')).map((t) => `<li>${t.replace(/Disponível em: (https?:\/\/\S+?)\.(\s|$)/, (m, u, e) => `Disponível em: <a class="lk-fonte" href="${u}" target="_blank" rel="noopener">${u}</a>.${e}`)}</li>`).join('')}</ul></details>`;
    }).join('');
    box.querySelectorAll('[data-fp]').forEach((x) => x.onclick = (e) => { e.preventDefault(); const d = $('#fp-' + x.dataset.fp); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  // ---------------------------------------------------------------- Páginas
  let pagina = null;
  function mostra(pg) {
    pagina = pg;
    $('#portal').hidden = pg !== 'inicio';
    const mapa = pg === 'mapa';
    $('#barra').hidden = !mapa; $('#corpo').hidden = !mapa; $('#faixaWrap').hidden = !mapa || !st.painel;
    $('#pgAnalisar').hidden = !pg.startsWith('an-'); $('#pgFicha').hidden = !pg.startsWith('ficha'); $('#pgFontes').hidden = pg !== 'fontes'; $('#pgCreditos').hidden = pg !== 'creditos';
    $$('#navPg .nav-t').forEach((b) => b.removeAttribute('aria-current'));
    const alvo = pg.startsWith('an-') || pg.startsWith('ficha') ? $('[data-grupo=analisar]') : (pg === 'fontes' || pg === 'creditos') ? $('[data-grupo=sobre]') : $(`#navPg .nav-t[data-pg="${pg}"]`);
    if (alvo) alvo.setAttribute('aria-current', 'page');
    fechaMenus();
    if (mapa) { ajusta(); if (!st.view) enquadra(alvoBB()); requestAnimationFrame(() => { ajusta(); agenda(true); }); }
    if (pg.startsWith('an-')) abreAnalise(pg.slice(3));
    if (pg.startsWith('ficha')) abreFichaMun(pg.slice(6));
  }
  async function abreFichaMun(cod) {
    const box = $('#pgFicha');
    if (!window.FICHA_MUN) { box.innerHTML = '<p class="peq">Carregando a ficha do município…</p>'; try { await carregaScript('ficha.js?v=20261211b'); } catch (e) { box.innerHTML = '<p>Não foi possível carregar a ficha.</p>'; return; } }
    const c = MUNI[cod] ? cod : st.mun || (st.sel && st.sel.tipo === 'mun' ? st.sel.f.c : null) || '3555000';
    window.FICHA_MUN.render(box, A, c);
  }
  async function abreAnalise(id) {
    const box = $('#pgAnalisar');
    if (!window.ANALISAR) { box.innerHTML = '<p class="peq">Carregando a análise…</p>'; try { await carregaScript('analisar.js?v=20261211b'); } catch (e) { box.innerHTML = '<p>Não foi possível carregar a página.</p>'; return; } }
    window.ANALISAR.render(id, box, A);
  }
  function fechaMenus() { $$('.nav-g').forEach((g) => { g.classList.remove('aberto'); $('.nav-t', g).setAttribute('aria-expanded', 'false'); }); }

  function abrePainel(id, semMostrar) {
    const p = PAINEIS.find((x) => x.id === id) || PAINEIS.find((x) => x.id === 'tudo');
    if (abrePainel.ult !== p.id) { abertosD.clear(); indAberto = null; abrePainel.ult = p.id; }
    st.painel = p.id === 'tudo' ? null : p;
    if (!st.ind || !indsPainel().some((i) => i.id === st.ind)) st.ind = (p.ini && IND[p.ini]) ? p.ini : (indsPainel()[0] || CAT.inds[0]).id;
    // camadas do painel: liga as principais ao entrar
    const fx = $('#faixaPainel'); fx.style.setProperty('--c', p.cor);
    const pgs = (p.pg === '*' ? ANALISES.map((a) => a.id) : p.pg || []).map((g) => ANALISES.find((a) => a.id === g)).filter(Boolean);
    fx.innerHTML = `<div><b>${esc(p.t)}</b><div class="peq">${esc(p.sub || '')} · ${esc(p.anos || '')}</div></div><div class="met">${(p.met || []).map(esc).join(' ')}</div>${pgs.length ? `<div class="pgs"><span class="peq">Analisar:</span>${pgs.map((a) => `<button type="button" data-pg="an-${a.id}">${esc(a.t)}</button>`).join('')}</div>` : ''}`;
    montaLista(); montaCamadas();
    if (!semMostrar) mostra('mapa');
  }

  // ---------------------------------------------------------------- Lista de indicadores (aba Dados): acordeão em dois níveis, como no Atlas de MT
  const CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const XIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  // subgrupos do Censo 2022 (indicadores cuja fonte é o Censo) e grupos de primeiro nível das demais fontes
  const CENSO_SUB = { 'Demografia': ['Demografia', '#5774b4'], 'Cor ou raça e povos': ['Cor ou raça e povos', '#8e6bb8'], 'Renda e educação': ['Renda e alfabetização', '#f08a24'], 'Saneamento': ['Saneamento', '#d93025'], 'Entorno urbano': ['Entorno urbano', '#2e8b57'], 'Território': ['Favelas e comunidades urbanas', '#c2410c'] };
  const TOPO_G = { 'Áreas de risco (SGB)': ['Áreas de risco (Serviço Geológico do Brasil)', '#bd0026'], 'Desastres registrados': ['Desastres registrados (Atlas Digital, S2iD)', '#0b6e99'], 'Emissões de gases de efeito estufa': ['Emissões de gases de efeito estufa (SEEG)', '#5d4037'], 'Educação básica (INEP)': ['Educação básica: IDEB e fluxo escolar (INEP)', '#6a1b9a'], 'Pressão ambiental': ['Áreas contaminadas (CETESB)', '#a50026'], 'Gestão ambiental municipal': ['Gestão ambiental municipal (IBGE, MUNIC)', '#37474f'], 'Resíduos sólidos': ['Resíduos sólidos (CETESB)', '#6d4c41'], 'Saneamento': ['Saneamento por município (SINISA)', '#1f78b4'], 'Acesso a serviços': ['Acesso a serviços', '#6a1b9a'], 'Saúde': ['Saúde', '#c62828'], 'Mobilidade': ['Mobilidade urbana', '#c2410c'], 'Economia': ['Economia', '#8d6e00'], 'Ambiência urbana': ['Calor e vegetação urbana', '#e6550d'], 'Meio ambiente': ['Meio ambiente e riscos', '#5d7f2a'], 'Território': ['Cidades e rede urbana', '#00838f'], 'Síntese': ['Índice composto', '#37474f'] };
  function grupoDe(i) {
    if (CENSO_SUB[i.grupo] && /Censo( Demogr[aá]fico)? 2022/i.test(i.fonte || '')) return { top: ['censo', 'Censo 2022', '#0d2b3e'], sub: ['censo/' + i.grupo, ...CENSO_SUB[i.grupo]] };
    if (i.grupo === 'Meio ambiente' && /MapBiomas/i.test(i.fonte || '')) return { top: ['g/cob', 'Cobertura e uso da terra', '#2e7d32'] };
    const t = TOPO_G[i.grupo]; if (t) return { top: ['g/' + i.grupo, ...t] };
    const p = PAINEIS && Array.isArray(i.painel) && PAINEIS.find((x) => x.id === i.painel[0]);
    return { top: ['g/' + i.grupo, i.grupo, (p && p.cor) || '#546e7a'] };
  }
  function arvoreDados(lista) {
    const tops = new Map();
    for (const i of lista) {
      const g = grupoDe(i); let t = tops.get(g.top[0]); if (!t) tops.set(g.top[0], (t = { k: g.top[0], t: g.top[1], cor: g.top[2], subs: new Map(), inds: [] }));
      if (g.sub) { let s2 = t.subs.get(g.sub[0]); if (!s2) t.subs.set(g.sub[0], (s2 = { k: g.sub[0], t: g.sub[1], cor: g.sub[2], inds: [] })); s2.inds.push(i); } else t.inds.push(i);
    }
    return [...tops.values()].sort((a, b) => (b.k === 'censo') - (a.k === 'censo'));
  }
  const abertosD = new Set(); let indAberto = null;
  const idsGrupo = (g) => g.inds.map((i) => i.id).concat(g.subs ? [...g.subs.values()].flatMap((s2) => s2.inds.map((i) => i.id)) : []);
  function itemInd(i) {
    const tit = `${i.nome} (${i.unidade}). Fonte: ${i.fonte}, ${i.ano}. ${i.nivel === 'setor' ? 'Disponível por setor censitário e por município.' : 'Disponível só por município.'}`;
    return `<button type="button" class="ind" data-id="${i.id}" aria-pressed="${i.id === st.ind}" title="${esc(tit)}"><span>${esc(nomeLista(i))}</span><em class="niv${i.nivel === 'setor' ? ' s' : ''}" aria-label="${i.nivel === 'setor' ? 'por setor censitário' : 'só por município'}">${i.nivel === 'setor' ? 'setor' : 'município'}</em></button>`;
  }
  function htmlGrupo(g, nivel, q, ativoNome, cont) {
    const ids = idsGrupo(g); const ativo = ids.includes(st.ind); const aberto = q ? true : abertosD.has(g.k);
    let corpo = g.subs ? [...g.subs.values()].map((s2) => htmlGrupo(s2, 2, q, ativoNome)).join('') : '';
    corpo += g.inds.map(itemInd).join('');
    const sub = ativo ? `<small>${esc(ativoNome)}</small>` : cont ? `<small>${cont}</small>` : '';
    return `<div class="gr n${nivel}${ativo ? ' ativo' : ''}" style="--c:${g.cor}"><button type="button" class="gr-cab" data-gr="${esc(g.k)}" aria-expanded="${aberto}"><i class="q" aria-hidden="true"></i><span class="gr-t"><b>${esc(g.t)}</b>${sub}</span>${CHEV}</button><div class="gr-corpo"${aberto ? '' : ' hidden'}>${corpo}</div></div>`;
  }
  function montaLista() {
    const q = norm($('#busca').value);
    const lista = indsPainel().filter((i) => !q || norm(i.nome + ' ' + nomeCurto(i) + ' ' + i.grupo + ' ' + i.fonte).includes(q));
    const arv = arvoreDados(lista);
    // ao trocar de indicador, abre o grupo (e o subgrupo) que o contém
    if (st.ind !== indAberto) { indAberto = st.ind; for (const g of arvoreDados(indsPainel())) { if (!idsGrupo(g).includes(st.ind)) continue; abertosD.add(g.k); for (const s2 of g.subs.values()) if (s2.inds.some((i) => i.id === st.ind)) abertosD.add(s2.k); } }
    const ai = IND[st.ind]; const an = ai ? nomeLista(ai) : '';
    $('#lista').innerHTML = arv.map((g) => htmlGrupo(g, 1, q, an)).join('') || `<p class="peq vazio">Nenhum indicador encontrado.${q && contaCamadas(q) ? ` <button type="button" class="lnk" data-aba="cam">Ver ${contaCamadas(q)} camada(s) →</button>` : ''}</p>`;
    $('#lista').dataset.n = lista.length;
    montaChips(); contagemAbas();
  }
  function contagemAbas() {
    const q = norm($('#busca').value);
    const nD = q ? +($('#lista').dataset.n || 0) : null, nC = q ? contaCamadas(q) : null;
    $('#abaInd').innerHTML = 'Dados' + (q ? ` <span class="n">${nD}</span>` : ''); $('#abaCam').innerHTML = 'Camadas' + (q ? ` <span class="n">${nC}</span>` : '');
  }
  const FUNDO_IDS = ['neutro', 'osm'];
  function rotTema() { const i = IND[st.ind]; return st.mun && PK && PK.cod === st.mun && i && i.nivel === 'setor' ? 'Indicador por setor' : 'Indicador por município'; }
  function montaChips() {
    const ch = [];
    const i = IND[st.ind]; if (i && st.cam.tema) ch.push(['ind', nomeLista(i)]);
    if (st.cam.tema) ch.push(['cam:tema', rotTema()]);
    if (st.mun) ch.push(['mun', MUNI[st.mun].n]); else if (st.rec) ch.push(['rec', st.rec.nome]);
    if (st.foco) ch.push(['foco', st.foco.nome]);
    if (st.urb) ch.push(['urb', 'Só área urbana']);
    if (st.classe === 'igu') ch.push(['classe', 'Intervalos iguais']);
    CAMADAS.filter((c) => c.id !== 'tema' && st.cam[c.id] && camDisponivel(c) && !['cUf', 'bNomes', 'bSet'].includes(c.id)).forEach((c) => ch.push(['cam:' + c.id, nomeCam(c)]));
    if (st.fundo !== 'neutro' && FUNDOS[st.fundo]) ch.push(['fundo', FUNDOS[st.fundo].curto]);
    $('#chips').innerHTML = '<span class="chips-t">No mapa</span>' + ch.map(([k, t]) => `<span class="chip${k === 'ind' ? ' ind-c' : ''}">${esc(t)}${k === 'ind' ? '' : `<button type="button" data-chip="${k}" aria-label="Remover ${esc(t)}" title="Remover do mapa">${XIS}</button>`}</span>`).join('');
  }

  function camDisponivel(c) { if (c.req === 'mun') return !!st.mun; if (c.req === 'recortes') return RECORTES.length > 0; return true; }
  // ---------------------------------------------------------------- Camadas (aba Camadas): grupos recolhíveis, mapa temático por rádio, fundo
  const ORDEM_G = ['Mapa temático', 'Riscos e desastres', 'Pressão ambiental', 'Limites e territórios', 'Saúde', 'Educação', 'Água e meio ambiente', 'Vegetação e uso', 'Biodiversidade', 'Meio físico', 'Clima', 'Ruas e transporte', 'Infraestrutura e produção', 'Patrimônio', 'Relevo', 'Nomes no mapa', 'Referência e entorno', 'Fundo e imagem'];
  const ordG = (g) => { const k = ORDEM_G.indexOf(g); return k < 0 ? ORDEM_G.length - 1.5 : k; };
  const TEMATICOS = new Set(['bNdvi', 'bVeg', 'bEro', 'bDec', 'bHand', 'bTst', 'bSolm', 'bSol', 'bGeo', 'bGeom', 'bBio', 'bIbg', 'bFoc']);
  // mapa temático = imagem ou polígonos que cobrem o território com classes de cor (um por vez, no lugar do indicador)
  function ehTematico(c) {
    if (c.id === 'tema' || TEMATICOS.has(c.id)) return true; if (c.id === 'bCur' || c.id === 'bRel') return false;
    const e = (c.b && c.b.estilo) || {}; const tp = String(c.tipo || '');
    if (/raster|ladrilho/.test(tp) && e.mistura !== 'multiply' && !/terrarium|altitude/i.test(tp)) return true;
    if (c.b && /propriedade cor/.test(String(e.preenchimento || '')) && (c.legenda || []).length > 2) return true;
    return false;
  }
  const RAMPA = { tema: null, bTst: ['#313695', '#74add1', '#ffffbf', '#f46d43', '#a50026'], bSolm: ['#b5651d', '#e0b36b', '#c8a2c8', '#8c6d31'], bFoc: ['#fee5d9', '#fcae91', '#fb6a4a', '#cb181d'] };
  function rampa(c) {
    let cores = c.id === 'tema' ? paleta(IND[st.ind]) : RAMPA[c.id] || (Array.isArray(c.legenda) ? c.legenda.map((l) => l.cor || l.color).filter(Boolean) : []);
    if (!cores || cores.length < 2) return '';
    if (cores.length > 7) { const n = cores.length; cores = [0, 1, 2, 3, 4, 5].map((k) => cores[Math.round(k * (n - 1) / 5)]); }
    return `<span class="ramp" aria-hidden="true" style="background:linear-gradient(90deg,${cores.join(',')})"></span>`;
  }
  const nomeCam = (c) => c.id === 'tema' ? rotTema() : String(c.nome || c.id).replace(/\s*\((contorno branco|só contexto)\)/, '');
  // linha curta de fonte (a referência completa fica no título, na legenda e em Fontes e método)
  function fonteCam(c) {
    if (c.id === 'tema') return 'cores do indicador escolhido na aba Dados';
    let f = String(c.fonte || '').replace(/\s*\([^)]*\)/g, '').replace(/^EUROPEAN SPACE AGENCY\.?/i, 'ESA,').replace(/^INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA/i, 'IBGE').split(/\s+[–—]\s+|;\s*|:\s+/)[0].replace(/[,.\s]+$/, '');
    if (f.length > 46) { const k = f.lastIndexOf(' ', 44); f = f.slice(0, k > 20 ? k : 44).replace(/[,.\s]+$/, '') + '…'; }
    let a = c.ano && c.ano !== '—' ? String(c.ano) : ''; a = a.replace(/^(\d{4})-\d{2}-\d{2}$/, '$1').replace(/\d{2}\/\d{2}\/(\d{4})/g, '$1').replace(/\s*\(.*\)$/, '');
    if (a.length > 24) a = '';
    return f + (a && !f.includes(a) ? ', ' + a : '');
  }
  const abertosC = new Set(['Mapa temático', 'Limites e territórios', 'Fundo e imagem']);
  function camsFiltradas(q) { return camsPainel().filter((c) => !q || norm(c.nome + ' ' + c.g + ' ' + c.fonte).includes(q)); }
  function contaCamadas(q) { return camsFiltradas(q).length + FUNDO_IDS.filter((k) => k !== 'neutro' && norm(FUNDOS[k].nome + ' fundo imagem mapa base ruas').includes(q)).length; }
  function tematicoAtivo() { const c = CAMADAS.find((x) => x.id !== 'tema' && ehTematico(x) && st.cam[x.id] && camDisponivel(x)); return c ? c.id : st.cam.tema ? 'tema' : null; }
  function escolheTematico(id) { CAMADAS.forEach((c) => { if (ehTematico(c) && c.id !== 'tema') st.cam[c.id] = c.id === id; }); st.cam.tema = id === 'tema'; }
  function opacHtml(c) { return `<div class="opac"><span>Intensidade</span><input type="range" min="10" max="100" value="${Math.round(st.opa[c.id] * 100)}" data-opa="${c.id}" aria-label="Intensidade de ${esc(nomeCam(c))}"><span>${Math.round(st.opa[c.id] * 100)}%</span></div>`; }
  function grupoCam(g, corpo, nAtivas) {
    const aberto = norm($('#busca').value) ? true : abertosC.has(g);
    return `<div class="gr n1" style="--c:${GRUPO_COR[g] || '#546e7a'}"><button type="button" class="gr-cab" data-grc="${esc(g)}" aria-expanded="${aberto}"><i class="q" aria-hidden="true"></i><span class="gr-t"><b>${esc(g)}</b>${nAtivas ? `<small>${nAtivas} ativa${nAtivas > 1 ? 's' : ''}</small>` : ''}</span>${CHEV}</button><div class="gr-corpo"${aberto ? '' : ' hidden'}>${corpo}</div></div>`;
  }
  function montaCamadas() {
    const q = norm($('#busca').value); const lista = camsFiltradas(q);
    const tem = lista.filter(ehTematico).sort((a, b) => (a.id === 'tema' ? -1 : b.id === 'tema' ? 1 : ordG(a.g) - ordG(b.g)));
    const porG = {}; lista.filter((c) => !ehTematico(c)).forEach((c) => (porG[c.g] ||= []).push(c));
    const atv = tematicoAtivo(); let h = '';
    // mapa temático (rádio)
    if (tem.length) {
      let corpo = '', gAnt = null;
      for (const c of tem) {
        if (c.id !== 'tema' && c.g !== gAnt) { gAnt = c.g; corpo += `<div class="tm-g">${esc(c.g)}</div>`; }
        const ok = camDisponivel(c), on = atv === c.id;
        const aviso = ok ? '' : c.req === 'mun' ? ' · clique e escolha um município' : '';
        corpo += `<label class="tm${on ? ' on' : ''}${ok ? '' : ' inativa'}" title="${esc(`${c.nome}. Fonte: ${c.fonte}${c.ano && c.ano !== '—' ? ', ' + c.ano : ''}${c.esc && c.esc !== '—' ? '. Escala: ' + c.esc : ''}`)}"><input type="radio" name="tematico" value="${c.id}"${on ? ' checked' : ''}${ok ? '' : ' aria-disabled="true"'}><span class="tm-t"><b>${esc(nomeCam(c))}</b><small>${esc(fonteCam(c))}${aviso}</small></span>${rampa(c)}</label>` + (on && ok ? opacHtml(c) : '');
      }
      h += grupoCam('Mapa temático', corpo, atv ? 1 : 0);
    }
    // grupos com caixas de seleção
    for (const g of Object.keys(porG).sort((a, b) => ordG(a) - ordG(b))) {
      const l = porG[g]; let n = 0;
      const corpo = l.map((c) => {
        const ok = camDisponivel(c), on = !!st.cam[c.id] && ok; if (on) n++;
        const aviso = ok ? '' : c.req === 'mun' ? ' · clique e escolha um município' : ' · em preparação';
        return `<div class="cam${ok ? '' : ' inativa'}" title="${esc(`${c.nome}. Fonte: ${c.fonte}${c.ano && c.ano !== '—' ? ', ' + c.ano : ''}${c.esc && c.esc !== '—' ? '. Escala: ' + c.esc : ''}`)}"><input type="checkbox" id="cam_${c.id}" data-cam="${c.id}"${on ? ' checked' : ''}${ok ? '' : ' aria-disabled="true"'}><label for="cam_${c.id}">${esc(nomeCam(c))}<small>${esc(fonteCam(c))}${aviso}</small></label>${on && c.id !== 'bNomes' ? opacHtml(c) : ''}</div>`;
      }).join('');
      if (g === 'Fundo e imagem') continue; // vai junto com os fundos, abaixo
      h += grupoCam(g, corpo, n);
    }
    // fundo e imagem: fundo neutro ou mapa de ruas em ladrilhos (Web Mercator reprojetado)
    const fundos = FUNDO_IDS.filter((k) => !q || k === st.fundo || norm(FUNDOS[k].nome + ' fundo imagem mapa base ruas').includes(q));
    if (fundos.length || porG['Fundo e imagem']) {
      let corpo = fundos.map((k) => { const F = FUNDOS[k]; return `<label class="rad"><input type="radio" name="fundo" value="${k}"${st.fundo === k ? ' checked' : ''}><span>${esc(F.nome)}<small>${esc(F.desc)}</small></span></label>`; }).join('');
      if (st.fundo !== 'neutro') corpo += `<p class="peq nota-f">O indicador fica mais transparente para as ruas aparecerem; ajuste a intensidade em <b>Mapa temático</b>. Sem imagens de satélite.</p>`;
      (porG['Fundo e imagem'] || []).forEach((c) => { const on = !!st.cam[c.id]; corpo += `<div class="cam"><input type="checkbox" id="cam_${c.id}" data-cam="${c.id}"${on ? ' checked' : ''}><label for="cam_${c.id}">${esc(nomeCam(c))}<small>${esc(fonteCam(c))}</small></label>${on ? opacHtml(c) : ''}</div>`; });
      h += grupoCam('Fundo e imagem', corpo, 1 + (porG['Fundo e imagem'] || []).filter((c) => st.cam[c.id]).length);
    }
    if (!h) h = `<p class="peq vazio">Nenhuma camada encontrada.${q && +($('#lista').dataset.n || 0) ? ` <button type="button" class="lnk" data-aba="ind">Ver ${$('#lista').dataset.n} indicador(es) →</button>` : ''}</p>`;
    h += `<div class="cam-pe"><button type="button" class="btn restaura" id="btRestaura">Restaurar intensidades</button><p class="peq">Passe o mouse sobre uma camada para ver fonte, ano e escala. Camadas marcadas como estimativa não substituem levantamento oficial ou de campo.</p></div>`;
    $('#camadas').innerHTML = h; contagemAbas();
  }

  // ---------------------------------------------------------------- Pacote do município (setores e camadas)
  let IDX = null; const PKC = new Map(); let PK = null;
  async function lerComProgresso(resp, total, onP) {
    if (!resp.body || !resp.body.getReader) return new Uint8Array(await resp.arrayBuffer());
    const tot = total || +resp.headers.get('content-length') || 0; const rd = resp.body.getReader(); const partes = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; partes.push(value); n += value.length; if (onP && tot) onP(Math.min(1, n / tot)); }
    const out = new Uint8Array(n); let o = 0; for (const p of partes) { out.set(p, o); o += p.length; } return out;
  }
  async function baixaPacote(cod, onP) {
    if (!IDX) IDX = await jget(PKG + 'idx.json'); const e = IDX && IDX[cod]; if (!e) throw new Error('pacote do município não encontrado');
    const [f, o, n] = e; const r = await fetch(PKG + f, { headers: { Range: `bytes=${o}-${o + n - 1}` } }); if (!r.ok) throw new Error('HTTP ' + r.status);
    let b = await lerComProgresso(r, r.status === 206 ? n : null, onP); if (r.status !== 206 || b.byteLength !== n) b = b.slice(o, o + n);
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  }
  async function carregaSetoresExtra() {
    if (EXTRA || !MANI.setores_extra) return; const x = await jget(MANI.setores_extra); if (!x || !x.inds) return;
    EXTRA = { idx: Object.fromEntries(x.inds.map((k, i) => [k, i])), v: x.v || {}, oc: Object.fromEntries(Object.entries(x.ocultos || {}).map(([k, l]) => [k, new Set(l)])) };
  }
  async function preparaPacote(cod) {
    if (PKC.has(cod)) return PKC.get(cod);
    const carga = $('#carga'), ct = $('#cargaT'), cp = $('#cargaP'); const nome = MUNI[cod] ? MUNI[cod].n : cod;
    carga.hidden = false; ct.textContent = `Baixando os setores de ${nome}…`; cp.value = 0;
    const [P] = await Promise.all([baixaPacote(cod, (f) => { cp.value = Math.round(f * 80); }), carregaSetoresExtra()]);
    if (st.mun !== cod) { carga.hidden = true; throw new Error('cancelado'); }
    ct.textContent = `Preparando ${NF(P.v.setores.features.length, 0)} setores…`; cp.value = 82; await pausa();
    const meta = P.meta || {}; const ox = meta.centroide ? meta.centroide[0] : MUNI[cod].cx[0], oy = meta.centroide ? meta.centroide[1] : MUNI[cod].cx[1];
    const pk = { cod, meta, ox, oy, feats: [], vet: {}, ras: {}, K: meta.chaves_setores || {}, prontos: false };
    // carga progressiva: desenha à medida que os setores são preparados (municípios grandes como a capital)
    PK = pk;
    const fs = P.v.setores.features; const lote = 2500;
    for (let i = 0; i < fs.length; i += lote) {
      if (st.mun !== cod) { carga.hidden = true; throw new Error('cancelado'); }
      for (const f of fs.slice(i, i + lote)) { const pl = aneis(f.geometry); if (!pl.length) continue; pk.feats.push({ p: f.properties, pl, bb: bbPolys(pl), path: caminhoPoly(pl, ox, oy) }); }
      cp.value = 82 + Math.round(16 * Math.min(1, (i + lote) / fs.length)); pk.cacheTema = null;
      if (fs.length > lote) { agenda(true); await pausa(); }
    }
    pk.bb = pk.feats.reduce((b, f) => uneBB(b, f.bb), [Infinity, Infinity, -Infinity, -Infinity]);
    pk.bbUrb = pk.feats.filter((f) => f.p.s === 'U').reduce((b, f) => uneBB(b, f.bb), [Infinity, Infinity, -Infinity, -Infinity]);
    if (!isFinite(pk.bbUrb[0])) pk.bbUrb = pk.bb;
    // grade espacial para clique e realce
    pk.grade = criaGrade(pk.feats, pk.bb);
    for (const [k, gj] of Object.entries(P.v)) { if (k === 'setores' || !gj || !gj.features) continue; pk.vet[k] = gj.features.map((f) => { const g = f.geometry; const pr = f.properties || {}; if (!g) return null; if (/Polygon/.test(g.type)) { const pl = aneis(g); return { pr, pl, bb: bbPolys(pl), path: caminhoPoly(pl, ox, oy) }; } const ls = linhas(g); return { pr, ls, path: caminhoLin(ls, ox, oy) }; }).filter(Boolean); }
    for (const [k, r] of Object.entries(P.r || {})) { if (!r || !r.png) continue; const img = new Image(); img.onload = () => agenda(true); img.src = r.png; pk.ras[k] = { ...r, png: undefined, img }; }
    pk.prontos = true; carga.hidden = true;
    // mantém em memória só os pacotes pequenos e o atual
    PKC.set(cod, pk); for (const [c, p] of PKC) if (c !== cod && (p.feats.length > 4000 || PKC.size > 6)) PKC.delete(c);
    return pk;
  }
  // pacote só com a geometria e as propriedades dos setores (ficha do município); reaproveita o pacote já aberto no mapa
  const PKL = new Map();
  function pacoteLeve(cod) {
    if (PKC.has(cod)) { const p = PKC.get(cod); return Promise.resolve({ meta: p.meta, feats: p.feats }); }
    if (PKL.has(cod)) return PKL.get(cod);
    const pr = baixaPacote(cod).then((P) => ({ meta: P.meta || {}, feats: P.v.setores.features.map((f) => { const pl = aneis(f.geometry); return pl.length ? { p: f.properties || {}, pl, bb: bbPolys(pl) } : null; }).filter(Boolean) }));
    PKL.set(cod, pr); pr.catch(() => PKL.delete(cod)); if (PKL.size > 4) PKL.delete(PKL.keys().next().value);
    return pr;
  }
  function criaGrade(feats, bb) {
    const n = Math.max(8, Math.min(120, Math.round(Math.sqrt(feats.length) * 1.2))); const dx = (bb[2] - bb[0]) / n || 1, dy = (bb[3] - bb[1]) / n || 1; const cel = new Map();
    feats.forEach((f, i) => { const x0 = Math.floor((f.bb[0] - bb[0]) / dx), x1 = Math.floor((f.bb[2] - bb[0]) / dx), y0 = Math.floor((f.bb[1] - bb[1]) / dy), y1 = Math.floor((f.bb[3] - bb[1]) / dy); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const k = x * 1000 + y; let a = cel.get(k); if (!a) cel.set(k, (a = [])); a.push(i); } });
    return { bb, dx, dy, cel };
  }
  function achaSetor(lon, lat) {
    if (!PK || !PK.grade) return null; const g = PK.grade; const k = Math.floor((lon - g.bb[0]) / g.dx) * 1000 + Math.floor((lat - g.bb[1]) / g.dy);
    const c = g.cel.get(k); if (!c) return null;
    for (const i of c) { const f = PK.feats[i]; if (lon < f.bb[0] || lon > f.bb[2] || lat < f.bb[1] || lat > f.bb[3]) continue; if (!visivelSetor(f)) continue; if (dentro(lon, lat, f.pl)) return f; }
    return null;
  }
  function achaMun(lon, lat) { for (const m of MUN) { if (lon < m.bb[0] || lon > m.bb[2] || lat < m.bb[1] || lat > m.bb[3]) continue; if (dentro(lon, lat, m.pl)) return m; } return null; }

  async function abreMun(cod, opts = {}) {
    if (cod !== st.mun) st.pins = [];
    cod = cod ? String(cod) : null;
    if (cod && !MUNI[cod]) cod = null;
    st.sel = null; st.foco = null;
    if (!cod) { st.mun = null; PK = null; if (!opts.manterVista) { enquadra(alvoBB()); } atualizaTudo(); return; }
    st.rec = null; st.mun = cod; $('#fBusca').value = MUNI[cod].n;
    if (camPendente && CAM[camPendente]) { const pc = CAM[camPendente]; if (ehTematico(pc)) escolheTematico(pc.id); else st.cam[pc.id] = true; camPendente = null; }
    enquadra(MUNI[cod].bb); atualizaTudo();
    try { await preparaPacote(cod); } catch (e) { $('#carga').hidden = true; if (e.message === 'cancelado') return; PK = null; aviso(`Não foi possível carregar os setores de ${MUNI[cod].n} (${e.message}). O mapa segue no nível municipal.`); }
    if (st.mun !== cod) return;
    if (PKC.has(cod)) PK = PKC.get(cod);
    if (!opts.manterVista) enquadra(alvoBB());
    atualizaTudo();
  }
  function aviso(t) { $('#descMapa').textContent = t; }

  // ---------------------------------------------------------------- Feições visíveis e classificação
  const nivelSetor = () => !!(st.mun && PK && PK.cod === st.mun && IND[st.ind] && IND[st.ind].nivel === 'setor');
  function visivelSetor(f) { if ((st.urb || st.vis === 'urb') && f.p.s !== 'U') return false; return true; }
  function munsVisiveis() {
    if (st.mun && st.vis !== 'estado') return [MUNI[st.mun]];
    if (st.rec && st.vis !== 'estado') return MUN.filter((m) => st.rec.membros.has(m.c));
    return MUN;
  }
  function featsTema() {
    const ind = IND[st.ind]; if (!ind) return { nivel: 'mun', feats: [], val: () => null };
    if (nivelSetor()) { ind._k = chaveSetor(ind, PK.K); const fs = PK.feats.filter(visivelSetor); return { nivel: 'setor', feats: fs, val: (f) => valSetor(f, ind), cat: categorico(ind, 'setor') }; }
    const fs = munsVisiveis(); return { nivel: 'mun', feats: fs, base: fs.length === 1 ? MUN : fs, val: (m) => valMun(m, ind.id), cat: categorico(ind, 'mun') };
  }
  function classes(vals, modo) {
    const v = vals.filter(isNum).sort((a, b) => a - b); if (!v.length) return [];
    if ((modo || st.classe) === 'igu') { const a = v[0], b = v[v.length - 1]; return [1, 2, 3, 4].map((i) => a + (b - a) * i / 5); }
    const q = [1, 2, 3, 4].map((i) => v[Math.min(v.length - 1, Math.floor(v.length * i / 5))]);
    return q;
  }
  const classeDe = (v, q) => { let i = 0; while (i < q.length && v > q[i]) i++; return i; };

  // ---------------------------------------------------------------- Canvas e vista
  const cv = $('#cBase'), cx = cv.getContext('2d'), ct = $('#cTopo'), ctt = ct.getContext('2d');
  let W = 800, H = 500, DPR = 1;
  function ajusta() { const r = $('#mapa').getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height); DPR = Math.min(2, devicePixelRatio || 1); for (const c of [cv, ct]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); } }
  function enquadra(b, folga = 0.92) { const k = Math.cos(((b[1] + b[3]) / 2) * Math.PI / 180); const s = Math.min(W / ((b[2] - b[0]) * k || 1e-6), H / ((b[3] - b[1]) || 1e-6)) * folga; st.view = { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, s: Math.min(s, 4e5), k }; }
  function alvoBB() {
    if (st.mun) { if (PK && PK.cod === st.mun && PK.bb) { if (st.foco && st.foco.bb) return st.foco.bb; return st.vis === 'urb' ? PK.bbUrb : PK.bb; } return MUNI[st.mun].bb; }
    if (st.rec) return MUN.filter((m) => st.rec.membros.has(m.c)).reduce((b, m) => uneBB(b, m.bb), [Infinity, Infinity, -Infinity, -Infinity]);
    return BB_SP;
  }
  const P2 = (v, Wc, Hc) => (lon, lat) => [Wc / 2 + (lon - v.cx) * v.k * v.s, Hc / 2 - (lat - v.cy) * v.s];
  const inv = (px, py) => { const v = st.view; return [v.cx + (px - W / 2) / (v.k * v.s), v.cy - (py - H / 2) / v.s]; };
  function viewBB(v, Wc, Hc) { return [v.cx - Wc / 2 / (v.k * v.s), v.cy - Hc / 2 / v.s, v.cx + Wc / 2 / (v.k * v.s), v.cy + Hc / 2 / v.s]; }
  const cruza = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];

  // ---------------------------------------------------------------- Padrão hachurado (oculto pelo IBGE)
  function hachura(c, u) { const t = document.createElement('canvas'); const n = Math.max(4, Math.round(6 * u)); t.width = t.height = n; const g = t.getContext('2d'); g.fillStyle = '#efe6cf'; g.fillRect(0, 0, n, n); g.strokeStyle = '#a89462'; g.lineWidth = Math.max(1, u); g.beginPath(); g.moveTo(-1, n + 1); g.lineTo(n + 1, -1); g.stroke(); return c.createPattern(t, 'repeat'); }

  // ---------------------------------------------------------------- Mapa de fundo em ladrilhos (OpenStreetMap)
  // Os ladrilhos vêm em Web Mercator (EPSG:3857); o motor desenha em coordenadas geográficas com correção de aspecto
  // (x linear na longitude, y linear na latitude). A longitude é linear nos dois sistemas; a latitude não. Por isso o
  // mosaico de ladrilhos é redesenhado em faixas horizontais finas, cada uma posicionada pela latitude exata das suas bordas.
  const FUNDOS = {
    neutro: { nome: 'Fundo neutro', curto: 'Fundo neutro', desc: 'cor única, sem imagem' },
    osm: { nome: 'Mapa de ruas (OpenStreetMap)', curto: 'Mapa de ruas (OSM)', desc: '© colaboradores do OpenStreetMap · ODbL', max: 19, ret: false,
      url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
      atrib: '© colaboradores do OpenStreetMap', atribHtml: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a>',
      fonte: 'OpenStreetMap, ladrilhos padrão (dados © colaboradores do OpenStreetMap, licença ODbL)' }
  };
  const fundoAtivo = () => (st.fundo !== 'neutro' && FUNDOS[st.fundo]) || null;
  const TILES = new Map(); // url -> {img, ok, erro}
  function ladrilho(url) {
    let t = TILES.get(url); if (t) return t;
    const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
    t = { img, ok: false, erro: false }; TILES.set(url, t);
    img.onload = () => { t.ok = true; agenda(true); }; img.onerror = () => { t.erro = true; };
    img.src = url;
    if (TILES.size > 900) for (const [k, x] of TILES) { if (TILES.size <= 700) break; if (x !== t) TILES.delete(k); }
    return t;
  }
  const LATMAX = 85.0511;
  const mercY = (lat) => { const s = Math.sin(Math.max(-LATMAX, Math.min(LATMAX, lat)) * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }; // 0 (norte) a 1 (sul)
  const mercLat = (y) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
  // plano: nível de zoom e ladrilhos que cobrem a vista r (exportação usa um nível a mais, para nitidez na impressão)
  function planoFundo(r, F) {
    const v = r.v; const vb = viewBB(v, r.W, r.H); const r2 = !!(F.ret && r.u >= 1.5);
    let z = Math.round(Math.log2(v.k * v.s * 360 / 256)) + (r.exp && !r2 ? 1 : 0); z = Math.max(1, Math.min(F.max, z));
    for (;;) {
      const n = 2 ** z; const cl = (a) => Math.max(0, Math.min(n - 1, a));
      const x0 = cl(Math.floor((vb[0] + 180) / 360 * n)), x1 = cl(Math.floor((vb[2] + 180) / 360 * n)), y0 = cl(Math.floor(mercY(vb[3]) * n)), y1 = cl(Math.floor(mercY(vb[1]) * n));
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 160 && z > 1) { z--; continue; }
      const lista = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lista.push({ x, y, url: F.url(z, x, y, r2) });
      return { z, n, x0, x1, y0, y1, r2, ts: r2 ? 512 : 256, lista };
    }
  }
  let mosaico = null;
  function desenhaFundo(r, F) {
    const pl = planoFundo(r, F); const { z, n, x0, x1, y0, y1, ts } = pl; const c = r.ctx, v = r.v;
    const Wm = (x1 - x0 + 1) * ts, Hm = (y1 - y0 + 1) * ts;
    if (!mosaico) mosaico = document.createElement('canvas');
    const mc = r.exp ? document.createElement('canvas') : mosaico; mc.width = Wm; mc.height = Hm; const m = mc.getContext('2d'); m.clearRect(0, 0, Wm, Hm);
    let ok = 0, falta = 0, erro = 0;
    for (const t0 of pl.lista) {
      const t = ladrilho(t0.url); const dx = (t0.x - x0) * ts, dy = (t0.y - y0) * ts;
      if (t.ok) { m.drawImage(t.img, dx, dy, ts, ts); ok++; continue; }
      if (t.erro) erro++; else falta++;
      // enquanto carrega: usa um ladrilho de nível anterior já disponível, ampliado
      for (let d = 1; d <= 5 && z - d >= 0; d++) { const f = 2 ** d, ax = Math.floor(t0.x / f), ay = Math.floor(t0.y / f); const ta = TILES.get(F.url(z - d, ax, ay, pl.r2)); if (ta && ta.ok) { const sub = ta.img.naturalWidth / f; m.drawImage(ta.img, (t0.x - ax * f) * sub, (t0.y - ay * f) * sub, sub, sub, dx, dy, ts, ts); break; } }
    }
    // reprojeção: faixas de ~5 px na tela, posicionadas pela latitude exata
    const X = (lon) => r.W / 2 + (lon - v.cx) * v.k * v.s, Y = (lat) => r.H / 2 - (lat - v.cy) * v.s;
    const lonA = x0 / n * 360 - 180, lonB = (x1 + 1) / n * 360 - 180; const sx0 = X(lonA), sx1 = X(lonB);
    const latTop = mercLat(y0 / n), latBot = mercLat((y1 + 1) / n); const hTela = Y(latBot) - Y(latTop);
    const nf = Math.max(4, Math.min(600, Math.ceil(hTela / 5))); const sob = 0.75 / r.u; // sobreposição de ~1 px do dispositivo entre faixas
    I(r); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    for (let j = 0; j < nf; j++) {
      const my0 = j * Hm / nf, my1 = (j + 1) * Hm / nf;
      const sy0 = Y(mercLat((y0 + my0 / ts) / n)), sy1 = Y(mercLat((y0 + my1 / ts) / n));
      if (sy1 < -2 || sy0 > r.H + 2) continue;
      c.drawImage(mc, 0, my0, Wm, my1 - my0, sx0, sy0, sx1 - sx0, sy1 - sy0 + sob);
    }
    return { z, ok, falta, erro, total: pl.lista.length };
  }
  function esperaLadrilhos(urls, ms) {
    const um = (u) => { const t = ladrilho(u); if (t.ok || t.erro) return Promise.resolve(); return new Promise((res) => { t.img.addEventListener('load', res, { once: true }); t.img.addEventListener('error', res, { once: true }); }); };
    return Promise.race([Promise.all(urls.map(um)), new Promise((res) => setTimeout(res, ms))]);
  }
  function mudaFundo(k) {
    if (k === 'carto') k = 'osm'; // links antigos: o fundo CARTO foi retirado em 10/12/2026 (passou a exigir chave)
    const antes = st.fundo; st.fundo = FUNDOS[k] ? k : 'neutro';
    // com mapa de ruas, o indicador fica translúcido para as ruas aparecerem; ao voltar ao fundo neutro, restaura
    if (antes === 'neutro' && st.fundo !== 'neutro' && st.opa.tema > 0.62) { st.opaTemaAntes = st.opa.tema; st.opa.tema = 0.6; }
    if (st.fundo === 'neutro' && antes !== 'neutro' && st.opaTemaAntes != null) { st.opa.tema = st.opaTemaAntes; st.opaTemaAntes = null; }
    atribuicao();
  }
  function atribuicao() { const F = fundoAtivo(); const a = $('#atrib'); a.hidden = !F; a.innerHTML = F ? F.atribHtml : ''; $('#mapa').classList.toggle('com-fundo', !!F); }

  // ---------------------------------------------------------------- Desenho
  // r: {ctx, W, H, v, u} — W/H em px CSS, u = px do dispositivo por px CSS. Exportação usa u maior.
  function T(r, ox, oy) { const v = r.v; r.ctx.setTransform(r.u * v.k * v.s, 0, 0, -r.u * v.s, r.u * (r.W / 2 + (ox - v.cx) * v.k * v.s), r.u * (r.H / 2 + (v.cy - oy) * v.s)); }
  function lw(r, px) { return px / r.v.s; }
  function I(r) { r.ctx.setTransform(r.u, 0, 0, r.u, 0, 0); }

  function render(r) {
    const c = r.ctx, v = r.v, ind = IND[st.ind]; const vb = viewBB(v, r.W, r.H);
    const F = r.semFundo ? null : fundoAtivo();
    I(r); c.clearRect(0, 0, r.W, r.H); c.fillStyle = F ? '#f2efe9' : '#dfe8ec'; c.fillRect(0, 0, r.W, r.H); // oceano/fundo
    r.fundo = F ? desenhaFundo(r, F) : null; r.F = F;
    // UFs vizinhas (só limite e nome); com mapa de ruas, sem preenchimento
    T(r, O[0], O[1]);
    if (!F) { for (const u of UFS) { if (!cruza(u.bb, vb)) continue; c.fillStyle = '#f4f3ef'; c.fill(u.path, 'evenodd'); }
      if (UFS.sp) { c.fillStyle = '#ffffff'; c.fill(UFS.sp.path, 'evenodd'); } }
    if (st.cam.cUf) { c.strokeStyle = 'rgba(90,104,98,.75)'; c.lineWidth = lw(r, 0.9); c.setLineDash([lw(r, 5), lw(r, 3)]); for (const u of UFS) if (cruza(u.bb, vb)) c.stroke(u.path); c.setLineDash([]); }
    // tema
    const tema = featsTema(); r.tema = tema;
    const pal = tema.cat ? (tema.cat.pal || (st.cb ? PAL.cbSeq : PAL.neu)) : paleta(ind); const vals = tema.cat ? tema.feats.map((f) => { const x = tema.val(f); return x === OC ? OC : tema.cat.cls(x); }) : tema.feats.map(tema.val); const q = tema.cat ? [0.5, 1.5, 2.5, 3.5] : classes(tema.base ? tema.base.map(tema.val) : vals); r.q = q; r.pal = pal; r.cat = tema.cat;
    const cont = [0, 0, 0, 0, 0], sd = { n: 0 }, oc = { n: 0 };
    const pat = hachura(c, r.u);
    const setorial = tema.nivel === 'setor';
    // contexto em cinza quando há município aberto com setores
    if (setorial || (st.mun && st.vis === 'estado')) {
      T(r, O[0], O[1]);
      for (const m of MUN) { if (m.c === st.mun && setorial) continue; if (!cruza(m.bb, vb)) continue; if (st.vis !== 'estado' && m.c !== st.mun) continue; c.fillStyle = F ? 'rgba(255,255,255,.42)' : COR_CTX; c.fill(m.path); }
    }
    if (st.cam.tema) {
      c.globalAlpha = st.opa.tema;
      const ox = setorial ? PK.ox : O[0], oy = setorial ? PK.oy : O[1]; T(r, ox, oy);
      const grupos = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()], gSd = new Path2D(), gOc = new Path2D();
      tema.feats.forEach((f, k) => {
        if (!setorial && st.mun && st.vis === 'estado' && f.c !== st.mun && !setorial) { /* municipal: pinta todos */ }
        const val = vals[k];
        if (val === OC) { oc.n++; gOc.addPath(f.path); return; }
        if (!isNum(val)) { sd.n++; gSd.addPath(f.path); return; }
        const i = classeDe(val, q); cont[i]++; if (cruza(f.bb, vb)) grupos[i].addPath(f.path);
      });
      grupos.forEach((g, i) => { c.fillStyle = pal[i]; c.fill(g); });
      c.fillStyle = COR_SEMDADO; c.fill(gSd); c.fillStyle = pat; pat.setTransform(c.getTransform().inverse()); c.fill(gOc);
      c.globalAlpha = 1;
    }
    r.cont = cont; r.sd = sd.n; r.oc = oc.n; r.nFeats = tema.feats.length;
    // recorte: esmaece os municípios de fora
    if (st.rec && !setorial && st.vis === 'estado') { T(r, O[0], O[1]); c.fillStyle = 'rgba(255,255,255,.62)'; for (const m of MUN) if (!st.rec.membros.has(m.c) && cruza(m.bb, vb)) c.fill(m.path); }
    // camadas estaduais (ladrilhos e vetores)
    for (const cm of CAMADAS) if (cm.b && st.cam[cm.id]) desenhaB(r, cm, vb);
    // rasters do pacote (detalhe do município, por cima dos ladrilhos)
    if (PK && PK.cod === st.mun) for (const cm of CAMADAS) { if (!cm.rk || !st.cam[cm.id]) continue; const ra = PK.ras[cm.rk]; if (!ra || !ra.img || !ra.img.complete || !ra.img.naturalWidth) continue; const [w, s, e, n] = ra.bounds; const p = P2(v, r.W, r.H); const [x0, y0] = p(w, n), [x1, y1] = p(e, s); I(r); c.globalAlpha = st.opa[cm.id]; c.imageSmoothingEnabled = false; c.drawImage(ra.img, x0, y0, x1 - x0, y1 - y0); c.imageSmoothingEnabled = true; c.globalAlpha = 1; }
    // vetores do pacote
    if (PK && PK.cod === st.mun) desenhaVetPacote(r, vb);
    // rede hídrica estadual (quando não há município aberto)
    if (st.cam.bHidro && !(PK && PK.cod === st.mun) && !HID) garanteHidro();
    if (st.cam.bHidro && !(PK && PK.cod === st.mun) && HID) { T(r, O[0], O[1]); c.strokeStyle = '#2b7bb9'; c.globalAlpha = st.opa.bHidro; c.lineWidth = lw(r, 0.55); c.stroke(HID.sec); c.lineWidth = lw(r, 1.4); c.stroke(HID.pri); c.globalAlpha = 1; }
    // contorno branco fino entre setores
    if (setorial && st.cam.bSet) { T(r, PK.ox, PK.oy); const g = new Path2D(); for (const f of tema.feats) if (cruza(f.bb, vb)) g.addPath(f.path); c.strokeStyle = `rgba(255,255,255,${st.opa.bSet})`; c.lineWidth = lw(r, v.s > 3000 ? 0.5 : 0.35); c.stroke(g); }
    else if (!setorial && st.cam.tema) { T(r, O[0], O[1]); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = lw(r, 0.45); for (const m of tema.feats) if (cruza(m.bb, vb)) c.stroke(m.path); }
    // regiões
    if (REG && st.cam.bRgint) { T(r, O[0], O[1]); c.strokeStyle = CAM.bRgint.cor; c.globalAlpha = st.opa.bRgint; c.lineWidth = lw(r, 2.6); REG.rgint.features.forEach((f) => c.stroke(f.path)); c.globalAlpha = 1; }
    if (REG && REG.ra && st.cam.bRa) { T(r, O[0], O[1]); c.strokeStyle = CAM.bRa.cor; c.globalAlpha = st.opa.bRa; c.lineWidth = lw(r, 2.8); REG.ra.features.forEach((f) => c.stroke(f.path)); c.globalAlpha = 1; }
    if (REG && REG.rg && st.cam.bRg) { T(r, O[0], O[1]); c.strokeStyle = CAM.bRg.cor; c.globalAlpha = st.opa.bRg; c.lineWidth = lw(r, 1.5); c.setLineDash([lw(r, 2), lw(r, 3)]); REG.rg.features.forEach((f) => c.stroke(f.path)); c.setLineDash([]); c.globalAlpha = 1; }
    if (REG && st.cam.bRgi) { T(r, O[0], O[1]); c.strokeStyle = CAM.bRgi.cor; c.globalAlpha = st.opa.bRgi; c.lineWidth = lw(r, 1.6); c.setLineDash([lw(r, 6), lw(r, 3)]); REG.rgi.features.forEach((f) => c.stroke(f.path)); c.setLineDash([]); c.globalAlpha = 1; }
    // divisa municipal por cima
    if (st.cam.bDiv) { T(r, O[0], O[1]); c.strokeStyle = setorial ? 'rgba(13,43,62,.55)' : 'rgba(13,43,62,.55)'; c.lineWidth = lw(r, setorial ? 1.3 : (v.s > 600 ? 0.9 : 0.6)); for (const m of MUN) if (cruza(m.bb, vb)) c.stroke(m.path); }
    if (UFS.sp) { T(r, O[0], O[1]); c.strokeStyle = '#0d2b3e'; c.lineWidth = lw(r, 1.6); c.stroke(UFS.sp.path); }
    // RMs e recorte ativo
    if (st.cam.bRm && RECORTES.length) { T(r, O[0], O[1]); c.strokeStyle = CAM.bRm.cor; c.lineWidth = lw(r, 1.6); for (const rc of RECORTES) if (/metropolitana|aglomera/i.test(rc.tipo)) for (const m of MUN) if (rc.membros.has(m.c) && cruza(m.bb, vb)) { c.globalAlpha = 0.18 * st.opa.bRm; c.fillStyle = CAM.bRm.cor; c.fill(m.path); c.globalAlpha = st.opa.bRm; } c.globalAlpha = 1; }
    if (st.rec) { T(r, O[0], O[1]); c.strokeStyle = '#a8781c'; c.lineWidth = lw(r, 1.8); for (const m of MUN) if (st.rec.membros.has(m.c)) c.stroke(m.path); }
    if (st.mun) { T(r, O[0], O[1]); c.strokeStyle = '#0d2b3e'; c.lineWidth = lw(r, 2.6); c.stroke(MUNI[st.mun].path); c.strokeStyle = '#f2c766'; c.lineWidth = lw(r, 1.2); c.stroke(MUNI[st.mun].path); }
    // foco (bairro/distrito)
    if (st.foco && PK && st.foco.ids) { T(r, PK.ox, PK.oy); const g = new Path2D(); PK.feats.forEach((f) => { if (st.foco.ids.has(f.p.id)) g.addPath(f.path); }); c.strokeStyle = '#0d2b3e'; c.lineWidth = lw(r, 2.4); c.stroke(g); c.strokeStyle = '#f2c766'; c.lineWidth = lw(r, 1.1); c.stroke(g); }
    // grades
    if (st.cam.bGrade) desenhaGrade(r, vb);
    // rótulos
    I(r); desenhaRotulos(r, vb);
  }

  function desenhaVetPacote(r, vb) {
    const c = r.ctx, v = r.v; T(r, PK.ox, PK.oy);
    const est = { app: { f: 'rgba(46,125,50,.45)', s: '#2e7d32', w: 0.6 }, microbacias: { s: '#6fa8dc', w: 0.9 }, subbacias: { s: '#3d85c6', w: 1.4 }, bacias: { s: '#0b5394', w: 2.2 }, distritos: { s: '#6a1b9a', w: 1.8, d: [6, 3] }, fcu: { f: 'rgba(216,27,96,.28)', s: '#d81b60', w: 1.2 }, hidro: { s: '#1f78b4', w: 1.0 }, utm: { s: 'rgba(109,76,65,.75)', w: 0.6 } };
    const ordem = [['bApp', 'app'], ['bMdt', 'microbacias'], ['bSub', 'subbacias'], ['bBac', 'bacias'], ['bFcum', 'fcu'], ['bHidro', 'hidro'], ['bDis', 'distritos'], ['bUtm', 'utm']];
    for (const [id, k] of ordem) {
      if (!st.cam[id] || !PK.vet[k] || (CAM[id] && CAM[id].b && CAM[id].b.arquivo)) continue; const e = est[k]; c.globalAlpha = st.opa[id];
      for (const f of PK.vet[k]) {
        if (f.pl) { if (e.f) { c.fillStyle = e.f; c.fill(f.path); } }
        let w = e.w; if (k === 'hidro') { const cl = (f.pr.classe || '') + ''; w = f.pr.rio_principal === 'True' || f.pr.rio_principal === true ? 2.0 : /espelho/i.test(cl) ? 0.8 : 1.0; if (f.pl) { c.fillStyle = 'rgba(31,120,180,.55)'; c.fill(f.path); } }
        c.strokeStyle = e.s; c.lineWidth = lw(r, w); if (e.d) c.setLineDash([lw(r, e.d[0]), lw(r, e.d[1])]); c.stroke(f.path); c.setLineDash([]);
      }
      c.globalAlpha = 1;
    }
    // rótulos da grade UTM
    if (st.cam.bUtm && PK.vet.utm) { I(r); const p = P2(v, r.W, r.H); c.font = `600 ${9}px "IBM Plex Mono",monospace`; c.fillStyle = 'rgba(109,76,65,.95)';
      let ultE = -1e9, ultN = -1e9; const utmOrd = PK.vet.utm.slice().sort((a, b) => (a.pr.valor_m || 0) - (b.pr.valor_m || 0));
      for (const f of utmOrd) { const ls = f.ls && f.ls[0]; if (!ls) continue; const pr = f.pr; const a = ls[0], b = ls[ls.length - 1]; if (pr.eixo === 'E') { const pt = p(...a)[1] > p(...b)[1] ? a : b; const [x] = p(...pt); if (x > 30 && x < r.W - 30 && x - ultE > 34) { ultE = x; c.textAlign = 'center'; c.fillText(pr.rotulo_km || '', x, r.H - 26); } } else { const [, y] = p(...(p(...a)[0] < p(...b)[0] ? a : b)); if (y > 20 && y < r.H - 40 && Math.abs(y - ultN) > 22) { ultN = y; c.textAlign = 'left'; c.fillText(pr.rotulo_km || '', 4, y - 2); } } } }
  }
  function desenhaB(r, cm, vb) {
    const o = CB[cm.id]; if (!o) { garanteCamadaB(cm).then(() => agenda(true)); return; } if (o.carregando || o.erro) return;
    const c = r.ctx; const p = P2(r.v, r.W, r.H);
    if (o.tiles) {
      // no município aberto, o PNG do pacote (mais detalhado) cobre o município; os ladrilhos ficam para o entorno
      const pend = []; let falta = false;
      for (const t of o.tiles) { if (!cruza(t.b, vb)) continue; if (!t.img) { t.img = new Image(); t.img.onload = () => agenda(true); t.img.src = o.base + t.arq; falta = true; continue; } if (!t.img.complete || !t.img.naturalWidth) { falta = true; continue; } pend.push(t); }
      if (o.terrarium) {
        const span = Math.min(vb[2] - vb[0], vb[3] - vb[1]); const passo = span > 3 ? 200 : span > 1 ? 100 : 50;
        T(r, O[0], O[1]); c.globalAlpha = st.opa[cm.id]; c.strokeStyle = cm.cor || '#8c6d31';
        for (const t of pend) { const k = curvasTile(t, passo); c.lineWidth = lw(r, 0.5); c.stroke(k.fina); c.lineWidth = lw(r, 1.1); c.stroke(k.mestra); }
        c.globalAlpha = 1; return;
      }
      I(r); c.globalAlpha = st.opa[cm.id]; if (o.multiply) c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = false;
      for (const t of pend) { const b = t.b; const [x0, y0] = p(b[0], b[3]), [x1, y1] = p(b[2], b[1]); c.drawImage(t.img, x0, y0, x1 - x0, y1 - y0); }
      c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; return;
    }
    c.globalAlpha = st.opa[cm.id];
    T(r, O[0], O[1]);
    for (const f of o.feats) {
      if (f.pt) continue; if (f.bb && !cruza(f.bb, vb)) continue; const s = f.s;
      if (f.pl && s.fill) { c.fillStyle = s.fill; c.fill(f.path, 'evenodd'); }
      if (s.stroke) { c.strokeStyle = s.stroke; c.lineWidth = lw(r, s.w); if (s.dash) c.setLineDash(s.dash.map((x) => lw(r, x))); c.stroke(f.path); if (s.dash) c.setLineDash([]); }
    }
    I(r);
    for (const f of o.feats) { if (!f.pt) continue; const [x, y] = p(f.pt[0], f.pt[1]); if (x < -5 || y < -5 || x > r.W + 5 || y > r.H + 5) continue; c.fillStyle = f.s.pt || cm.cor; c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, f.s.raio || 3, 0, 7); c.fill(); c.stroke(); }
    c.globalAlpha = 1;
  }
  function hexA(h, a) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  function passoGrade(spanGraus) { const c = [5, 2, 1, 0.5, 0.25, 1 / 6, 0.1, 1 / 20, 1 / 30, 1 / 60, 1 / 120]; for (const s of c) if (spanGraus / s >= 3) return s; return 1 / 120; }
  function desenhaGrade(r, vb) {
    const c = r.ctx, p = P2(r.v, r.W, r.H); const st0 = passoGrade(Math.min(vb[2] - vb[0], vb[3] - vb[1]));
    I(r); c.strokeStyle = 'rgba(92,111,104,.55)'; c.lineWidth = 0.6; c.setLineDash([3, 3]); c.font = '600 9.5px "IBM Plex Mono",monospace'; c.fillStyle = '#3e4f48';
    for (let x = Math.ceil(vb[0] / st0) * st0; x <= vb[2]; x += st0) { const [px] = p(x, 0); c.beginPath(); c.moveTo(px, 0); c.lineTo(px, r.H); c.stroke(); c.textAlign = 'center'; c.fillText(gms(x, 'L', 'O').replace(/″.*/, '″').replace(/00″$/, '').replace(/′00″/, '′'), px, 11); }
    for (let y = Math.ceil(vb[1] / st0) * st0; y <= vb[3]; y += st0) { const [, py] = p(0, y); c.beginPath(); c.moveTo(0, py); c.lineTo(r.W, py); c.stroke(); c.textAlign = 'right'; c.fillText(gms(y, 'N', 'S').replace(/′00″/, '′').replace(/ S$/, ' S'), r.W - 4, py - 3); }
    c.setLineDash([]);
  }
  function texto(c, t, x, y, cor, halo, font) { c.font = font; c.lineJoin = 'round'; c.strokeStyle = halo; c.lineWidth = 3; c.strokeText(t, x, y); c.fillStyle = cor; c.fillText(t, x, y); }
  function desenhaRotulos(r, vb) {
    const c = r.ctx, p = P2(r.v, r.W, r.H); c.textAlign = 'center'; c.textBaseline = 'middle'; const ocup = [];
    const livre = (x, y, w, h) => { for (const o of ocup) if (x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1]) return false; ocup.push([x, y, w, h]); return true; };
    if (st.cam.cUf) { const L = { MS: [-52.75, -20.55], MG: [-46.3, -20.6], RJ: [-43.6, -22.55], PR: [-51.3, -23.75] }; for (const u of UFS) { const l = L[u.s]; if (!l) continue; const [x, y] = p(l[0], l[1]); if (x < 0 || x > r.W || y < 0 || y > r.H) continue; texto(c, u.n.toUpperCase(), x, y, '#7d8a84', 'rgba(244,243,239,.9)', '600 11px Inter,system-ui,sans-serif'); }
      const [ox, oy] = p(-46.9, -24.75); if (ox > 0 && ox < r.W && oy > 0 && oy < r.H) texto(c, 'Oceano Atlântico', ox, oy, '#6b8a99', 'rgba(223,232,236,.9)', 'italic 500 11px Inter,system-ui,sans-serif'); }
    if (st.mun) { const m = MUNI[st.mun]; const [x, y] = p(m.lab[0], m.lab[1]); if (!nivelSetor()) { /* nada */ } const yy = Math.max(18, Math.min(r.H - 18, p(m.lab[0], m.bb[3])[1] - 12)); texto(c, m.n, Math.max(60, Math.min(r.W - 60, x)), yy, '#0d2b3e', 'rgba(255,255,255,.95)', '700 14px Inter,system-ui,sans-serif'); livre(x - 60, yy - 9, 120, 18); }
    if (st.cam.bDis && PK && PK.vet.distritos && st.mun) for (const f of PK.vet.distritos) { const pr = f.pr; const cc = centroBB(f.bb); const [x, y] = p(cc[0], cc[1]); const t = pr.nm_dist || ''; const w = t.length * 6.2; if (x < 0 || x > r.W || y < 0 || y > r.H) continue; if (!livre(x - w / 2, y - 7, w, 14)) continue; texto(c, t, x, y, '#4a148c', 'rgba(255,255,255,.9)', '600 10.5px Inter,system-ui,sans-serif'); }
    if (!st.cam.bNomes) return;
    const lista = MUN.filter((m) => cruza(m.bb, vb) && m.c !== st.mun).sort((a, b) => (b.d.p || 0) - (a.d.p || 0));
    const fz = r.v.s > 900 ? 11 : 10;
    for (const m of lista) { const [x0, y0] = p(m.bb[0], m.bb[3]), [x1] = p(m.bb[2], m.bb[1]); const larg = x1 - x0; const t = m.n; const w = t.length * fz * 0.56; if (larg < w * 0.9 && (m.d.p || 0) < 300000) continue; if (larg < 26) continue; const [x, y] = p(m.lab[0], m.lab[1]); if (x < 10 || x > r.W - 10 || y < 10 || y > r.H - 10) continue; if (!livre(x - w / 2, y - fz / 2 - 1, w, fz + 2)) continue; texto(c, t, x, y, '#24342d', 'rgba(255,255,255,.85)', `500 ${fz}px Inter,system-ui,sans-serif`); }
  }

  // ---------------------------------------------------------------- Ciclo de desenho (rápido durante o arrasto)
  let agendado = false, ultimo = null, snap = null, idle = null;
  function agenda(completo) {
    if (!st.view || $('#corpo').hidden) return;
    if (completo) { clearTimeout(idle); idle = null; }
    if (agendado) { if (completo) agendado = 'c'; return; }
    agendado = completo ? 'c' : 'r';
    requestAnimationFrame(() => { const modo = agendado; agendado = false; if (modo === 'c' || !snap) desenhaCompleto(); else desenhaRapido(); });
  }
  function desenhaCompleto() {
    const r = { ctx: cx, W, H, v: { ...st.view }, u: DPR }; render(r); ultimo = r;
    snap = { v: { ...st.view } };
    if (!snap.c) { snap.c = document.createElement('canvas'); } snap.c.width = cv.width; snap.c.height = cv.height; snap.c.getContext('2d').drawImage(cv, 0, 0);
    desenhaTopo(); legenda(r); norte(); escala(); localizador(); descricao(r); cabecalho(r); syncBarra();
  }
  function desenhaRapido() {
    const a = snap.v, b = st.view; const f = b.s / a.s; I({ ctx: cx, u: DPR }); cx.fillStyle = fundoAtivo() ? '#f2efe9' : '#dfe8ec'; cx.fillRect(0, 0, W, H);
    const dx = W / 2 + (a.cx - b.cx) * b.k * b.s - W / 2 * f, dy = H / 2 - (a.cy - b.cy) * b.s - H / 2 * f;
    cx.drawImage(snap.c, dx, dy, W * f, H * f); desenhaTopo(); norte(); escala(); localizador();
    clearTimeout(idle); idle = setTimeout(() => agenda(true), 160);
  }

  // camada de topo: realce do selecionado e medições
  function desenhaTopo() {
    const r = { ctx: ctt, W, H, v: st.view, u: DPR }; I(r); ctt.clearRect(0, 0, W, H);
    if (st.sel) { if (st.sel.tipo === 'setor' && PK) { T(r, PK.ox, PK.oy); ctt.strokeStyle = '#0d2b3e'; ctt.lineWidth = lw(r, 3.2); ctt.stroke(st.sel.f.path); ctt.strokeStyle = '#f2c766'; ctt.lineWidth = lw(r, 1.6); ctt.stroke(st.sel.f.path); } else if (st.sel.tipo === 'mun') { T(r, O[0], O[1]); ctt.strokeStyle = '#f2c766'; ctt.lineWidth = lw(r, 2.4); ctt.stroke(st.sel.f.path); } }
    if (hover && (!st.sel || hover !== st.sel.f)) { if (hover.path) { T(r, hover.p ? PK.ox : O[0], hover.p ? PK.oy : O[1]); ctt.strokeStyle = 'rgba(13,43,62,.9)'; ctt.lineWidth = lw(r, 1.6); ctt.stroke(hover.path); } }
    if (st.medir && st.medir.pts.length) { I(r); const p = P2(st.view, W, H); const pts = st.medir.pts.concat(st.medir.cursor ? [st.medir.cursor] : []); ctt.strokeStyle = '#c2410c'; ctt.lineWidth = 2; ctt.setLineDash([6, 4]); ctt.beginPath(); pts.forEach((q, i) => { const [x, y] = p(q[0], q[1]); i ? ctt.lineTo(x, y) : ctt.moveTo(x, y); }); if (st.medir.tipo === 'area' && pts.length > 2) { ctt.closePath(); ctt.fillStyle = 'rgba(194,65,12,.12)'; ctt.fill(); } ctt.stroke(); ctt.setLineDash([]); ctt.fillStyle = '#fff'; pts.forEach((q) => { const [x, y] = p(q[0], q[1]); ctt.beginPath(); ctt.arc(x, y, 3.5, 0, 7); ctt.fill(); ctt.stroke(); }); }
    desenhaPinos(r);
  }

  function desenhaPinos(r) {
    if (!st.pins.length) return; const c = r.ctx; I(r); const p = P2(r.v, r.W, r.H);
    st.pins.forEach((q, k) => { const [x, y] = p(q[0], q[1]); if (x < -20 || y < -30 || x > r.W + 20 || y > r.H + 30) return; c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-7, -10, -9, -14, -9, -19); c.arc(0, -19, 9, Math.PI, 0); c.bezierCurveTo(9, -14, 7, -10, 0, 0); c.closePath();
      c.fillStyle = '#c0392b'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#fff'; c.font = '700 10px Inter,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), 0, -19); c.restore(); });
  }

  // ---------------------------------------------------------------- Seta de norte, escala, localizador
  function declAtual() {
    const v = st.view; if (st.mun && PK && PK.meta && PK.meta.declinacao_magnetica && PK.meta.declinacao_magnetica.graus != null) { const dm = PK.meta.declinacao_magnetica; return { d: dm.graus, fonte: `${dm.modelo || 'WMM-2025'}, centroide de ${PK.meta.nome}, ${String(dm.data || '').split('-').reverse().join('/')}`, va: dm.variacao_anual_graus }; }
    const d = declinacao(v.cx, v.cy); return { d: d.d, va: d.va, fonte: `WMM-2025 (NOAA/BGS), centro do mapa, ${dataBR}` };
  }
  function norte() {
    const d = declAtual(); $('#nmSeta').setAttribute('transform', `rotate(${d.d.toFixed(2)} 30 60)`);
    $('#decl').innerHTML = `<b>NG</b> norte geográfico · <b>NM</b> norte magnético<br>Declinação ${declTxt(d.d)}<br><span style="color:#56645d">${esc(d.fonte)}; variação ${NF(d.va * 60, 0)}′/ano</span>`;
  }
  function escalaKm(v, alvoPx) { const kmPx = 111.32 / v.s; const alvo = alvoPx * kmPx; const p = Math.pow(10, Math.floor(Math.log10(alvo))); const km = [1, 2, 5].map((m) => m * p).filter((x) => x <= alvo).pop() || p; return { km, px: km / kmPx }; }
  function escala() { const e = escalaKm(st.view, 120); $('#escB').style.width = e.px + 'px'; $('#escT').textContent = (e.km >= 1 ? NF(e.km, 0) + ' km' : NF(e.km * 1000, 0) + ' m') + ' (aprox.)'; }
  let locBase = null;
  function localizador() {
    $('#loc').hidden = !st.loc; if (!st.loc) return; const c = $('#cLoc'), g = c.getContext('2d'); const Wl = 150, Hl = 104; const lv = locView();
    if (!locBase) { locBase = document.createElement('canvas'); locBase.width = 300; locBase.height = 208; const gb = locBase.getContext('2d'); const r = { ctx: gb, W: Wl, H: Hl, v: lv, u: 2 }; I(r); gb.fillStyle = '#dfe8ec'; gb.fillRect(0, 0, Wl, Hl); T(r, O[0], O[1]); for (const u of UFS) { gb.fillStyle = '#f4f3ef'; gb.fill(u.path); } gb.fillStyle = '#fff'; MUN.forEach((m) => gb.fill(m.path)); gb.strokeStyle = '#c9d3cd'; gb.lineWidth = lw(r, 0.3); MUN.forEach((m) => gb.stroke(m.path)); if (UFS.sp) { gb.strokeStyle = '#0d2b3e'; gb.lineWidth = lw(r, 0.9); gb.stroke(UFS.sp.path); } }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(locBase, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0);
    const vb = viewBB(st.view, W, H); const p = P2(lv, Wl, Hl); const [x0, y0] = p(vb[0], vb[3]), [x1, y1] = p(vb[2], vb[1]);
    if (st.mun) { const r2 = { ctx: g, W: Wl, H: Hl, v: lv, u: 2 }; T(r2, O[0], O[1]); g.fillStyle = '#a8781c'; g.fill(MUNI[st.mun].path); g.setTransform(2, 0, 0, 2, 0, 0); }
    g.strokeStyle = '#c62828'; g.lineWidth = 1.5; const w = Math.max(4, x1 - x0), h = Math.max(4, y1 - y0); g.strokeRect(x0 + (x1 - x0 - w) / 2, y0 + (y1 - y0 - h) / 2, w, h);
  }
  function locView() { const b = BB_SP; const k = Math.cos(-22.3 * Math.PI / 180); const s = Math.min(150 / ((b[2] - b[0]) * k), 104 / (b[3] - b[1])) * 0.9; return { cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2 - 0.15, s, k }; }

  // ---------------------------------------------------------------- Legenda
  // legenda quando o mapa temático é uma camada (indicador desligado): só o que está ativo
  function itensLegCam(cm) {
    if (!cm) return [];
    if (cm.rk && PK && PK.cod === st.mun && PK.ras && PK.ras[cm.rk] && Array.isArray(PK.ras[cm.rk].legenda)) return PK.ras[cm.rk].legenda.map((l) => [l.cor || l.color, l.classe || l.rotulo || l.nome || '']);
    if (Array.isArray(cm.legenda) && cm.legenda.length) return cm.legenda.map((l) => [l.cor || l.color, l.classe || l.rotulo || l.nome || '']);
    const e = (cm.b && cm.b.estilo) || {}; const cl = Array.isArray(e.classes) ? e.classes : [];
    if (cl.length) return cl.map((k, n) => [k.cor, k.rotulo || k.classe || (k.max == null ? `${NF(k.min, 0)} ou mais` : k.min === k.max ? NF(k.min, 0) : `${NF(k.min, 0)} a ${NF(k.max, 0)}`)]);
    const ra = (cm.b && cm.b.rampa) || cm.rampa; if (ra && Array.isArray(ra.cores)) { const n = ra.cores.length; return ra.cores.map((c, k) => [c, k === 0 ? `${NF(ra.min, 1)}${ra.unidade ? ' ' + ra.unidade : ''}` : k === n - 1 ? `${NF(ra.max, 1)}${ra.unidade ? ' ' + ra.unidade : ''}` : '']).filter((x, k) => k === 0 || k === n - 1 || x[1]); }
    return [[cm.cor || '#777', cm.nome]];
  }
  let camPendente = null;
  // camada que só existe por município: clicar leva à busca de município
  document.addEventListener('click', (e) => { const it = e.target.closest('.tm.inativa, .cam.inativa'); if (!it) return; const inp = it.querySelector('input'); const c = inp && CAM[inp.value || inp.dataset.cam]; if (!c || c.req !== 'mun') return; e.preventDefault(); e.stopPropagation(); camPendente = c.id; const b = $('#fBusca'); if (!b) return; b.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.focus(); b.classList.add('pisca'); b.placeholder = `Escolha um município para ver “${nomeCam(c)}”`; setTimeout(() => b.classList.remove('pisca'), 2400); }, true);
  // "O que mostra": descrição em linguagem simples do mapa e das camadas sobrepostas (catalogo.json → oque; oque.js → OQUE_CAM)
  const OQ = () => window.OQUE_CAM || {};
  const OQ_FORA = new Set(['tema', 'bSet', 'bDiv', 'bNomes', 'bGrade', 'bUtm', 'cUf', 'cBr', 'cMun']);
  function poeOque(tit, txt) {
    const ov = CAMADAS.filter((cm) => st.cam[cm.id] && camDisponivel(cm) && !OQ_FORA.has(cm.id) && OQ()[cm.id] && !(ehTematico(cm) && !st.cam.tema)).map((cm) => `<li><b>${esc(nomeCam(cm))}:</b> ${esc(OQ()[cm.id])}</li>`);
    const el = $('#legOque'); if (!txt && !ov.length) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = (txt ? `<p class="lp-oq-t">O que mostra este mapa</p><p>${tit ? `<b>${esc(tit)}.</b> ` : ''}${esc(txt)}</p>` : '') + (ov.length ? `<p class="lp-oq-c"><b>Camadas ligadas:</b></p><ul>${ov.join('')}</ul>` : '');
  }
  function legendaTematica() {
    const ta = CAM[tematicoAtivo()];
    $('#legp').classList.add('so1'); $('#cmpBox').hidden = true; $('#legHist').innerHTML = '';
    if (!ta) {
      $('#leg').className = 'lp-cl cat'; $('#leg').innerHTML = `<span class="sd lp-msg">Nenhum mapa temático ligado. Escolha um em Camadas › Mapa temático.</span>`; $('#legNota').textContent = '';
    } else {
      const it = itensLegCam(ta).filter((x) => x[1]);
      $('#leg').className = 'lp-cl cat'; $('#leg').innerHTML = `<b class="lp-tt">${esc(nomeCam(ta))}</b>` + it.map(([cor, t]) => `<span><i style="background:${cor}"></i>${esc(t)}</span>`).join('');
      $('#legNota').textContent = '';
    }
    poeOque(ta ? nomeCam(ta) : '', ta ? OQ()[ta.id] || '' : '');
    const ov = camadasSobrepostas();
    $('#legCam').innerHTML = ov.join(''); $('#legCamW').hidden = !ov.length;
    $('#legFonte').innerHTML = ta ? `Fonte: ${esc(ta.fonte)}${ta.ano && ta.ano !== '—' ? ', ' + esc(ta.ano) : ''}.${ta.url ? ` <a class="lk-fonte" href="${esc(ta.url)}" target="_blank" rel="noopener">Ver na fonte ↗</a>` : ''}${ta.esc && ta.esc !== '—' ? ' Escala/resolução: ' + esc(ta.esc) + '.' : ''}${ta.b && ta.b.nota ? ' ' + esc(ta.b.nota) : ''} Base cartográfica: IBGE, malha municipal 2022, SIRGAS 2000.` : '';
  }
  function legenda(r) {
    const i = IND[st.ind]; if (!i || !r || !r.tema) return; const t = r.tema, q = r.q, p = r.pal; const c = i.casas != null ? i.casas : 1;
    const setorial = t.nivel === 'setor';
    // valores das unidades classificadas (setores do município ou municípios do recorte/estado)
    const base = t.base || t.feats; const hv = r.cat ? [] : base.map(t.val).filter(isNum);
    let lo = null, hi = null; for (const x of hv) { if (lo === null || x < lo) lo = x; if (hi === null || x > hi) hi = x; }
    let h = '';
    if (!q.length) h = '<span class="sd">Sem valores para classificar nesta seleção.</span>';
    else if (r.cat) p.forEach((cor, k) => { if (r.cont[k]) h += `<span title="${NF(r.cont[k], 0)} ${setorial ? 'setores' : 'municípios'}"><i style="background:${cor}"></i>${esc(r.cat.rot[k])}</span>`; });
    else {
      const ncl = [0, 0, 0, 0, 0]; hv.forEach((v) => { ncl[classeDe(v, q)]++; });
      const lim = [lo, ...q, hi];
      p.forEach((cor, k) => { if (st.classe === 'qui' && !ncl[k]) return; const a = lim[k], b = lim[k + 1]; h += `<span title="${NF(ncl[k], 0)} ${setorial ? 'setores' : 'municípios'}"><i style="background:${cor}"></i>${NF(a, c)} – ${NF(b, c)}</span>`; });
    }
    h += `<span class="sd" title="${NF(r.sd, 0)}"><i style="background:${COR_SEMDADO}"></i>${esc(i.semDado || 'sem dado')}</span>`;
    if (setorial || r.oc) h += `<span class="sd" title="${NF(r.oc, 0)}"><i class="hach"></i>oculto pelo IBGE</span>`;
    if (!st.cam.tema) { legendaTematica(); return; }
    $('#legp').classList.remove('so1'); $('#cmpBox').hidden = false;
    $('#leg').className = 'lp-cl' + (r.cat || !st.cam.tema ? ' cat' : ''); $('#leg').innerHTML = h;
    // nota de leitura das cores
    const ivs = i.id === 'ivse' || i.id === 'ivsa';
    let nota = '';
    if (r.cat) nota = r.cat.nota || (st.cb ? 'Roxo mais escuro = classe mais alta.' : 'Azul mais escuro = classe mais alta.');
    else if (DIVERG.has(i.id)) nota = 'Escala divergente: os extremos ficam nas pontas; tons claros = valores intermediários.';
    else if (i.sentido === 'neutro' || !i.sentido) nota = st.cb ? 'Roxo = valores maiores; amarelo = menores.' : 'Azul mais escuro = valores maiores.';
    else if (ivs) nota = st.cb ? 'Roxo-escuro = mais vulnerável; amarelo-claro = menos vulnerável.' : 'Vermelho = mais vulnerável; amarelo = menos vulnerável.';
    else nota = st.cb ? 'Roxo-escuro = pior condição; amarelo-claro = melhor.' : 'Vermelho = pior condição; amarelo = melhor.';
    $('#legNota').textContent = nota;
    poeOque(i.nome, i.oque || '');
    // histograma com marcador da unidade selecionada
    let sv = null, sn = '';
    if (st.sel && !r.cat) { const f = st.sel.f; if (setorial && st.sel.tipo === 'setor') { sv = t.val(f); sn = f.p.b || 'Setor ' + f.p.id; } else if (!setorial && st.sel.tipo === 'mun') { sv = valMun(f, i.id); sn = f.n; } }
    if (!isNum(sv) && !setorial && st.mun && !r.cat) { sv = valMun(MUNI[st.mun], i.id); sn = MUNI[st.mun].n; }
    $('#legHist').innerHTML = histograma(hv, q, p, c, setorial ? 'setores' : 'municípios', isNum(sv) ? sv : null, sn);
    // camadas sobrepostas
    const ov = camadasSobrepostas();
    $('#legCam').innerHTML = ov.join(''); $('#legCamW').hidden = !ov.length;
    $('#legFonte').innerHTML = `Fonte: ${esc(i.fonte)}, ${esc(i.ano)}.${i.url ? ` <a class="lk-fonte" href="${esc(i.url)}" target="_blank" rel="noopener">Ver na fonte ↗</a>` : ''}${i.nota ? ' ' + esc(i.nota) : ''}${t.nivel === 'mun' && i.nivel === 'setor' ? ' Valores municipais: média ponderada dos setores (' + ({ p: 'pela população', dom: 'pelos domicílios', me: 'pelos moradores do entorno', urbpop: 'pela população dos setores urbanos', area: 'pela área', soma: 'soma dos setores' }[i.pond] || 'pela população') + ').' : ''}${i.nivel === 'municipio' && st.mun ? ' Indicador disponível só por município.' : ''} ${r.cat ? 'Classes' : st.classe === 'qui' ? 'Quintis' : 'Intervalos iguais'} · ${NF(r.nFeats, 0)} ${setorial ? 'setores censitários' : 'municípios'}${st.urb || st.vis === 'urb' ? ' urbanos' : ''}${st.mun && setorial ? ' de ' + esc(MUNI[st.mun].n) : ''}. Base cartográfica: IBGE, malha municipal e malha de setores 2022, SIRGAS 2000.`;
  }
  function histograma(v0, q, pal, casas, unid, sv, sn) {
    const v = v0.slice().sort((a, b) => a - b); if (v.length < 3) return '';
    const lo = v[0], hi = v[v.length - 1]; if (!(hi > lo)) return '';
    const NB = 40, bw = (hi - lo) / NB, cnt = new Array(NB).fill(0); v.forEach((x) => { cnt[Math.min(NB - 1, Math.floor((x - lo) / bw))]++; });
    const mx = Math.max(...cnt), Wd = 400, Hh = 58, y0 = 12; const f = (x) => NF(x, casas);
    let s = `<svg viewBox="0 0 ${Wd} 98" role="img" aria-label="Distribuição dos valores: ${v.length} ${unid} com dado, de ${f(lo)} a ${f(hi)}">`;
    cnt.forEach((n, k) => { if (!n) return; const bh = Math.max(1.5, n / mx * Hh); const mid = lo + (k + 0.5) * bw; s += `<rect x="${(k * Wd / NB + 0.5).toFixed(1)}" y="${(y0 + Hh - bh + 2).toFixed(1)}" width="${(Wd / NB - 1.2).toFixed(1)}" height="${bh.toFixed(1)}" fill="${pal[classeDe(mid, q)] || '#ccc'}"/>`; });
    s += `<line x1="0" x2="${Wd}" y1="${y0 + Hh + 2.5}" y2="${y0 + Hh + 2.5}" stroke="#c9d1cc"/>`;
    if (sv != null) { const x = Math.max(1, Math.min(Wd - 1, (sv - lo) / (hi - lo) * Wd)); const lb = `${sn ? sn + ': ' : ''}${f(sv)}`; const anc = x < 90 ? 'start' : x > Wd - 90 ? 'end' : 'middle';
      s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y0 - 1}" y2="${y0 + Hh + 6}" stroke="#0d2b3e" stroke-width="2"/><text x="${x.toFixed(1)}" y="${y0 - 3}" text-anchor="${anc}" font-size="10.5" font-weight="700" fill="#0d2b3e" font-family="system-ui,sans-serif">${esc(lb.length > 48 ? lb.slice(0, 47) + '…' : lb)}</text>`; }
    s += `<text x="0" y="${y0 + 78}" font-size="11.5" font-family="ui-monospace,monospace" fill="#33413a">${esc(f(lo))}</text><text x="${Wd}" y="${y0 + 78}" text-anchor="end" font-size="11.5" font-family="ui-monospace,monospace" fill="#33413a">${esc(f(hi))}</text>`;
    s += `<text x="${Wd / 2}" y="${y0 + 78}" text-anchor="middle" font-size="11" fill="#5d6b64">${v.length.toLocaleString('pt-BR')} ${esc(unid)} com dado</text></svg>`;
    return s;
  }
  function simbolo(tp, cor) {
    if (tp === 'abc') return `<b style="color:${cor}">Abc</b>`;
    if (tp === 'fill') return `<svg viewBox="0 0 30 12" aria-hidden="true"><rect x="2" y="1" width="26" height="10" rx="1.5" fill="${cor}" fill-opacity=".75" stroke="${cor}" stroke-opacity=".6"/></svg>`;
    if (tp === 'pt') return `<svg viewBox="0 0 30 12" aria-hidden="true"><circle cx="15" cy="6" r="4" fill="${cor}" stroke="#fff" stroke-width="1"/></svg>`;
    const w = tp === 'thick' ? 3 : tp === 'thin' ? 1.2 : 2, da = tp === 'dash' ? ' stroke-dasharray="4 3"' : tp === 'dot' ? ' stroke-dasharray="2 2"' : '';
    return `<svg viewBox="0 0 30 12" aria-hidden="true"><line x1="1" y1="6" x2="29" y2="6" stroke="${cor}" stroke-width="${w}"${da}/></svg>`;
  }
  function camadasSobrepostas() {
    const FIX = { bDiv: ['line', '#0d2b3e', 'Divisa municipal'], bRgi: ['dash', null], bRgint: ['thick', null], bRa: ['thick', null], bRg: ['dot', null], bRm: ['fill', null], bDis: ['dash', '#6a1b9a'], bFcum: ['fill', '#d81b60'], bBac: ['thick', '#0b5394'], bSub: ['line', '#3d85c6'], bMdt: ['thin', '#6fa8dc'], bApp: ['fill', '#2e7d32'], bUtm: ['thin', '#6d4c41', 'Grade UTM'], bGrade: ['dot', '#5c6f68', 'Grade de coordenadas'], cUf: ['dash', '#5a6862', 'Limites das UFs vizinhas'], bNomes: ['abc', '#24342d', 'Nomes dos municípios'] };
    const out = []; const item = (tp, cor, nome, tit) => out.push(`<span${tit ? ` title="${esc(tit)}"` : ''}>${simbolo(tp, cor || '#777')}${esc(nome)}</span>`);
    for (const cm of CAMADAS) {
      if (!st.cam[cm.id] || ['tema', 'bSet'].includes(cm.id) || !camDisponivel(cm) || (!st.cam.tema && ehTematico(cm))) continue;
      const tit = `${fonteCurta(cm)}${cm.ano && cm.ano !== '—' ? ', ' + cm.ano : ''}`;
      if (cm.id === 'bHidro') { item('thick', '#2a7fc1', 'Rio', tit); item('thin', '#2a7fc1', 'Córrego / canal', tit); if (PK && PK.cod === st.mun) item('fill', '#5b9fd0', 'Espelho d’água', tit); continue; }
      if (cm.rk && PK && PK.cod === st.mun && PK.ras[cm.rk]) { const ra = PK.ras[cm.rk]; const lg = Array.isArray(ra.legenda) ? ra.legenda : []; if (!lg.length) item('fill', cm.cor, ra.titulo || cm.nome, tit); lg.slice(0, 10).forEach((l) => item('fill', l.cor, l.classe, ra.titulo || cm.nome)); continue; }
      const fx = FIX[cm.id]; if (fx && !cm.b) { item(fx[0], fx[1] || cm.cor, fx[2] || cm.nome, tit); continue; }
      if (fx && cm.b && FIX[cm.id][2]) { item(fx[0], fx[1] || cm.cor, fx[2], tit); continue; }
      const o = CB[cm.id]; const lg = Array.isArray(cm.legenda) ? cm.legenda : [];
      if (o && o.tiles) { if (lg.length > 1) lg.slice(0, 10).forEach((l) => item('fill', l.cor || l.color, l.classe || l.rotulo || l.nome || '', cm.nome)); else item('fill', (lg[0] && lg[0].cor) || cm.cor, cm.nome, tit); continue; }
      let tp = 'line';
      if (o && o.feats && o.feats.length) { const f0 = o.feats[0]; tp = f0.pt ? 'pt' : f0.pl && f0.s && f0.s.fill ? 'fill' : 'line'; }
      else if (/linha|line/.test(cm.tipo || '')) tp = 'line'; else if (/pol|área|area/i.test(cm.tipo || '')) tp = 'fill';
      if (lg.length > 1 && lg.length <= 10) { out.push(`<b class="lp-ovt" title="${esc(tit)}">${esc(cm.nome)}</b>`); lg.forEach((l) => item(tp, l.cor || l.color, l.classe || l.rotulo || l.nome || '', cm.nome)); } else item(tp, cm.cor, cm.nome, tit);
    }
    return out;
  }
  function cabecalho(r) {
    const i = IND[st.ind]; if (!i) return; $('#tTema').textContent = st.painel ? st.painel.t : 'Atlas completo'; $('#tNome').textContent = !st.cam.tema && CAM[tematicoAtivo()] ? nomeCam(CAM[tematicoAtivo()]) : tituloInd(i);
    const onde = st.mun ? `${MUNI[st.mun].n} (SP)` + (st.foco ? ` · ${st.foco.nome}` : '') : st.rec ? `${st.rec.nome}` : 'Estado de São Paulo';
    $('#tDesc').textContent = onde + (st.urb || st.vis === 'urb' ? ' · só área urbana' : '');
    $('#tNivel').textContent = r.tema.nivel === 'setor' ? 'Nível: setor censitário' : 'Nível: município';
  }
  function descricao(r) {
    const i = IND[st.ind]; if (!i) return; const t = r.tema;
    if (!st.cam.tema) { const ta = CAM[tematicoAtivo()]; $('#descMapa').textContent = ta ? `Descrição do mapa: ${nomeCam(ta)} (${fonteCurta(ta)}${ta.ano && ta.ano !== '—' ? ', ' + ta.ano : ''}). Classes: ${itensLegCam(ta).map((x) => x[1]).filter(Boolean).join('; ')}.` : 'Nenhum mapa temático ligado.'; return; }
    if (r.cat) { $('#descMapa').textContent = `Descrição do mapa: ${i.nome}, ${i.ano}, por ${t.nivel === 'setor' ? 'setor censitário' : 'município'}. ` + r.cont.map((n, k) => n ? `${r.cat.rot[k]}: ${NF(n, 0)}` : '').filter(Boolean).join('; ') + '.'; return; }
    const vals = t.feats.map((f) => [f, t.val(f)]).filter((x) => isNum(x[1])).sort((a, b) => b[1] - a[1]);
    if (!vals.length) { $('#descMapa').textContent = `Mapa de ${i.nome}, ${i.ano}: sem valores nesta seleção.`; return; }
    const nome = (f) => t.nivel === 'setor' ? (f.p.b ? `${f.p.b} (setor ${f.p.id})` : `setor ${f.p.id}`) : f.n;
    const top = vals.slice(0, 3).map((x) => `${nome(x[0])} (${fmtV(i, x[1])})`).join(', '); const bot = vals.slice(-3).reverse().map((x) => `${nome(x[0])} (${fmtV(i, x[1])})`).join(', ');
    $('#descMapa').textContent = `Descrição do mapa: ${i.nome}, ${i.ano}, por ${t.nivel === 'setor' ? 'setor censitário' : 'município'}, em ${st.classe === 'qui' ? 'quintis' : 'intervalos iguais'}. Valores de ${fmtV(i, vals[vals.length - 1][1])} a ${fmtV(i, vals[0][1])}. Maiores valores: ${top}. Menores: ${bot}.`;
  }

  // ---------------------------------------------------------------- Comparativo (média ponderada)
  function pesoSetor(f, pond) { const p = f.p; return pond === 'urbpop' ? (p.s === 'U' ? (p.p || 0) : 0) : pond === 'area' ? (p.a || 0) : pond === 'dom' ? (p.dom || 0) : pond === 'me' ? (p.me || p.p || 0) : (p.p || 0); }
  function agregaSetores(fs, ind) {
    const pond = ind.pond || 'p'; let sw = 0, sv = 0, n = 0, sp = 0, sa = 0, oc = 0;
    const ehDen = ind._k === 'den' || ind.id === 'den' || ind.id === 'dens';
    for (const f of fs) { let v = valSetor(f, ind); if (v === OC) { oc++; continue; } if (v === 'sim') v = 100; else if (v === 'não') v = 0; if (ehDen) { sp += f.p.p || 0; sa += f.p.a || 0; continue; } if (!isNum(v)) continue; n++; if (pond === 'soma') { sv += v; continue; } const w = pesoSetor(f, pond); sw += w; sv += v * w; }
    if (ehDen) return sa ? sp / sa : null; if (!n) return null; if (pond === 'soma') return sv; return sw ? sv / sw : null;
  }
  function comparativo() {
    const i = IND[st.ind]; if (!i) return; const setorial = nivelSetor();
    const modo = setorial && st.cmpModo === 'dist' ? 'dist' : st.mun ? 'rgi' : st.rec ? 'rec' : 'est';
    const ivs = i.id === 'ivse' || i.id === 'ivsa';
    const curto = (x) => { const t = x.nome.replace(/\s*\(.*?\)\s*/g, ' ').trim(); return t.length > 24 ? t.slice(0, 23) + '…' : t; };
    const ab = (n) => n.replace(/^Nossa Senhora/, 'N. Sra.').replace(/^Santo /, 'Sto. ').replace(/^Santa /, 'Sta. ').replace(/^São /, 'S. ');
    let linhas = [], titulo, col0, sec, nota;
    const urbTx = st.urb || st.vis === 'urb' ? ' urbanos' : '';
    if (modo === 'dist') {
      sec = ivs ? IND.rme : IND.ivse;
      i._k = chaveSetor(i, PK.K); if (sec) sec._k = chaveSetor(sec, PK.K);
      const fs = PK.feats.filter(visivelSetor); const grupos = new Map(); const nomes = Object.fromEntries((PK.meta.distritos || []).map((d) => [d.di, d.nm_dist]));
      fs.forEach((f) => { const k = f.p.di || '—'; let g = grupos.get(k); if (!g) grupos.set(k, (g = [])); g.push(f); });
      const selDi = st.sel && st.sel.tipo === 'setor' ? st.sel.f.p.di : st.foco && st.foco.campo === 'di' ? st.foco.valor : null;
      linhas.push({ id: st.mun, n: 'Município de ' + MUNI[st.mun].n, v: agregaSetores(fs, i), s: sec ? agregaSetores(fs, sec) : null, pop: fs.reduce((a, f) => a + (f.p.p || 0), 0), rg: 1, tipo: 'mun' });
      linhas = linhas.concat([...grupos.entries()].map(([k, g]) => ({ id: k, n: (nomes[k] === MUNI[st.mun].n ? nomes[k] + ' (sede)' : nomes[k]) || ('Distrito ' + k), v: agregaSetores(g, i), s: sec ? agregaSetores(g, sec) : null, pop: g.reduce((a, f) => a + (f.p.p || 0), 0), me: selDi != null && String(selDi) === String(k), tipo: 'di' })).sort((a, b) => b.pop - a.pop));
      titulo = 'Comparativo por distrito'; col0 = 'Distrito';
      nota = `Valores por distrito = média dos setores${urbTx} ponderada (${({ p: 'população', dom: 'domicílios', me: 'moradores do entorno', urbpop: 'população urbana', area: 'área', soma: 'soma' })[i.pond] || 'população'}); percentuais nunca são somados. ${ivs ? 'Renda = rendimento médio do responsável.' : 'IVSA = média dos setores (IVSA do setor, escala estadual, 0–100, maior = mais vulnerável), ponderada pela população.'}`;
    } else {
      sec = ivs ? IND.rme : IND.ivsa;
      const vm = (m, x) => x ? valMun(m, x.id) : null;
      const linhaM = (m, ex) => ({ id: m.c, n: ab(m.n), v: valMun(m, i.id), s: vm(m, sec), pop: m.d.p, tipo: 'mun', ...ex });
      const linhaR = (n, rows, ex) => ({ n: String(n).replace(/\s*\uFFFD\s*|\s*¿\s*/g, ' – '), v: wavgMun(rows, i.id), s: sec ? wavgMun(rows, sec.id) : null, pop: rows.reduce((a, m) => a + (m.d.p || 0), 0), ...ex });
      if (modo === 'rgi') {
        const me = MUNI[st.mun]; const rows = MUN.filter((m) => m.d.rgi && m.d.rgi === me.d.rgi); const viz = rows.filter((m) => m.c !== me.c).sort((a, b) => (b.d.p || 0) - (a.d.p || 0));
        linhas = [linhaR('Região Imediata de ' + (me.d.nm_rgi || me.n), rows.length ? rows : [me], { rg: 1, tipo: 'rec', id: 'rgi' + me.d.rgi }), linhaM(me, { n: me.n, me: 1 }), ...viz.map((m) => linhaM(m))];
        titulo = 'Comparativo municipal'; col0 = 'Município';
      } else if (modo === 'rec') {
        const rows = MUN.filter((m) => st.rec.membros.has(m.c)).sort((a, b) => (b.d.p || 0) - (a.d.p || 0)); const sel = st.sel && st.sel.tipo === 'mun' ? st.sel.f.c : null;
        linhas = [linhaR(st.rec.nome, rows, { rg: 1 }), ...rows.map((m) => linhaM(m, { me: m.c === sel }))];
        titulo = 'Comparativo municipal'; col0 = 'Município';
      } else {
        // estado: regiões imediatas (IBGE); destaque para a região do município selecionado
        const g = new Map(); MUN.forEach((m) => { const k = m.d.rgi; if (!k) return; let x = g.get(k); if (!x) g.set(k, (x = { n: m.d.nm_rgi, rows: [] })); x.rows.push(m); });
        const selR = st.sel && st.sel.tipo === 'mun' ? st.sel.f.d.rgi : null;
        const regs = [...g.entries()].map(([k, x]) => linhaR(x.n, x.rows, { id: 'rgi' + k, tipo: 'rec', me: selR != null && String(selR) === String(k) }));
        const ord = regs.filter((l) => isNum(l.v)).sort((a, b) => b.v - a.v).concat(regs.filter((l) => !isNum(l.v)).sort((a, b) => a.n.localeCompare(b.n, 'pt')));
        linhas = [linhaR('Estado de São Paulo', MUN, { rg: 1 }), ...ord];
        titulo = 'Comparativo por região imediata'; col0 = 'Região imediata';
      }
      nota = `Região = média ponderada dos municípios (${({ p: 'população', dom: 'domicílios', me: 'moradores do entorno', urbpop: 'população urbana', area: 'área', soma: 'soma' })[i.pond] || 'população'}); percentuais nunca são somados.${i.id === 'den' ? ' Densidade recalculada (população/área).' : ''} ${ivs ? 'Renda = rendimento médio do responsável.' : 'IVSA = índice municipal do Atlas do Estado (0–100, maior = mais vulnerável).'}`;
    }
    const sTit = sec ? (ivs ? 'Renda' : 'IVSA') : '';
    $('#cmpTit').textContent = titulo;
    $('#cmpHead').innerHTML = `<tr><th>${esc(col0)}</th><th title="${esc(tituloInd(i))}">${esc(curto(i))}</th>${sec ? `<th title="${esc(tituloInd(sec))}">${sTit}</th>` : ''}</tr>`;
    const fS = (v) => sec ? (sec.id === 'rme' ? fmtV(sec, v) : NF(v, 1)) : '';
    $('#cmp').innerHTML = linhas.map((l) => { const attr = l.tipo === 'di' ? ` data-di="${esc(l.id)}"` : l.tipo === 'mun' ? ` data-c="${esc(l.id)}"` : l.tipo === 'rec' && l.id ? ` data-rec="${esc(l.id)}"` : '';
      return `<tr class="${l.rg ? 'rg' : ''}${l.me ? ' me' : ''}${attr ? ' clic' : ''}"${attr}><td>${esc(l.n)}</td><td>${fmtV(i, l.v)}</td>${sec ? `<td>${fS(l.s)}</td>` : ''}</tr>`; }).join('');
    const nU = linhas.length - 1;
    $('#cmpNota').innerHTML = `${esc(nota)}<br>${nU} ${modo === 'dist' ? 'distritos' : modo === 'est' ? 'regiões imediatas' : 'municípios'}. Clique numa linha para abrir.<br><button type="button" class="btn" id="dCsvCmp">CSV do comparativo</button>${setorial ? `<button type="button" class="btn" id="btCmpModo">${modo === 'dist' ? 'Ver por município' : 'Ver por distrito'}</button>` : ''}`;
    // CSV: mesma estrutura de antes (posição pelo valor)
    const ordV = linhas.filter((l) => !l.rg && isNum(l.v)).sort((a, b) => b.v - a.v); ordV.forEach((l, k) => { l.pos = k + 1; });
    A.cmpLinhas = { modo: modo === 'dist' ? 'dist' : modo === 'est' ? 'regiao' : 'mun', linhas: linhas.filter((l) => !l.rg), foot: linhas.filter((l) => l.rg) };
  }

  // ---------------------------------------------------------------- Ficha
  function fichaMun(m) {
    const rm = RECORTES.filter((r) => r.membros.has(m.c)).map((r) => `${r.tipo}: ${r.nome}`);
    const inds = indsPainel(); const grupos = {}; inds.forEach((i) => (grupos[i.grupo] ||= []).push(i));
    const pos = (i) => { const v = valMun(m, i.id); if (!isNum(v)) return ''; const n = MUN.filter((x) => isNum(valMun(x, i.id)) && valMun(x, i.id) > v).length + 1; return `<span class="peq"> · ${n}º/645</span>`; };
    let h = `<div class="ficha-cab"><div><b>${esc(m.n)}</b><div class="peq">Código IBGE ${m.c} · ${esc(m.d.nm_rgi || '')}${m.d.nm_rgint ? ' · Região intermediária ' + esc(m.d.nm_rgint) : ''}${rm.length ? '<br>' + rm.map(esc).join('<br>') : ''}</div></div></div>`;
    h += `<table><tbody><tr><td>População, 2022</td><td class="num">${NF(m.d.p, 0)}</td></tr>${m.d.p10 ? `<tr><td>População, 2010</td><td class="num">${NF(m.d.p10, 0)}</td></tr>` : ''}<tr><td>Área (km²)</td><td class="num">${NF(m.d.a, 1)}</td></tr>`;
    for (const [g, l] of Object.entries(grupos)) { h += `<tr><td colspan="2" class="ficha-g">${esc(g)}</td></tr>` + l.map((i) => `<tr><td>${esc(i.nome)}, ${esc(i.ano)}</td><td class="num">${fmtV(i, valMun(m, i.id))}${pos(i)}</td></tr>`).join(''); }
    h += '</tbody></table>'; return h;
  }
  function fichaSetor(f) {
    const p = f.p; const m = MUNI[st.mun]; const dist = (PK.meta.distritos || []).find((d) => d.di === p.di);
    const inds = indsPainel().filter((i) => i.nivel === 'setor'); const grupos = {}; inds.forEach((i) => (grupos[i.grupo] ||= []).push(i));
    let h = `<div class="ficha-cab"><div><b>Setor ${esc(p.id)}</b><div class="peq">${esc(m.n)} · ${p.s === 'U' ? 'urbano' : p.s === 'R' ? 'rural' : 'massa d’água'}${dist ? ' · distrito ' + esc(dist.nm_dist) : ''}${p.b ? `<br>Bairro (CNEFE): ${esc(p.b)}${p.bp != null ? ` (${NF(p.bp, 0)}% dos endereços)` : ''}` : ''}${p.bi ? `<br>Bairro oficial (IBGE): ${esc(p.bi)}` : ''}${p.fn ? `<br>Favela ou comunidade urbana: ${esc(p.fn)}` : ''}${p.bhn ? `<br>Bacia: ${esc(p.bhn)}${p.mbn ? ' · microbacia ' + esc(p.mbn) : ''}` : ''}</div></div></div>`;
    h += `<table><thead><tr><th>Indicador</th><th class="num">Setor</th><th class="num">Município</th></tr></thead><tbody><tr><td>População, 2022</td><td class="num">${NF(p.p, 0)}</td><td class="num">${NF(m.d.p, 0)}</td></tr><tr><td>Domicílios ocupados, 2022</td><td class="num">${NF(p.dom, 0)}</td><td class="num">${NF(m.d.dom, 0)}</td></tr>`;
    for (const [g, l] of Object.entries(grupos)) { h += `<tr><td colspan="3" class="ficha-g">${esc(g)}</td></tr>` + l.map((i) => { i._k = chaveSetor(i, PK.K); return `<tr><td>${esc(i.nome)}, ${esc(i.ano)}</td><td class="num">${fmtV(i, valSetor(f, i))}</td><td class="num">${fmtV(i, valMun(m, i.id))}</td></tr>`; }).join(''); }
    const amb = ['so', 'ge', 'rel'].filter((k) => p[k]); if (amb.length) h += `<tr><td colspan="3" class="ficha-g">Meio físico (predominante)</td></tr>` + amb.map((k) => `<tr><td>${{ so: 'Solo', ge: 'Geologia', rel: 'Relevo' }[k]}</td><td colspan="2">${esc(p[k])}</td></tr>`).join('');
    h += '</tbody></table>'; if (!p.p) h += '<p class="peq">Setor sem moradores ou só com domicílios coletivos: indicadores do Censo aparecem como sem dado.</p>';
    return h;
  }
  function abreFicha(f, tipo) {
    st.sel = { f, tipo }; $('#ficha').innerHTML = tipo === 'setor' ? fichaSetor(f) : fichaMun(f);
    const codF = tipo === 'setor' ? st.mun : f.c;
    $('#fichaBt').innerHTML = `<button type="button" class="btn" data-pg="ficha-${codF}" style="padding:3px 8px;font-size:11.5px" title="Ficha de uma página com mapas de localização, indicadores e posição entre os 645 municípios (PNG e PDF)">Ficha do município</button> <button type="button" class="btn" id="btRel" style="padding:3px 8px;font-size:11.5px">Relatório PDF</button>${tipo === 'mun' && st.mun !== f.c ? ` <button type="button" class="btn pri" id="btVerSet" style="padding:3px 8px;font-size:11.5px" data-c="${f.c}">Ver setores</button>` : ''}`;
    desenhaTopo(); if (ultimo) legenda(ultimo); comparativo();
  }

  // ---------------------------------------------------------------- Atualização geral
  function atualizaTudo() { montaLista(); montaCamadas(); comparativo(); gravaHash(); agenda(true); }

  // ---------------------------------------------------------------- Busca de recorte (autocompletar próprio)
  function itensBusca() {
    const it = MUN.map((m) => ({ t: 'mun', id: m.c, n: m.n, s: 'Município' + (m.d.nm_rgi ? ' · ' + m.d.nm_rgi : '') }));
    for (const r of RECORTES) it.push({ t: 'rec', id: r.id, n: r.nome, s: `${r.tipo} · ${r.membros.size} municípios${r.lei ? ' · ' + r.lei : ''}`, rec: r });
    const reg = (k, nk, tipo) => { const g = new Map(); MUN.forEach((m) => { const id = m.d[k]; if (!id) return; let x = g.get(id); if (!x) g.set(id, (x = { n: m.d[nk], s: new Set() })); x.s.add(m.c); }); for (const [id, x] of g) it.push({ t: 'rec', id: k + id, n: x.n, s: `${tipo} · ${x.s.size} municípios`, rec: { tipo, id: k + id, nome: `${tipo} de ${x.n}`, membros: x.s } }); };
    reg('rgi', 'nm_rgi', 'Região imediata'); reg('rgint', 'nm_rgint', 'Região intermediária');
    if (PK && st.mun) {
      (PK.meta.distritos || []).forEach((d) => it.push({ t: 'foco', id: 'di' + d.di, n: d.nm_dist, s: `Distrito de ${MUNI[st.mun].n} · ${d.n_setores} setores`, foco: { campo: 'di', valor: d.di, nome: 'Distrito ' + d.nm_dist } }));
      const b = new Map(); PK.feats.forEach((f) => { if (f.p.b) b.set(f.p.b, (b.get(f.p.b) || 0) + 1); });
      for (const [n, k] of b) it.push({ t: 'foco', id: 'b' + n, n, s: `Bairro (CNEFE) de ${MUNI[st.mun].n} · ${k} setor${k > 1 ? 'es' : ''}`, foco: { campo: 'b', valor: n, nome: n } });
    }
    return it;
  }
  let acItens = [], acSel = -1;
  function acMostra() {
    const q = norm($('#fBusca').value); const box = $('#acLista');
    if (!q) { box.hidden = true; $('#fBusca').setAttribute('aria-expanded', 'false'); return; }
    const todos = itensBusca(); const ini = [], meio = [];
    for (const x of todos) { const n = norm(x.n); if (n.startsWith(q)) ini.push(x); else if (n.includes(q) || norm(x.s).includes(q)) meio.push(x); }
    const ordemT = { foco: 0, mun: 1, rec: 2 }; ini.sort((a, b) => ordemT[a.t] - ordemT[b.t] || a.n.localeCompare(b.n, 'pt'));
    acItens = ini.concat(meio).slice(0, 40); acSel = acItens.length ? 0 : -1;
    const real = (n) => { const i = norm(n).indexOf(q); return i < 0 ? esc(n) : esc(n.slice(0, i)) + '<b>' + esc(n.slice(i, i + q.length)) + '</b>' + esc(n.slice(i + q.length)); };
    box.innerHTML = acItens.map((x, k) => `<div role="option" id="ac${k}" data-k="${k}" aria-selected="${k === acSel}">${real(x.n)}<small>${esc(x.s)}</small></div>`).join('') || '<div aria-disabled="true"><span class="peq">Nada encontrado</span></div>';
    box.hidden = false; $('#fBusca').setAttribute('aria-expanded', 'true');
  }
  function acEscolhe(x) {
    $('#acLista').hidden = true; $('#fBusca').setAttribute('aria-expanded', 'false'); if (!x) return;
    if (x.t === 'mun') { $('#fBusca').value = x.n; abreMun(x.id); }
    else if (x.t === 'rec') { st.mun = null; PK = null; st.foco = null; st.sel = null; st.rec = x.rec; $('#fBusca').value = x.rec.nome; enquadra(alvoBB()); atualizaTudo(); }
    else if (x.t === 'foco') { const ids = new Set(); let bb = [Infinity, Infinity, -Infinity, -Infinity]; PK.feats.forEach((f) => { if (String(f.p[x.foco.campo]) === String(x.foco.valor)) { ids.add(f.p.id); bb = uneBB(bb, f.bb); } }); st.foco = { ...x.foco, ids, bb }; $('#fBusca').value = MUNI[st.mun].n + ' · ' + x.n; enquadra(bb, 0.8); atualizaTudo(); }
  }

  // ---------------------------------------------------------------- Link compartilhável
  let lendoHash = false;
  function gravaHash() {
    if (lendoHash || pagina !== 'mapa' || !st.ind) return; const p = st.painel ? st.painel.id : 'tudo'; const v = st.view;
    let h = `#painel-${p}&i=${st.ind}`; if (st.mun) h += '&m=' + st.mun; else if (st.rec) h += '&r=' + encodeURIComponent(st.rec.id);
    if (st.urb) h += '&u=1'; if (st.classe === 'igu') h += '&q=i'; if (st.vis !== 'estado') h += '&vz=' + st.vis;
    const ativ = CAMADAS.filter((c) => st.cam[c.id] !== !!c.on).map((c) => (st.cam[c.id] ? '' : '-') + c.id); if (ativ.length) h += '&c=' + ativ.join(',');
    if (st.fundo !== 'neutro') h += '&f=' + st.fundo;
    if (v) h += `&v=${v.cx.toFixed(4)},${v.cy.toFixed(4)},${Math.round(v.s)}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  async function leHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) { st.painel = null; return mostra('inicio'); }
    if (h === 'fontes' || h === 'creditos') return mostra(h);
    if (h === 'ficha' || h.startsWith('ficha-')) return mostra(h);
    if (h.startsWith('an-')) return mostra(h);
    if (h === 'mapa') { if (!st.ind) abrePainel('tudo', true); return mostra('mapa'); }
    if (!h.startsWith('painel-')) return mostra('inicio');
    lendoHash = true;
    const [p, ...kv] = h.slice(7).split('&'); const o = Object.fromEntries(kv.map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
    if (o.i && IND[o.i]) st.ind = o.i; else st.ind = null;
    abrePainel(p, true); if (o.i && IND[o.i]) st.ind = o.i;
    st.urb = o.u === '1'; st.classe = o.q === 'i' ? 'igu' : 'qui'; st.vis = ['mun', 'urb'].includes(o.vz) ? o.vz : 'estado';
    CAMADAS.forEach((c) => { st.cam[c.id] = !!c.on; });
    if ((o.f || 'neutro') !== st.fundo) mudaFundo(o.f || 'neutro');
    if (o.c) o.c.split(/[,+ ]/).filter(Boolean).forEach((x) => { const off = x.startsWith('-'); const id = off ? x.slice(1) : x; if (CAM[id]) st.cam[id] = !off; });
    syncControles(); mostra('mapa');
    if (!o.r) st.rec = null;
    if (!o.r && !o.m) $('#fBusca').value = '';
    if (o.r) { const it = itensBusca().find((x) => x.t === 'rec' && x.id === o.r); if (it) { st.rec = it.rec; $('#fBusca').value = it.rec.nome; } }
    if (o.m && MUNI[o.m]) { lendoHash = false; await abreMun(o.m, { manterVista: !!o.v }); lendoHash = true; } else if (!o.m && st.mun) { st.mun = null; PK = null; }
    if (o.v) { const [a, b, s] = o.v.split(',').map(Number); if (isFinite(a) && isFinite(b) && s > 0) st.view = { cx: a, cy: b, s, k: Math.cos(b * Math.PI / 180) }; } else enquadra(alvoBB());
    lendoHash = false; atualizaTudo();
  }
  function syncControles() {
    $('#aTudo').setAttribute('aria-pressed', !st.urb); $('#aUrb').setAttribute('aria-pressed', st.urb);
    $('#cQui').setAttribute('aria-pressed', st.classe === 'qui'); $('#cIgu').setAttribute('aria-pressed', st.classe === 'igu');
    $('#fVisao').value = st.vis;
  }

  // ---------------------------------------------------------------- Exportação: PNG e PDF (A4 paisagem, 300 dpi)
  // ficha do ponto aberto (qualidade da água) desenhada no mapa exportado
  function fichaPontoA4(g, pb, pj, mx, my, mw, mh, fam) {
    const pr = pb.f.pr; const [qx, qy] = pj(pb.f.pt[0], pb.f.pt[1]); const fx = FPB[pb.cm.b.ficha]; const ehAc = !!fx;
    const dentro = qx >= mx && qx <= mx + mw && qy >= my && qy <= my + mh;
    if (dentro) { g.strokeStyle = '#0d2b3e'; g.lineWidth = 5; g.beginPath(); g.arc(qx, qy, 26, 0, 7); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(qx, qy, 31, 0, 7); g.stroke(); }
    const bw = 1000, pad = 30; const quebraT = (t, fnt, w) => { g.font = fnt; const ws = String(t).split(' '); const ls = []; let l = ''; for (const x of ws) { const tt = l ? l + ' ' + x : x; if (g.measureText(tt).width > w && l) { ls.push(l); l = x; } else l = tt; } if (l) ls.push(l); return ls; };
    const dif = pr.q != null && pr.m5 != null ? pr.q - pr.m5 : null;
    const L = [];
    if (ehAc) {
      L.push([`700 32px ${fam}`, '#0d2b3e', quebraT(fx.tit(pr), `700 32px ${fam}`, bw - 2 * pad)]);
      L.push([`500 22px ${fam}`, '#33413a', quebraT(fx.sub(pr), `500 22px ${fam}`, bw - 2 * pad)]);
      L.push([`700 26px ${fam}`, /fee08b|fdae61|a6d96a/.test(pb.f.s.pt) ? '#6b5200' : pb.f.s.pt, quebraT(fx.sit(pr), `700 26px ${fam}`, bw - 2 * pad)]);
      for (const [k, v] of fx.linhas(pr)) L.push([`500 23px ${fam}`, '#33413a', quebraT(k + ': ' + v, `500 23px ${fam}`, bw - 2 * pad)]);
    } else {
    L.push([`700 34px ${fam}`, '#0d2b3e', [pr.r]]);
    L.push([`500 24px ${fam}`, '#33413a', quebraT(`Ponto CETESB ${pr.c} · ${pr.m} · UGRHI ${pr.u}`, `500 24px ${fam}`, bw - 2 * pad)]);
    L.push([`500 24px ${fam}`, '#33413a', quebraT(`${pr.tp} · ${pr.ce} · ${pr.l}`, `500 24px ${fam}`, bw - 2 * pad)]);
    L.push([`700 28px ${fam}`, COR_IQA(pr.q), [pr.q != null ? `IQA 2024: ${pr.q} (${pr.t})${pr.n ? ' · ' + pr.n + ' campanhas' : ''}` : 'IQA 2024: sem média anual (menos de 3 campanhas completas)']]);
    if (dif != null) L.push([`500 26px ${fam}`, '#33413a', [`Média 2019–2023: ${pr.m5} (${dif > 2 ? 'melhorou' : dif < -2 ? 'piorou' : 'estável'} em 2024, ${dif > 0 ? '+' : ''}${dif})`]]);
    }
    const gh = ehAc ? 0 : 300; const notaL = quebraT(ehAc ? fx.fonte : 'Fonte: CETESB, Rede Básica de Monitoramento das Águas Interiores. 2018–2023: médias anuais oficiais (Relatório 2023, Apêndice M); 2024: calculado pelo Instituto ANAP com o método do IQA-CETESB a partir dos resultados analíticos da CETESB.', `500 20px ${fam}`, bw - 2 * pad);
    let h = pad; for (const [, , ls] of L) h += ls.length * 36 + 4; h += gh + 20 + notaL.length * 26 + pad;
    // caixa no canto oposto ao ponto
    const bx = dentro && qx < mx + mw / 2 ? mx + mw - bw - 24 : mx + 24; const by = dentro && qy < my + mh / 2 && h < mh / 2 ? my + mh - h - 24 : my + 24;
    if (dentro) { g.strokeStyle = 'rgba(13,43,62,.8)'; g.lineWidth = 3; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(qx, qy); g.lineTo(Math.max(bx, Math.min(qx, bx + bw)), Math.max(by, Math.min(qy, by + h))); g.stroke(); g.setLineDash([]); }
    g.fillStyle = 'rgba(255,255,255,.96)'; g.fillRect(bx, by, bw, h); g.strokeStyle = '#0d2b3e'; g.lineWidth = 3; g.strokeRect(bx, by, bw, h);
    let y = by + pad; g.textAlign = 'left';
    for (const [fnt, cor, ls] of L) { g.font = fnt; g.fillStyle = cor; for (const t of ls) { y += 30; g.fillText(t, bx + pad, y); y += 6; } y += 4; }
    // gráfico 2018–2024
    if (ehAc) { g.font = `500 20px ${fam}`; g.fillStyle = '#33413a'; y += 6; for (const t of notaL) { y += 24; g.fillText(t, bx + pad, y); } return; }
    const x0 = bx + pad + 50, x1 = bx + bw - pad - 10, y0 = y + 20, y1 = y + gh - 30; const xs = (a) => x0 + (a - 2018) * (x1 - x0) / 6, ys = (v) => y1 - v * (y1 - y0) / 100;
    [[79, 100], [51, 79], [36, 51], [19, 36], [0, 19]].forEach(([a, b]) => { g.fillStyle = hexA(COR_IQA((a + b) / 2), 0.16); g.fillRect(x0, ys(b), x1 - x0, ys(a) - ys(b)); });
    g.font = `500 18px ${fam}`; g.fillStyle = '#555'; g.textAlign = 'right'; [0, 19, 36, 51, 79, 100].forEach((v) => g.fillText(v, x0 - 8, ys(v) + 6)); g.textAlign = 'center';
    for (let a = 2018; a <= 2024; a++) g.fillText(a, xs(a), y1 + 26);
    const sr = pr.s || []; if (sr.length > 1) { g.strokeStyle = '#37474f'; g.lineWidth = 3; g.beginPath(); sr.forEach(([a, v], k) => k ? g.lineTo(xs(a), ys(v)) : g.moveTo(xs(a), ys(v))); g.stroke(); }
    sr.forEach(([a, v]) => { g.fillStyle = COR_IQA(v); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(xs(a), ys(v), 10, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.font = `700 20px ${fam}`; g.fillText(v, xs(a), ys(v) - 16); });
    g.textAlign = 'left'; y += gh + 10; g.font = `500 20px ${fam}`; g.fillStyle = '#33413a'; for (const t of notaL) { y += 24; g.fillText(t, bx + pad, y); }
  }
  async function compoeA4() {
    await (document.fonts && document.fonts.ready);
    const WX = 3508, HX = 2480; const c = document.createElement('canvas'); c.width = WX; c.height = HX; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, WX, HX);
    const i = IND[st.ind]; const M = 100; const fam = 'Inter,"Segoe UI",system-ui,sans-serif';
    const TA = !st.cam.tema ? CAM[tematicoAtivo()] || null : null; const tituloMapa = TA ? nomeCam(TA) : tituloInd(i);
    // cabeçalho
    g.fillStyle = '#0d2b3e'; g.fillRect(0, 0, WX, 26); g.fillStyle = '#f2c766'; g.fillRect(0, 26, WX, 6);
    g.fillStyle = '#a8781c'; g.font = `700 34px ${fam}`; g.textBaseline = 'alphabetic'; g.fillText('INSTITUTO ANAP · ATLAS INTERATIVO DE SÃO PAULO' + (st.painel ? ' · ' + st.painel.t.toUpperCase() : ''), M, 108);
    g.fillStyle = '#0d2b3e'; g.font = `700 64px "Source Serif 4",Georgia,serif`; let tt = tituloMapa; while (g.measureText(tt).width > WX - 2 * M && tt.length > 20) tt = tt.slice(0, -2); g.fillText(tt, M, 190);
    const onde = st.mun ? `${MUNI[st.mun].n} (SP)${st.foco ? ' · ' + st.foco.nome : ''}` : st.rec ? st.rec.nome : 'Estado de São Paulo';
    const r0 = ultimo || {}; g.fillStyle = '#56645d'; g.font = `500 36px ${fam}`; g.fillText(TA ? `${onde} · ${fonteCurta(TA)}${TA.ano && TA.ano !== '—' ? ', ' + TA.ano : ''}` : `${onde} · ${r0.tema && r0.tema.nivel === 'setor' ? 'por setor censitário' : 'por município'}${st.urb || st.vis === 'urb' ? ' (só área urbana)' : ''} · ${st.classe === 'qui' ? 'quintis' : 'intervalos iguais'}`, M, 248);
    // rodapé (medido antes do mapa: a altura do mapa encolhe para caber tudo, inclusive a citação ABNT)
    const ativas = CAMADAS.filter((cm) => st.cam[cm.id] && camDisponivel(cm) && !['tema', 'bSet', 'cUf', 'bNomes'].includes(cm.id) && cm !== TA);
    const FF = fundoAtivo();
    const camF = ativas.filter((cm) => !['bDiv', 'bGrade', 'bUtm'].includes(cm.id)).map((cm) => `${cm.nome}: ${fonteCurta(cm)}${cm.ano && cm.ano !== '—' ? ', ' + cm.ano : ''}`).join('; ');
    const txOq = TA ? (OQ()[TA.id] || '') : (i.oque || ''); const txFonte = (txOq ? `O que mostra: ${txOq} ` : '') + (TA ? `Fonte: ${TA.fonte}${TA.ano && TA.ano !== '—' ? ', ' + TA.ano : ''}.${TA.esc && TA.esc !== '—' ? ' Escala/resolução: ' + TA.esc + '.' : ''}${camF ? ' Camadas: ' + camF + '.' : ''}` : `Fonte: ${i.fonte}, ${i.ano}.${i.url ? ' Disponível em: ' + i.url + '.' : ''}${i.nota ? ' ' + i.nota : ''}${camF ? ' Camadas: ' + camF + '.' : ''}`);
    const txBase = (sf, nota) => `Base cartográfica: IBGE, malha municipal e malha de setores censitários 2022 (simplificação topológica de 4 a 20 m). Coordenadas geográficas, SIRGAS 2000, com correção de aspecto pela latitude central.${FF && !sf ? ` Mapa de fundo: ${FF.fonte}; ladrilhos Web Mercator reprojetados para as coordenadas do mapa.` : ''}${nota}${TA ? '' : ` Média municipal ponderada ${({ p: 'pela população', dom: 'pelos domicílios', me: 'pelos moradores do entorno', urbpop: 'pela população dos setores urbanos', area: 'pela área', soma: '(soma)' })[i.pond] || 'pela população'}. "Sem dado" inclui setores sem moradores; "oculto" é o sigilo do IBGE.`}`;
    const txReal = `Realização: Instituto ANAP. Elaboração: Profa. Dra. Sandra Medina Benini e Prof. Dr. Ricardo Miranda dos Santos. Atlas Interativo de São Paulo, ${dataBR}. Conteúdo autoral sob licença CC BY 4.0. amigosdanatureza.org/atlas-sp/interativo`;
    const lugarCit = st.mun ? `${MUNI[st.mun].n} (SP)${st.foco ? ', ' + st.foco.nome : ''}` : st.rec ? `${st.rec.nome} (SP)` : 'Estado de São Paulo';
    const citA4 = (esc) => window.ABNT.mapa({ titulo: tituloMapa, lugar: lugarCit, escala: esc, atlas: 'Atlas Interativo de São Paulo', url: window.ABNT.url('atlas-sp/interativo/', location.hash), data: hoje });
    const nLin = (t, fnt) => { g.font = fnt; return quebra({ measureText: (x) => g.measureText(x), fillText() {} }, t, 0, 0, WX - 2 * M, 1); };
    const hRod = 30 * (nLin(txFonte, `500 23px ${fam}`) + nLin(txBase(false, ' Parte dos ladrilhos do mapa de fundo não carregou a tempo da exportação.'), `500 23px ${fam}`) + nLin(txReal, `600 23px ${fam}`) + window.ABNT.linhasCanvas(g, citA4('Escala aproximada 1:00.000.000'), WX - 2 * M, 23, fam)) + 2 + 6 + 10;
    // mapa
    const mx = M, my = 290, mw = 2400, mh = Math.min(1830, HX - 60 - hRod - 100 - my); const u = 2.6; const Wc = mw / u, Hc = mh / u;
    const v = { ...st.view }; const f = Math.min(Wc / W, Hc / H); v.s = st.view.s * f; // mesma extensão da tela
    let off = document.createElement('canvas'); off.width = mw; off.height = mh; const r = { ctx: off.getContext('2d'), W: Wc, H: Hc, v, u, exp: true };
    // mapa de fundo: espera os ladrilhos do nível de impressão; se o navegador bloquear a imagem (CORS), exporta sem o fundo
    let notaFundo = '';
    if (FF) { const pl = planoFundo(r, FF); const cg = $('#carga'); cg.hidden = false; $('#cargaT').textContent = 'Carregando o mapa de fundo para a exportação…'; $('#cargaP').value = 50; await esperaLadrilhos(pl.lista.map((t) => t.url), 15000); cg.hidden = true; }
    render(r); desenhaPinos(r);
    if (FF) { let sujo = false; try { r.ctx.getImageData(0, 0, 1, 1); } catch (e) { sujo = true; }
      if (sujo) { off = document.createElement('canvas'); off.width = mw; off.height = mh; r.ctx = off.getContext('2d'); r.semFundo = true; render(r); desenhaPinos(r); notaFundo = ' O mapa de fundo não pôde ser incluído nesta exportação (o servidor de ladrilhos não autorizou o uso da imagem).'; }
      else if (r.fundo && r.fundo.ok < r.fundo.total) notaFundo = r.fundo.ok ? ' Parte dos ladrilhos do mapa de fundo não carregou a tempo da exportação.' : ' Mapa de fundo indisponível no momento da exportação (sem conexão com o servidor de ladrilhos).'; }
    g.drawImage(off, mx, my); g.strokeStyle = '#0d2b3e'; g.lineWidth = 3; g.strokeRect(mx, my, mw, mh);
    if (FF && !r.semFundo && r.fundo && r.fundo.ok) { g.font = `500 22px ${fam}`; const at = FF.atrib; const tw = g.measureText(at).width; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(mx + mw - tw - 30, my + mh - 40, tw + 28, 38); g.fillStyle = '#33413a'; g.textAlign = 'right'; g.fillText(at, mx + mw - 16, my + mh - 13); g.textAlign = 'left'; }
    if (st.pontoSel && st.cam[st.pontoSel.cm.id]) { const pv = P2(v, Wc, Hc); fichaPontoA4(g, st.pontoSel, (lo, la) => { const [x, y] = pv(lo, la); return [mx + x * u, my + y * u]; }, mx, my, mw, mh, fam); }
    // coordenadas nas bordas (cantos)
    const vb = viewBB(v, Wc, Hc); g.font = `500 22px "IBM Plex Mono",monospace`; g.fillStyle = '#3e4f48'; g.textAlign = 'left'; g.fillText(`${gms(vb[3], 'N', 'S')} · ${gms(vb[0], 'L', 'O')}`, mx, my - 10); g.textAlign = 'right'; g.fillText(`${gms(vb[1], 'N', 'S')} · ${gms(vb[2], 'L', 'O')}`, mx + mw, my + mh + 30); g.textAlign = 'left';
    // coluna direita
    const cx0 = mx + mw + 70, cw = WX - M - cx0; let y = my + 10;
    g.fillStyle = '#0d2b3e'; g.font = `700 30px ${fam}`; g.fillText('LEGENDA', cx0, y + 24); g.fillStyle = '#f2c766'; g.fillRect(cx0, y + 38, cw, 5); y += 80;
    g.font = `700 27px ${fam}`; g.fillStyle = '#0d2b3e'; y = quebra(g, tituloMapa, cx0, y, cw, 34) + 8;
    if (!TA) { g.font = `500 24px ${fam}`; g.fillStyle = '#56645d'; g.fillText(`${st.classe === 'qui' ? 'Quintis' : 'Intervalos iguais'} · ${NF(r.nFeats, 0)} ${r.tema.nivel === 'setor' ? 'setores' : 'municípios'}`, cx0, y + 6); y += 40; }
    const lim = [-Infinity, ...r.q, Infinity]; const cc = i.casas != null ? i.casas : 1;
    const linhaLeg = (fill, t, n) => { g.fillStyle = fill; g.fillRect(cx0, y, 64, 38); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.strokeRect(cx0, y, 64, 38); g.fillStyle = '#14231b'; g.font = `500 26px ${fam}`; g.fillText(t, cx0 + 84, y + 28); if (n != null) { g.textAlign = 'right'; g.fillStyle = '#56645d'; g.font = `500 22px "IBM Plex Mono",monospace`; g.fillText(NF(n, 0), cx0 + cw, y + 27); g.textAlign = 'left'; } y += 50; };
    if (TA) { y += 6; itensLegCam(TA).filter((x) => x[1]).slice(0, 16).forEach(([cor, t]) => linhaLeg(cor, t, null)); }
    else if (r.q.length) r.pal.forEach((cor, k) => { if (r.cat) { if (r.cont[k]) linhaLeg(cor, r.cat.rot[k], r.cont[k]); return; } if (st.classe === 'qui' && !r.cont[k]) return; const a = lim[k], b = lim[k + 1]; linhaLeg(cor, a === -Infinity ? 'até ' + NF(b, cc) : b === Infinity ? 'acima de ' + NF(a, cc) : NF(a, cc) + ' a ' + NF(b, cc), r.cont[k]); });
    if (!TA) { linhaLeg(COR_SEMDADO, i.semDado ? i.semDado.charAt(0).toUpperCase() + i.semDado.slice(1) : 'Sem dado', r.sd); const hp = hachura(g, 3); linhaLeg(hp, 'Oculto pelo IBGE (sigilo)', r.oc); }
    // camadas ativas
    if (ativas.length) { y += 10; g.font = `700 24px ${fam}`; g.fillStyle = '#0d2b3e'; g.fillText('Camadas', cx0, y + 20); y += 34; g.font = `500 21px ${fam}`; for (const cm of ativas.slice(0, 9)) { const lgP = Array.isArray(cm.legenda) && cm.legenda.length > 1 && cm.legenda.every((l) => l.forma === 'ponto') ? cm.legenda : null; if (lgP) { g.fillStyle = '#33413a'; y = quebra(g, `${cm.nome} (${fonteCurta(cm)}${cm.ano && cm.ano !== '—' ? ', ' + cm.ano : ''})`, cx0, y + 20, cw, 26) + 6; for (const l of lgP) { g.fillStyle = l.cor; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx0 + 20, y + 12, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#33413a'; g.fillText(l.classe, cx0 + 56, y + 20); y += 28; } y += 8; continue; } g.fillStyle = cm.cor || '#999'; g.fillRect(cx0, y + 4, 40, cm.rk ? 22 : 8); g.fillStyle = '#33413a'; y = quebra(g, `${cm.nome} (${fonteCurta(cm)}${cm.ano && cm.ano !== '—' ? ', ' + cm.ano : ''})`, cx0 + 56, y + 20, cw - 56, 26) + 10; } }
    // norte
    const d = declAtual(); const ny = Math.max(y + 30, my + mh - 860); const nx = cx0 + 110;
    g.save(); g.translate(nx, ny + 190); g.strokeStyle = '#0d2b3e'; g.fillStyle = '#0d2b3e'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -160); g.stroke(); g.beginPath(); g.moveTo(-18, -125); g.lineTo(0, -175); g.lineTo(18, -125); g.closePath(); g.fill(); g.font = `800 34px ${fam}`; g.textAlign = 'center'; g.fillText('NG', 0, -186);
    g.rotate(d.d * Math.PI / 180); g.strokeStyle = '#a8781c'; g.fillStyle = '#a8781c'; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -140); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-12, -112); g.lineTo(0, -150); g.lineTo(12, -112); g.closePath(); g.fill(); g.font = `700 28px ${fam}`; g.fillText('NM', 0, -160); g.restore(); g.textAlign = 'left';
    g.fillStyle = '#33413a'; g.font = `500 21px ${fam}`; let yy = ny + 30; yy = quebra(g, `Declinação magnética ${declTxt(d.d)}`, nx + 110, yy, cw - 220, 27); yy = quebra(g, d.fonte, nx + 110, yy + 2, cw - 220, 25);
    // escala
    const e = escalaKm(v, 520 / u); const sy = ny + 290; const spx = e.px * u; g.fillStyle = '#0d2b3e'; g.font = `600 24px ${fam}`; g.fillText('Escala aproximada', cx0, sy);
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#fff' : '#0d2b3e'; g.fillRect(cx0 + k * spx / 4, sy + 16, spx / 4, 16); } g.strokeStyle = '#0d2b3e'; g.lineWidth = 2; g.strokeRect(cx0, sy + 16, spx, 16);
    g.font = `500 22px "IBM Plex Mono",monospace`; g.fillStyle = '#14231b'; g.fillText('0', cx0 - 6, sy + 62); g.textAlign = 'right'; g.fillText(e.km >= 1 ? NF(e.km, 0) + ' km' : NF(e.km * 1000, 0) + ' m', cx0 + spx + 30, sy + 62); g.textAlign = 'left';
    // localizador
    const lw0 = 420, lh0 = 292; const ly = sy + 100; if (ly + lh0 < my + mh + 5) { const lc = document.createElement('canvas'); lc.width = lw0; lc.height = lh0; const lv = locView(); const lr = { ctx: lc.getContext('2d'), W: 150, H: 104, v: lv, u: lw0 / 150 }; I(lr); lr.ctx.fillStyle = '#dfe8ec'; lr.ctx.fillRect(0, 0, 150, 104); T(lr, O[0], O[1]); UFS.forEach((uu) => { lr.ctx.fillStyle = '#f4f3ef'; lr.ctx.fill(uu.path); }); lr.ctx.fillStyle = '#fff'; MUN.forEach((m) => lr.ctx.fill(m.path)); if (UFS.sp) { lr.ctx.strokeStyle = '#0d2b3e'; lr.ctx.lineWidth = lw(lr, 0.6); lr.ctx.stroke(UFS.sp.path); } if (st.mun) { lr.ctx.fillStyle = '#a8781c'; lr.ctx.fill(MUNI[st.mun].path); } I(lr); const pp = P2(lv, 150, 104); const [a0, b0] = pp(vb[0], vb[3]), [a1, b1] = pp(vb[2], vb[1]); lr.ctx.strokeStyle = '#c62828'; lr.ctx.lineWidth = 1; lr.ctx.strokeRect(a0, b0, Math.max(3, a1 - a0), Math.max(3, b1 - b0)); g.drawImage(lc, cx0, ly); g.strokeStyle = '#c9d3cd'; g.strokeRect(cx0, ly, lw0, lh0); g.fillStyle = '#56645d'; g.font = `500 19px ${fam}`; g.fillText('Localização no Estado de São Paulo', cx0, ly + lh0 + 26); }
    // rodapé de fontes
    const fy = my + mh + 70; g.fillStyle = '#0d2b3e'; g.fillRect(M, fy - 8, WX - 2 * M, 3);
    g.font = `500 23px ${fam}`; g.fillStyle = '#33413a';
    let ty = quebra(g, txFonte, M, fy + 30, WX - 2 * M, 30);
    ty = quebra(g, txBase(r.semFundo, notaFundo), M, ty + 2, WX - 2 * M, 30);
    g.fillStyle = '#0d2b3e'; g.font = `600 23px ${fam}`; ty = quebra(g, txReal, M, ty + 6, WX - 2 * M, 30);
    // como citar (ABNT NBR 6023:2018): escala = km representados por mm impressos (folha de 297 mm = 3508 px)
    const escCit = window.ABNT.escala((111.32 / v.s) * Wc, mw * 297 / WX); A.ultimaCitacao = window.ABNT.texto(citA4(escCit));
    window.ABNT.canvas(g, citA4(escCit), M, ty + 6, WX - 2 * M, 30, 23, fam, '#0d2b3e');
    return c;
  }
  function quebra(g, t, x, y, w, lh) { const ps = String(t).split(' '); let l = ''; for (const p of ps) { const n = l ? l + ' ' + p : p; if (g.measureText(n).width > w && l) { g.fillText(l, x, y); y += lh; l = p; } else l = n; } if (l) { g.fillText(l, x, y); y += lh; } return y; }
  function nomeArq(ext) { const i = IND[st.ind]; const onde = st.mun ? norm(MUNI[st.mun].n).replace(/[^a-z0-9]+/g, '-') : st.rec ? norm(st.rec.nome).replace(/[^a-z0-9]+/g, '-').slice(0, 30) : 'estado-sp'; return `atlas-sp_${i.id}_${onde}_${hoje.toISOString().slice(0, 10)}.${ext}`; }
  async function baixaPNG() { const b = $('#dPng'); b.disabled = true; try { const c = await compoeA4(); const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')); A.ultimoPNG = { w: c.width, h: c.height, size: blob.size }; window.baixarArquivo(blob, nomeArq('png')); } finally { b.disabled = false; } }
  async function baixaPDF() {
    const b = $('#dPdf'); b.disabled = true;
    try { await carregaScript(VENDOR + 'jspdf.umd.min.js'); const c = await compoeA4(); const { jsPDF } = window.jspdf; const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
      pdf.setProperties({ title: 'Atlas Interativo de São Paulo – ' + tituloInd(IND[st.ind]), author: 'Instituto ANAP', subject: 'Mapa temático', creator: 'Atlas Interativo de São Paulo' });
      pdf.addImage(c.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, 297, 210, undefined, 'FAST'); window.baixarArquivo(pdf.output('blob'), nomeArq('pdf')); } finally { b.disabled = false; }
  }
  // CSV (separador ";" e vírgula decimal, padrão brasileiro; UTF-8 com BOM)
  function csvCel(v) { if (v == null) return ''; if (v === OC) return 'X'; if (typeof v === 'number') return String(v).replace('.', ','); const s = String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  // a referência ABNT fica no fim, depois de uma linha vazia, numa única célula (cabeçalho e dados seguem legíveis por máquina)
  function citaItem(titulo, lugar) { return window.ABNT.item({ titulo, lugar, atlas: 'Atlas Interativo de São Paulo', url: window.ABNT.url('atlas-sp/interativo/', location.hash), data: hoje }); }
  const ondeCit = () => st.mun ? `${MUNI[st.mun].n} (SP)` : st.rec ? `${st.rec.nome} (SP)` : 'Estado de São Paulo';
  function baixaCSV(cab, linhas, nome, cit) { const t = '﻿' + [cab.map(csvCel).join(';'), ...linhas.map((l) => l.map(csvCel).join(';')), ...(cit ? ['', csvCel(window.ABNT.texto(cit))] : [])].join('\r\n'); window.baixarArquivo(new Blob([t], { type: 'text/csv;charset=utf-8' }), nome); }
  function csvPainel() {
    const inds = indsPainel(); const pid = st.painel ? st.painel.id : 'completo';
    if (st.mun && PK && PK.cod === st.mun) {
      const is = inds.filter((i) => i.nivel === 'setor'); is.forEach((i) => { i._k = chaveSetor(i, PK.K); });
      const cab = ['cd_setor', 'municipio', 'situacao', 'distrito', 'bairro_cnefe', 'populacao_2022', ...is.map((i) => `${i.nome} (${i.unidade}), ${i.ano}`)];
      const nomes = Object.fromEntries((PK.meta.distritos || []).map((d) => [d.di, d.nm_dist]));
      const ls = PK.feats.filter(visivelSetor).map((f) => [f.p.id, MUNI[st.mun].n, f.p.s === 'U' ? 'urbana' : f.p.s === 'R' ? 'rural' : 'massa d’água', nomes[f.p.di] || f.p.di, f.p.b || '', f.p.p ?? '', ...is.map((i) => valSetor(f, i))]);
      baixaCSV(cab, ls, `atlas-sp_${pid}_setores_${norm(MUNI[st.mun].n).replace(/[^a-z0-9]+/g, '-')}.csv`, citaItem(`Tabela de dados por setor censitário${st.painel ? ' (' + st.painel.t + ')' : ''}`, ondeCit()));
    } else {
      const rows = st.rec ? MUN.filter((m) => st.rec.membros.has(m.c)) : MUN;
      const cab = ['cod_ibge', 'municipio', 'regiao_imediata', 'regiao_intermediaria', 'populacao_2022', ...inds.map((i) => `${i.nome} (${i.unidade}), ${i.ano}`)];
      const ls = rows.map((m) => [m.c, m.n, m.d.nm_rgi || '', m.d.nm_rgint || '', m.d.p, ...inds.map((i) => valMun(m, i.id))]);
      ls.push(['35', 'Estado de São Paulo (média ponderada)', '', '', MUN.reduce((a, m) => a + (m.d.p || 0), 0), ...inds.map((i) => wavgMun(MUN, i.id))]);
      baixaCSV(cab, ls, `atlas-sp_${pid}_municipios${st.rec ? '_' + norm(st.rec.nome).replace(/[^a-z0-9]+/g, '-').slice(0, 30) : ''}.csv`, citaItem(`Tabela de dados por município${st.painel ? ' (' + st.painel.t + ')' : ''}`, ondeCit()));
    }
  }
  function csvComparativo() { const i = IND[st.ind]; const c = A.cmpLinhas; if (!c) return; baixaCSV(['posicao', c.modo === 'dist' ? 'distrito' : c.modo === 'regiao' ? 'regiao_imediata' : 'municipio', `${i.nome} (${i.unidade}), ${i.ano}`, 'populacao_2022'], c.linhas.map((l) => [l.pos || '', l.n, l.v, l.pop]).concat(c.foot.map((l) => ['', l.n, l.v, l.pop])), `atlas-sp_comparativo_${i.id}.csv`, citaItem(`Comparativo: ${tituloInd(i)}`, ondeCit())); }
  const pdfTx = (t) => String(t).replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[−–—]/g, '-').replace(/′/g, "'").replace(/″/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/[^\x00-\xff]/g, '');
  async function relatorioPDF() {
    if (!st.sel) return; await carregaScript(VENDOR + 'jspdf.umd.min.js'); const { jsPDF } = window.jspdf; const d = new jsPDF({ unit: 'mm', format: 'a4' });
    const f = st.sel.f, setor = st.sel.tipo === 'setor'; const m = setor ? MUNI[st.mun] : f;
    d.setFillColor(13, 43, 62); d.rect(0, 0, 210, 6, 'F'); d.setFillColor(242, 199, 102); d.rect(0, 6, 210, 1.5, 'F');
    d.setTextColor(168, 120, 28); d.setFontSize(8.5); d.setFont('helvetica', 'bold'); d.text('INSTITUTO ANAP · ATLAS INTERATIVO DE SÃO PAULO · RELATÓRIO', 15, 16);
    d.setTextColor(13, 43, 62); d.setFontSize(17); d.text(pdfTx(setor ? `Setor censitário ${f.p.id}` : `${m.n} (SP)`), 15, 25);
    d.setFont('helvetica', 'normal'); d.setFontSize(9.5); d.setTextColor(80, 95, 88);
    const sub = setor ? `${m.n} (SP) · ${f.p.s === 'U' ? 'setor urbano' : 'setor rural'}${f.p.b ? ' · bairro ' + f.p.b : ''}${f.p.fn ? ' · ' + f.p.fn : ''}` : `Código IBGE ${m.c} · ${m.d.nm_rgi || ''} · população 2022: ${NF(m.d.p, 0)} hab.`;
    d.text(d.splitTextToSize(pdfTx(sub), 180), 15, 31);
    // miniatura do mapa atual
    try { const img = cv.toDataURL('image/jpeg', 0.85); const ar = cv.height / cv.width; d.addImage(img, 'JPEG', 15, 37, 180, Math.min(95, 180 * ar)); } catch (e) { /* ignora */ }
    let y = 37 + Math.min(95, 180 * cv.height / cv.width) + 8; d.setFontSize(8); d.setTextColor(90, 100, 95); d.text(pdfTx(`Mapa: ${tituloInd(IND[st.ind])}`), 15, y - 3);
    const inds = indsPainel().filter((i) => !setor || i.nivel === 'setor');
    d.setFontSize(9.5); d.setTextColor(13, 43, 62); d.setFont('helvetica', 'bold'); d.text('Indicador', 15, y + 3); d.text(setor ? 'Setor' : 'Município', 150, y + 3, { align: 'right' }); d.text(setor ? 'Município' : 'Estado', 195, y + 3, { align: 'right' }); y += 5; d.setDrawColor(242, 199, 102); d.setLineWidth(0.6); d.line(15, y, 195, y); y += 4; d.setFont('helvetica', 'normal'); d.setTextColor(30, 40, 35);
    for (const i of inds) { if (y > 278) { d.addPage(); y = 18; } if (setor) i._k = chaveSetor(i, PK.K); const v1 = setor ? valSetor(f, i) : valMun(m, i.id); const v2 = setor ? valMun(m, i.id) : wavgMun(MUN, i.id); const l = d.splitTextToSize(pdfTx(`${i.nome}, ${i.ano}`), 112); d.text(l, 15, y); d.text(pdfTx(fmtV(i, v1)), 150, y, { align: 'right' }); d.text(pdfTx(fmtV(i, v2)), 195, y, { align: 'right' }); y += 4.4 * l.length + 1.2; }
    y += 4; if (y > 270) { d.addPage(); y = 18; } d.setFontSize(7.5); d.setTextColor(90, 100, 95);
    const fontes = [...new Set(inds.map((i) => `${i.fonte} (${i.ano})`))].join('; ');
    // fontes e créditos linha a linha (a lista de fontes pode passar de uma página); por último, a referência ABNT
    const linhas = (t) => { for (const l of d.splitTextToSize(t, 180)) { if (y > 288) { d.addPage(); y = 18; } d.text(l, 15, y); y += 3.3; } };
    linhas(pdfTx(`Fontes: ${fontes}. Valores do município: média ponderada dos setores (população, domicílios ou moradores do entorno, conforme o indicador). Distâncias em linha reta. Estimativas próprias rotuladas como tal.`)); y += 2.5;
    linhas(`Realização: Instituto ANAP. Elaboração: Profa. Dra. Sandra Medina Benini e Prof. Dr. Ricardo Miranda dos Santos. Gerado em ${dataBR} em amigosdanatureza.org/atlas-sp/interativo. Licença CC BY 4.0.`); y += 2.5;
    const cit = citaItem(setor ? `Relatório do setor censitário ${f.p.id}` : 'Relatório do município', `${m.n} (SP)`); d.setTextColor(13, 43, 62);
    if (y + 3.3 * window.ABNT.linhasPdf(d, cit, 180, pdfTx) > 291) { d.addPage(); y = 18; } window.ABNT.pdf(d, cit, 15, y, 180, 3.3, pdfTx); A.ultimaCitacao = window.ABNT.texto(cit);
    window.baixarArquivo(d.output('blob'), `relatorio_${setor ? 'setor_' + f.p.id : 'municipio_' + m.c}.pdf`);
  }

  // ---------------------------------------------------------------- Eventos
  let hover = null, popT = null;
  function aba(ind) { $('#lista').hidden = !ind; $('#camadas').hidden = ind; $('#abaInd').setAttribute('aria-selected', ind); $('#abaCam').setAttribute('aria-selected', !ind); $('#abaInd').tabIndex = ind ? 0 : -1; $('#abaCam').tabIndex = ind ? -1 : 0; }
  function ligaEventos() {
    $('#portalGrade').addEventListener('click', (e) => { const b = e.target.closest('.p-card'); if (b) { st.mun = null; PK = null; st.rec = null; st.ind = null; st.view = null; location.hash = 'painel-' + b.dataset.p; } });
    $('[data-abre=tudo]').onclick = () => { location.hash = 'painel-tudo'; };
    document.addEventListener('click', (e) => {
      const pg = e.target.closest('[data-pg]'); if (pg) { e.preventDefault(); const p = pg.dataset.pg; if (p === 'inicio') { location.hash = ''; } else if (p === 'mapa') { if (!st.ind) abrePainel('tudo', true); mostra('mapa'); gravaHash(); } else location.hash = p; fechaMenus(); const hb = $('.hero'); const topo = hb.offsetTop + hb.offsetHeight; if (scrollY > topo) scrollTo({ top: topo }); return; }
      const gr = e.target.closest('[data-grupo]'); if (gr) { const g = gr.parentElement; const ab = !g.classList.contains('aberto'); fechaMenus(); if (ab) { g.classList.add('aberto'); gr.setAttribute('aria-expanded', 'true'); const b1 = $('.nav-sub button', g); if (b1 && e.detail === 0) b1.focus(); } return; }
      if (!e.target.closest('.nav-g')) fechaMenus();
      if (!e.target.closest('.busca-rec')) $('#acLista').hidden = true;
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { fechaMenus(); $('#acLista').hidden = true; if (st.medir) paraMedir(); if (st.ferr) modoFerr(null); } });
    // tema claro/escuro (só na tela; PNG, PDF e impressão saem sempre claros)
    const SOL = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', LUA = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
    const poeTema = (esc) => { const b = $('#btTema'); if (esc) document.documentElement.dataset.tema = 'escuro'; else delete document.documentElement.dataset.tema; b.setAttribute('aria-pressed', esc); $('svg', b).innerHTML = esc ? LUA : SOL; $('span', b).textContent = esc ? 'Escuro' : 'Claro'; b.title = esc ? 'Tema escuro ativo. Clique para voltar ao claro' : 'Tema claro ativo. Clique para mudar para o escuro'; };
    poeTema(document.documentElement.dataset.tema === 'escuro');
    $('#btTema').onclick = () => { const esc = document.documentElement.dataset.tema !== 'escuro'; poeTema(esc); try { localStorage.setItem('atlasSP.tema', esc ? 'escuro' : 'claro'); } catch (e) { } };
    // lista e camadas
    const alterna = (bt, set, k) => { const ab = bt.getAttribute('aria-expanded') !== 'true'; bt.setAttribute('aria-expanded', ab); bt.nextElementSibling.hidden = !ab; if (ab) set.add(k); else set.delete(k); };
    const vaiAba = (e) => { const b = e.target.closest('[data-aba]'); if (!b) return false; aba(b.dataset.aba === 'ind'); return true; };
    $('#lista').addEventListener('click', (e) => { if (vaiAba(e)) return; const g = e.target.closest('.gr-cab'); if (g) { alterna(g, abertosD, g.dataset.gr); return; } const b = e.target.closest('.ind'); if (!b) return; st.ind = b.dataset.id; st.ord = { col: 'v', dir: -1 }; if (!st.cam.tema && !tematicoAtivo()) st.cam.tema = true; atualizaTudo(); if (st.sel) abreFicha(st.sel.f, st.sel.tipo); });
    $('#camadas').addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'tematico') { escolheTematico(t.value); camadaMuda(); return; }
      if (t.name === 'fundo') { mudaFundo(t.value); camadaMuda(); return; }
      const id = t.dataset.cam; if (!id) return; st.cam[id] = t.checked; if (id === 'bHidro' && t.checked) garanteHidro(); camadaMuda(); });
    $('#camadas').addEventListener('input', (e) => { const id = e.target.dataset.opa; if (!id) return; st.opa[id] = e.target.value / 100; e.target.nextElementSibling.textContent = e.target.value + '%'; agenda(true); });
    $('#camadas').addEventListener('click', (e) => { if (vaiAba(e)) return; const g = e.target.closest('.gr-cab'); if (g) { alterna(g, abertosC, g.dataset.grc); return; } if (e.target.id === 'btRestaura') { CAMADAS.forEach((c) => { st.opa[c.id] = c.op; }); if (fundoAtivo()) st.opa.tema = 0.6; montaCamadas(); agenda(true); } });
    $('#chips').addEventListener('click', (e) => { const bt = e.target.closest('[data-chip]'); const k = bt && bt.dataset.chip; if (!k) return; if (k === 'fundo') { mudaFundo('neutro'); camadaMuda(); return; } if (k === 'mun' || k === 'rec') { st.rec = null; $('#fBusca').value = ''; abreMun(null); return; } if (k === 'foco') { st.foco = null; enquadra(alvoBB()); } if (k === 'urb') { st.urb = false; syncControles(); } if (k === 'classe') { st.classe = 'qui'; syncControles(); } if (k.startsWith('cam:')) st.cam[k.slice(4)] = false; atualizaTudo(); syncBarra(); });
    $('#busca').oninput = () => { montaLista(); montaCamadas(); const q = norm($('#busca').value); if (q) { const nD = +($('#lista').dataset.n || 0), nC = contaCamadas(q); if (!$('#lista').hidden && !nD && nC) aba(false); else if ($('#lista').hidden && !nC && nD) aba(true); } };
    $('#abaInd').onclick = () => aba(true); $('#abaCam').onclick = () => aba(false);
    $('.abas').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const ind = $('#lista').hidden; aba(ind); (ind ? $('#abaInd') : $('#abaCam')).focus(); } });
    // filtros
    const seg = (a, b, f) => { $(a).onclick = () => { f(); syncControles(); atualizaTudo(); }; };
    seg('#aTudo', '#aUrb', () => { st.urb = false; }); seg('#aUrb', '#aTudo', () => { st.urb = true; });
    seg('#cQui', '#cIgu', () => { st.classe = 'qui'; }); seg('#cIgu', '#cQui', () => { st.classe = 'igu'; });
    $('#fVisao').onchange = (e) => { st.vis = e.target.value; enquadra(alvoBB()); atualizaTudo(); };
    const fb = $('#fBusca');
    fb.addEventListener('input', acMostra); fb.addEventListener('focus', () => { fb.select(); });
    fb.addEventListener('keydown', (e) => { const box = $('#acLista'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (box.hidden) acMostra(); acSel = Math.max(0, Math.min(acItens.length - 1, acSel + (e.key === 'ArrowDown' ? 1 : -1))); $$('#acLista [role=option]').forEach((d, k) => d.setAttribute('aria-selected', k === acSel)); const el = $('#ac' + acSel); if (el) { el.scrollIntoView({ block: 'nearest' }); fb.setAttribute('aria-activedescendant', 'ac' + acSel); } } else if (e.key === 'Enter') { e.preventDefault(); if (!box.hidden && acItens[acSel]) acEscolhe(acItens[acSel]); } });
    $('#acLista').addEventListener('mousedown', (e) => { const d = e.target.closest('[data-k]'); if (d) { e.preventDefault(); acEscolhe(acItens[+d.dataset.k]); } });
    $('#fLimpa').onclick = () => { fb.value = ''; st.rec = null; st.foco = null; abreMun(null); };
    // downloads
    $('#dPng').onclick = baixaPNG; $('#dPdf').onclick = baixaPDF; $('#dCsv').onclick = csvPainel;
    $('#dLink').onclick = async () => { gravaHash(); try { await navigator.clipboard.writeText(location.href); $('#dLink').textContent = 'Link copiado'; } catch (e) { prompt('Copie o link:', location.href); } setTimeout(() => { $('#dLink').textContent = 'Copiar link'; }, 2500); };
    $('#btCitar').onclick = async () => { const t = $('#citarTx').textContent; try { await navigator.clipboard.writeText(t); $('#citarOk').textContent = 'Citação copiada.'; } catch (e) { const r = document.createRange(); r.selectNodeContents($('#citarTx')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#citarOk').textContent = 'Texto selecionado: use Ctrl+C.'; } };
    // comparativo
    $('#cmp').addEventListener('click', (e) => { const tr = e.target.closest('tr'); if (!tr) return; if (tr.dataset.c) { const m = MUNI[tr.dataset.c]; if (IND[st.ind].nivel === 'setor' && st.mun !== m.c) abreMun(m.c); else { enquadra(m.bb, 0.5); abreFicha(m, 'mun'); agenda(true); } } else if (tr.dataset.di) { const it = itensBusca().find((x) => x.t === 'foco' && x.id === 'di' + tr.dataset.di); if (it) acEscolhe(it); } else if (tr.dataset.rec) { const it = itensBusca().find((x) => x.t === 'rec' && x.id === tr.dataset.rec); if (it) acEscolhe(it); } });
    $('#cmpBox').addEventListener('click', (e) => { if (e.target.id === 'btCmpModo') { st.cmpModo = st.cmpModo === 'dist' ? 'mun' : 'dist'; comparativo(); } if (e.target.id === 'dCsvCmp') csvComparativo(); });
    $('#fichaBt').addEventListener('click', (e) => { if (e.target.id === 'btRel') relatorioPDF(); if (e.target.id === 'btVerSet') abreMun(e.target.dataset.c); });
    // ferramentas (barra redonda abaixo do mapa, como nos outros atlas)
    ligaBarra();
    $('#loc').addEventListener('click', (e) => { const r = $('#cLoc').getBoundingClientRect(); const lv = locView(); const lon = lv.cx + (e.clientX - r.left - 75) / (lv.k * lv.s), lat = lv.cy - (e.clientY - r.top - 52) / lv.s; st.view.cx = lon; st.view.cy = lat; agenda(true); gravaHash(); });
    // mapa: arrastar, roda, toque, clique, teclado
    const ptrs = new Map(); let ini = null, arrastou = false, pinca = null;
    ct.addEventListener('pointerdown', (e) => { ct.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) { ini = [e.clientX, e.clientY, st.view.cx, st.view.cy]; arrastou = false; } else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: st.view.s }; } });
    ct.addEventListener('pointerup', (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinca = null; if (ptrs.size === 0) { ct.classList.remove('arrastando'); if (arrastou) { agenda(true); gravaHash(); } ini = null; } });
    ct.addEventListener('pointercancel', (e) => { ptrs.delete(e.pointerId); ini = null; pinca = null; });
    ct.addEventListener('pointermove', (e) => {
      const r = ct.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinca && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; st.view.s = Math.max(200, Math.min(4e5, pinca.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinca.d)); arrastou = true; agenda(false); return; }
      if (ini && ptrs.size === 1) { const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; if (Math.abs(dx) + Math.abs(dy) > 3) { arrastou = true; ct.classList.add('arrastando'); } if (arrastou) { st.view.cx = ini[2] - dx / (st.view.k * st.view.s); st.view.cy = ini[3] + dy / st.view.s; agenda(false); return; } }
      const [lon, lat] = inv(px, py); coordTxt(lon, lat);
      if (st.medir) { st.medir.cursor = [lon, lat]; textoMedida(); desenhaTopo(); return; } if (st.ferr === 'coord') { info(`${coordHtml(lon, lat)}<div class="peq">Clique para fixar o ponto. Esc encerra.</div>`); return; }
      cancelAnimationFrame(popT); popT = requestAnimationFrame(() => passaMouse(lon, lat, px, py));
    });
    ct.addEventListener('pointerleave', () => { $('#coord').textContent = ''; $('#pop').hidden = true; hover = null; desenhaTopo(); });
    ct.addEventListener('wheel', (e) => { e.preventDefault(); const r = ct.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.3 : 1 / 1.3, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    ct.addEventListener('click', (e) => { if (arrastou) return; const r = ct.getBoundingClientRect(); const [lon, lat] = inv(e.clientX - r.left, e.clientY - r.top); if (st.medir) { st.medir.pts.push([lon, lat]); textoMedida(); desenhaTopo(); return; } if (st.ferr) { cliqueFerr(lon, lat); return; } clicaEm(lon, lat); });
    ct.addEventListener('dblclick', (e) => { if (st.medir) { e.preventDefault(); st.medir.fim = true; st.medir.cursor = null; textoMedida(); st.medir = { ...st.medir, ativo: false }; desenhaTopo(); } else { const r = ct.getBoundingClientRect(); zoom(2, e.clientX - r.left, e.clientY - r.top); } });
    ct.addEventListener('keydown', (e) => {
      const passo = 0.12; const v = st.view; let ok = true;
      if (e.key === 'ArrowLeft') v.cx -= passo * W / (v.k * v.s); else if (e.key === 'ArrowRight') v.cx += passo * W / (v.k * v.s); else if (e.key === 'ArrowUp') v.cy += passo * H / v.s; else if (e.key === 'ArrowDown') v.cy -= passo * H / v.s;
      else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-' || e.key === '_') zoom(1 / 1.4); else if (e.key === '0' || e.key === 'Home') { enquadra(alvoBB()); }
      else if (e.key === 'Enter') { clicaEm(v.cx, v.cy); } else ok = false;
      if (ok) { e.preventDefault(); agenda(true); gravaHash(); }
    });
    addEventListener('resize', () => { if (!$('#corpo').hidden) { ajusta(); agenda(true); } });
  }
  function zoom(f, px, py) { const v = st.view; if (px == null) { px = W / 2; py = H / 2; } const [lon, lat] = inv(px, py); const ns = Math.max(200, Math.min(4e5, v.s * f)); v.s = ns; v.cx = lon - (px - W / 2) / (v.k * v.s); v.cy = lat + (py - H / 2) / v.s; agenda(false); clearTimeout(zoom.t); zoom.t = setTimeout(gravaHash, 300); }
  function coordTxt(lon, lat) { const u = utm(lon, lat); $('#coord').textContent = `${gms(lat, 'N', 'S')} · ${gms(lon, 'L', 'O')} · UTM ${u.zona} ${NF(u.E, 0)} mE ${NF(u.N, 0)} mN`; }
  // pontos de camadas estaduais com ficha (ex.: qualidade da água, CETESB)
  function achaPontoB(lon, lat) {
    const pj = P2(st.view, W, H); const [px, py] = pj(lon, lat); let best = null, bd = 64;
    for (const cm of CAMADAS) { if (!st.cam[cm.id] || !cm.b || !cm.b.ficha) continue; const o = CB[cm.id]; if (!o || !o.feats) continue;
      for (const f of o.feats) { if (!f.pt) continue; const [x, y] = pj(f.pt[0], f.pt[1]); const d = (x - px) ** 2 + (y - py) ** 2; if (d < bd) { bd = d; best = { cm, f }; } } }
    return best;
  }
  const COR_IQA = (v) => v == null ? '#9e9e9e' : v > 79 ? '#2166ac' : v > 51 ? '#1a9641' : v > 36 ? '#f4c20d' : v > 19 ? '#d7301f' : '#4a1486';
  function popPontoB(pb) { const pr = pb.f.pr; if (pb.cm.b.ficha === 'ac') return `<b>${esc(pr.n || 'Área cadastrada')}</b><br><span class="peq">${esc(pr.m || '')}${pr.p ? ' · posto de combustível' : ''}</span><br><span style="color:${pb.f.s.pt}">●</span> ${esc(pr.t)}<br><span class="peq">Clique para ver a ficha da área</span>`;
    if (pb.cm.b.ficha === 'risco') return `<b>Setor de risco ${esc(pr.gr || '').toLowerCase()}</b><br><span class="peq">${esc(pr.m)} · ${esc(pr.l || '')}</span><br><span style="color:${pb.f.s.pt}">●</span> ${esc(pr.t)}${pr.ps != null ? ` · ${pr.ps} pessoas` : ''}<br><span class="peq">Clique para ver a ficha do setor</span>`;
    if (pb.cm.b.ficha === 'esc') return `<b>${esc(pr.n)}</b><br><span class="peq">Escola estadual · ${esc(pr.m)}</span><br><span style="color:${pb.f.s.pt}">●</span> ${esc(pr.et)}: ${pr.v != null ? 'IDEB 2025 <b>' + String(pr.v).replace('.', ',') + '</b>' : 'sem IDEB em 2025'}${pr.v23 != null ? ' (2023: ' + String(pr.v23).replace('.', ',') + ')' : ''}<br><span class="peq">Clique para ver a ficha da escola</span>`;
    if (pb.cm.b.ficha === 'ar') return `<b>Estação ${esc(pr.n)}</b><br><span class="peq">Qualidade do ar (CETESB) · ${esc(pr.m)}</span><br><span style="color:${pb.f.s.pt}">●</span> 2025: ${esc(pr.t)}${pr.o3 != null ? `<br>Ozônio: ${pr.o3} dia(s) acima do padrão em 2025` : ''}<br><span class="peq">Clique para ver a ficha da estação</span>`; return `<b>${esc(pr.r)}</b><br><span class="peq">Ponto ${esc(pr.c)} · ${esc(pr.m)}</span><br>IQA 2024: <b>${pr.q != null ? pr.q + ' (' + esc(pr.t) + ')' : 'sem média anual'}</b><br><span class="peq">Clique para ver a ficha do ponto</span>`; }
  const LINHAS_AC = (pr) => [['Atividade', pr.a], ['Endereço', [pr.e, pr.m].filter(Boolean).join(', ')], ['Situação', pr.t + (pr.d ? ' (desde ' + pr.d + ')' : '')], ['Contaminantes', pr.g], ['Meios impactados', pr.mi], ['Fonte da contaminação', pr.fo], ['Medidas de remediação', pr.re], ['UGRHI', pr.u]].filter((x) => x[1]);
  const FPB = {
    ac: { tit: (pr) => pr.n || 'Área cadastrada', sub: (pr) => 'Cadastro de áreas contaminadas e reabilitadas (CETESB)' + (pr.p ? ' · posto de combustível' : ''), sit: (pr) => pr.t + (pr.d ? ' (desde ' + pr.d + ')' : ''), linhas: (pr) => LINHAS_AC(pr).filter((x) => x[0] !== 'Situação'), fonte: 'Fonte: CETESB / Semil, Cadastro de Áreas Contaminadas e Reabilitadas do Estado de São Paulo (SIGAM), atualização de 09/12/2026.' },
    risco: { tit: (pr) => 'Setor de risco ' + pr.n, sub: (pr) => `Serviço Geológico do Brasil · ${pr.m}${pr.d ? ' · mapeado em ' + pr.d : ''}`, sit: (pr) => `Risco ${String(pr.gr || '').toLowerCase()} · ${pr.t}`, linhas: (pr) => [['Tipologia', pr.tp], ['Local', pr.l], ['Edificações, domicílios e pessoas', [pr.ed, pr.dm, pr.ps].map((x) => x == null ? '—' : x).join(' · ')], ['Vulnerabilidade', pr.gv], ['Descrição', pr.ds], ['Intervenções sugeridas', pr.iv]].filter((x) => x[1]), fonte: 'Fonte: Serviço Geológico do Brasil (SGB), Setorização de Áreas de Risco Geológico (geoservicos.sgb.gov.br, consulta de 09/12/2026). Descrição e intervenções resumidas.' },
    esc: { tit: (pr) => pr.n, sub: (pr) => `Escola estadual · ${pr.m} · código INEP ${pr.id}`, sit: (pr) => pr.v != null ? `IDEB 2025 (${pr.et.toLowerCase()}): ${String(pr.v).replace('.', ',')}` : `${pr.et}: sem IDEB em 2025`, linhas: (pr) => (pr.L || []).map(([k, v]) => ['IDEB ' + k.toLowerCase(), v]), fonte: 'Fonte: INEP, IDEB 2025 por escola (resultados de 2023 e 2025), https://download.inep.gov.br/ideb/resultados/. Localização: Secretaria da Educação do Estado de São Paulo, Endereços de Escolas 2026 (dados.educacao.sp.gov.br). O IDEB vai de 0 a 10 e combina aprovação e notas do Saeb.' },
    cnes: { tit: (pr) => pr.n, sub: (pr) => `${pr.tp} · ${pr.m} · CNES ${pr.id}`, sit: (pr) => pr.t, linhas: (pr) => (pr.L || []).filter((x) => x[0] !== 'Tipo no CNES'), fonte: 'Fonte: Ministério da Saúde, Cadastro Nacional de Estabelecimentos de Saúde (CNES), API de Dados Abertos, https://apidadosabertos.saude.gov.br/cnes/estabelecimentos (consulta de 11/12/2026). Estabelecimentos ativos que atendem pelo SUS; a posição é a informada ao CNES.' },
    ar: { tit: (pr) => 'Estação ' + pr.n, sub: (pr) => `Qualidade do ar (CETESB) · rede ${pr.r} · ${pr.m}`, sit: (pr) => 'Médias anuais de 2025: ' + pr.t.charAt(0).toLowerCase() + pr.t.slice(1), linhas: (pr) => pr.L || [], fonte: 'Fonte: CETESB, Qualidade do Ar no Estado de São Paulo 2025 (Apêndice 4). Médias anuais comparadas aos valores do Decreto Estadual nº 59.113/2013, como faz o relatório: MI2 = padrão vigente desde 2022; MI3 = meta intermediária seguinte; PF = padrão final. "Dados insuficientes" = não atingiu a representatividade anual da CETESB.' },
  };
  function fichaPontoB(pb) {
    const fx = FPB[pb.cm.b.ficha];
    if (fx) { const pr = pb.f.pr; st.pontoSel = pb; $('#pop').hidden = true;
      info(`<div class="fpb" style="max-width:560px"><b style="font-size:14px">${esc(fx.tit(pr))}</b><br><span class="peq">${esc(fx.sub(pr))}</span>
      <div style="margin:6px 0"><b style="background:${pb.f.s.pt};color:${/fee08b|fdae61|a6d96a/.test(pb.f.s.pt) ? '#222' : '#fff'};padding:1px 6px;border-radius:3px">${esc(fx.sit(pr))}</b></div>
      ${fx.linhas(pr).map(([k, v]) => `<div class="peq" style="margin:2px 0"><b>${k}:</b> ${esc(v)}</div>`).join('')}
      <div class="peq" style="margin-top:6px">${esc(fx.fonte)}</div>
      ${pr.cm ? `<button type="button" data-x="mun" data-c="${pr.cm}">Abrir ${esc(pr.m)}</button> ` : ''}<button type="button" data-x="fecha">Fechar</button></div>`); return; }
    const pr = pb.f.pr; const s = pr.s || []; const Wd = 300, Hd = 120, x0 = 26, y0 = 8, y1 = 96;
    const xs = (a) => x0 + (a - 2018) * (Wd - x0 - 10) / 6, ys = (v) => y1 - v * (y1 - y0) / 100;
    let g = '';
    [[79, 100], [51, 79], [36, 51], [19, 36], [0, 19]].forEach(([a, b]) => { g += `<rect x="${x0}" y="${ys(b)}" width="${Wd - x0 - 10}" height="${ys(a) - ys(b)}" fill="${COR_IQA((a + b) / 2)}" opacity=".35"/>`; });
    [0, 19, 36, 51, 79, 100].forEach((v) => { g += `<text x="${x0 - 4}" y="${ys(v) + 3}" font-size="8" text-anchor="end" fill="#cfd8dc">${v}</text>`; });
    for (let a = 2018; a <= 2024; a++) g += `<text x="${xs(a)}" y="${y1 + 12}" font-size="8" text-anchor="middle" fill="#cfd8dc">${a}</text>`;
    if (s.length > 1) g += `<polyline fill="none" stroke="#eceff1" stroke-width="1.4" points="${s.map(([a, v]) => xs(a) + ',' + ys(v)).join(' ')}"/>`;
    s.forEach(([a, v]) => { g += `<circle cx="${xs(a)}" cy="${ys(v)}" r="3.6" fill="${COR_IQA(v)}" stroke="#fff"/><text x="${xs(a)}" y="${ys(v) - 6}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">${v}</text>`; });
    const dif = pr.q != null && pr.m5 != null ? pr.q - pr.m5 : null;
    const tend = dif == null ? '' : `<br>Média 2019–2023: <b>${pr.m5}</b> (${dif > 2 ? 'melhorou' : dif < -2 ? 'piorou' : 'estável'} em 2024, ${dif > 0 ? '+' : ''}${dif})`;
    st.pontoSel = pb; $('#pop').hidden = true; info(`<div class="fpb" style="max-width:560px"><b style="font-size:14px">${esc(pr.r)}</b><br><span class="peq">Ponto CETESB ${esc(pr.c)} · ${esc(pr.m)} · UGRHI ${esc(pr.u)}<br>${esc(pr.tp)} · ${esc(pr.ce)} · ${esc(pr.l)}</span>
      <div style="margin:6px 0 2px">IQA 2024: <b style="background:${COR_IQA(pr.q)};color:#fff;padding:1px 6px;border-radius:3px">${pr.q != null ? pr.q + ' · ' + esc(pr.t) : 'sem média anual (menos de 3 campanhas completas)'}</b>${pr.n ? ` <span class="peq">(${pr.n} campanhas)</span>` : ''}${tend}</div>
      <svg viewBox="0 0 ${Wd} ${Hd}" width="100%" style="max-width:${Wd}px" role="img" aria-label="Evolução do IQA de 2018 a 2024">${g}</svg>
      <div class="peq">Fonte: CETESB, Rede Básica de Monitoramento das Águas Interiores. 2018–2023: médias anuais oficiais (Relatório 2023, Apêndice M); 2024: calculado pelo Instituto ANAP a partir dos resultados analíticos da CETESB, com o método do IQA-CETESB.</div>
      ${pr.cm ? `<button type="button" data-x="mun" data-c="${pr.cm}">Abrir ${esc(pr.m)}</button> ` : ''}<button type="button" data-x="fecha">Fechar</button></div>`);
  }
  function passaMouse(lon, lat, px, py) {
    const i = IND[st.ind]; let f = null, t = '';
    { const pb = achaPontoB(lon, lat); if (pb) { hover = null; const pop = $('#pop'); pop.innerHTML = popPontoB(pb); pop.hidden = false; const pw = pop.offsetWidth, ph = pop.offsetHeight; pop.style.left = Math.min(W - pw - 6, px + 14) + 'px'; pop.style.top = Math.max(4, py - ph - 10) + 'px'; desenhaTopo(); return; } }
    if (nivelSetor()) { f = achaSetor(lon, lat); if (f) { const v = valSetor(f, i); t = `<b>${esc(f.p.b || 'Setor ' + f.p.id)}</b><br><span class="peq">Setor ${esc(f.p.id)} · ${f.p.s === 'U' ? 'urbano' : 'rural'}</span><br>${esc(i.nome)}: <b>${fmtV(i, v)}</b>`; } }
    if (!f) { const m = achaMun(lon, lat); if (m && (!st.mun || st.vis === 'estado' || m.c === st.mun)) { f = m; t = `<b>${esc(m.n)}</b>${i.nivel === 'setor' && st.mun === m.c && nivelSetor() ? '' : `<br>${esc(i.nome)}: <b>${fmtV(i, valMun(m, i.id))}</b>`}`; } }
    hover = f; const pop = $('#pop');
    if (f) { pop.innerHTML = t; pop.hidden = false; const pw = pop.offsetWidth, ph = pop.offsetHeight; pop.style.left = Math.min(W - pw - 6, px + 14) + 'px'; pop.style.top = Math.max(4, py - ph - 10) + 'px'; } else pop.hidden = true;
    desenhaTopo();
  }
  function clicaEm(lon, lat) {
    { const pb = achaPontoB(lon, lat); if (pb) { fichaPontoB(pb); return; } }
    if (nivelSetor() || (st.mun && PK)) { const f = achaSetor(lon, lat); if (f) { abreFicha(f, 'setor'); return; } }
    const m = achaMun(lon, lat); if (!m) return;
    if (st.mun && m.c !== st.mun && st.vis !== 'estado') return;
    abreFicha(m, 'mun');
    if (!st.mun && IND[st.ind].nivel === 'setor' && clicaEm.duplo === m.c) { abreMun(m.c); }
    clicaEm.duplo = m.c; clearTimeout(clicaEm.t); clicaEm.t = setTimeout(() => { clicaEm.duplo = null; }, 4000);
  }
  // medição
  function alternaMedir(tipo) { if (st.medir && st.medir.tipo === tipo) return paraMedir(); if (st.ferr) modoFerr(null); st.medir = { tipo, pts: [], cursor: null }; $('#mDist').setAttribute('aria-pressed', tipo === 'dist'); $('#mArea').setAttribute('aria-pressed', tipo === 'area'); ct.classList.add('medindo'); textoMedida(); }
  function paraMedir() { st.medir = null; $('#mDist').setAttribute('aria-pressed', 'false'); $('#mArea').setAttribute('aria-pressed', 'false'); ct.classList.remove('medindo'); $('#medida').hidden = true; desenhaTopo(); }
  function textoMedida() {
    const m = st.medir; const box = $('#medida'); if (!m) return; box.hidden = false; const pts = m.pts.concat(m.cursor ? [m.cursor] : []);
    let t; if (m.tipo === 'dist') { let d = 0; for (let k = 1; k < pts.length; k++) d += hav(pts[k - 1], pts[k]); t = `<b>Distância:</b> ${d < 1 ? NF(d * 1000, 0) + ' m' : NF(d, 2) + ' km'}`; }
    else { const a = areaEsf(pts); let per = 0; for (let k = 0; k < pts.length && pts.length > 1; k++) per += hav(pts[k], pts[(k + 1) % pts.length]); t = `<b>Área:</b> ${a < 1 ? NF(a * 100, 2) + ' ha' : NF(a, 2) + ' km²'} · perímetro ${NF(per, 2)} km`; }
    box.innerHTML = `${t}<div class="peq">${m.pts.length ? 'Clique para acrescentar pontos; duplo clique termina.' : 'Clique no mapa para começar.'} Cálculo geodésico (esfera de raio médio). <button type="button" class="btn" style="padding:1px 6px;font-size:11px" onclick="this.closest('.medida').hidden=true">Fechar</button></div>`;
  }
  // ---------------------------------------------------------------- Barra de ferramentas (abaixo do mapa)
  function info(h) { if (!h || !String(h).includes('class="fpb"')) st.pontoSel = null; const b = $('#medida'); b.innerHTML = h || ''; b.hidden = !h; }
  function coordHtml(lon, lat) { const u = utm(lon, lat); return `<b>${gms(lat, 'N', 'S')} · ${gms(lon, 'L', 'O')}</b><br>${NF(lat, 5)}, ${NF(lon, 5)} (graus decimais)<br>UTM ${u.zona} · E ${NF(u.E, 0)} m · N ${NF(u.N, 0)} m · SIRGAS 2000`; }
  const flash = (el) => { if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('mt-flash'); void el.offsetWidth; el.classList.add('mt-flash'); };
  function modoFerr(m) {
    if (m && st.medir) paraMedir();
    st.ferr = m && st.ferr !== m ? m : null;
    $('#tCoord').setAttribute('aria-pressed', st.ferr === 'coord'); $('#tPin').setAttribute('aria-pressed', st.ferr === 'pin');
    ct.classList.toggle('medindo', !!st.ferr);
    if (st.ferr === 'coord') info('Passe o mouse ou clique no mapa para ler as coordenadas (GMS, graus decimais e UTM).');
    else if (st.ferr === 'pin') info('Clique no mapa para marcar pontos.' + (st.pins.length ? ' <button type="button" data-x="p">Apagar marcadores</button>' : ''));
    else info('');
  }
  function cliqueFerr(lon, lat) {
    if (st.ferr === 'coord') info(`<b>Ponto clicado</b><br>${coordHtml(lon, lat)}`);
    else if (st.ferr === 'pin') { st.pins.push([lon, lat]); desenhaTopo(); info(`<b>Ponto ${st.pins.length}</b><br>${coordHtml(lon, lat)} <button type="button" data-x="p">Apagar marcadores</button>`); }
  }
  const gradeId = () => (st.mun && PK && PK.cod === st.mun && PK.vet && PK.vet.utm ? 'bUtm' : 'bGrade');
  function syncBarra() {
    $('#tGrade').setAttribute('aria-pressed', !!(st.cam.bGrade || st.cam.bUtm));
    $('#tRel').setAttribute('aria-pressed', !!(CAM.bRel && st.cam.bRel));
    $('#tLeg').setAttribute('aria-pressed', $('#legp').hidden);
    $('#zTela').setAttribute('aria-pressed', !!(document.fullscreenElement || $('#mapaBox').classList.contains('mt-fs')));
  }
  function camadaMuda() { montaCamadas(); montaChips(); gravaHash(); agenda(true); syncBarra(); }
  function telaCheia() {
    const box = $('#mapaBox');
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (box.classList.contains('mt-fs')) { box.classList.remove('mt-fs'); ajusta(); agenda(true); syncBarra(); return; }
    if (box.requestFullscreen) box.requestFullscreen().catch(() => { box.classList.add('mt-fs'); ajusta(); agenda(true); syncBarra(); });
    else { box.classList.add('mt-fs'); ajusta(); agenda(true); syncBarra(); }
  }
  function ligaBarra() {
    $('#mtBar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-t]'); if (!b) return; const t = b.dataset.t;
      if (t === 'plus') zoom(1.6); else if (t === 'minus') zoom(1 / 1.6);
      else if (t === 'layers') { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('#mapaBox').classList.remove('mt-fs'); $('#abaCam').click(); flash($('.lista')); }
      else if (t === 'list') { $('#legp').hidden = !$('#legp').hidden; syncBarra(); }
      else if (t === 'grid') { const id = gradeId(); const on = !(st.cam.bGrade || st.cam.bUtm); st.cam.bGrade = false; st.cam.bUtm = false; st.cam[id] = on; info(on ? (id === 'bUtm' ? 'Grade UTM (quilômetros) ligada.' : 'Grade de coordenadas geográficas ligada.') : ''); camadaMuda(); }
      else if (t === 'search') { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('#mapaBox').classList.remove('mt-fs'); const q = $('#fBusca'); q.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => { q.focus(); q.select(); }, 300); flash(q); }
      else if (t === 'ruler') alternaMedir('dist'); else if (t === 'area') alternaMedir('area');
      else if (t === 'cross') modoFerr('coord'); else if (t === 'pin') modoFerr('pin');
      else if (t === 'mount') {
        if (!CAM.bRel) { $('#abaCam').click(); flash($('.lista')); info('Escolha a imagem de fundo na aba <b>Camadas</b>, à esquerda.'); return; }
        st.cam.bRel = !st.cam.bRel; if (st.cam.bRel && st.opa.bRel == null) st.opa.bRel = 0.5;
        info(st.cam.bRel ? `Imagem de fundo: <b>${esc(CAM.bRel.nome)}</b> (${esc(fonteCurta(CAM.bRel))}). Outras imagens (vegetação, temperatura, solos, inundação) na aba Camadas.` : 'Relevo sombreado desligado.');
        camadaMuda();
      }
      else if (t === 'globe') {
        if (st.mun) { const b0 = MUNI[st.mun].bb, cc = centroBB(b0), dx = Math.max(b0[2] - b0[0], 0.25) * 3, dy = Math.max(b0[3] - b0[1], 0.25) * 3; enquadra([cc[0] - dx, cc[1] - dy, cc[0] + dx, cc[1] + dy], 1); }
        else enquadra(BB_SP, 0.62);
        agenda(true); gravaHash();
      }
      else if (t === 'home') { enquadra(alvoBB()); agenda(true); gravaHash(); }
      else if (t === 'fs') telaCheia();
    });
    $('#medida').addEventListener('click', (e) => { const dx = e.target.dataset.x; if (dx === 'fecha') { st.pontoSel = null; info(''); return; } if (dx === 'mun') { info(''); abreMun(e.target.dataset.c); return; } if (dx === 'p') { st.pins = []; desenhaTopo(); info(st.ferr === 'pin' ? 'Marcadores apagados. Clique no mapa para marcar outro ponto.' : 'Marcadores apagados.'); } });
    document.addEventListener('fullscreenchange', () => { syncBarra(); setTimeout(() => { ajusta(); agenda(true); }, 60); });
  }
  // rede hídrica estadual (carga sob demanda)
  let HID = null, hidCarregando = false;
  async function garanteHidro() { if (HID || hidCarregando) return; hidCarregando = true; aviso('Carregando a rede hídrica do estado (IBGE, BC250)…'); const g = await jget(HIDRO_SP); hidCarregando = false; if (!g) return; const pri = new Path2D(), sec = new Path2D(); for (const f of g.features) caminhoLin(linhas(f.geometry), O[0], O[1], f.properties.r ? pri : sec); HID = { pri, sec }; agenda(true); }

  A.debug = { st, render: () => desenhaCompleto(), compoeA4, abreMun, get PK() { return PK; } };
  inicia().catch((e) => { console.error(e); $('#tNome').textContent = 'Erro ao iniciar o atlas: ' + e.message; });
})();
