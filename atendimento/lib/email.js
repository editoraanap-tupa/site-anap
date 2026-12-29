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
export async function enviarEmail({ para, assunto, texto, responderPara }) {
  if (!emailConfigurado()) return { ok: false, erro: "Envio de e-mail ainda não configurado no servidor" };
  if (process.env.EMAIL_SIMULADO === "1") {
    console.log(`[e-mail simulado] para=${para} assunto=${assunto}\n${texto}\n`);
    return { ok: true };
  }
  try {
    await obterTransporte().sendMail({
      from: process.env.EMAIL_REMETENTE || process.env.SMTP_USER,
      to: para,
      replyTo: responderPara || process.env.EMAIL_RESPONDER_PARA || undefined,
      subject: assunto,
      text: texto,
    });
    return { ok: true };
  } catch (e) {
    console.error("Falha no envio de e-mail:", e.message);
    return { ok: false, erro: String(e.message || e).slice(0, 290) };
  }
}
