// Gera conhecimento/site.md com o texto das páginas do site, para a IA consultar.
// Uso: node scripts/gerar-conhecimento.mjs <pasta-do-site>
import fs from "node:fs";
import path from "node:path";

const site = process.argv[2];
if (!site) {
  console.error("Uso: node scripts/gerar-conhecimento.mjs <pasta-do-site>");
  process.exit(1);
}

const PAGINAS = [
  ["index.html", "Página inicial", "https://amigosdanatureza.org/"],
  ["sobre.html", "Sobre a ANAP", "https://amigosdanatureza.org/sobre.html"],
  ["eventos.html", "Eventos", "https://amigosdanatureza.org/eventos.html"],
  ["publicacoes.html", "Publicações e Editora", "https://amigosdanatureza.org/publicacoes.html"],
  ["educacao.html", "Educação", "https://amigosdanatureza.org/educacao.html"],
  ["instituto.html", "Instituto ANAP", "https://amigosdanatureza.org/instituto.html"],
  ["contato.html", "Contato", "https://amigosdanatureza.org/contato.html"],
  ["metodologia-atlas.html", "Metodologia dos Atlas", "https://amigosdanatureza.org/metodologia-atlas.html"],
];

const ENTIDADES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", middot: "·", rarr: "→", larr: "←", hellip: "…", ordm: "º", ordf: "ª", copy: "©" };

function texto(html) {
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  let h = m ? m[0] : html;
  h = h
    .replace(/<(script|style|svg|noscript|template|form)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, url, t) => `${t} (${url})`)
    .replace(/<(h[1-4])[^>]*>/gi, "\n\n## ")
    .replace(/<\/(h[1-4])>/gi, "\n")
    .replace(/<(li)[^>]*>/gi, "\n- ")
    .replace(/<(br|\/p|\/div|\/section|\/article|\/li|\/tr|\/dd|\/dt)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (s, n) => ENTIDADES[n.toLowerCase()] ?? s);
  return h
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l, i, arr) => l && l !== "-" && l !== "##" && !(l === arr[i - 1]))
    .join("\n");
}

const partes = [
  "# Conteúdo do site amigosdanatureza.org",
  `Gerado automaticamente em ${new Date().toISOString().slice(0, 10)} a partir das páginas do site.`,
];
for (const [arq, titulo, url] of PAGINAS) {
  const p = path.join(site, arq);
  if (!fs.existsSync(p)) continue;
  partes.push(`\n\n========== PÁGINA: ${titulo} (${url}) ==========\n`);
  partes.push(texto(fs.readFileSync(p, "utf8")));
}

// Notícias publicadas: só título e link (o texto completo fica no site).
const pn = path.join(site, "noticias");
if (fs.existsSync(pn)) {
  const itens = [];
  for (const f of fs.readdirSync(pn).filter((f) => f.endsWith(".html"))) {
    const h = fs.readFileSync(path.join(pn, f), "utf8");
    const t = (h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
    if (t) itens.push(`- ${texto(t)} (https://amigosdanatureza.org/noticias/${f})`);
  }
  if (itens.length) partes.push("\n\n========== NOTÍCIAS PUBLICADAS NO PORTAL ANAP NOTÍCIAS ==========\n" + itens.join("\n"));
}

const saida = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "conhecimento", "site.md");
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.writeFileSync(saida, partes.join("\n") + "\n");
console.log(`Gerado ${saida} (${fs.statSync(saida).size} bytes)`);
