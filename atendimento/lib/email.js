// Envio de e-mails (resposta ao visitante e aviso à equipe) por SMTP.
import nodemailer from "nodemailer";

let transporte = null;

export function emailConfigurado() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function obterTransporte() {
  if (!transporte) {
    const porta = Number(process.env.SMTP_PORT || 465);
    transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: porta,
      secure: porta === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporte;
}

// Envia e devolve { ok, erro }. Nunca lança erro para não travar o atendimento.
export async function enviarEmail({ para, copia, assunto, texto, responderPara, anexos }) {
  if (!emailConfigurado()) return { ok: false, erro: "Envio de e-mail ainda não configurado no servidor" };
  if (process.env.EMAIL_SIMULADO === "1") {
    console.log(`[e-mail simulado] para=${para}${copia ? " cc=" + copia : ""} assunto=${assunto} anexos=${(anexos || []).map((a) => a.filename + " (" + a.content.length + " bytes)").join(", ")}\n${texto}\n`);
    return { ok: true };
  }
  try {
    await obterTransporte().sendMail({
      from: process.env.EMAIL_REMETENTE || process.env.SMTP_USER,
      to: para,
      cc: copia || undefined,
      replyTo: responderPara || process.env.EMAIL_RESPONDER_PARA || undefined,
      subject: assunto,
      text: texto,
      html: emHtml(texto),
      attachments: anexos || undefined,
    });
    return { ok: true };
  } catch (e) {
    console.error("Falha no envio de e-mail:", e.message);
    return { ok: false, erro: String(e.message || e).slice(0, 290) };
  }
}

// Versão HTML simples do mesmo texto: links clicáveis, assinatura em cinza e citação discreta.
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const links = (t) => t.replace(/https?:\/\/[^\s<>"]+[^\s<>".,;:!?)]/g, (u) => `<a href="${u}" style="color:#17603f">${u.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>`)
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1" style="color:#17603f">$1</a>');
export function emHtml(texto) {
  const [corpo, ...resto] = texto.split("\n--\n");
  let assin = resto.join("\n--\n"), cit = "";
  const k = assin.indexOf("\n\n> ");
  if (k >= 0) { cit = assin.slice(k + 2).replace(/^> /, ""); assin = assin.slice(0, k); }
  const p = (t) => links(esc(t)).replace(/\n/g, "<br>");
  const [l1, ...ls] = assin.split("\n");
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1d2a33;max-width:640px">
<div>${p(corpo.trim())}</div>
${assin ? `<div style="margin-top:22px;padding-top:12px;border-top:3px solid #17603f;font-size:13px;color:#4a5660"><strong style="color:#0d2b3e;font-size:14px">${esc(l1)}</strong><br>${p(ls.join("\n"))}</div>` : ""}
${cit ? `<div style="margin-top:16px;font-size:12px;color:#7a858c;border-left:3px solid #dfe5e9;padding-left:10px">${p(cit)}</div>` : ""}
</div>`;
}
