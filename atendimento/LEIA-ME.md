# Atendimento ANAP: caixa de mensagens do site + painel da equipe

Servidor Node.js (Express + MySQL) que:

1. recebe as mensagens do formulário "Deixe sua mensagem" da página de Contato;
2. pede à IA do Claude para ler cada mensagem usando **só** o conteúdo do site (`conhecimento/site.md`) e os textos que a equipe cadastra no painel;
3. escolhe o setor responsável (Administração geral, Editora, Editor-chefe dos periódicos, Gestão de eventos, Educação ambiental, Instituto ANAP, Planejamento e fomento; todos editáveis no painel);
4. se a resposta está no site, responde sozinha por e-mail (pode ser desligado no painel); senão, manda a confirmação padrão "sua mensagem foi encaminhada ao setor responsável", avisa o setor por e-mail e deixa um rascunho de resposta no painel;
5. oferece o painel em `/painel/` com login, lista do que falta responder, setor, situação, responsável, anotações internas, histórico, base de conhecimento, perguntas que a IA não soube responder, limite de gasto mensal da IA, equipe e exportação em CSV.

Se a IA estiver sem chave, sem créditos ou no limite do mês, a mensagem vai direto para a equipe: nada se perde.

## Colocar no ar (Hostinger, site Node.js)

- Pasta raiz do app: `atendimento/`, arquivo de entrada `server.js`, Node 22.
- Criar um banco MySQL e cadastrar as variáveis de `.env.exemplo` como variáveis de ambiente do site Node.js no hPanel (as senhas e a chave da API ficam só lá, nunca no GitHub).
- As tabelas são criadas sozinhas na primeira execução, e o primeiro administrador vem de `ADMIN_EMAIL` / `ADMIN_SENHA_INICIAL` (troque a senha no primeiro acesso).

## Site

- `site/trecho-contato.html` é o bloco do formulário para `contato.html` (trocar `data-api` pelo endereço do servidor) e `site/mensagem.js` vai para `js/` do site.

## Atualizar o que a IA sabe do site

Depois de mudanças grandes no site:

```
node scripts/gerar-conhecimento.mjs <pasta-do-site>
```

e publique de novo. Perguntas que o site não responde podem ser ensinadas direto no painel, em "Base de conhecimento".

## Painel administrativo: Financeiro e Contabilidade

- Menu lateral por área (Atendimento, Financeiro, Contabilidade). Para uma área nova, acrescente um bloco em `areas()` no `public/painel/painel.js`.
- Financeiro (só administradores): despesas e entradas no modelo da "Movimentação de caixa" da ANAP, notas anexadas, extratos por conta e mês, recibos numerados (AAAA-001) em PDF, planilha do mês/ano e malote ZIP.
- Todo dia `fin_dia_envio` (padrão 10) o servidor fecha o mês anterior: envia sozinho à contabilidade (se ligado) ou manda lembrete aos administradores.
- Contabilidade: login com papel `contabilidade`, criado em Financeiro › Configurações. Só consulta e baixa; não vê atendimento nem configurações.
- Arquivos (notas e extratos) ficam no banco, conferidos pelo conteúdo (PDF/JPG/PNG, até 10 MB) e cifrados com AES-256-GCM. **Defina `FIN_CHAVE`** (32 bytes em base64) e guarde uma cópia: sem ela os arquivos não abrem. Sem a chave, o envio de arquivos é recusado (só para teste local: FIN_SEM_CIFRA=1).
- Todo acesso, download, envio e exclusão de documento financeiro vai para `fin_auditoria` (visível em Financeiro › Configurações).
- Nenhum dado financeiro fica no repositório: a planilha antiga entra pelo botão de importar no painel.
