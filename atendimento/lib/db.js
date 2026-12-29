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
  `CREATE TABLE IF NOT EXISTS config (
    chave VARCHAR(60) PRIMARY KEY,
    valor TEXT NOT NULL
  ) CHARACTER SET utf8mb4`,
];

export const CONFIG_PADRAO = {
  ia_ativa: "1",
  ia_responde_sozinha: "1",
  limite_mensal_usd: "80",
  email_avisos: "",
  assinatura:
    "Equipe ANAP – Associação Amigos da Natureza da Alta Paulista\nTupã-SP · amigosdanatureza.org",
};

export async function migrar() {
  for (const sql of TABELAS) await q(sql);
  for (const [k, v] of Object.entries(CONFIG_PADRAO)) {
    await q("INSERT IGNORE INTO config (chave, valor) VALUES (?, ?)", [k, v]);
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
