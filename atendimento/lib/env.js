// Lê o arquivo .env (fora do repositório, só no servidor) antes de tudo: CHAVE=valor por linha.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arq = process.env.ARQUIVO_ENV || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env");
if (fs.existsSync(arq)) {
  for (const linha of fs.readFileSync(arq, "utf8").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
