import { respostaPronta } from "./respostas.js";
// Conversas ao vivo do atendimento do site: o visitante conversa na janelinha, a IA responde só com o
// conteúdo do site e a equipe acompanha tudo no painel, podendo assumir a conversa e responder ali mesmo.
import crypto from "node:crypto";
import { q, one } from "./db.js";

const DIAS_GUARDAR = 180; // conversas mais antigas que isso são apagadas (LGPD: guardar só o necessário)
const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");

export async function migrarConversas() {
  await q(`CREATE TABLE IF NOT EXISTS conversas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token_hash CHAR(64) NOT NULL UNIQUE,
    nome VARCHAR(80) NULL,
    pagina VARCHAR(255) NULL,
    status ENUM('ia','equipe','encerrada') NOT NULL DEFAULT 'ia',
    atendente_id INT NULL,
    nao_lidas INT NOT NULL DEFAULT 0,
    assunto VARCHAR(80) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (atualizado_em)
  ) CHARACTER SET utf8mb4`);
  await q(`CREATE TABLE IF NOT EXISTS conversa_msgs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversa_id INT NOT NULL,
    de ENUM('visitante','ia','equipe','sistema') NOT NULL,
    autor_id INT NULL,
    texto TEXT NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (conversa_id, id)
  ) CHARACTER SET utf8mb4`);
}

export async function limparConversasAntigas() {
  const velhas = await q("SELECT id FROM conversas WHERE atualizado_em < DATE_SUB(UTC_TIMESTAMP(), INTERVAL ? DAY)", [DIAS_GUARDAR]);
  for (const v of velhas) {
    await q("DELETE FROM conversa_msgs WHERE conversa_id = ?", [v.id]);
    await q("DELETE FROM conversas WHERE id = ?", [v.id]);
  }
}

async function msgsDepois(conversaId, depois) {
  const r = await q(
    `SELECT m.id, m.de, m.texto, m.criado_em, u.nome AS autor FROM conversa_msgs m LEFT JOIN usuarios u ON u.id = m.autor_id
     WHERE m.conversa_id = ? AND m.id > ? ORDER BY m.id LIMIT 200`, [conversaId, Number(depois) || 0]);
  // Para o visitante, só o primeiro nome de quem é da equipe.
  return r.map((m) => ({ id: m.id, de: m.de, texto: m.texto, criado_em: m.criado_em, autor: m.autor ? String(m.autor).split(" ")[0] : null }));
}
async function addMsg(conversaId, de, texto, autorId = null) {
  const r = await q("INSERT INTO conversa_msgs (conversa_id, de, autor_id, texto) VALUES (?,?,?,?)", [conversaId, de, autorId, texto]);
  await q("UPDATE conversas SET atualizado_em = UTC_TIMESTAMP() WHERE id = ?", [conversaId]);
  return r.insertId;
}

// Rotas públicas, usadas pela janelinha do site.
export function rotasPublicas(app, { assync, limitar, txt, assistenteAtivo, conversarAssistente, ASSUNTOS }) {
  async function acharConversa(token) {
    if (!token || typeof token !== "string" || token.length > 100) return null;
    return one("SELECT * FROM conversas WHERE token_hash = ?", [hash(token)]);
  }

  app.post("/api/publico/conversa", assync(async (req, res) => {
    const ip = req.ip || "?", b = req.body || {};
    if (!limitar("chat:h:" + ip, 20, 3600e3) || !limitar("chat:d:" + ip, 60, 24 * 3600e3))
      return res.status(429).json({ erro: "Você enviou muitas mensagens seguidas. Tente de novo mais tarde ou deixe uma mensagem para a equipe.", encaminhar: true });
    const texto = txt(b.texto, 1200);
    if (!texto) return res.status(400).json({ erro: "Escreva sua mensagem." });
    let token = typeof b.token === "string" ? b.token : "";
    let c = await acharConversa(token);
    if (!c) {
      if (!(await assistenteAtivo())) return res.status(503).json({ erro: "O atendimento está indisponível agora. Deixe sua mensagem para a equipe.", encaminhar: true });
      token = crypto.randomBytes(24).toString("base64url");
      const r = await q("INSERT INTO conversas (token_hash, nome, pagina) VALUES (?,?,?)", [hash(token), txt(b.nome, 80) || null, txt(b.pagina, 255) || null]);
      c = await one("SELECT * FROM conversas WHERE id = ?", [r.insertId]);
    } else if (b.nome && !c.nome) {
      await q("UPDATE conversas SET nome = ? WHERE id = ?", [txt(b.nome, 80), c.id]);
    }
    const depois = Number(b.depois) || 0;
    if (c.status === "encerrada") { await q("UPDATE conversas SET status = 'ia', atendente_id = NULL WHERE id = ?", [c.id]); c.status = "ia"; }
    await addMsg(c.id, "visitante", texto);
    await q("UPDATE conversas SET nao_lidas = nao_lidas + 1 WHERE id = ?", [c.id]);

    let encaminhar = false, assunto = c.assunto || "Outro assunto";
    if (c.status === "ia") {
      const hist = (await q("SELECT de, texto FROM conversa_msgs WHERE conversa_id = ? AND de <> 'sistema' ORDER BY id DESC LIMIT 12", [c.id]))
        .reverse().map((m) => ({ de: m.de === "visitante" ? "visitante" : "anap", texto: m.texto }));
      const nVis = Number((await one("SELECT COUNT(*) AS n FROM conversa_msgs WHERE conversa_id = ? AND de = 'visitante'", [c.id])).n);
      if (nVis > 10) {
        await addMsg(c.id, "ia", "Esta conversa ficou longa. Para continuar, deixe sua mensagem para a equipe da ANAP, que responde por e-mail.");
        encaminhar = true;
      } else if (respostaPronta(texto)) {
        await addMsg(c.id, "ia", respostaPronta(texto));
      } else if (!(await assistenteAtivo())) {
        await addMsg(c.id, "sistema", "O atendimento automático está indisponível agora. Deixe sua mensagem para a equipe, que responde por e-mail.");
        encaminhar = true;
      } else {
        const r = await conversarAssistente(hist, ASSUNTOS);
        if (r.ok) {
          await addMsg(c.id, "ia", r.resposta);
          encaminhar = !!r.encaminhar;
          if (ASSUNTOS.includes(r.assunto)) { assunto = r.assunto; await q("UPDATE conversas SET assunto = ? WHERE id = ?", [assunto, c.id]); }
        } else {
          await addMsg(c.id, "sistema", "Não consegui responder agora. Deixe sua mensagem para a equipe, que responde por e-mail.");
          encaminhar = true;
        }
      }
    }
    res.json({ token, modo: c.status, encaminhar, assunto, mensagens: await msgsDepois(c.id, depois) });
  }));

  // A janelinha pergunta de tempos em tempos se a equipe respondeu.
  app.get("/api/publico/conversa", assync(async (req, res) => {
    if (!limitar("chatget:" + (req.ip || "?"), 40, 60e3)) return res.status(429).json({ erro: "Aguarde um pouco." });
    const c = await acharConversa(String(req.query.token || ""));
    if (!c) return res.status(404).json({ erro: "Conversa não encontrada." });
    res.json({ modo: c.status, mensagens: await msgsDepois(c.id, req.query.depois) });
  }));
}

// Rotas do painel (equipe logada).
export function rotasPainel(painel, { assync, txt }) {
  painel.get("/conversas", assync(async (req, res) => {
    const filtro = req.query.filtro === "todas" ? "todas" : "ativas";
    const onde = filtro === "ativas" ? "WHERE c.status <> 'encerrada' AND c.atualizado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)" : "";
    const itens = await q(
      `SELECT c.id, c.nome, c.pagina, c.status, c.nao_lidas, c.assunto, c.criado_em, c.atualizado_em, u.nome AS atendente,
        (SELECT texto FROM conversa_msgs m WHERE m.conversa_id = c.id ORDER BY m.id DESC LIMIT 1) AS ultima,
        (SELECT COUNT(*) FROM conversa_msgs m WHERE m.conversa_id = c.id AND m.de = 'visitante') AS perguntas
       FROM conversas c LEFT JOIN usuarios u ON u.id = c.atendente_id ${onde} ORDER BY c.atualizado_em DESC LIMIT 100`);
    res.json({ itens: itens.map((x) => ({ ...x, ultima: x.ultima ? String(x.ultima).slice(0, 140) : "", perguntas: Number(x.perguntas) })) });
  }));

  painel.get("/conversas/:id", assync(async (req, res) => {
    const id = Number(req.params.id);
    const c = await one("SELECT c.*, u.nome AS atendente FROM conversas c LEFT JOIN usuarios u ON u.id = c.atendente_id WHERE c.id = ?", [id]);
    if (!c) return res.status(404).json({ erro: "Conversa não encontrada." });
    await q("UPDATE conversas SET nao_lidas = 0 WHERE id = ?", [id]);
    const msgs = await q(`SELECT m.id, m.de, m.texto, m.criado_em, u.nome AS autor FROM conversa_msgs m LEFT JOIN usuarios u ON u.id = m.autor_id
      WHERE m.conversa_id = ? AND m.id > ? ORDER BY m.id`, [id, Number(req.query.depois) || 0]);
    delete c.token_hash;
    res.json({ conversa: c, mensagens: msgs });
  }));

  async function mudar(id, status, atendenteId, aviso) {
    await q("UPDATE conversas SET status = ?, atendente_id = ? WHERE id = ?", [status, atendenteId, id]);
    if (aviso) await addMsg(id, "sistema", aviso);
  }
  const primeiro = (n) => String(n || "").split(" ")[0];

  painel.post("/conversas/:id/assumir", assync(async (req, res) => {
    const id = Number(req.params.id);
    const c = await one("SELECT status, atendente_id FROM conversas WHERE id = ?", [id]);
    if (!c) return res.status(404).json({ erro: "Conversa não encontrada." });
    if (!(c.status === "equipe" && c.atendente_id === req.usuario.id))
      await mudar(id, "equipe", req.usuario.id, `${primeiro(req.usuario.nome)}, da equipe da ANAP, entrou na conversa.`);
    res.json({ ok: true });
  }));
  painel.post("/conversas/:id/mensagem", assync(async (req, res) => {
    const id = Number(req.params.id), texto = txt(req.body?.texto, 2000);
    if (!texto) return res.status(400).json({ erro: "Escreva a mensagem." });
    const c = await one("SELECT status, atendente_id FROM conversas WHERE id = ?", [id]);
    if (!c) return res.status(404).json({ erro: "Conversa não encontrada." });
    // Responder já assume a conversa: a IA para de responder.
    if (c.status !== "equipe") await mudar(id, "equipe", req.usuario.id, `${primeiro(req.usuario.nome)}, da equipe da ANAP, entrou na conversa.`);
    else if (c.atendente_id !== req.usuario.id) await q("UPDATE conversas SET atendente_id = ? WHERE id = ?", [req.usuario.id, id]);
    await addMsg(id, "equipe", texto, req.usuario.id);
    res.json({ ok: true });
  }));
  painel.post("/conversas/:id/devolver", assync(async (req, res) => {
    await mudar(Number(req.params.id), "ia", null, "O atendimento automático voltou a responder.");
    res.json({ ok: true });
  }));
  painel.post("/conversas/:id/encerrar", assync(async (req, res) => {
    await mudar(Number(req.params.id), "encerrada", null, "A equipe encerrou esta conversa. Se precisar, é só escrever de novo.");
    res.json({ ok: true });
  }));
}

export async function conversasAtivas() {
  const r = await one(`SELECT COUNT(*) AS n, COALESCE(SUM(nao_lidas),0) AS nl FROM conversas
    WHERE status <> 'encerrada' AND atualizado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)`);
  return { ativas: Number(r.n), naoLidas: Number(r.nl) };
}
