// Servidor do atendimento ANAP: recebe as mensagens do site e serve o painel da equipe.
import "./lib/env.js";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import express from "express";
import { q, one, migrar, lerConfig, gravarConfig, ASSUNTOS } from "./lib/db.js";
import { criarSessao, encerrarSessao, exigirLogin, exigirAdmin, gerarHash, conferirSenha, garantirAdmin, limparSessoesVencidas } from "./lib/auth.js";
import { enviarEmail, emailConfigurado } from "./lib/email.js";
import { analisarMensagem, conversarAssistente, iaConfigurada, gastoDoMes, textoDoSite, MODELO } from "./lib/ia.js";
import { migrarFin, rotasFinanceiro, rotasContabilidade, verificarFechamento } from "./lib/financeiro.js";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

const ORIGENS = (process.env.ORIGENS_PERMITIDAS ||
  "https://amigosdanatureza.org,https://www.amigosdanatureza.org,https://editoraanap-tupa.github.io")
  .split(",").map((s) => s.trim()).filter(Boolean);

const STATUS = ["nova", "aguardando", "respondida_ia", "respondida", "arquivada"];

app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "same-origin");
  res.set("X-Frame-Options", "DENY");
  res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  res.set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if (req.path.startsWith("/api")) res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "64kb" }));

// ---------- utilidades ----------
const limites = new Map();
function limitar(chave, max, janelaMs) {
  const agora = Date.now();
  const l = (limites.get(chave) || []).filter((t) => agora - t < janelaMs);
  if (l.length >= max) return false;
  l.push(agora);
  limites.set(chave, l);
  return true;
}
setInterval(() => limites.clear(), 6 * 3600e3).unref();

const txt = (v, max) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, max);
const emailValido = (e) => /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/.test(e);
const assync = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const primeiroNome = (n) => String(n).trim().split(/\s+/)[0];

async function novoProtocolo() {
  const ano = new Date().getUTCFullYear();
  for (let i = 0; i < 5; i++) {
    const p = `ANAP-${ano}-${crypto.randomInt(100000, 999999)}`;
    if (!(await one("SELECT id FROM mensagens WHERE protocolo = ?", [p]))) return p;
  }
  return `ANAP-${ano}-${Date.now()}`;
}

async function evento(mensagemId, tipo, autor, texto, extra = {}) {
  await q("INSERT INTO eventos (mensagem_id, tipo, autor, usuario_id, texto, email_enviado, email_erro) VALUES (?,?,?,?,?,?,?)", [
    mensagemId, tipo, autor, extra.usuarioId || null, texto, extra.enviado ? 1 : 0, extra.erro || null,
  ]);
}

function rodape(cfg, m) {
  return `\n\nProtocolo do seu atendimento: ${m.protocolo}\n\n--\n${cfg.assinatura}\n\n> Sua mensagem: "${m.mensagem.slice(0, 400)}${m.mensagem.length > 400 ? "…" : ""}"`;
}

const listaEmails = (t) => String(t || "").split(/[,;\s]+/).filter(emailValido);

async function setorPadrao() {
  return (await one("SELECT * FROM setores WHERE ativo = 1 ORDER BY padrao DESC, ordem, id LIMIT 1")) || null;
}
async function setorPorAssunto(assunto) {
  const ss = await q("SELECT * FROM setores WHERE ativo = 1 ORDER BY ordem, id");
  return ss.find((x) => x.assuntos.split(",").map((a) => a.trim()).includes(assunto)) || ss.find((x) => x.padrao) || ss[0] || null;
}

// Quem recebe o aviso: e-mails do setor + pessoas ligadas ao setor. Sem ninguém, vai para o setor padrão; sem ninguém lá, para toda a equipe.
async function emailsDoSetor(setorId, cfg) {
  const juntar = async (id) => {
    const st = id ? await one("SELECT emails FROM setores WHERE id = ?", [id]) : null;
    const us = id ? await q("SELECT u.email FROM usuario_setor x JOIN usuarios u ON u.id = x.usuario_id WHERE x.setor_id = ? AND u.ativo = 1 AND u.recebe_avisos = 1", [id]) : [];
    return [...listaEmails(st?.emails), ...us.map((u) => u.email)];
  };
  let lista = await juntar(setorId);
  if (!lista.length) { const p = await setorPadrao(); if (p && p.id !== setorId) lista = await juntar(p.id); }
  if (!lista.length) lista = (await q("SELECT email FROM usuarios WHERE ativo = 1 AND recebe_avisos = 1 AND papel <> 'contabilidade'")).map((u) => u.email);
  return [...new Set([...lista, ...listaEmails(cfg.email_avisos)])];
}

async function avisarSetor(m, setorId, cfg, resumo, motivo) {
  const para = await emailsDoSetor(setorId, cfg);
  if (!para.length) return;
  const st = setorId ? await one("SELECT nome FROM setores WHERE id = ?", [setorId]) : null;
  const link = (process.env.URL_PAINEL || "").replace(/\/$/, "");
  await enviarEmail({
    para: para.join(","),
    assunto: `[Painel ANAP] ${motivo || "Nova mensagem para responder"}${st ? " – " + st.nome : ""}: ${m.assunto}`,
    texto: `Há uma mensagem do site para ${st ? "o setor " + st.nome : "a equipe"} responder.\n\nDe: ${m.nome}\nAssunto: ${m.assunto}\nResumo: ${resumo || m.mensagem.slice(0, 200)}\nProtocolo: ${m.protocolo}\n\nAbra o painel para responder${link ? `: ${link}/painel/#/m/${m.id}` : "."}`,
  });
}

// ---------- processamento de uma mensagem nova ----------
async function processar(id) {
  const m = await one("SELECT * FROM mensagens WHERE id = ?", [id]);
  if (!m) return;
  const cfg = await lerConfig();
  let ia = { ok: false, erro: "IA desligada no painel" };
  if (cfg.ia_ativa === "1") ia = await analisarMensagem(m);

  if (ia.ok && ia.setor && (await one("SELECT id FROM setores WHERE id = ? AND ativo = 1", [ia.setor]))) {
    await q("UPDATE mensagens SET setor_id = ? WHERE id = ?", [ia.setor, id]);
    m.setor_id = ia.setor;
  }
  if (ia.ok) {
    await q("UPDATE mensagens SET ia_situacao = ?, ia_sugestao = ?, ia_motivo = ?, ia_resumo = ? WHERE id = ?", [
      ia.spam ? "spam" : ia.situacao, ia.resposta, txt(ia.falta, 500) || null, txt(ia.resumo, 300), id,
    ]);
    if (ia.spam) {
      await q("UPDATE mensagens SET status = 'arquivada' WHERE id = ?", [id]);
      await evento(id, "sistema", "sistema", "A IA marcou como spam e arquivou. Nenhum e-mail foi enviado.");
      return;
    }
    if (ia.situacao === "responder" && cfg.ia_responde_sozinha === "1") {
      const corpo = ia.resposta + rodape(cfg, m);
      const r = await enviarEmail({ para: m.email, assunto: `Re: ${m.assunto} – ANAP (protocolo ${m.protocolo})`, texto: corpo });
      await evento(id, "resposta", "ia", ia.resposta, { enviado: r.ok, erro: r.erro });
      if (r.ok) {
        await q("UPDATE mensagens SET status = 'respondida_ia' WHERE id = ?", [id]);
        return;
      }
    }
  } else {
    await evento(id, "sistema", "sistema", `A IA não analisou esta mensagem: ${ia.erro}. Ela seguiu para a equipe.`);
  }

  // Encaminha ao setor responsável: confirmação padrão para a pessoa e aviso para o setor.
  const st = m.setor_id ? await one("SELECT nome FROM setores WHERE id = ?", [m.setor_id]) : null;
  const conf = (cfg.texto_encaminhamento || "")
    .replaceAll("{nome}", primeiroNome(m.nome))
    .replaceAll("{setor}", st ? st.nome : "equipe da ANAP")
    .replaceAll("{protocolo}", m.protocolo) + rodape(cfg, m);
  const r = await enviarEmail({ para: m.email, assunto: `Recebemos sua mensagem – ANAP (protocolo ${m.protocolo})`, texto: conf });
  await evento(id, "resposta", "automatico", `Confirmação automática: mensagem recebida e encaminhada${st ? " para " + st.nome : ""}.`, { enviado: r.ok, erro: r.erro });
  await q("UPDATE mensagens SET status = 'aguardando' WHERE id = ? AND status = 'nova'", [id]);
  await avisarSetor(m, m.setor_id, cfg, ia.ok ? ia.resumo : null);
}

// ---------- rotas públicas (formulário do site) ----------
function cors(req, res, next) {
  const o = req.headers.origin;
  if (o && ORIGENS.includes(o)) {
    res.set("Access-Control-Allow-Origin", o);
    res.set("Vary", "Origin");
    res.set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    res.set("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
}
app.use("/api/publico", cors);

app.get("/api/publico/assuntos", (req, res) => res.json({ assuntos: ASSUNTOS }));
// Conferência pública de recibo: só confirma número, data, valor e situação (sem dados pessoais além das iniciais).
app.get("/api/publico/recibo", assync(async (req, res) => {
  if (!limitar("recibo:" + req.ip, 20, 15 * 60e3)) return res.status(429).json({ erro: "Muitas consultas. Aguarde alguns minutos." });
  const numero = txt(req.query.numero, 20), codigo = txt(req.query.codigo, 10).toUpperCase();
  if (!/^\d{4}-\d{3,}$/.test(numero) || !/^[0-9A-F]{10}$/.test(codigo)) return res.status(400).json({ erro: "Confira o número (ex.: 2027-001) e o código de 10 letras e números." });
  const r = await one("SELECT numero, data, valor, nome, cancelado FROM fin_recibos WHERE numero = ? AND codigo = ?", [numero, codigo]);
  if (!r) return res.json({ encontrado: false });
  const iniciais = String(r.nome).replace(/[^\p{L}\s]/gu, " ").trim().split(/\s+/).filter((p) => p && !/^(de|da|do|das|dos|e)$/i.test(p)).map((p) => p[0].toUpperCase() + ".").join(" ");
  res.json({ encontrado: true, numero: r.numero, data: String(r.data).slice(0, 10), valor: Number(r.valor), pagador: iniciais, cancelado: !!r.cancelado });
}));

app.post("/api/publico/mensagem", assync(async (req, res) => {
  const b = req.body || {};
  if (b.site) return res.json({ ok: true, protocolo: "ANAP-0" }); // armadilha para robôs
  const ip = req.ip || "?";
  if (!limitar("ip:" + ip, 5, 3600e3)) return res.status(429).json({ erro: "Muitas mensagens em pouco tempo. Tente de novo mais tarde." });
  const m = {
    nome: txt(b.nome, 150), email: txt(b.email, 190).toLowerCase(), telefone: txt(b.telefone, 40),
    assunto: ASSUNTOS.includes(b.assunto) ? b.assunto : "Outro assunto",
    mensagem: txt(b.mensagem, 5000), pagina: txt(b.pagina, 255),
  };
  if (m.nome.length < 2) return res.status(400).json({ erro: "Informe seu nome." });
  if (!emailValido(m.email)) return res.status(400).json({ erro: "Informe um e-mail válido para receber a resposta." });
  if (m.mensagem.length < 5) return res.status(400).json({ erro: "Escreva sua mensagem." });
  if (b.consentimento !== true) return res.status(400).json({ erro: "É preciso concordar com o uso dos seus dados para responder." });
  if (!limitar("email:" + m.email, 5, 24 * 3600e3)) return res.status(429).json({ erro: "Recebemos várias mensagens deste e-mail hoje. Aguarde a resposta da equipe." });

  const protocolo = await novoProtocolo();
  const setor = await setorPorAssunto(m.assunto);
  const r = await q("INSERT INTO mensagens (protocolo, nome, email, telefone, assunto, mensagem, pagina, setor_id) VALUES (?,?,?,?,?,?,?,?)", [
    protocolo, m.nome, m.email, m.telefone || null, m.assunto, m.mensagem, m.pagina || null, setor?.id || null,
  ]);
  res.json({ ok: true, protocolo });
  processar(r.insertId).catch((e) => console.error("Erro ao processar mensagem", r.insertId, e));
}));

// ---------- assistente do site (janelinha de conversa) ----------
// A janelinha só aparece no site quando este endereço diz que está ativa: chave da API colocada,
// IA ligada no painel, assistente ligado e o limite mensal de gasto ainda não atingido.
async function assistenteAtivo() {
  if (!iaConfigurada()) return false;
  const cfg = await lerConfig();
  if (cfg.ia_ativa !== "1" || cfg.assistente_ativo !== "1") return false;
  const lim = Number(cfg.limite_mensal_usd || 0);
  return !(lim > 0 && (await gastoDoMes()).total >= lim);
}
app.get("/api/publico/assistente", assync(async (req, res) => {
  res.json({ ativo: await assistenteAtivo(), assuntos: ASSUNTOS });
}));
app.post("/api/publico/assistente", assync(async (req, res) => {
  const ip = req.ip || "?";
  // Limites por visitante: 20 perguntas por hora e 60 por dia.
  if (!limitar("chat:h:" + ip, 20, 3600e3) || !limitar("chat:d:" + ip, 60, 24 * 3600e3))
    return res.status(429).json({ erro: "Você fez muitas perguntas seguidas. Tente de novo mais tarde ou deixe uma mensagem para a equipe.", encaminhar: true });
  const h = Array.isArray(req.body?.historico) ? req.body.historico.slice(-12) : [];
  const historico = h.map((x) => ({ de: x?.de === "anap" ? "anap" : "visitante", texto: txt(x?.texto, 1200) })).filter((x) => x.texto);
  if (!historico.length || historico[historico.length - 1].de !== "visitante") return res.status(400).json({ erro: "Escreva sua pergunta." });
  if (historico.filter((x) => x.de === "visitante").length > 8)
    return res.json({ resposta: "Esta conversa ficou longa. Para continuar, deixe sua mensagem para a equipe da ANAP, que responde por e-mail.", encaminhar: true, assunto: "Outro assunto" });
  if (!(await assistenteAtivo())) return res.status(503).json({ erro: "O assistente está indisponível agora. Deixe sua mensagem para a equipe.", encaminhar: true });
  const r = await conversarAssistente(historico, ASSUNTOS);
  if (!r.ok) return res.status(503).json({ erro: "Não consegui responder agora. Deixe sua mensagem para a equipe, que responde por e-mail.", encaminhar: true });
  res.json({ resposta: r.resposta, encaminhar: !!r.encaminhar, assunto: ASSUNTOS.includes(r.assunto) ? r.assunto : "Outro assunto" });
}));

// ---------- login ----------
app.post("/api/login", assync(async (req, res) => {
  const email = txt(req.body?.email, 190).replace(/\s+/g, "").toLowerCase(), senha = String(req.body?.senha || "");
  if (!limitar("login:" + req.ip, 10, 15 * 60e3)) return res.status(429).json({ erro: "Muitas tentativas. Aguarde 15 minutos." });
  const bloqueio = "loginerro:" + email;
  if ((limites.get(bloqueio) || []).filter((t) => Date.now() - t < 30 * 60e3).length >= 8)
    return res.status(429).json({ erro: "Muitas tentativas com este e-mail. Aguarde 30 minutos." });
  const u = await one("SELECT * FROM usuarios WHERE email = ? AND ativo = 1", [email]);
  if (!u || !(await conferirSenha(senha, u.senha_hash))) { limitar(bloqueio, 1e9, 30 * 60e3); return res.status(401).json({ erro: "E-mail ou senha incorretos." }); }
  limites.delete(bloqueio);
  await criarSessao(res, u.id);
  res.json({ ok: true });
}));
app.post("/api/logout", assync(async (req, res) => { await encerrarSessao(req, res); res.json({ ok: true }); }));

// Daqui para baixo, só a equipe logada.
const painel = express.Router();
painel.use(exigirLogin);
// O escritório de contabilidade só vê a área da contabilidade (e a própria senha).
painel.use((req, res, next) => {
  if (req.usuario.papel !== "contabilidade") return next();
  if (req.path === "/eu" || req.path === "/eu/senha" || req.path.startsWith("/contabilidade/")) return next();
  res.status(403).json({ erro: "Este acesso é só da área da contabilidade." });
});
painel.use("/financeiro", rotasFinanceiro(exigirAdmin));
painel.use("/contabilidade", rotasContabilidade());
app.use("/api", painel);

painel.get("/eu", assync(async (req, res) => {
  const ss = await q("SELECT setor_id FROM usuario_setor WHERE usuario_id = ?", [req.usuario.id]);
  res.json({ ...req.usuario, setores: ss.map((x) => x.setor_id) });
}));
painel.patch("/eu/senha", assync(async (req, res) => {
  const { atual, nova } = req.body || {};
  const u = await one("SELECT senha_hash, trocar_senha FROM usuarios WHERE id = ?", [req.usuario.id]);
  // No primeiro acesso a pessoa acabou de digitar a senha inicial para entrar: não pedimos de novo.
  if (!u.trocar_senha && !(await conferirSenha(String(atual || ""), u.senha_hash))) return res.status(400).json({ erro: "A senha atual não confere." });
  if (String(nova || "").length < 12) return res.status(400).json({ erro: "A nova senha precisa ter pelo menos 12 caracteres." });
  await q("UPDATE usuarios SET senha_hash = ?, trocar_senha = 0 WHERE id = ?", [await gerarHash(String(nova)), req.usuario.id]);
  // Trocar a senha encerra as outras sessões abertas (outros computadores/celulares).
  await q("DELETE FROM sessoes WHERE usuario_id = ? AND token_hash <> ?", [req.usuario.id, req.tokenHash]);
  res.json({ ok: true });
}));
painel.patch("/eu/avisos", assync(async (req, res) => {
  await q("UPDATE usuarios SET recebe_avisos = ? WHERE id = ?", [req.body?.recebe_avisos ? 1 : 0, req.usuario.id]);
  res.json({ ok: true });
}));

painel.get("/resumo", assync(async (req, res) => {
  const cont = await q("SELECT status, COUNT(*) AS n FROM mensagens GROUP BY status");
  const porStatus = Object.fromEntries(STATUS.map((s) => [s, 0]));
  for (const c of cont) porStatus[c.status] = Number(c.n);
  const naoLidas = await one("SELECT COUNT(*) AS n FROM mensagens WHERE lida = 0 AND status <> 'arquivada'");
  const semana = await q("SELECT DATE(criado_em) AS dia, COUNT(*) AS n FROM mensagens WHERE criado_em >= DATE_SUB(UTC_DATE(), INTERVAL 13 DAY) GROUP BY DATE(criado_em) ORDER BY dia");
  const cfg = await lerConfig();
  const gasto = await gastoDoMes();
  const porSetor = await q(`SELECT s.id, s.nome, COUNT(m.id) AS n FROM setores s LEFT JOIN mensagens m ON m.setor_id = s.id AND m.status IN ('nova','aguardando')
    WHERE s.ativo = 1 GROUP BY s.id, s.nome ORDER BY s.ordem, s.id`);
  res.json({
    porSetor: porSetor.map((x) => ({ ...x, n: Number(x.n) })),
    porStatus, paraResponder: porStatus.nova + porStatus.aguardando, naoLidas: Number(naoLidas.n), ultimosDias: semana,
    ia: { configurada: iaConfigurada(), ativa: cfg.ia_ativa === "1", respondeSozinha: cfg.ia_responde_sozinha === "1", modelo: MODELO, gastoMes: gasto.total, chamadasMes: gasto.chamadas, limite: Number(cfg.limite_mensal_usd) },
    email: { configurado: emailConfigurado() },
  });
}));

painel.get("/mensagens", assync(async (req, res) => {
  const filtro = String(req.query.filtro || "responder");
  const where = [], p = [];
  if (filtro === "responder") where.push("m.status IN ('nova','aguardando')");
  else if (STATUS.includes(filtro)) { where.push("m.status = ?"); p.push(filtro); }
  else if (filtro === "minhas") { where.push("m.responsavel_id = ? AND m.status IN ('nova','aguardando')"); p.push(req.usuario.id); }
  else if (filtro === "meus_setores") { where.push("m.setor_id IN (SELECT setor_id FROM usuario_setor WHERE usuario_id = ?) AND m.status IN ('nova','aguardando')"); p.push(req.usuario.id); }
  if (req.query.setor) { where.push("m.setor_id = ?"); p.push(Number(req.query.setor)); }
  const busca = txt(req.query.busca, 100);
  if (busca) {
    where.push("(m.nome LIKE ? OR m.email LIKE ? OR m.mensagem LIKE ? OR m.protocolo LIKE ? OR m.assunto LIKE ?)");
    const b = `%${busca.replace(/[%_]/g, "\\$&")}%`;
    p.push(b, b, b, b, b);
  }
  const pag = Math.max(1, Number(req.query.pagina) || 1);
  const rows = await q(
    `SELECT m.id, m.protocolo, m.nome, m.email, m.assunto, LEFT(m.mensagem, 160) AS trecho, m.status, m.lida, m.ia_situacao, m.ia_resumo,
            m.criado_em, m.atualizado_em, u.nome AS responsavel, s.nome AS setor
       FROM mensagens m LEFT JOIN usuarios u ON u.id = m.responsavel_id LEFT JOIN setores s ON s.id = m.setor_id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY m.criado_em DESC LIMIT 50 OFFSET ?`, [...p, (pag - 1) * 50]);
  res.json({ itens: rows });
}));

painel.get("/mensagens/:id", assync(async (req, res) => {
  const m = await one("SELECT m.*, u.nome AS responsavel, s.nome AS setor FROM mensagens m LEFT JOIN usuarios u ON u.id = m.responsavel_id LEFT JOIN setores s ON s.id = m.setor_id WHERE m.id = ?", [req.params.id]);
  if (!m) return res.status(404).json({ erro: "Mensagem não encontrada." });
  if (!m.lida) await q("UPDATE mensagens SET lida = 1 WHERE id = ?", [m.id]);
  const eventos = await q("SELECT e.*, u.nome AS usuario FROM eventos e LEFT JOIN usuarios u ON u.id = e.usuario_id WHERE e.mensagem_id = ? ORDER BY e.criado_em, e.id", [m.id]);
  const anteriores = await q("SELECT id, protocolo, assunto, status, criado_em FROM mensagens WHERE email = ? AND id <> ? ORDER BY criado_em DESC LIMIT 10", [m.email, m.id]);
  res.json({ mensagem: m, eventos, anteriores });
}));

painel.post("/mensagens/:id/responder", assync(async (req, res) => {
  const m = await one("SELECT * FROM mensagens WHERE id = ?", [req.params.id]);
  if (!m) return res.status(404).json({ erro: "Mensagem não encontrada." });
  const texto = txt(req.body?.texto, 10000);
  if (texto.length < 2) return res.status(400).json({ erro: "Escreva a resposta." });
  if (/\[COMPLETAR/i.test(texto)) return res.status(400).json({ erro: "A resposta ainda tem trechos [COMPLETAR: ...]. Preencha antes de enviar." });
  const cfg = await lerConfig();
  const r = await enviarEmail({ para: m.email, assunto: `Re: ${m.assunto} – ANAP (protocolo ${m.protocolo})`, texto: texto + rodape(cfg, m) });
  await evento(m.id, "resposta", "equipe", texto, { usuarioId: req.usuario.id, enviado: r.ok, erro: r.erro });
  if (!r.ok) return res.status(502).json({ erro: `A resposta foi guardada, mas o e-mail não saiu: ${r.erro}` });
  await q("UPDATE mensagens SET status = 'respondida', responsavel_id = COALESCE(responsavel_id, ?) WHERE id = ?", [req.usuario.id, m.id]);
  res.json({ ok: true });
}));

painel.post("/mensagens/:id/nota", assync(async (req, res) => {
  const texto = txt(req.body?.texto, 5000);
  if (!texto) return res.status(400).json({ erro: "Escreva a anotação." });
  if (!(await one("SELECT id FROM mensagens WHERE id = ?", [req.params.id]))) return res.status(404).json({ erro: "Mensagem não encontrada." });
  await evento(req.params.id, "nota", "equipe", texto, { usuarioId: req.usuario.id });
  res.json({ ok: true });
}));

painel.patch("/mensagens/:id", assync(async (req, res) => {
  const b = req.body || {};
  const m = await one("SELECT id, status FROM mensagens WHERE id = ?", [req.params.id]);
  if (!m) return res.status(404).json({ erro: "Mensagem não encontrada." });
  if (b.status !== undefined) {
    if (!STATUS.includes(b.status)) return res.status(400).json({ erro: "Situação inválida." });
    await q("UPDATE mensagens SET status = ? WHERE id = ?", [b.status, m.id]);
    await evento(m.id, "sistema", "sistema", `${req.usuario.nome} mudou a situação para "${NOMES_STATUS[b.status]}".`);
  }
  if (b.responsavel_id !== undefined) {
    const rid = b.responsavel_id ? Number(b.responsavel_id) : null;
    const u = rid ? await one("SELECT nome FROM usuarios WHERE id = ? AND ativo = 1", [rid]) : null;
    if (rid && !u) return res.status(400).json({ erro: "Responsável inválido." });
    await q("UPDATE mensagens SET responsavel_id = ? WHERE id = ?", [rid, m.id]);
    await evento(m.id, "sistema", "sistema", u ? `${req.usuario.nome} passou o atendimento para ${u.nome}.` : `${req.usuario.nome} tirou o responsável.`);
  }
  if (b.setor_id !== undefined) {
    const st = await one("SELECT id, nome FROM setores WHERE id = ?", [Number(b.setor_id)]);
    if (!st) return res.status(400).json({ erro: "Setor inválido." });
    await q("UPDATE mensagens SET setor_id = ? WHERE id = ?", [st.id, m.id]);
    await evento(m.id, "sistema", "sistema", `${req.usuario.nome} encaminhou para o setor ${st.nome}.`);
    const full = await one("SELECT * FROM mensagens WHERE id = ?", [m.id]);
    if (["nova", "aguardando"].includes(full.status)) avisarSetor(full, st.id, await lerConfig(), full.ia_resumo, "Mensagem encaminhada").catch(() => {});
  }
  if (b.lida !== undefined) await q("UPDATE mensagens SET lida = ? WHERE id = ?", [b.lida ? 1 : 0, m.id]);
  res.json({ ok: true });
}));
const NOMES_STATUS = { nova: "Nova", aguardando: "Para responder", respondida_ia: "Respondida pela IA", respondida: "Respondida", arquivada: "Arquivada" };

painel.post("/mensagens/:id/sugerir", assync(async (req, res) => {
  const m = await one("SELECT * FROM mensagens WHERE id = ?", [req.params.id]);
  if (!m) return res.status(404).json({ erro: "Mensagem não encontrada." });
  const ia = await analisarMensagem(m);
  if (!ia.ok) return res.status(503).json({ erro: ia.erro });
  await q("UPDATE mensagens SET ia_situacao = ?, ia_sugestao = ?, ia_motivo = ?, ia_resumo = ? WHERE id = ?", [
    ia.spam ? "spam" : ia.situacao, ia.resposta, txt(ia.falta, 500) || null, txt(ia.resumo, 300), m.id,
  ]);
  res.json({ ok: true, sugestao: ia.resposta, situacao: ia.situacao, falta: ia.falta });
}));

painel.delete("/mensagens/:id", exigirAdmin, assync(async (req, res) => {
  await q("DELETE FROM eventos WHERE mensagem_id = ?", [req.params.id]);
  await q("UPDATE uso_ia SET mensagem_id = NULL WHERE mensagem_id = ?", [req.params.id]);
  await q("DELETE FROM mensagens WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
}));

painel.get("/exportar.csv", exigirAdmin, assync(async (req, res) => {
  const rows = await q("SELECT protocolo, criado_em, nome, email, telefone, assunto, status, mensagem FROM mensagens ORDER BY criado_em DESC");
  const cel = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
  const linhas = ["protocolo;data;nome;email;telefone;assunto;situacao;mensagem", ...rows.map((r) => [r.protocolo, r.criado_em, r.nome, r.email, r.telefone, r.assunto, NOMES_STATUS[r.status], r.mensagem].map(cel).join(";"))];
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", 'attachment; filename="mensagens-anap.csv"');
  res.send("\ufeff" + linhas.join("\r\n"));
}));

// ---------- base de conhecimento ----------
painel.get("/conhecimento", assync(async (req, res) => {
  const itens = await q("SELECT k.id, k.titulo, k.conteudo, k.ativo, k.atualizado_em, u.nome AS autor FROM conhecimento k LEFT JOIN usuarios u ON u.id = k.usuario_id ORDER BY k.titulo");
  const site = textoDoSite();
  const lacunas = await q(`SELECT id, protocolo, assunto, ia_resumo, ia_motivo, criado_em FROM mensagens
    WHERE ia_situacao = 'encaminhar' AND ia_motivo IS NOT NULL AND ia_motivo <> '' ORDER BY criado_em DESC LIMIT 30`);
  res.json({ itens, lacunas, site: { tamanho: site.length, palavras: site.split(/\s+/).length, gerado: (site.match(/Gerado automaticamente em (\S+)/) || [])[1] || null, texto: site } });
}));
painel.post("/conhecimento", assync(async (req, res) => {
  const titulo = txt(req.body?.titulo, 200), conteudo = txt(req.body?.conteudo, 20000);
  if (!titulo || !conteudo) return res.status(400).json({ erro: "Preencha a pergunta ou tema e a resposta." });
  const r = await q("INSERT INTO conhecimento (titulo, conteudo, usuario_id) VALUES (?,?,?)", [titulo, conteudo, req.usuario.id]);
  res.json({ ok: true, id: r.insertId });
}));
painel.put("/conhecimento/:id", assync(async (req, res) => {
  const titulo = txt(req.body?.titulo, 200), conteudo = txt(req.body?.conteudo, 20000);
  if (!titulo || !conteudo) return res.status(400).json({ erro: "Preencha a pergunta ou tema e a resposta." });
  await q("UPDATE conhecimento SET titulo = ?, conteudo = ?, ativo = ?, usuario_id = ? WHERE id = ?", [titulo, conteudo, req.body?.ativo === false ? 0 : 1, req.usuario.id, req.params.id]);
  res.json({ ok: true });
}));
painel.delete("/conhecimento/:id", assync(async (req, res) => {
  await q("DELETE FROM conhecimento WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
}));

// ---------- configurações e equipe ----------
painel.get("/config", assync(async (req, res) => res.json(await lerConfig())));
painel.put("/config", exigirAdmin, assync(async (req, res) => {
  const b = req.body || {};
  if (b.ia_ativa !== undefined) await gravarConfig("ia_ativa", b.ia_ativa ? "1" : "0");
  if (b.ia_responde_sozinha !== undefined) await gravarConfig("ia_responde_sozinha", b.ia_responde_sozinha ? "1" : "0");
  if (b.assistente_ativo !== undefined) await gravarConfig("assistente_ativo", b.assistente_ativo ? "1" : "0");
  if (b.limite_mensal_usd !== undefined) {
    const v = Number(b.limite_mensal_usd);
    if (!(v >= 0 && v <= 10000)) return res.status(400).json({ erro: "Limite inválido." });
    await gravarConfig("limite_mensal_usd", v);
  }
  if (b.email_avisos !== undefined) await gravarConfig("email_avisos", txt(b.email_avisos, 500));
  if (b.assinatura !== undefined) await gravarConfig("assinatura", txt(b.assinatura, 600));
  if (b.texto_encaminhamento !== undefined) {
    const t = txt(b.texto_encaminhamento, 2000);
    if (t.length < 10) return res.status(400).json({ erro: "Escreva o texto da confirmação." });
    await gravarConfig("texto_encaminhamento", t);
  }
  res.json({ ok: true });
}));

painel.get("/usuarios", assync(async (req, res) => {
  const us = await q("SELECT id, nome, email, papel, ativo, recebe_avisos, criado_em FROM usuarios WHERE papel <> 'contabilidade' ORDER BY nome");
  const ligs = await q("SELECT usuario_id, setor_id FROM usuario_setor");
  res.json({ itens: us.map((u) => ({ ...u, setores: ligs.filter((l) => l.usuario_id === u.id).map((l) => l.setor_id) })) });
}));
painel.post("/usuarios", exigirAdmin, assync(async (req, res) => {
  const nome = txt(req.body?.nome, 120), email = txt(req.body?.email, 190).toLowerCase(), senha = String(req.body?.senha || "");
  const papel = req.body?.papel === "admin" ? "admin" : "atendente";
  if (!nome || !emailValido(email)) return res.status(400).json({ erro: "Preencha nome e e-mail válidos." });
  if (senha.length < 12) return res.status(400).json({ erro: "A senha inicial precisa ter pelo menos 12 caracteres." });
  if (await one("SELECT id FROM usuarios WHERE email = ?", [email])) return res.status(400).json({ erro: "Já existe alguém com este e-mail." });
  const r = await q("INSERT INTO usuarios (nome, email, senha_hash, papel, trocar_senha) VALUES (?,?,?,?,1)", [nome, email, await gerarHash(senha), papel]);
  await gravarSetoresDoUsuario(r.insertId, req.body?.setores);
  res.json({ ok: true });
}));
painel.patch("/usuarios/:id", exigirAdmin, assync(async (req, res) => {
  const id = Number(req.params.id), b = req.body || {};
  if (await one("SELECT id FROM usuarios WHERE id = ? AND papel = 'contabilidade'", [id])) return res.status(400).json({ erro: "O acesso da contabilidade é gerenciado no Financeiro." });
  if (id === req.usuario.id && (b.ativo === false || b.papel === "atendente")) return res.status(400).json({ erro: "Você não pode tirar o seu próprio acesso de administrador." });
  if (b.ativo !== undefined) { await q("UPDATE usuarios SET ativo = ? WHERE id = ?", [b.ativo ? 1 : 0, id]); if (!b.ativo) await q("DELETE FROM sessoes WHERE usuario_id = ?", [id]); }
  if (Array.isArray(b.setores)) await gravarSetoresDoUsuario(id, b.setores);
  if (b.papel) await q("UPDATE usuarios SET papel = ? WHERE id = ?", [b.papel === "admin" ? "admin" : "atendente", id]);
  if (b.senha) {
    if (String(b.senha).length < 12) return res.status(400).json({ erro: "A senha precisa ter pelo menos 12 caracteres." });
    await q("UPDATE usuarios SET senha_hash = ?, trocar_senha = ? WHERE id = ?", [await gerarHash(String(b.senha)), id === req.usuario.id ? 0 : 1, id]);
    await q("DELETE FROM sessoes WHERE usuario_id = ?", [id]);
  }
  res.json({ ok: true });
}));

async function gravarSetoresDoUsuario(id, setores) {
  if (!Array.isArray(setores)) return;
  await q("DELETE FROM usuario_setor WHERE usuario_id = ?", [id]);
  for (const sid of setores.map(Number).filter(Boolean)) await q("INSERT IGNORE INTO usuario_setor (usuario_id, setor_id) VALUES (?, ?)", [id, sid]);
}

// ---------- setores ----------
painel.get("/setores", assync(async (req, res) => {
  res.json({ itens: await q("SELECT * FROM setores ORDER BY ordem, id"), assuntos: ASSUNTOS });
}));
function lerSetor(b) {
  return {
    nome: txt(b.nome, 120), descricao: txt(b.descricao, 1000),
    assuntos: (Array.isArray(b.assuntos) ? b.assuntos : []).filter((a) => ASSUNTOS.includes(a)).join(","),
    emails: listaEmails(b.emails).join(", "), ativo: b.ativo === false ? 0 : 1,
  };
}
painel.post("/setores", exigirAdmin, assync(async (req, res) => {
  const x = lerSetor(req.body || {});
  if (!x.nome || !x.descricao) return res.status(400).json({ erro: "Preencha o nome e o que o setor atende." });
  await q("INSERT INTO setores (nome, descricao, assuntos, emails, ativo, ordem) VALUES (?,?,?,?,?, 99)", [x.nome, x.descricao, x.assuntos, x.emails, x.ativo]);
  res.json({ ok: true });
}));
painel.put("/setores/:id", exigirAdmin, assync(async (req, res) => {
  const x = lerSetor(req.body || {});
  if (!x.nome || !x.descricao) return res.status(400).json({ erro: "Preencha o nome e o que o setor atende." });
  const atual = await one("SELECT padrao FROM setores WHERE id = ?", [req.params.id]);
  if (!atual) return res.status(404).json({ erro: "Setor não encontrado." });
  if (atual.padrao && !x.ativo) return res.status(400).json({ erro: "O setor padrão não pode ser desligado." });
  await q("UPDATE setores SET nome = ?, descricao = ?, assuntos = ?, emails = ?, ativo = ? WHERE id = ?", [x.nome, x.descricao, x.assuntos, x.emails, x.ativo, req.params.id]);
  res.json({ ok: true });
}));

// ---------- arquivos do painel ----------
app.use("/verificar", express.static(path.join(aqui, "public", "verificar"), { index: "index.html", maxAge: "1h" }));
app.use("/painel", express.static(path.join(aqui, "public", "painel"), { index: "index.html", maxAge: "1h" }));
app.get("/", (req, res) => res.redirect("/painel/"));
app.get("/saude", (req, res) => res.json({ ok: true }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: "Erro no servidor. Tente de novo." });
});

// ---------- início ----------
const porta = Number(process.env.PORT || 3000);
// Sem "await" no topo do arquivo: a Hostinger (LiteSpeed) carrega o app com require().
app.listen(porta, () => console.log(`Atendimento ANAP rodando na porta ${porta}`));
async function preparar(tentativa = 1) {
  try {
    await migrar();
    await migrarFin();
    await garantirAdmin();
    await limparSessoesVencidas();
  } catch (e) {
    console.error(`Falha ao preparar o banco de dados (tentativa ${tentativa}):`, e.message);
    setTimeout(() => preparar(tentativa + 1), Math.min(60, 5 * tentativa) * 1000).unref();
  }
}
preparar();
setInterval(() => limparSessoesVencidas().catch(() => {}), 6 * 3600e3).unref();
// Fechamento mensal do financeiro (envio ou lembrete no dia configurado, padrão dia 10).
setInterval(() => verificarFechamento().catch((e) => console.error("Fechamento do financeiro:", e.message)), 3600e3).unref();
setTimeout(() => verificarFechamento().catch(() => {}), 120e3).unref();
