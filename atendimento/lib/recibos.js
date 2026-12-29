// Recibos numerados da ANAP (AAAA-001, recomeça a cada ano), em PDF com o logo e os dados da associação.
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";
import { q, one } from "./db.js";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const LOGO = path.join(aqui, "..", "assets", "logo-anap.jpg");

export const TABELA_RECIBOS = `CREATE TABLE IF NOT EXISTS fin_recibos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ano SMALLINT NOT NULL,
  seq INT NOT NULL,
  numero VARCHAR(20) NOT NULL,
  data DATE NOT NULL,
  nome VARCHAR(200) NOT NULL,
  documento VARCHAR(30) NOT NULL DEFAULT '',
  endereco VARCHAR(300) NOT NULL DEFAULT '',
  email VARCHAR(190) NOT NULL DEFAULT '',
  valor DECIMAL(12,2) NOT NULL,
  referente VARCHAR(600) NOT NULL,
  forma VARCHAR(80) NOT NULL DEFAULT '',
  codigo CHAR(10) NOT NULL,
  cancelado TINYINT(1) NOT NULL DEFAULT 0,
  cancelado_motivo VARCHAR(300) NULL,
  enviado_em DATETIME NULL,
  enviado_para VARCHAR(190) NULL,
  envio_erro VARCHAR(300) NULL,
  usuario_id INT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (ano, seq), INDEX (data)
) CHARACTER SET utf8mb4`;

// A imagem da assinatura fica no banco (nunca no repositório); o Financeiro injeta quem a lê.
let carregarAssinatura = async () => null;
export function definirCarregadorAssinatura(fn) { carregarAssinatura = fn; }

export const CONFIG_RECIBO = {
  rec_emitente: "Associação Amigos da Natureza da Alta Paulista – ANAP",
  rec_cnpj: "05.877.406/0001-70",
  rec_endereco: "Rua Bolívia, 88 – Jardim América – Tupã-SP – CEP 17605-310",
  rec_contato: "(14) 99808-5947 · editoraanap@gmail.com · www.amigosdanatureza.org",
  rec_cidade: "Tupã-SP",
  rec_assinante: "",
  rec_cargo: "",
};

// ---------- valor por extenso ----------
const UN = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const DZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const CT = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
function ate999(n) {
  if (n === 100) return "cem";
  const c = Math.floor(n / 100), r = n % 100, p = [];
  if (c) p.push(CT[c]);
  if (r < 20) { if (r) p.push(UN[r]); } else { p.push(DZ[Math.floor(r / 10)] + (r % 10 ? " e " + UN[r % 10] : "")); }
  return p.join(" e ");
}
function inteiroExtenso(n) {
  if (n === 0) return "zero";
  const grupos = [["", ""], ["mil", "mil"], ["milhão", "milhões"], ["bilhão", "bilhões"]];
  const partes = []; let i = 0, ultimo = 0;
  while (n > 0) {
    const g = n % 1000;
    if (g) {
      let t = i === 1 && g === 1 ? "mil" : ate999(g) + (i ? " " + grupos[i][g === 1 ? 0 : 1] : "");
      partes.unshift({ t, g, i });
    }
    n = Math.floor(n / 1000); i++;
  }
  ultimo = partes[partes.length - 1];
  return partes.map((p, k) => {
    if (k === 0) return p.t;
    const usaE = p === ultimo && (p.g < 100 || p.g % 100 === 0);
    return (usaE ? " e " : " ") + p.t;
  }).join("");
}
export function extenso(valor) {
  const cents = Math.round(Number(valor) * 100), r = Math.floor(cents / 100), c = cents % 100;
  const partes = [];
  if (r) {
    let t = inteiroExtenso(r);
    if (r % 1000000 === 0) t += " de";
    partes.push(t + (r === 1 ? " real" : " reais"));
  }
  if (c) partes.push(inteiroExtenso(c) + (c === 1 ? " centavo" : " centavos"));
  return partes.join(" e ") || "zero real";
}

const brl = (v) => "R$\u00a0" + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const dataExtenso = (d) => `${Number(d.slice(8, 10))} de ${MESES[Number(d.slice(5, 7)) - 1]} de ${d.slice(0, 4)}`;
const txt = (v, max) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, max);
function rotuloDocumento(doc) {
  const d = String(doc || "").replace(/\D/g, "");
  return d.length === 14 ? "CNPJ" : d.length === 11 ? "CPF" : "CPF/CNPJ";
}
export function formatarDocumento(doc) {
  const d = String(doc || "").replace(/\D/g, "");
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return String(doc || "").trim();
}

async function cfgRecibo() {
  const rows = await q("SELECT chave, valor FROM config WHERE chave LIKE 'rec\\_%'");
  const c = { ...CONFIG_RECIBO };
  for (const r of rows) c[r.chave] = r.valor;
  return c;
}

// ---------- PDF ----------
export async function pdfRecibo(r) {
  const c = await cfgRecibo();
  // PDF protegido: abre sem senha, mas não deixa editar nem copiar o conteúdo (inclusive a imagem da assinatura).
  const doc = new PDFDocument({
    size: "A4", margin: 50, pdfVersion: "1.7", info: { Title: `Recibo nº ${r.numero}`, Author: c.rec_emitente },
    ownerPassword: crypto.randomBytes(18).toString("base64url"),
    permissions: { printing: "highResolution", modifying: false, copying: false, annotating: false, fillingForms: false, contentAccessibility: true, documentAssembly: false },
  });
  const partes = [];
  doc.on("data", (b) => partes.push(b));
  const fim = new Promise((ok) => doc.on("end", () => ok(Buffer.concat(partes))));
  const VERDE = "#17603f", AZUL = "#0d2b3e", CINZA = "#5b6770";
  const L = 50, W = doc.page.width - 100;

  // cabeçalho
  try { doc.image(LOGO, L, 42, { height: 78 }); } catch { /* sem logo */ }
  doc.fillColor(AZUL).font("Helvetica-Bold").fontSize(13).text(c.rec_emitente, L + 80, 48, { width: W - 80 });
  doc.font("Helvetica").fontSize(9.5).fillColor(CINZA);
  if (c.rec_cnpj) doc.text(`CNPJ ${c.rec_cnpj}`, { width: W - 80 });
  doc.text(c.rec_endereco, { width: W - 80 });
  doc.text(c.rec_contato, { width: W - 80 });
  doc.moveTo(L, 132).lineTo(L + W, 132).lineWidth(2.5).strokeColor(VERDE).stroke();

  // título, número e valor
  doc.fillColor(AZUL).font("Helvetica-Bold").fontSize(26).text("RECIBO", L, 156);
  const caixa = (x, w, rot, val) => {
    doc.roundedRect(x, 152, w, 46, 5).lineWidth(1).strokeColor("#c9d3da").stroke();
    doc.font("Helvetica").fontSize(8.5).fillColor(CINZA).text(rot, x + 10, 159, { width: w - 20 });
    doc.font("Helvetica-Bold").fontSize(15).fillColor(AZUL).text(val, x + 10, 173, { width: w - 20 });
  };
  caixa(L + W - 330, 140, "Número", r.numero);
  caixa(L + W - 180, 180, "Valor", brl(r.valor));

  // corpo
  const docTxt = r.documento ? `, inscrito(a) no ${rotuloDocumento(r.documento)} sob o nº ${formatarDocumento(r.documento)}` : "";
  const endTxt = r.endereco ? `, com endereço em ${r.endereco}` : "";
  doc.font("Helvetica").fontSize(12.5).fillColor("#1d2a33");
  doc.text("", L, 236);
  doc.text("Recebemos de ", { continued: true, lineGap: 5, align: "left", width: W })
    .font("Helvetica-Bold").text(r.nome, { continued: true })
    .font("Helvetica").text(`${docTxt}${endTxt}, a importância de `, { continued: true })
    .font("Helvetica-Bold").text(`${brl(r.valor)} (${extenso(r.valor)})`, { continued: true })
    .font("Helvetica").text(", referente a ", { continued: true })
    .font("Helvetica-Bold").text(r.referente.replace(/[.\s]+$/, ""), { continued: true })
    .font("Helvetica").text(".");
  doc.moveDown(0.8);
  if (r.forma) { doc.text(`Forma de pagamento: ${r.forma}.`, { width: W, lineGap: 5 }); doc.moveDown(0.8); }
  doc.text("Para maior clareza, firmamos o presente recibo, dando plena e geral quitação do valor acima.", { width: W, lineGap: 5, align: "justify" });
  doc.moveDown(1.6);
  doc.text(`${c.rec_cidade}, ${dataExtenso(String(r.data).slice(0, 10))}.`, { width: W, align: "right" });

  // assinatura
  let ass = null;
  try { ass = await carregarAssinatura(); } catch (e) { console.error("Assinatura do recibo:", e.message); }
  const y = Math.max(doc.y + (ass ? 95 : 70), ass ? 545 : 520);
  if (ass) {
    try { doc.image(ass, L + W / 2 - 110, y - 72, { fit: [220, 68], align: "center", valign: "bottom" }); } catch (e) { console.error("Imagem da assinatura:", e.message); }
    protegerAssinatura(doc, r, L + W / 2 - 130, y - 80, 260, 84);
  }
  doc.moveTo(L + W / 2 - 150, y).lineTo(L + W / 2 + 150, y).lineWidth(0.8).strokeColor("#1d2a33").stroke();
  doc.font("Helvetica-Bold").fontSize(11).fillColor(AZUL).text(c.rec_assinante || c.rec_emitente, L, y + 6, { width: W, align: "center" });
  doc.font("Helvetica").fontSize(9.5).fillColor(CINZA);
  if (c.rec_cargo) doc.text(c.rec_cargo, { width: W, align: "center" });
  if (c.rec_assinante) doc.text(c.rec_emitente, { width: W, align: "center" });
  if (c.rec_cnpj) doc.text(`CNPJ ${c.rec_cnpj}`, { width: W, align: "center" });

  // rodapé
  const yb = doc.page.height - 82;
  const site = (process.env.URL_PAINEL || "https://atendimento.amigosdanatureza.org").replace(/\/$/, "").replace(/^https?:\/\//, "");
  doc.font("Helvetica").fontSize(8.5).fillColor(VERDE)
    .text(`Confira se este recibo é verdadeiro em ${site}/verificar com o número ${r.numero} e o código ${r.codigo}.`, L, yb - 16, { width: W, align: "center", lineBreak: false });
  doc.moveTo(L, yb).lineTo(L + W, yb).lineWidth(0.6).strokeColor("#dfe5e9").stroke();
  doc.font("Helvetica").fontSize(8).fillColor(CINZA)
    .text(`Recibo nº ${r.numero} · emitido em ${String(r.data).slice(0, 10).split("-").reverse().join("/")} · código de controle ${r.codigo}`, L, yb + 8, { width: W, align: "center", lineBreak: false });

  if (r.cancelado) {
    doc.save().rotate(-30, { origin: [doc.page.width / 2, doc.page.height / 2] })
      .font("Helvetica-Bold").fontSize(90).fillColor("#b53a22").opacity(0.18)
      .text("CANCELADO", 0, doc.page.height / 2 - 50, { width: doc.page.width, align: "center", lineBreak: false }).restore();
  }
  doc.end();
  return fim;
}

// Proteção por cima da assinatura: linhas onduladas e microtexto com o número do recibo.
// Quem recortar a assinatura leva junto o número e o código deste recibo, que podem ser conferidos.
function protegerAssinatura(doc, r, x, y, w, h) {
  doc.save();
  doc.rect(x, y, w, h).clip();
  doc.lineWidth(0.3).strokeColor("#1f7a52").opacity(0.35);
  for (let k = 0; k < 6; k++) {
    const base = y + 10 + k * (h / 6), fase = k * 0.9, amp = 3 + (k % 3);
    doc.moveTo(x, base);
    for (let t = 0; t <= w; t += 4) doc.lineTo(x + t, base + Math.sin(t / 11 + fase) * amp);
    doc.stroke();
  }
  doc.opacity(0.4).fillColor("#17603f").font("Helvetica").fontSize(3.6);
  const linha = `ANAP · RECIBO Nº ${r.numero} · CÓDIGO ${r.codigo} · VÁLIDO SÓ NESTE RECIBO · `.repeat(3);
  for (let k = 0; k < 3; k++) doc.text(linha, x - 10 - k * 17, y + 22 + k * 24, { lineBreak: false });
  doc.restore();
}

// ---------- dados ----------
export async function recibosDoPeriodo(periodo) {
  const filtro = periodo.length === 4 ? "YEAR(data) = ?" : "DATE_FORMAT(data, '%Y-%m') = ?";
  return (await q(`SELECT * FROM fin_recibos WHERE ${filtro} ORDER BY ano, seq`, [periodo])).map((r) => ({ ...r, valor: Number(r.valor) }));
}

export function planilhaRecibos(wb, recibos, MOEDA) {
  const ws = wb.addWorksheet("Recibos emitidos");
  [12, 12, 40, 20, 50, 16, 14].forEach((w, i) => (ws.getColumn(i + 1).width = w));
  const cab = ws.addRow(["Número", "Data", "Recebido de", "CPF/CNPJ", "Referente a", "Valor", "Situação"]);
  cab.font = { bold: true, color: { argb: "FFFFFFFF" } };
  cab.eachCell((c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF17603F" } }));
  for (const r of recibos) {
    ws.addRow([r.numero, new Date(String(r.data).slice(0, 10) + "T12:00:00Z"), r.nome, formatarDocumento(r.documento), r.referente, r.valor, r.cancelado ? "CANCELADO" : "Válido"]);
  }
  const validos = recibos.filter((r) => !r.cancelado);
  ws.addRow([]);
  ws.addRow(["", "", "", "", "Total de recibos válidos", validos.reduce((s, r) => s + r.valor, 0)]).font = { bold: true };
  ws.getColumn(2).numFmt = "dd/mm/yyyy";
  ws.getColumn(6).numFmt = MOEDA;
}

export async function criarRecibo(b, usuarioId) {
  const data = /^\d{4}-\d{2}-\d{2}$/.test(String(b.data)) ? b.data : null;
  const x = {
    data, nome: txt(b.nome, 200), documento: txt(b.documento, 30), endereco: txt(b.endereco, 300),
    email: txt(b.email, 190).replace(/\s+/g, "").toLowerCase(), valor: Math.round(Number(b.valor) * 100) / 100,
    referente: txt(b.referente, 600), forma: txt(b.forma, 80),
  };
  if (!x.data) return { erro: "Informe a data." };
  if (!x.nome) return { erro: "Informe o nome de quem pagou." };
  if (!(x.valor > 0)) return { erro: "Informe o valor." };
  if (!x.referente) return { erro: "Informe a que se refere o pagamento." };
  if (x.email && !/^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(x.email)) return { erro: "E-mail inválido." };
  const d = x.documento.replace(/\D/g, "");
  if (x.documento && d.length !== 11 && d.length !== 14) return { erro: "O CPF deve ter 11 números e o CNPJ, 14." };
  const ano = Number(x.data.slice(0, 4));
  for (let t = 0; t < 5; t++) {
    const m = await one("SELECT COALESCE(MAX(seq), 0) AS s FROM fin_recibos WHERE ano = ?", [ano]);
    const seq = Number(m.s) + 1, numero = `${ano}-${String(seq).padStart(3, "0")}`;
    try {
      const r = await q(`INSERT INTO fin_recibos (ano, seq, numero, data, nome, documento, endereco, email, valor, referente, forma, codigo, usuario_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, [ano, seq, numero, x.data, x.nome, x.documento, x.endereco, x.email, x.valor, x.referente, x.forma,
        crypto.randomBytes(5).toString("hex").toUpperCase(), usuarioId]);
      return { id: r.insertId, numero };
    } catch (e) {
      if (e.code !== "ER_DUP_ENTRY") throw e;
    }
  }
  return { erro: "Não consegui numerar o recibo. Tente de novo." };
}

export { cfgRecibo };
