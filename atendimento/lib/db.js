import fs from "node:fs";
// Banco de dados (MySQL/MariaDB). As credenciais vêm de variáveis de ambiente.
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: "utf8mb4",
  connectionLimit: 5,
  dateStrings: true,
  timezone: "Z",
});

export async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function one(sql, params = []) {
  const rows = await q(sql, params);
  return rows[0] || null;
}

const TABELAS = [
  `CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    senha_hash VARCHAR(100) NOT NULL,
    papel ENUM('admin','atendente') NOT NULL DEFAULT 'atendente',
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    recebe_avisos TINYINT(1) NOT NULL DEFAULT 1,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS sessoes (
    token_hash CHAR(64) PRIMARY KEY,
    usuario_id INT NOT NULL,
    expira_em DATETIME NOT NULL,
    INDEX (usuario_id)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS mensagens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    protocolo VARCHAR(20) NOT NULL UNIQUE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(190) NOT NULL,
    telefone VARCHAR(40) NULL,
    assunto VARCHAR(80) NOT NULL,
    mensagem TEXT NOT NULL,
    pagina VARCHAR(255) NULL,
    status ENUM('nova','aguardando','respondida_ia','respondida','arquivada') NOT NULL DEFAULT 'nova',
    responsavel_id INT NULL,
    setor_id INT NULL,
    ia_situacao VARCHAR(30) NULL,
    ia_sugestao TEXT NULL,
    ia_motivo VARCHAR(500) NULL,
    ia_resumo VARCHAR(300) NULL,
    lida TINYINT(1) NOT NULL DEFAULT 0,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX (status), INDEX (criado_em)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS eventos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mensagem_id INT NOT NULL,
    tipo ENUM('resposta','nota','sistema') NOT NULL,
    autor ENUM('equipe','ia','automatico','sistema') NOT NULL,
    usuario_id INT NULL,
    texto TEXT NOT NULL,
    email_enviado TINYINT(1) NOT NULL DEFAULT 0,
    email_erro VARCHAR(300) NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (mensagem_id)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS conhecimento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    conteudo TEXT NOT NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    usuario_id INT NULL,
    atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS uso_ia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mensagem_id INT NULL,
    modelo VARCHAR(60) NOT NULL,
    tokens_entrada INT NOT NULL DEFAULT 0,
    tokens_cache_leitura INT NOT NULL DEFAULT 0,
    tokens_cache_escrita INT NOT NULL DEFAULT 0,
    tokens_saida INT NOT NULL DEFAULT 0,
    custo_usd DECIMAL(10,5) NOT NULL DEFAULT 0,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (criado_em)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS setores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    descricao VARCHAR(1000) NOT NULL,
    assuntos VARCHAR(500) NOT NULL DEFAULT '',
    emails VARCHAR(500) NOT NULL DEFAULT '',
    padrao TINYINT(1) NOT NULL DEFAULT 0,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    ordem INT NOT NULL DEFAULT 0
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS usuario_setor (
    usuario_id INT NOT NULL,
    setor_id INT NOT NULL,
    PRIMARY KEY (usuario_id, setor_id)
  ) CHARACTER SET utf8mb4`,
  `CREATE TABLE IF NOT EXISTS config (
    chave VARCHAR(60) PRIMARY KEY,
    valor TEXT NOT NULL
  ) CHARACTER SET utf8mb4`,
];

export const CONFIG_PADRAO = {
  ia_ativa: "1",
  ia_responde_sozinha: "1",
  assistente_ativo: "1",
  so_padrao: "1",
  limite_mensal_usd: "80",
  email_avisos: "",
  texto_encaminhamento:
    "Prezado(a) {nome},\n\nAgradecemos o seu contato com a ANAP. Sua mensagem foi recebida e encaminhada ao setor responsável ({setor}). Em breve você receberá notícias por este e-mail.\n\nAtenciosamente,",
  assinatura: [
    "Associação Amigos da Natureza da Alta Paulista (ANAP)",
    "Pessoa de Direito Privado Sem Fins Lucrativos · Fundada em 14 de setembro de 2003",
    "Rua Bolívia, 88 | Jardim América | Tupã-SP | CEP 17605-310",
    "Telefone: (14) 99808-5947 | editoraanap@gmail.com",
    "",
    "Site: https://www.amigosdanatureza.org/",
    "Editora ANAP: https://www.editoraanap.org/",
    "Estante da ANAP: https://www.estantedaanap.org/",
    "Periódicos: https://publicacoes.amigosdanatureza.org.br/",
    "Eventos: https://www.amigosdanatureza.org/eventos.html",
    "EDAN: https://www.edan.org.br",
    "EducaANAP: https://educaanap.org.br",
  ].join("\n"),
};

export const ASSUNTOS = [
  "Institucional (sobre a ANAP)", "Livros e Editora ANAP", "Revistas científicas (periódicos)", "Eventos",
  "Educação ambiental (EducaANAP e cursos EDAN)", "Instituto ANAP e Atlas", "Parcerias e apoio", "Imprensa", "Outro assunto",
];

// Setores para onde as mensagens são encaminhadas, seguindo a estrutura da ANAP (diretoria, departamentos e projetos).
// Tudo pode ser renomeado, ajustado ou desligado no painel.
export const SETORES_INICIAIS = [
  ["Administração geral da ANAP", "Institucional: a associação, diretoria, associados, sede, documentos, declarações, imprensa, sugestões, reclamações e tudo o que não for de outro setor.", "Institucional (sobre a ANAP),Imprensa,Outro assunto", 1],
  ["Editora ANAP (livros)", "Livros e e-books: publicar livro ou capítulo, ISBN, Conselho Editorial, Qualis Livro, Estante da ANAP, download ou compra de livros.", "Livros e Editora ANAP", 0],
  ["Editor-chefe dos periódicos", "Revistas científicas (periódicos) da ANAP: submissão de artigos, normas, avaliação por pares, prazos, situação de um artigo, publicação e indexação.", "Revistas científicas (periódicos)", 0],
  ["Gestão de eventos", "Departamento de Eventos: congressos, simpósios, fóruns e palestras, inscrições, envio de trabalhos para eventos, programação, certificados de eventos e anais.", "Eventos", 0],
  ["Educação ambiental", "Departamento de Educação Ambiental: EducaANAP (Eco Legal Interativo), cursos EDAN e certificados de curso, palestras em escolas.", "Educação ambiental (EducaANAP e cursos EDAN)", 0],
  ["Instituto ANAP (pesquisa e Atlas)", "Departamento de Estudo e Pesquisa Científica e Instituto ANAP: pesquisas, Atlas de Tupã, de São Paulo e do Brasil, dados e mapas.", "Instituto ANAP e Atlas", 0],
  ["Planejamento e fomento (parcerias)", "Parcerias, convênios, apoio, patrocínio e projetos com órgãos públicos, universidades, escolas e organizações.", "Parcerias e apoio", 0],
];

export async function migrar() {
  for (const sql of TABELAS) await q(sql);
  const col = await q("SHOW COLUMNS FROM mensagens LIKE 'setor_id'");
  if (!col.length) await q("ALTER TABLE mensagens ADD COLUMN setor_id INT NULL AFTER responsavel_id");
  const ts = await q("SHOW COLUMNS FROM usuarios LIKE 'trocar_senha'");
  if (!ts.length) await q("ALTER TABLE usuarios ADD COLUMN trocar_senha TINYINT(1) NOT NULL DEFAULT 0 AFTER recebe_avisos");
  const n = await q("SELECT COUNT(*) AS n FROM setores");
  if (Number(n[0].n) === 0) {
    let i = 0;
    for (const [nome, descricao, assuntos, padrao] of SETORES_INICIAIS) {
      await q("INSERT INTO setores (nome, descricao, assuntos, padrao, ordem) VALUES (?,?,?,?,?)", [nome, descricao, assuntos, padrao, i++]);
    }
  }
  for (const [k, v] of Object.entries(CONFIG_PADRAO)) {
    await q("INSERT IGNORE INTO config (chave, valor) VALUES (?, ?)", [k, v]);
  }
  // Diretrizes e respostas-modelo enviadas pela ANAP (30/12/2026): entram uma vez na base de conhecimento, editáveis no painel.
  const semente = await q("SELECT valor FROM config WHERE chave = 'kb_modelos_v1'");
  if (!semente.length) {
    const arq = new URL("../conhecimento/modelos-anap.json", import.meta.url);
    const itens = JSON.parse(fs.readFileSync(arq, "utf8"));
    for (const it of itens) {
      const ja = await q("SELECT id FROM conhecimento WHERE titulo = ?", [it.titulo]);
      if (!ja.length) await q("INSERT INTO conhecimento (titulo, conteudo) VALUES (?, ?)", [it.titulo, it.conteudo]);
    }
    await q("INSERT IGNORE INTO config (chave, valor) VALUES ('kb_modelos_v1', '1')");
  }
}

export async function lerConfig() {
  const rows = await q("SELECT chave, valor FROM config");
  const c = { ...CONFIG_PADRAO };
  for (const r of rows) c[r.chave] = r.valor;
  return c;
}

export async function gravarConfig(chave, valor) {
  await q(
    "INSERT INTO config (chave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)",
    [chave, String(valor)]
  );
}
