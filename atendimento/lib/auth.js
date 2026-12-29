// Login da equipe: senhas com bcrypt, sessão em cookie HttpOnly guardada no banco.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { q, one } from "./db.js";

const COOKIE = "anap_sessao";
const HORAS = 12; // sessão expira em 12 horas
const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");

export async function criarSessao(res, usuarioId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await q("INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? HOUR))", [hash(token), usuarioId, HORAS]);
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: HORAS * 3600e3,
    path: "/",
  });
}

export async function encerrarSessao(req, res) {
  const t = lerCookie(req);
  if (t) await q("DELETE FROM sessoes WHERE token_hash = ?", [hash(t)]);
  res.clearCookie(COOKIE, { path: "/" });
}

function lerCookie(req) {
  const c = req.headers.cookie || "";
  const m = c.split(/;\s*/).find((p) => p.startsWith(COOKIE + "="));
  return m ? decodeURIComponent(m.slice(COOKIE.length + 1)) : null;
}

export async function exigirLogin(req, res, next) {
  try {
    const t = lerCookie(req);
    if (t) {
      const u = await one(
        `SELECT u.id, u.nome, u.email, u.papel, u.recebe_avisos, u.trocar_senha FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token_hash = ? AND s.expira_em > UTC_TIMESTAMP() AND u.ativo = 1`,
        [hash(t)]
      );
      if (u) {
        req.usuario = u;
        req.tokenHash = hash(t);
        // Enquanto a senha inicial não for trocada, só é possível criar a nova senha.
        const livre = ["/eu", "/eu/senha", "/logout"].includes(req.path);
        if (u.trocar_senha && !livre) return res.status(403).json({ erro: "Crie a sua senha antes de usar o painel." });
        return next();
      }
    }
    res.status(401).json({ erro: "Entre com seu e-mail e senha." });
  } catch (e) {
    next(e);
  }
}

export function exigirAdmin(req, res, next) {
  if (req.usuario?.papel === "admin") return next();
  res.status(403).json({ erro: "Só administradores podem fazer isso." });
}

export const gerarHash = (senha) => bcrypt.hash(senha, 12);
export const conferirSenha = (senha, h) => bcrypt.compare(senha, h);

// Cria o primeiro administrador a partir das variáveis de ambiente, se ainda não houver ninguém.
export async function garantirAdmin() {
  const email = process.env.ADMIN_EMAIL, senha = process.env.ADMIN_SENHA_INICIAL;
  // ADMIN_REDEFINIR_SENHA=<código qualquer>: volta a senha do ADMIN_EMAIL para ADMIN_SENHA_INICIAL
  // uma única vez por código (a pessoa cria a própria senha no próximo acesso).
  const cod = process.env.ADMIN_REDEFINIR_SENHA;
  if (cod && email && senha) {
    const feito = await one("SELECT valor FROM config WHERE chave = 'redefinicao_admin'");
    if (!feito || feito.valor !== cod) {
      const r = await q("UPDATE usuarios SET senha_hash = ?, trocar_senha = 1, ativo = 1 WHERE email = ?", [await gerarHash(senha), email.toLowerCase()]);
      await q("INSERT INTO config (chave, valor) VALUES ('redefinicao_admin', ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)", [cod]);
      if (r.affectedRows) { await q("DELETE FROM sessoes WHERE usuario_id IN (SELECT id FROM usuarios WHERE email = ?)", [email.toLowerCase()]); console.log(`Senha de ${email} redefinida para a senha inicial.`); }
    }
  }
  const r = await one("SELECT COUNT(*) AS n FROM usuarios");
  if (Number(r.n) > 0) return;
  if (!email || !senha) {
    console.warn("Nenhum usuário cadastrado. Defina ADMIN_EMAIL e ADMIN_SENHA_INICIAL para criar o primeiro administrador.");
    return;
  }
  await q("INSERT INTO usuarios (nome, email, senha_hash, papel, trocar_senha) VALUES (?, ?, ?, 'admin', 1)", [
    process.env.ADMIN_NOME || "Administrador", email.toLowerCase(), await gerarHash(senha),
  ]);
  console.log(`Administrador inicial criado: ${email}`);
}

export async function limparSessoesVencidas() {
  await q("DELETE FROM sessoes WHERE expira_em < UTC_TIMESTAMP()");
}
