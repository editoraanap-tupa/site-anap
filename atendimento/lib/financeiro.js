// Financeiro (lançamentos, notas, extratos) e Contabilidade (acesso só de consulta do escritório contábil).
// Nada daqui fica no repositório: os dados e arquivos ficam só no banco, atrás do login.
import crypto from "node:crypto";
import express from "express";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { q, one, lerConfig, gravarConfig } from "./db.js";
import { gerarHash } from "./auth.js";
import { enviarEmail, emailConfigurado } from "./email.js";
import { recibosDoPeriodo, pdfRecibo, planilhaRecibos, TABELA_RECIBOS, CONFIG_RECIBO, criarRecibo, cfgRecibo, definirCarregadorAssinatura } from "./recibos.js";

// ---------- tabelas ----------
export const TABELAS_FIN = [
  `CREATE TABLE IF NOT EXISTS fin_lancamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    tipo ENUM('saida','entrada') NOT NULL DEFAULT 'saida',
    documento_tipo VARCHAR(40) NOT NULL DEFAULT '',
    documento_numero VARCHAR(60) NOT NULL DEFAULT '',
    descricao VARCHAR(400) NOT NULL,
    categoria VARCHAR(80) NOT NULL DEFAULT '',
    forma VARCHAR(20) NOT NULL DEFAULT 'pix',
    forma_detalhe VARCHAR(150) NOT NULL DEFAULT '',
    pagamento_total DECIMAL(12,2) NULL,
    valor DECIMAL(12,2) NOT NULL,
    situacao ENUM('pago','a_pagar') NOT NULL DEFAULT 'pago',
    caixa_entrada DECIMAL(12,2) NULL,
    caixa_saida DECIMAL(12,2) NULL,
    observacao VARCHAR(1000) NOT NULL DEFAULT '',
    alterado_apos_envio TINYINT(1) NOT NULL DEFAULT 0,
    usuario_id INT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX (data)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS fin_arquivos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lancamento_id INT NULL,
    extrato_conta VARCHAR(80) NULL,
    extrato_mes CHAR(7) NULL,
    nome VARCHAR(200) NOT NULL,
    mime VARCHAR(100) NOT NULL,
    tamanho INT NOT NULL,
    sha256 CHAR(64) NOT NULL,
    cifrado TINYINT(1) NOT NULL DEFAULT 0,
    conteudo LONGBLOB NOT NULL,
    usuario_id INT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (lancamento_id), INDEX (extrato_mes)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS fin_auditoria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NULL,
    usuario VARCHAR(190) NULL,
    acao VARCHAR(40) NOT NULL,
    alvo VARCHAR(300) NOT NULL DEFAULT '',
    ip VARCHAR(60) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (criado_em)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS fin_imagens (
    chave VARCHAR(40) PRIMARY KEY,
    mime VARCHAR(40) NOT NULL,
    cifrado TINYINT(1) NOT NULL DEFAULT 0,
    conteudo MEDIUMBLOB NOT NULL,
    usuario_id INT NULL,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS fin_meses (
    mes CHAR(7) PRIMARY KEY,
    enviado_em DATETIME NULL,
    enviado_para VARCHAR(300) NULL,
    envio_erro VARCHAR(300) NULL,
    conferido_em DATETIME NULL,
    conferido_por VARCHAR(120) NULL,
    obs_contab TEXT NULL,
    obs_em DATETIME NULL
  ) CHARACTER SET utf8mb4`,
];

export const CONFIG_FIN = {
  fin_email_contab: "escritoriouniconttupa@hotmail.com",
  fin_nome_contab: "UniCont Serviços Contábeis",
  fin_cnpj_contab: "11.267.688/0001-97",
  fin_razao_contab: "M A Carvalho Banhos ME",
  fin_end_contab: "Rua Nhambiquaras, nº 115, Centro, Tupã/SP",
  fin_tel_contab: "(14) 99721-3505",
  fin_copia: "editoraanap@gmail.com",
  fin_dia_envio: "10",
  fin_envio_auto: "0",
  fin_contas: "Caixa – Conta corrente\nCaixa – Poupança ANAP\nCaixa – Poupança Projeto",
  fin_cartoes: "Cartão Sandra",
  fin_categorias: [
    "Escritório de contabilidade", "Impostos e taxas", "Internet e telefone", "Sites, sistemas e assinaturas",
    "DOI e indexação (CrossRef)", "Ajuda de custo", "Prestação de serviços", "Material de escritório",
    "Material de limpeza", "Alimentação e copa", "Manutenção e obras", "Eventos", "Transporte", "Tarifas bancárias", "Outros",
  ].join("\n"),
};

export async function migrarFin() {
  for (const sql of [...TABELAS_FIN, TABELA_RECIBOS]) await q(sql);
  const p = await one("SHOW COLUMNS FROM usuarios LIKE 'papel'");
  if (p && !String(p.Type).includes("contabilidade")) {
    await q("ALTER TABLE usuarios MODIFY papel ENUM('admin','atendente','contabilidade') NOT NULL DEFAULT 'atendente'");
  }
  if (!(await one("SELECT 1 FROM config WHERE chave = 'rec_cargo_padrao_feito'"))) {
    await q("INSERT IGNORE INTO config (chave, valor) VALUES ('rec_cargo', 'Presidente')");
    await q("UPDATE config SET valor = 'Presidente' WHERE chave = 'rec_cargo' AND valor = ''");
    await q("INSERT IGNORE INTO config (chave, valor) VALUES ('rec_cargo_padrao_feito', '1')");
  }
  for (const [k, v] of Object.entries({ ...CONFIG_FIN, ...CONFIG_RECIBO })) await q("INSERT IGNORE INTO config (chave, valor) VALUES (?, ?)", [k, v]);
}

// ---------- arquivos cifrados (AES-256-GCM; chave de 32 bytes em FIN_CHAVE, base64 ou hex) ----------
function chave() {
  const k = String(process.env.FIN_CHAVE || "").trim();
  if (!k) return null;
  const b = /^[0-9a-f]{64}$/i.test(k) ? Buffer.from(k, "hex") : Buffer.from(k, "base64");
  return b.length === 32 ? b : null;
}
export const cifraConfigurada = () => !!chave();
function cifrar(buf) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", chave(), iv);
  const corpo = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), corpo]);
}
function decifrar(buf) {
  const d = crypto.createDecipheriv("aes-256-gcm", chave(), buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
}
async function lerConteudo(id) {
  const a = await one("SELECT nome, mime, cifrado, conteudo FROM fin_arquivos WHERE id = ?", [id]);
  if (!a) return null;
  if (a.cifrado) {
    if (!chave()) throw new Error("FIN_CHAVE ausente: não dá para abrir os arquivos cifrados.");
    a.conteudo = decifrar(a.conteudo);
  }
  return a;
}
// Confere o conteúdo, não só o nome: PDF, JPG ou PNG.
function tipoReal(buf) {
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  return null;
}
export async function auditar(req, acao, alvo) {
  try {
    await q("INSERT INTO fin_auditoria (usuario_id, usuario, acao, alvo, ip) VALUES (?,?,?,?,?)", [req?.usuario?.id || null, req?.usuario?.email || "sistema", acao, String(alvo || "").slice(0, 300), req?.ip || null]);
  } catch (e) { console.error("Auditoria:", e.message); }
}

async function lerImagem(ch) {
  const a = await one("SELECT mime, cifrado, conteudo FROM fin_imagens WHERE chave = ?", [ch]);
  if (!a) return null;
  if (a.cifrado) { if (!chave()) return null; a.conteudo = decifrar(a.conteudo); }
  return a;
}
definirCarregadorAssinatura(async () => (await lerImagem("assinatura"))?.conteudo || null);

// ---------- regras ----------
export const DOCUMENTOS = ["Nota fiscal", "Cupom fiscal", "Boleto", "Fatura", "Recibo", "Ajuda de custo", "Comprovante bancário (sem nota)", "Guia de imposto", "Outro"];
export const FORMAS_SAIDA = { pix: "PIX", dinheiro: "Dinheiro do caixa", cartao: "Cartão de crédito", boleto: "Boleto pago no banco", cheque: "Cheque", transferencia: "Transferência / débito em conta" };
export const FORMAS_ENTRADA = { saque: "Saque para o caixa", recebimento: "Recebimento (doação, inscrição, venda)", outra: "Outra entrada" };
const PELO_BANCO = new Set(["pix", "boleto", "cheque", "transferencia"]);

const brl = (v) => "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const nomeMes = (m) => `${MESES[Number(m.slice(5, 7)) - 1]} de ${m.slice(0, 4)}`;
const mesValido = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || ""));
const txt = (v, max) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, max);
const assync = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const listaCfg = (t) => String(t || "").split(/\n+/).map((s) => s.trim()).filter(Boolean);

// Como o lançamento entra na movimentação de caixa (mesmo jeito da planilha da ANAP):
// pago pelo banco (PIX, boleto, cheque, transferência) = entra e sai o mesmo valor; caixa e cartão = só saída; entradas = só entrada.
// caixa_entrada/caixa_saida: valores exatos trazidos da planilha antiga, quando ela fugia dessa regra.
export function movimento(l) {
  if (l.caixa_entrada != null || l.caixa_saida != null) return { entrada: Number(l.caixa_entrada || 0), saida: Number(l.caixa_saida || 0) };
  const v = Number(l.valor);
  if (l.tipo === "entrada") return { entrada: v, saida: 0 };
  if (PELO_BANCO.has(l.forma)) return { entrada: v, saida: v };
  return { entrada: 0, saida: v };
}

export function textoPagamento(l) {
  const v = brl(l.pagamento_total || l.valor);
  const parte = l.pagamento_total ? " (PARTE)" : "";
  switch (l.forma) {
    case "pix": return `${l.pagamento_total ? "Parte do " : ""}Pago com PIX = ${v}`;
    case "boleto": return `Pago boleto = ${v}${parte}`;
    case "cheque": return `Cheque${l.forma_detalhe ? " nº " + l.forma_detalhe.replace(/^n[ºo°.]*\s*/i, "") : ""} = ${v}${parte}`;
    case "transferencia": return `Transferência/débito = ${v}${parte}`;
    case "cartao": return l.forma_detalhe || "Cartão de crédito";
    case "dinheiro": return "Dinheiro do caixa";
    case "saque": return `Saque Caixa = ${v}`;
    case "recebimento": return `Recebimento = ${v}${l.forma_detalhe ? " – " + l.forma_detalhe : ""}`;
    default: return l.forma_detalhe || "Outra entrada";
  }
}
const textoDocumento = (l) => [l.documento_tipo, l.documento_numero].filter(Boolean).join(" ").trim();

// Saldo do caixa no início do ano: valor informado ("sobra do caixa do ano anterior") ou calculado pelo ano anterior.
async function saldoInicialAno(ano, prof = 0) {
  const cfg = await one("SELECT valor FROM config WHERE chave = ?", [`fin_saldo_inicial_${ano}`]);
  if (cfg && cfg.valor !== "") return Number(cfg.valor);
  if (prof > 5) return 0;
  const ant = await one("SELECT COUNT(*) AS n FROM fin_lancamentos WHERE YEAR(data) = ?", [ano - 1]);
  if (!Number(ant.n)) return 0;
  return (await saldoInicialAno(ano - 1, prof + 1)) + (await somaMov(`${ano - 1}-01-01`, `${ano}-01-01`));
}
async function somaMov(de, ate) {
  const ls = await q("SELECT tipo, forma, valor, caixa_entrada, caixa_saida FROM fin_lancamentos WHERE situacao = 'pago' AND data >= ? AND data < ?", [de, ate]);
  return ls.reduce((s, l) => { const m = movimento(l); return s + m.entrada - m.saida; }, 0);
}
function fimDoPeriodo(mes) {
  const [a, m] = mes.split("-").map(Number);
  return m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, "0")}-01`;
}
// periodo: "2026-03" (mês) ou "2026" (ano)
async function dadosPeriodo(periodo) {
  const ano = Number(periodo.slice(0, 4));
  const de = periodo.length === 4 ? `${ano}-01-01` : `${periodo}-01`;
  const ate = periodo.length === 4 ? `${ano + 1}-01-01` : fimDoPeriodo(periodo);
  const saldoAnterior = (await saldoInicialAno(ano)) + (await somaMov(`${ano}-01-01`, de));
  const ls = await q(
    `SELECT l.*, (SELECT COUNT(*) FROM fin_arquivos a WHERE a.lancamento_id = l.id) AS n_arquivos
       FROM fin_lancamentos l WHERE l.situacao = 'pago' AND l.data >= ? AND l.data < ? ORDER BY l.data, l.id`, [de, ate]);
  const aPagar = (await q(
    `SELECT l.*, (SELECT COUNT(*) FROM fin_arquivos a WHERE a.lancamento_id = l.id) AS n_arquivos FROM fin_lancamentos l
      WHERE l.situacao = 'a_pagar' AND ((l.data >= ? AND l.data < ?) OR l.data < CURDATE()) ORDER BY l.data, l.id`, [de, ate]))
    .map((l) => ({ ...l, valor: Number(l.valor), n_arquivos: Number(l.n_arquivos), vencida: l.data < hojeSP(), pagamento: textoPagamento(l), documento: textoDocumento(l) }));
  let saldo = saldoAnterior, ent = 0, sai = 0, despesas = 0;
  const itens = ls.map((l) => {
    const m = movimento(l);
    saldo += m.entrada - m.saida; ent += m.entrada; sai += m.saida;
    if (l.tipo === "saida") despesas += Number(l.valor);
    return { ...l, valor: Number(l.valor), pagamento_total: l.pagamento_total == null ? null : Number(l.pagamento_total), n_arquivos: Number(l.n_arquivos), ...m, saldo, pagamento: textoPagamento(l), documento: textoDocumento(l) };
  });
  const arquivos = await q(
    `SELECT a.id, a.lancamento_id, a.nome, a.mime, a.tamanho FROM fin_arquivos a JOIN fin_lancamentos l ON l.id = a.lancamento_id
      WHERE l.situacao = 'pago' AND l.data >= ? AND l.data < ? ORDER BY a.id`, [de, ate]);
  const extratos = await q(
    `SELECT id, extrato_conta AS conta, extrato_mes AS mes, nome, mime, tamanho, criado_em FROM fin_arquivos
      WHERE extrato_mes IS NOT NULL AND ${periodo.length === 4 ? "extrato_mes LIKE ?" : "extrato_mes = ?"} ORDER BY extrato_mes, extrato_conta, id`,
    [periodo.length === 4 ? `${periodo}-%` : periodo]);
  const recibos = await recibosDoPeriodo(periodo);
  return { periodo, saldoAnterior, saldoFinal: saldo, totalEntradas: ent, totalSaidas: sai, totalDespesas: despesas, itens, aPagar, arquivos, extratos, recibos };
}

// ---------- planilha (mesmo formato da "Movimentação de caixa" da ANAP) ----------
const MOEDA = '_-"R$" * #,##0.00_-;-"R$" * #,##0.00_-;_-"R$" * "-"??_-;_-@_-';
async function gerarPlanilha(d) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Painel ANAP";
  const ws = wb.addWorksheet("Movimentação", { views: [{ state: "frozen", ySplit: 3 }] });
  [13.7, 18.4, 62.3, 36.3, 14.3, 13.7, 14.4, 11, 26, 40].forEach((w, i) => (ws.getColumn(i + 1).width = w));
  const ano = d.periodo.slice(0, 4);
  ws.getCell("A1").value = d.periodo.length === 4 ? `MOVIMENTAÇÃO DE CAIXA DA ANAP - ${ano}` : `MOVIMENTAÇÃO DE CAIXA DA ANAP - ${nomeMes(d.periodo).toUpperCase()}`;
  ws.getCell("A1").font = { bold: true, size: 14 };
  const cab = ws.getRow(3);
  cab.values = ["Data", "Documento", "Descrição / fornecedor", "Pagamento", "Entrada", "Saída", "Saldo", "Enviado", "Categoria", "Comprovantes no malote"];
  cab.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cab.eachCell((c) => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17603F" } }; c.alignment = { vertical: "middle" }; });
  const r4 = ws.getRow(4);
  const inicioAno = d.periodo.length === 4 || d.periodo.endsWith("-01");
  r4.getCell(4).value = inicioAno ? `Sobra do Caixa de ${Number(ano) - 1}` : "Saldo anterior do caixa";
  r4.getCell(5).value = d.saldoAnterior; r4.getCell(7).value = d.saldoAnterior;
  r4.font = { italic: true };
  const nomes = nomesNoMalote(d);
  let r = 5;
  for (const l of d.itens) {
    const row = ws.getRow(r);
    row.getCell(1).value = new Date(l.data + "T12:00:00Z");
    const doc = l.documento_tipo === "Nota fiscal" && /^\d+$/.test(l.documento_numero) ? Number(l.documento_numero) : textoDocumento(l);
    row.getCell(2).value = doc || null;
    row.getCell(3).value = l.descricao + (l.observacao ? ` (${l.observacao})` : "");
    row.getCell(4).value = textoPagamento(l);
    row.getCell(5).value = l.entrada || null;
    row.getCell(6).value = l.saida || null;
    row.getCell(7).value = { formula: `SUM(G${r - 1}+E${r}-F${r})`, result: l.saldo };
    row.getCell(8).value = d.enviados?.has(l.data.slice(0, 7)) ? "Enviado" : null;
    row.getCell(9).value = l.categoria || null;
    row.getCell(10).value = (nomes.porLanc[l.id] || []).join(", ") || "SEM COMPROVANTE";
    if (!nomes.porLanc[l.id]) row.getCell(10).font = { color: { argb: "FFB53A22" } };
    r++;
  }
  const tot = ws.getRow(r + 1);
  tot.getCell(4).value = "Totais do período";
  tot.getCell(5).value = { formula: `SUM(E5:E${r - 1})`, result: d.totalEntradas };
  tot.getCell(6).value = { formula: `SUM(F5:F${r - 1})`, result: d.totalSaidas };
  tot.getCell(7).value = { formula: `G${Math.max(4, r - 1)}`, result: d.saldoFinal };
  tot.font = { bold: true };
  ws.getColumn(1).numFmt = "dd/mm/yyyy";
  [5, 6, 7].forEach((c) => (ws.getColumn(c).numFmt = MOEDA));
  ws.getColumn(3).alignment = { wrapText: true, vertical: "top" };
  ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 };

  const rs = wb.addWorksheet("Resumo");
  rs.getColumn(1).width = 46; rs.getColumn(2).width = 16; rs.getColumn(3).width = 12;
  rs.addRow([ws.getCell("A1").value.replace("MOVIMENTAÇÃO DE CAIXA", "RESUMO")]).font = { bold: true, size: 13 };
  rs.addRow([]);
  rs.addRow(["Saldo anterior do caixa", d.saldoAnterior]);
  rs.addRow(["Entradas no caixa", d.totalEntradas]);
  rs.addRow(["Saídas do caixa", d.totalSaidas]);
  rs.addRow(["Saldo final do caixa", d.saldoFinal]).font = { bold: true };
  rs.addRow(["Total de despesas lançadas (todas as formas)", d.totalDespesas]).font = { bold: true };
  const bloco = (titulo, chave, rot) => {
    rs.addRow([]); rs.addRow([titulo, "Valor", "Qtde"]).font = { bold: true };
    const g = {};
    d.itens.filter((l) => l.tipo === "saida").forEach((l) => { const k = chave(l) || "(sem categoria)"; g[k] = g[k] || [0, 0]; g[k][0] += l.valor; g[k][1]++; });
    Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).forEach(([k, v]) => rs.addRow([rot ? rot(k) : k, v[0], v[1]]));
  };
  bloco("Despesas por categoria", (l) => l.categoria);
  bloco("Despesas por forma de pagamento", (l) => l.forma, (k) => FORMAS_SAIDA[k] || k);
  bloco("Despesas por tipo de documento", (l) => l.documento_tipo || "(sem documento)");
  const sem = d.itens.filter((l) => !nomes.porLanc[l.id] && l.tipo === "saida");
  rs.addRow([]); rs.addRow([`Lançamentos sem comprovante anexado: ${sem.length}`]).font = { bold: true, color: { argb: sem.length ? "FFB53A22" : "FF17603F" } };
  sem.forEach((l) => rs.addRow([`${l.data.split("-").reverse().join("/")} – ${l.descricao}`, l.valor]));
  rs.addRow([]); rs.addRow([`Extratos bancários no malote: ${d.extratos.length}`]).font = { bold: true };
  d.extratos.forEach((x) => rs.addRow([`${x.conta} – ${nomeMes(x.mes)} (${x.nome})`]));
  rs.addRow([]); rs.addRow([`Recibos emitidos pela ANAP no período: ${d.recibos.length}`]).font = { bold: true };
  rs.getColumn(2).numFmt = MOEDA;
  if (d.recibos.length) planilhaRecibos(wb, d.recibos, MOEDA);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

const limpo = (s, n = 60) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w.-]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "").slice(0, n);
function nomesNoMalote(d) {
  const porLanc = {}, nomeArq = {}, usados = new Set();
  const unico = (n) => { let x = n, i = 2; while (usados.has(x)) x = n.replace(/(\.[^.]*)?$/, `_${i++}$1`); usados.add(x); return x; };
  const lanc = Object.fromEntries(d.itens.map((l) => [l.id, l]));
  for (const a of d.arquivos) {
    const l = lanc[a.lancamento_id]; if (!l) continue;
    const ext = (a.nome.match(/\.[a-z0-9]{2,5}$/i) || [""])[0].toLowerCase();
    const n = unico(`Notas/${l.data}_${limpo(l.descricao, 40)}${l.documento_numero ? "_" + limpo(l.documento_numero, 20) : ""}${ext}`);
    nomeArq[a.id] = n; (porLanc[l.id] = porLanc[l.id] || []).push(n.replace(/^Notas\//, ""));
  }
  for (const x of d.extratos) {
    const ext = (x.nome.match(/\.[a-z0-9]{2,5}$/i) || [""])[0].toLowerCase();
    nomeArq[x.id] = unico(`Extratos/${x.mes}_${limpo(x.conta, 50)}${ext}`);
  }
  return { porLanc, nomeArq };
}

async function gerarMalote(d) {
  const zip = new JSZip();
  const nomeBase = `ANAP_movimentacao_caixa_${d.periodo}`;
  zip.file(`${nomeBase}.xlsx`, await gerarPlanilha(d));
  const { nomeArq } = nomesNoMalote(d);
  const ids = [...d.arquivos.map((a) => a.id), ...d.extratos.map((x) => x.id)];
  for (const id of ids) {
    const a = await lerConteudo(id);
    if (a && nomeArq[id]) zip.file(nomeArq[id], a.conteudo);
  }
  for (const rc of d.recibos) zip.file(`Recibos/Recibo_${rc.numero}_${limpo(rc.nome, 40)}.pdf`, await pdfRecibo(rc));
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

async function marcarEnviados(d) {
  d.enviados = new Set((await q("SELECT mes FROM fin_meses WHERE enviado_em IS NOT NULL")).map((x) => x.mes));
  return d;
}

// ---------- envio à contabilidade ----------
export async function enviarMalote(mes, usuario) {
  const cfg = await lerConfig();
  const para = String(cfg.fin_email_contab || "").trim();
  if (!para) return { ok: false, erro: "Informe o e-mail da contabilidade nas configurações do Financeiro." };
  if (!emailConfigurado()) return { ok: false, erro: "O envio de e-mails ainda não foi configurado no servidor (falta a senha de app do Gmail)." };
  await q("INSERT IGNORE INTO fin_meses (mes) VALUES (?)", [mes]);
  const d = await marcarEnviados(await dadosPeriodo(mes));
  d.enviados.add(mes);
  const planilha = await gerarPlanilha(d);
  const malote = await gerarMalote(d);
  const link = (process.env.URL_PAINEL || "").replace(/\/$/, "");
  const grande = malote.length > 18 * 1024 * 1024;
  const anexos = [{ filename: `ANAP_movimentacao_caixa_${mes}.xlsx`, content: planilha }];
  if (!grande) anexos.push({ filename: `ANAP_malote_${mes}.zip`, content: malote });
  const sem = d.itens.filter((l) => l.tipo === "saida" && !l.n_arquivos).length;
  const texto = [
    `Prezados(as) da ${cfg.fin_nome_contab || "contabilidade"},`, "",
    `Segue a movimentação de caixa da ANAP referente a ${nomeMes(mes)}.`, "",
    `Lançamentos pagos: ${d.itens.length} · Despesas: ${brl(d.totalDespesas)} · Saldo final do caixa: ${brl(d.saldoFinal)}`,
    `Notas e comprovantes anexados: ${d.arquivos.length}${sem ? ` (${sem} lançamento(s) ainda sem comprovante)` : ""}`,
    `Extratos bancários: ${d.extratos.length ? d.extratos.map((x) => x.conta).join("; ") : "nenhum enviado neste mês"}`,
    `Recibos emitidos pela ANAP: ${d.recibos.length}`, "",
    grande ? "O malote com as notas e os extratos ficou grande demais para o e-mail. Ele pode ser baixado no painel da contabilidade." : "Em anexo: a planilha (Excel) e o malote (ZIP) com a planilha, as notas e os extratos.",
    link ? `Painel da contabilidade (consulta e download): ${link}/painel/` : "", "",
    "Atenciosamente,", "", cfg.assinatura || "",
  ].join("\n");
  const r = await enviarEmail({ para, copia: cfg.fin_copia || "", assunto: `ANAP – Movimentação de caixa de ${nomeMes(mes)}`, texto, anexos, responderPara: process.env.SMTP_USER });
  if (r.ok) {
    await q("UPDATE fin_meses SET enviado_em = UTC_TIMESTAMP(), enviado_para = ?, envio_erro = NULL WHERE mes = ?", [para, mes]);
    await q("UPDATE fin_lancamentos SET alterado_apos_envio = 0 WHERE data >= ? AND data < ?", [`${mes}-01`, fimDoPeriodo(mes)]);
  } else {
    await q("UPDATE fin_meses SET envio_erro = ? WHERE mes = ?", [String(r.erro).slice(0, 290), mes]);
  }
  console.log(`Malote ${mes} ${r.ok ? "enviado" : "não enviado"} para ${para}${usuario ? " por " + usuario.email : " (automático)"}`);
  return r;
}

// No dia do envio (padrão: dia 10), fecha o mês anterior: envia sozinho se estiver ligado; senão, lembra os administradores.
function hojeSP() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return p; // AAAA-MM-DD
}
export async function verificarFechamento() {
  const cfg = await lerConfig();
  const hoje = hojeSP(), dia = Number(hoje.slice(8, 10));
  if (dia < Number(cfg.fin_dia_envio || 10)) return;
  const [a, m] = hoje.split("-").map(Number);
  const mes = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
  const st = await one("SELECT enviado_em FROM fin_meses WHERE mes = ?", [mes]);
  if (st?.enviado_em) return;
  const n = await one("SELECT COUNT(*) AS n FROM fin_lancamentos WHERE situacao = 'pago' AND data >= ? AND data < ?", [`${mes}-01`, fimDoPeriodo(mes)]);
  if (!Number(n.n)) return;
  if (cfg.fin_envio_auto === "1") {
    const ja = await one("SELECT valor FROM config WHERE chave = ?", [`fin_auto_${mes}`]);
    if (ja) return; // uma tentativa automática por mês; se falhar, fica o aviso no painel
    await gravarConfig(`fin_auto_${mes}`, new Date().toISOString());
    await enviarMalote(mes, null);
    return;
  }
  const lemb = await one("SELECT valor FROM config WHERE chave = ?", [`fin_lembrete_${mes}`]);
  if (lemb) return;
  await gravarConfig(`fin_lembrete_${mes}`, new Date().toISOString());
  const adm = await q("SELECT email FROM usuarios WHERE papel = 'admin' AND ativo = 1");
  const link = (process.env.URL_PAINEL || "").replace(/\/$/, "");
  if (adm.length) await enviarEmail({
    para: adm.map((x) => x.email).join(","),
    assunto: `[Painel ANAP] Hoje é dia de enviar o financeiro de ${nomeMes(mes)} à contabilidade`,
    texto: `O mês de ${nomeMes(mes)} tem ${n.n} lançamento(s) e ainda não foi enviado à contabilidade.\n\nConfira as notas e os extratos e clique em "Enviar à contabilidade"${link ? `: ${link}/painel/#/financeiro/envio/${mes}` : " no painel."}`,
  });
}

// ---------- importação da planilha antiga ----------
const numero = (v) => (typeof v === "number" ? v : v && typeof v === "object" && "result" in v ? Number(v.result) : Number(String(v || "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")));
function lerDocumento(b) {
  if (b == null || b === "") return ["", ""];
  if (typeof b === "number") return ["Nota fiscal", String(b)];
  const s = String(b).trim(), lo = s.toLowerCase();
  if (/^[\d.\-/]+$/.test(s)) return ["Nota fiscal", s];
  if (/^(ac|ajuda de custo)\b/.test(lo)) return ["Ajuda de custo", (s.match(/\d+/) || [""])[0]];
  if (lo.includes("recibo banc")) return ["Comprovante bancário (sem nota)", ""];
  if (lo.startsWith("cupom")) return ["Cupom fiscal", s.replace(/^cupom( fiscal)?/i, "").trim()];
  if (lo.startsWith("nota")) return ["Nota fiscal", s.replace(/^nota( fiscal)?/i, "").trim()];
  for (const t of ["Boleto", "Fatura", "Recibo"]) if (lo.startsWith(t.toLowerCase())) return [t, s.slice(t.length).replace(/^[\s/]+/, "").trim()];
  return ["Outro", s];
}
function lerPagamento(d) {
  const s = String(d || "").trim(), lo = s.toLowerCase();
  const total = (() => { const m = s.match(/R\$\s*([\d.,]+)/i); return m ? numero(m[1]) : null; })();
  const parte = /parte/i.test(s);
  if (!s) return { forma: "dinheiro" };
  if (lo.startsWith("saque")) return { forma: "saque", tipo: "entrada" };
  if (lo.includes("pix")) return { forma: "pix", total: parte ? total : null };
  if (lo.startsWith("cart")) return { forma: "cartao", detalhe: s.slice(0, 150) };
  if (lo.startsWith("cheque")) return { forma: "cheque", detalhe: (s.match(/n[ºo°]\s*(\d+)/i) || [, ""])[1], total: parte ? total : null };
  if (lo.includes("boleto")) return { forma: "boleto", total: parte ? total : null };
  return { forma: "transferencia", detalhe: s.slice(0, 150) };
}
async function lerPlanilhaAntiga(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const ws = wb.worksheets[0];
  const itens = [], avisos = [];
  let saldoInicial = null, ultimaData = null, ano = null;
  // Ano da planilha: o do título ("... - 2026") ou o mais comum nas datas.
  const contagem = {};
  ws.eachRow((row) => {
    const c = row.getCell(1).value;
    if (c instanceof Date) contagem[c.getUTCFullYear()] = (contagem[c.getUTCFullYear()] || 0) + 1;
    else if (typeof c === "string") { const m = c.match(/caixa.*?(20\d{2})/i); if (m) contagem[m[1]] = (contagem[m[1]] || 0) + 10000; }
  });
  ano = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a])[0] || null;
  ws.eachRow((row, n) => {
    const v = (i) => { const c = row.getCell(i).value; return c && typeof c === "object" && "richText" in c ? c.richText.map((t) => t.text).join("") : c; };
    const D = String(v(4) ?? "").trim();
    if (/sobra do caixa|saldo anterior/i.test(D)) { saldoInicial = numero(v(5) ?? v(7)); return; }
    const A = v(1), E = v(5) == null ? null : numero(v(5)), F = v(6) == null ? null : numero(v(6));
    if (E == null && F == null) return;
    let data = A instanceof Date ? A.toISOString().slice(0, 10) : null;
    if (!data && typeof A === "string" && /^\d{2}\/\d{2}\/\d{4}$/.test(A.trim())) data = A.trim().split("/").reverse().join("-");
    if (!data) { if (!ultimaData) { avisos.push(`Linha ${n}: sem data, ignorada.`); return; } data = ultimaData; avisos.push(`Linha ${n}: sem data, usei ${data.split("-").reverse().join("/")} (linha anterior).`); }
    if (ano && data.slice(0, 4) !== ano) {
      const corr = ano + data.slice(4);
      avisos.push(`Linha ${n}: data ${data.split("-").reverse().join("/")} fora de ${ano}; corrigi para ${corr.split("-").reverse().join("/")}. Confira.`);
      data = corr;
    }
    ultimaData = data; ano = ano || data.slice(0, 4);
    const p = lerPagamento(D);
    const [dt, dn] = lerDocumento(v(2));
    const tipo = p.tipo || "saida";
    const valor = tipo === "entrada" ? E : (F ?? E);
    if (!valor || !(valor > 0)) { if (E || F) avisos.push(`Linha ${n}: valor zerado, ignorada.`); return; }
    if (tipo === "saida" && E != null && F != null && Math.abs(E - F) > 0.009) avisos.push(`Linha ${n}: entrada (${brl(E)}) diferente da saída (${brl(F)}); valor da despesa = saída, caixa mantido igual à planilha.`);
    if (tipo === "entrada" && F) avisos.push(`Linha ${n}: saque com saída de ${brl(F)}; valor = entrada, caixa mantido igual à planilha.`);
    const desc = String(v(3) ?? "").trim() || (tipo === "entrada" ? "Saque para o caixa" : "(sem descrição)");
    itens.push({
      data, tipo, documento_tipo: dt, documento_numero: dn.slice(0, 60), descricao: desc.slice(0, 400), forma: p.forma,
      forma_detalhe: (p.detalhe || "").slice(0, 150), pagamento_total: p.total && Math.abs(p.total - valor) > 0.009 ? p.total : null, valor,
      enviado: /enviad/i.test(String(v(8) ?? "")),
    });
    const it = itens[itens.length - 1], m = movimento(it);
    if (Math.abs(m.entrada - (E || 0)) > 0.004 || Math.abs(m.saida - (F || 0)) > 0.004) { it.caixa_entrada = E || 0; it.caixa_saida = F || 0; }
  });
  return { itens, avisos, saldoInicial, ano };
}

// ---------- rotas ----------
function lerLancamento(b) {
  const tipo = b.tipo === "entrada" ? "entrada" : "saida";
  const formas = tipo === "entrada" ? FORMAS_ENTRADA : FORMAS_SAIDA;
  const forma = formas[b.forma] ? b.forma : Object.keys(formas)[0];
  const total = b.pagamento_total === "" || b.pagamento_total == null ? null : Number(b.pagamento_total);
  return {
    data: /^\d{4}-\d{2}-\d{2}$/.test(String(b.data)) ? b.data : null,
    tipo, forma,
    documento_tipo: DOCUMENTOS.includes(b.documento_tipo) ? b.documento_tipo : "",
    documento_numero: txt(b.documento_numero, 60), descricao: txt(b.descricao, 400), categoria: txt(b.categoria, 80),
    forma_detalhe: txt(b.forma_detalhe, 150), pagamento_total: total > 0 ? Math.round(total * 100) / 100 : null,
    valor: Math.round(Number(b.valor) * 100) / 100, observacao: txt(b.observacao, 1000),
    situacao: tipo === "saida" && b.situacao === "a_pagar" ? "a_pagar" : "pago",
  };
}
function validar(x) {
  if (!x.data) return "Informe a data.";
  if (!x.descricao) return "Informe a descrição ou o fornecedor.";
  if (!(x.valor > 0)) return "Informe o valor.";
  return null;
}
async function mesEnviado(data) {
  const r = await one("SELECT enviado_em FROM fin_meses WHERE mes = ?", [String(data).slice(0, 7)]);
  return !!r?.enviado_em;
}
const MAX_ARQ = 10 * 1024 * 1024;
const corpoArquivo = express.raw({ type: () => true, limit: MAX_ARQ });
function nomeArquivo(req) {
  try { return txt(decodeURIComponent(String(req.headers["x-nome"] || "arquivo")), 200).replace(/[\\/:*?"<>|]+/g, "_") || "arquivo"; } catch { return "arquivo"; }
}
async function gravarArquivo(req, extra) {
  const buf = req.body;
  if (!Buffer.isBuffer(buf) || !buf.length) return { erro: "Arquivo vazio." };
  const mime = tipoReal(buf);
  if (!mime) return { erro: "Envie PDF, JPG ou PNG." };
  if (!chave() && process.env.FIN_SEM_CIFRA !== "1") return { erro: "O servidor ainda não tem a chave de cifragem (FIN_CHAVE). Os arquivos só são aceitos com ela." };
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  const ext = { "application/pdf": ".pdf", "image/jpeg": ".jpg", "image/png": ".png" }[mime];
  const nome = nomeArquivo(req).replace(/\.[a-z0-9]{2,5}$/i, "") + ext;
  const r = await q("INSERT INTO fin_arquivos (lancamento_id, extrato_conta, extrato_mes, nome, mime, tamanho, sha256, cifrado, conteudo, usuario_id) VALUES (?,?,?,?,?,?,?,?,?,?)", [
    extra.lancamento_id || null, extra.conta || null, extra.mes || null, nome, mime, buf.length, sha, chave() ? 1 : 0, chave() ? cifrar(buf) : buf, req.usuario.id,
  ]);
  await auditar(req, "enviou arquivo", `${extra.lancamento_id ? "nota do lançamento " + extra.lancamento_id : "extrato " + extra.conta + " " + extra.mes}: ${nome}`);
  return { id: r.insertId };
}
async function enviarArquivo(req, res, id, baixar) {
  const a = await lerConteudo(id);
  if (!a) return res.status(404).json({ erro: "Arquivo não encontrado." });
  await auditar(req, baixar ? "baixou arquivo" : "abriu arquivo", `${id}: ${a.nome}`);
  res.set("Content-Type", a.mime);
  res.set("Content-Disposition", `${baixar ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(a.nome)}`);
  res.set("Cache-Control", "private, no-store");
  res.set("Content-Security-Policy", "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; object-src 'self'");
  res.send(a.conteudo);
}
function enviarBuffer(res, buf, nome, mime) {
  res.set("Content-Type", mime);
  res.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(nome)}`);
  res.set("Cache-Control", "private, no-store");
  res.send(buf);
}
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function rotasConsulta(r) {
  // Consulta (financeiro e contabilidade)
  r.get("/meses", assync(async (req, res) => {
    const ms = await q(`SELECT DATE_FORMAT(data, '%Y-%m') AS mes, COUNT(*) AS n, SUM(CASE WHEN tipo='saida' THEN valor ELSE 0 END) AS despesas
      FROM fin_lancamentos WHERE situacao = 'pago' GROUP BY DATE_FORMAT(data, '%Y-%m') ORDER BY mes DESC`);
    const ex = await q("SELECT extrato_mes AS mes, COUNT(*) AS n FROM fin_arquivos WHERE extrato_mes IS NOT NULL GROUP BY extrato_mes");
    const st = await q("SELECT * FROM fin_meses");
    const todos = new Set([...ms.map((m) => m.mes), ...ex.map((m) => m.mes)]);
    const itens = [...todos].sort().reverse().map((mes) => {
      const m = ms.find((x) => x.mes === mes) || {}, s = st.find((x) => x.mes === mes) || {};
      return { mes, nome: nomeMes(mes), lancamentos: Number(m.n || 0), despesas: Number(m.despesas || 0), extratos: Number((ex.find((x) => x.mes === mes) || {}).n || 0),
        enviado_em: s.enviado_em || null, envio_erro: s.envio_erro || null, conferido_em: s.conferido_em || null, conferido_por: s.conferido_por || null, obs_contab: s.obs_contab || "" };
    });
    res.json({ itens });
  }));
  r.get("/periodo/:p", assync(async (req, res) => {
    const p = req.params.p;
    if (!mesValido(p) && !/^\d{4}$/.test(p)) return res.status(400).json({ erro: "Período inválido." });
    const d = await dadosPeriodo(p);
    const st = mesValido(p) ? await one("SELECT * FROM fin_meses WHERE mes = ?", [p]) : null;
    res.json({ ...d, nome: mesValido(p) ? nomeMes(p) : p, situacao: st || {} });
  }));
  r.get("/periodo/:p/planilha.xlsx", assync(async (req, res) => {
    const p = req.params.p;
    if (!mesValido(p) && !/^\d{4}$/.test(p)) return res.status(400).json({ erro: "Período inválido." });
    await auditar(req, "baixou planilha", p);
    enviarBuffer(res, await gerarPlanilha(await marcarEnviados(await dadosPeriodo(p))), `ANAP_movimentacao_caixa_${p}.xlsx`, XLSX);
  }));
  r.get("/periodo/:p/malote.zip", assync(async (req, res) => {
    const p = req.params.p;
    if (!mesValido(p) && !/^\d{4}$/.test(p)) return res.status(400).json({ erro: "Período inválido." });
    await auditar(req, "baixou malote", p);
    enviarBuffer(res, await gerarMalote(await marcarEnviados(await dadosPeriodo(p))), `ANAP_malote_${p}.zip`, "application/zip");
  }));
  r.get("/arquivos/:id", assync(async (req, res) => enviarArquivo(req, res, Number(req.params.id), req.query.baixar === "1")));
  r.get("/recibos", assync(async (req, res) => {
    const p = String(req.query.periodo || new Date().getFullYear());
    if (!mesValido(p) && !/^\d{4}$/.test(p)) return res.status(400).json({ erro: "Período inválido." });
    res.json({ itens: await recibosDoPeriodo(p) });
  }));
  r.get("/recibos/:id/pdf", assync(async (req, res) => {
    const rc = await one("SELECT * FROM fin_recibos WHERE id = ?", [req.params.id]);
    if (!rc) return res.status(404).json({ erro: "Recibo não encontrado." });
    await auditar(req, "abriu recibo", rc.numero);
    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `${req.query.baixar === "1" ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(`Recibo_ANAP_${rc.numero}.pdf`)}`);
    res.set("Cache-Control", "private, no-store");
    res.send(await pdfRecibo(rc));
  }));
}

async function enviarRecibo(id) {
  const rc = await one("SELECT * FROM fin_recibos WHERE id = ?", [id]);
  if (!rc) return { ok: false, erro: "Recibo não encontrado." };
  if (!rc.email) return { ok: false, erro: "Este recibo não tem e-mail." };
  if (rc.cancelado) return { ok: false, erro: "Recibo cancelado não é enviado." };
  const cfg = await lerConfig();
  const nome = String(rc.nome).trim().split(/\s+/)[0];
  const r = await enviarEmail({
    para: rc.email, assunto: `Recibo nº ${rc.numero} – ANAP`,
    texto: `Prezado(a) ${nome},\n\nSegue em anexo o recibo nº ${rc.numero}, no valor de ${brl(rc.valor)}, referente a ${String(rc.referente).replace(/[.\s]+$/, "")}.\n\nAgradecemos a sua confiança.\n\nAtenciosamente,\n\n--\n${cfg.assinatura || ""}`,
    anexos: [{ filename: `Recibo_ANAP_${rc.numero}.pdf`, content: await pdfRecibo(rc) }],
  });
  if (r.ok) await q("UPDATE fin_recibos SET enviado_em = UTC_TIMESTAMP(), enviado_para = ?, envio_erro = NULL WHERE id = ?", [rc.email, id]);
  else await q("UPDATE fin_recibos SET envio_erro = ? WHERE id = ?", [String(r.erro).slice(0, 290), id]);
  return r;
}

export function rotasFinanceiro(exigirAdmin) {
  const r = express.Router();
  r.use(exigirAdmin);
  r.get("/opcoes", assync(async (req, res) => {
    const cfg = await lerConfig();
    const usadas = await q("SELECT DISTINCT categoria FROM fin_lancamentos WHERE categoria <> '' ORDER BY categoria");
    const forn = await q("SELECT descricao, categoria, documento_tipo, forma, COUNT(*) AS n FROM fin_lancamentos WHERE tipo='saida' GROUP BY descricao, categoria, documento_tipo, forma ORDER BY n DESC LIMIT 300");
    res.json({
      documentos: DOCUMENTOS, formasSaida: FORMAS_SAIDA, formasEntrada: FORMAS_ENTRADA,
      categorias: [...new Set([...listaCfg(cfg.fin_categorias), ...usadas.map((x) => x.categoria)])],
      contas: listaCfg(cfg.fin_contas), cartoes: listaCfg(cfg.fin_cartoes), fornecedores: forn,
      config: { fin_email_contab: cfg.fin_email_contab, fin_nome_contab: cfg.fin_nome_contab, fin_cnpj_contab: cfg.fin_cnpj_contab, fin_razao_contab: cfg.fin_razao_contab,
        fin_end_contab: cfg.fin_end_contab, fin_tel_contab: cfg.fin_tel_contab, fin_copia: cfg.fin_copia, remetente: process.env.EMAIL_REMETENTE || process.env.SMTP_USER || "", fin_dia_envio: cfg.fin_dia_envio, fin_envio_auto: cfg.fin_envio_auto,
        fin_contas: cfg.fin_contas, fin_cartoes: cfg.fin_cartoes, fin_categorias: cfg.fin_categorias },
      emailConfigurado: emailConfigurado(),
    });
  }));
  rotasConsulta(r);
  r.get("/resumo", assync(async (req, res) => {
    const cfg = await lerConfig();
    const hoje = hojeSP(), mes = hoje.slice(0, 7);
    const [a, m] = mes.split("-").map(Number);
    const ant = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
    const soma = async (sql, p) => Number((await one(sql, p)).v || 0);
    const st = (await one("SELECT * FROM fin_meses WHERE mes = ?", [ant])) || {};
    res.json({
      mes, diaEnvio: Number(cfg.fin_dia_envio || 10), contas: listaCfg(cfg.fin_contas).length,
      despesasMes: await soma("SELECT SUM(valor) AS v FROM fin_lancamentos WHERE tipo='saida' AND situacao='pago' AND data >= ? AND data < ?", [`${mes}-01`, fimDoPeriodo(mes)]),
      aPagar: await soma("SELECT SUM(valor) AS v FROM fin_lancamentos WHERE situacao='a_pagar' AND data >= ?", [hoje]),
      vencidas: await soma("SELECT SUM(valor) AS v FROM fin_lancamentos WHERE situacao='a_pagar' AND data < ?", [hoje]),
      semNota: await soma(`SELECT COUNT(*) AS v FROM fin_lancamentos l WHERE tipo='saida' AND situacao='pago' AND data >= ? AND data < ? AND NOT EXISTS (SELECT 1 FROM fin_arquivos a WHERE a.lancamento_id = l.id)`, [`${mes}-01`, fimDoPeriodo(mes)]),
      anterior: {
        mes: ant, enviado_em: st.enviado_em || null, conferido_em: st.conferido_em || null, obs: !!st.obs_contab,
        lancamentos: await soma("SELECT COUNT(*) AS v FROM fin_lancamentos WHERE situacao='pago' AND data >= ? AND data < ?", [`${ant}-01`, fimDoPeriodo(ant)]),
        extratos: await soma("SELECT COUNT(DISTINCT extrato_conta) AS v FROM fin_arquivos WHERE extrato_mes = ?", [ant]),
      },
    });
  }));
  r.post("/lancamentos", assync(async (req, res) => {
    const x = lerLancamento(req.body || {}); const e = validar(x);
    if (e) return res.status(400).json({ erro: e });
    const rr = await q(`INSERT INTO fin_lancamentos (data, tipo, documento_tipo, documento_numero, descricao, categoria, forma, forma_detalhe, pagamento_total, valor, situacao, observacao, alterado_apos_envio, usuario_id)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [x.data, x.tipo, x.documento_tipo, x.documento_numero, x.descricao, x.categoria, x.forma, x.forma_detalhe, x.pagamento_total, x.valor, x.situacao, x.observacao, x.situacao === "pago" && (await mesEnviado(x.data)) ? 1 : 0, req.usuario.id]);
    res.json({ ok: true, id: rr.insertId });
  }));
  r.get("/lancamentos/:id", assync(async (req, res) => {
    const l = await one("SELECT * FROM fin_lancamentos WHERE id = ?", [req.params.id]);
    if (!l) return res.status(404).json({ erro: "Lançamento não encontrado." });
    const arquivos = await q("SELECT id, nome, mime, tamanho, criado_em FROM fin_arquivos WHERE lancamento_id = ? ORDER BY id", [l.id]);
    res.json({ ...l, valor: Number(l.valor), pagamento_total: l.pagamento_total == null ? null : Number(l.pagamento_total), arquivos });
  }));
  r.put("/lancamentos/:id", assync(async (req, res) => {
    const atual = await one("SELECT data, situacao, valor, forma, tipo FROM fin_lancamentos WHERE id = ?", [req.params.id]);
    if (!atual) return res.status(404).json({ erro: "Lançamento não encontrado." });
    const x = lerLancamento(req.body || {}); const e = validar(x);
    if (e) return res.status(400).json({ erro: e });
    const mudou = Number(atual.valor) !== x.valor || atual.forma !== x.forma || atual.tipo !== x.tipo ? 1 : 0;
    const alt = (atual.situacao === "pago" && (await mesEnviado(atual.data))) || (x.situacao === "pago" && (await mesEnviado(x.data))) ? 1 : 0;
    await q(`UPDATE fin_lancamentos SET data=?, tipo=?, documento_tipo=?, documento_numero=?, descricao=?, categoria=?, forma=?, forma_detalhe=?, pagamento_total=?, valor=?, situacao=?, observacao=?,
      alterado_apos_envio = GREATEST(alterado_apos_envio, ?), caixa_entrada = IF(?, NULL, caixa_entrada), caixa_saida = IF(?, NULL, caixa_saida) WHERE id = ?`,
      [x.data, x.tipo, x.documento_tipo, x.documento_numero, x.descricao, x.categoria, x.forma, x.forma_detalhe, x.pagamento_total, x.valor, x.situacao, x.observacao, alt, mudou, mudou, req.params.id]);
    res.json({ ok: true });
  }));
  r.delete("/lancamentos/:id", assync(async (req, res) => {
    const l = await one("SELECT data, descricao, valor FROM fin_lancamentos WHERE id = ?", [req.params.id]);
    if (l) await auditar(req, "excluiu lançamento", `${req.params.id}: ${l.data} ${l.descricao} ${l.valor}`);
    await q("DELETE FROM fin_arquivos WHERE lancamento_id = ?", [req.params.id]);
    await q("DELETE FROM fin_lancamentos WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  }));
  r.post("/lancamentos/:id/arquivos", corpoArquivo, assync(async (req, res) => {
    const l = await one("SELECT id, data FROM fin_lancamentos WHERE id = ?", [req.params.id]);
    if (!l) return res.status(404).json({ erro: "Lançamento não encontrado." });
    const g = await gravarArquivo(req, { lancamento_id: l.id });
    if (g.erro) return res.status(400).json(g);
    if (await mesEnviado(l.data)) await q("UPDATE fin_lancamentos SET alterado_apos_envio = 1 WHERE id = ?", [l.id]);
    res.json({ ok: true, id: g.id });
  }));
  r.post("/extratos", corpoArquivo, assync(async (req, res) => {
    const mes = String(req.query.mes || ""), conta = txt(req.query.conta, 80);
    if (!mesValido(mes) || !conta) return res.status(400).json({ erro: "Escolha a conta e o mês do extrato." });
    const g = await gravarArquivo(req, { conta, mes });
    if (g.erro) return res.status(400).json(g);
    res.json({ ok: true, id: g.id });
  }));
  r.delete("/arquivos/:id", assync(async (req, res) => {
    const a = await one("SELECT nome, lancamento_id, extrato_conta, extrato_mes FROM fin_arquivos WHERE id = ?", [req.params.id]);
    if (a) await auditar(req, "excluiu arquivo", `${req.params.id}: ${a.nome} (${a.lancamento_id ? "lançamento " + a.lancamento_id : a.extrato_conta + " " + a.extrato_mes})`);
    await q("DELETE FROM fin_arquivos WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  }));
  r.post("/enviar/:mes", assync(async (req, res) => {
    if (!mesValido(req.params.mes)) return res.status(400).json({ erro: "Mês inválido." });
    const rr = await enviarMalote(req.params.mes, req.usuario);
    await auditar(req, rr.ok ? "enviou malote" : "falhou envio do malote", req.params.mes);
    if (!rr.ok) return res.status(400).json({ erro: rr.erro });
    res.json({ ok: true });
  }));
  r.put("/config", assync(async (req, res) => {
    const b = req.body || {};
    if (b.fin_email_contab !== undefined) {
      const e = String(b.fin_email_contab).trim().toLowerCase();
      if (e && !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(e)) return res.status(400).json({ erro: "E-mail da contabilidade inválido." });
      await gravarConfig("fin_email_contab", e);
    }
    for (const k of ["fin_nome_contab", "fin_cnpj_contab", "fin_razao_contab", "fin_end_contab", "fin_tel_contab"]) if (b[k] !== undefined) await gravarConfig(k, txt(b[k], 200));
    if (b.fin_copia !== undefined) {
      const lista = String(b.fin_copia).split(/[,;\s]+/).filter(Boolean);
      if (lista.some((e) => !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(e))) return res.status(400).json({ erro: "E-mail de cópia inválido." });
      await gravarConfig("fin_copia", lista.join(", ").toLowerCase());
    }
    if (b.fin_dia_envio !== undefined) await gravarConfig("fin_dia_envio", String(Math.min(28, Math.max(1, Number(b.fin_dia_envio) || 10))));
    if (b.fin_envio_auto !== undefined) await gravarConfig("fin_envio_auto", b.fin_envio_auto ? "1" : "0");
    for (const k of ["fin_contas", "fin_cartoes", "fin_categorias"]) if (b[k] !== undefined) await gravarConfig(k, listaCfg(b[k]).map((s) => s.slice(0, 80)).join("\n"));
    res.json({ ok: true });
  }));
  r.get("/saldo/:ano", assync(async (req, res) => {
    const ano = Number(req.params.ano);
    const c = await one("SELECT valor FROM config WHERE chave = ?", [`fin_saldo_inicial_${ano}`]);
    res.json({ ano, informado: c ? c.valor : "", calculado: await saldoInicialAno(ano) });
  }));
  r.put("/saldo/:ano", assync(async (req, res) => {
    const ano = Number(req.params.ano);
    if (!(ano > 2000 && ano < 2100)) return res.status(400).json({ erro: "Ano inválido." });
    const v = req.body?.valor;
    await gravarConfig(`fin_saldo_inicial_${ano}`, v === "" || v == null ? "" : String(Math.round(Number(v) * 100) / 100));
    res.json({ ok: true });
  }));
  // Importar a planilha de movimentação de caixa que a ANAP já usa (primeiro mostra a prévia; depois importa).
  r.post("/importar", corpoArquivo, assync(async (req, res) => {
    let lido;
    try { lido = await lerPlanilhaAntiga(req.body); } catch (e) { return res.status(400).json({ erro: "Não consegui ler a planilha. Envie o arquivo .xlsx." }); }
    const confirmar = req.query.confirmar === "1";
    const jaTem = lido.ano ? Number((await one("SELECT COUNT(*) AS n FROM fin_lancamentos WHERE YEAR(data) = ?", [lido.ano])).n) : 0;
    if (!confirmar) {
      return res.json({ previa: true, ano: lido.ano, saldoInicial: lido.saldoInicial, total: lido.itens.length, jaTem, avisos: lido.avisos.slice(0, 60),
        exemplos: lido.itens.slice(0, 12), despesas: lido.itens.filter((x) => x.tipo === "saida").reduce((s, x) => s + x.valor, 0) });
    }
    for (const x of lido.itens) {
      await q(`INSERT INTO fin_lancamentos (data, tipo, documento_tipo, documento_numero, descricao, categoria, forma, forma_detalhe, pagamento_total, valor, caixa_entrada, caixa_saida, observacao, usuario_id)
        VALUES (?,?,?,?,?,'',?,?,?,?,?,?,'',?)`, [x.data, x.tipo, x.documento_tipo, x.documento_numero, x.descricao, x.forma, x.forma_detalhe, x.pagamento_total, x.valor, x.caixa_entrada ?? null, x.caixa_saida ?? null, req.usuario.id]);
    }
    if (lido.ano && lido.saldoInicial != null && !isNaN(lido.saldoInicial)) await gravarConfig(`fin_saldo_inicial_${lido.ano}`, String(lido.saldoInicial));
    // Meses marcados como "Enviado" na planilha ficam como já enviados à contabilidade.
    const env = [...new Set(lido.itens.filter((x) => x.enviado).map((x) => x.data.slice(0, 7)))];
    for (const m of env) await q("INSERT INTO fin_meses (mes, enviado_em, enviado_para) VALUES (?, UTC_TIMESTAMP(), 'marcado na planilha importada') ON DUPLICATE KEY UPDATE enviado_em = COALESCE(enviado_em, VALUES(enviado_em))", [m]);
    await auditar(req, "importou planilha", `${lido.ano}: ${lido.itens.length} lançamentos`);
    res.json({ ok: true, importados: lido.itens.length });
  }));
  // Recibos
  r.post("/recibos", assync(async (req, res) => {
    const c = await criarRecibo(req.body || {}, req.usuario.id);
    if (c.erro) return res.status(400).json({ erro: c.erro });
    let envio = null;
    if (req.body?.enviar) envio = await enviarRecibo(c.id);
    res.json({ ok: true, id: c.id, numero: c.numero, envio });
  }));
  r.post("/recibos/:id/enviar", assync(async (req, res) => {
    if (req.body?.email !== undefined) {
      const e = String(req.body.email).replace(/\s+/g, "").toLowerCase();
      if (!/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(e)) return res.status(400).json({ erro: "E-mail inválido." });
      await q("UPDATE fin_recibos SET email = ? WHERE id = ?", [e, req.params.id]);
    }
    const r = await enviarRecibo(Number(req.params.id));
    if (!r.ok) return res.status(400).json({ erro: r.erro });
    res.json({ ok: true });
  }));
  r.post("/recibos/:id/cancelar", assync(async (req, res) => {
    await q("UPDATE fin_recibos SET cancelado = 1, cancelado_motivo = ? WHERE id = ?", [txt(req.body?.motivo, 300), req.params.id]);
    await auditar(req, "cancelou recibo", req.params.id);
    res.json({ ok: true });
  }));
  r.get("/recibos-config", assync(async (req, res) => {
    const c = await cfgRecibo();
    const prox = await one("SELECT COALESCE(MAX(seq), 0) + 1 AS s FROM fin_recibos WHERE ano = ?", [Number(req.query.ano) || new Date().getFullYear()]);
    res.json({ ...c, proximo: Number(prox.s) });
  }));
  r.get("/recibos-assinatura", assync(async (req, res) => {
    const a = await lerImagem("assinatura");
    if (!a) return res.status(404).json({ erro: "Sem assinatura." });
    res.set("Content-Type", a.mime); res.set("Cache-Control", "private, no-store"); res.send(a.conteudo);
  }));
  r.put("/recibos-assinatura", express.raw({ type: () => true, limit: 2 * 1024 * 1024 }), assync(async (req, res) => {
    const buf = req.body;
    const mime = Buffer.isBuffer(buf) && buf.length ? tipoReal(buf) : null;
    if (!mime || mime === "application/pdf") return res.status(400).json({ erro: "Envie a assinatura como imagem PNG ou JPG (até 2 MB)." });
    if (!chave() && process.env.FIN_SEM_CIFRA !== "1") return res.status(400).json({ erro: "A assinatura só pode ser guardada depois da mudança para a hospedagem nova da ANAP (falta a chave de cifragem)." });
    await q(`INSERT INTO fin_imagens (chave, mime, cifrado, conteudo, usuario_id) VALUES ('assinatura', ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE mime = VALUES(mime), cifrado = VALUES(cifrado), conteudo = VALUES(conteudo), usuario_id = VALUES(usuario_id)`,
      [mime, chave() ? 1 : 0, chave() ? cifrar(buf) : buf, req.usuario.id]);
    await auditar(req, "trocou a assinatura do recibo", `${buf.length} bytes`);
    res.json({ ok: true });
  }));
  r.delete("/recibos-assinatura", assync(async (req, res) => {
    await q("DELETE FROM fin_imagens WHERE chave = 'assinatura'");
    await auditar(req, "removeu a assinatura do recibo", "");
    res.json({ ok: true });
  }));
  r.put("/recibos-config", assync(async (req, res) => {
    for (const k of Object.keys(CONFIG_RECIBO)) if (req.body?.[k] !== undefined) await gravarConfig(k, txt(req.body[k], 300));
    res.json({ ok: true });
  }));
  r.get("/auditoria", assync(async (req, res) => {
    res.json({ itens: await q("SELECT usuario, acao, alvo, ip, criado_em FROM fin_auditoria ORDER BY id DESC LIMIT 200"), cifra: cifraConfigurada() });
  }));
  // Acesso da contabilidade
  r.get("/acessos", assync(async (req, res) => {
    res.json({ itens: await q("SELECT id, nome, email, ativo, trocar_senha, criado_em FROM usuarios WHERE papel = 'contabilidade' ORDER BY nome") });
  }));
  r.post("/acessos", assync(async (req, res) => {
    const nome = txt(req.body?.nome, 120), email = txt(req.body?.email, 190).replace(/\s+/g, "").toLowerCase();
    if (!nome || !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(email)) return res.status(400).json({ erro: "Preencha nome e e-mail válidos." });
    if (await one("SELECT id FROM usuarios WHERE email = ?", [email])) return res.status(400).json({ erro: "Já existe alguém com este e-mail no painel." });
    const senha = senhaProvisoria();
    await q("INSERT INTO usuarios (nome, email, senha_hash, papel, recebe_avisos, trocar_senha) VALUES (?,?,?, 'contabilidade', 0, 1)", [nome, email, await gerarHash(senha)]);
    await auditar(req, "criou acesso da contabilidade", email);
    res.json({ ok: true, senha });
  }));
  r.patch("/acessos/:id", assync(async (req, res) => {
    const u = await one("SELECT id FROM usuarios WHERE id = ? AND papel = 'contabilidade'", [req.params.id]);
    if (!u) return res.status(404).json({ erro: "Acesso não encontrado." });
    const b = req.body || {};
    if (b.ativo !== undefined) { await q("UPDATE usuarios SET ativo = ? WHERE id = ?", [b.ativo ? 1 : 0, u.id]); if (!b.ativo) await q("DELETE FROM sessoes WHERE usuario_id = ?", [u.id]); await auditar(req, b.ativo ? "religou acesso da contabilidade" : "desligou acesso da contabilidade", u.id); }
    if (b.novaSenha) {
      await auditar(req, "nova senha provisória da contabilidade", u.id);
      const senha = senhaProvisoria();
      await q("UPDATE usuarios SET senha_hash = ?, trocar_senha = 1 WHERE id = ?", [await gerarHash(senha), u.id]);
      await q("DELETE FROM sessoes WHERE usuario_id = ?", [u.id]);
      return res.json({ ok: true, senha });
    }
    res.json({ ok: true });
  }));
  return r;
}

function senhaProvisoria() {
  const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = ""; for (let i = 0; i < 12; i++) s += a[crypto.randomInt(a.length)];
  return s;
}

// Painel da contabilidade: só consulta e download, e uma observação/conferência por mês.
export function rotasContabilidade() {
  const r = express.Router();
  r.use((req, res, next) => (["admin", "contabilidade"].includes(req.usuario?.papel) ? next() : res.status(403).json({ erro: "Sem acesso." })));
  rotasConsulta(r);
  r.put("/meses/:mes", assync(async (req, res) => {
    const mes = req.params.mes;
    if (!mesValido(mes)) return res.status(400).json({ erro: "Mês inválido." });
    await q("INSERT IGNORE INTO fin_meses (mes) VALUES (?)", [mes]);
    const b = req.body || {};
    if (b.conferido !== undefined) await q("UPDATE fin_meses SET conferido_em = ?, conferido_por = ? WHERE mes = ?", [b.conferido ? new Date().toISOString().slice(0, 19).replace("T", " ") : null, b.conferido ? req.usuario.nome : null, mes]);
    if (b.obs !== undefined) await q("UPDATE fin_meses SET obs_contab = ?, obs_em = UTC_TIMESTAMP() WHERE mes = ?", [txt(b.obs, 4000), mes]);
    res.json({ ok: true });
  }));
  return r;
}
