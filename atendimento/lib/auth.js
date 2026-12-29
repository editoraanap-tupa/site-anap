// Login da equipe: senhas com bcrypt, sessão em cookie HttpOnly guardada no banco.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { q, one } from "./db.js";

const COOKIE = "anap_sessao";
const DIAS = 7;
const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");

export async function criarSessao(res, usuarioId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await q("INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? DAY))", [hash(token), usuarioId, DIAS]);
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: DIAS * 864e5,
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
        `SELECT u.id, u.nome, u.email, u.papel, u.recebe_avisos FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token_hash = ? AND s.expira_em > UTC_TIMESTAMP() AND u.ativo = 1`,
        [hash(t)]
      );
      if (u) {
        req.usuario = u;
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
  const r = await one("SELECT COUNT(*) AS n FROM usuarios");
  if (Number(r.n) > 0) return;
  const email = process.env.ADMIN_EMAIL, senha = process.env.ADMIN_SENHA_INICIAL;
  if (!email || !senha) {
    console.warn("Nenhum usuário cadastrado. Defina ADMIN_EMAIL e ADMIN_SENHA_INICIAL para criar o primeiro administrador.");
    return;
  }
  await q("INSERT INTO usuarios (nome, email, senha_hash, papel) VALUES (?, ?, ?, 'admin')", [
    process.env.ADMIN_NOME || "Administrador", email.toLowerCase(), await gerarHash(senha),
  ]);
  console.log(`Administrador inicial criado: ${email}`);
}

export async function limparSessoesVencidas() {
  await q("DELETE FROM sessoes WHERE expira_em < UTC_TIMESTAMP()");
}
