// Respostas prontas: perguntas comuns respondidas na hora, sem chamar a IA (custo zero).
// Só entram aqui informações que já estão no site. Perguntas longas ou diferentes vão para a IA.

const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

// Cada item: "todas" = cada grupo precisa ter ao menos uma palavra presente.
const RESPOSTAS = [
  {
    todas: [["oi", "ola", "bom dia", "boa tarde", "boa noite", "hello"]], curta: 3,
    resposta: "Olá! Em que posso ajudar? Posso informar sobre livros e e-books, revistas científicas, eventos, cursos e projetos da ANAP.",
  },
  {
    todas: [["obrigad", "valeu", "agradeco", "grato", "grata"]], curta: 6,
    resposta: "Por nada! Se precisar de mais alguma coisa, é só escrever aqui.",
  },
  {
    todas: [["fundad", "fundacao", "quando surgiu", "desde quando", "ano de criacao", "quantos anos"]],
    resposta: "A ANAP (Associação Amigos da Natureza da Alta Paulista) foi fundada em 14 de setembro de 2003, em Tupã-SP. Conheça a nossa história: https://amigosdanatureza.org/sobre.html",
  },
  {
    todas: [["endereco", "onde fica", "localizacao", "sede", "telefone", "contato", "whatsapp", "falar com", "email", "e mail"]],
    resposta: "A sede da ANAP fica na Rua Bolívia, 88, Jardim América, Tupã-SP, CEP 17605-310. Telefone: (14) 99808-5947. E-mail: editoraanap@gmail.com. Atendimento de segunda a sexta, das 9h às 18h. Mais em https://amigosdanatureza.org/contato.html",
  },
  {
    todas: [["horario", "que horas", "funciona", "atendimento presencial"]],
    resposta: "O atendimento da ANAP é de segunda a sexta, das 9h às 18h. Telefone: (14) 99808-5947. E-mail: editoraanap@gmail.com.",
  },
  {
    todas: [["artigo", "revista", "periodico", "submeter", "submissao"]],
    resposta: "As revistas científicas da ANAP recebem artigos pelo portal de periódicos: https://publicacoes.amigosdanatureza.org.br/index.php/index/pt_BR. Lá você escolhe a revista, vê as normas e faz a submissão. Para saber a situação de um artigo já enviado, deixe sua mensagem para a equipe.",
  },
  {
    todas: [["publicar", "lancar", "orcamento", "isbn"], ["livro", "ebook", "e book", "capitulo", "obra"]],
    resposta: "Para publicar um livro ou capítulo pela Editora ANAP, veja as condições e peça um orçamento em https://editoraanap.org/investimento.html. Para dúvidas específicas, deixe sua mensagem para a equipe da Editora.",
  },
  {
    todas: [["livro", "ebook", "e book", "baixar", "download", "estante", "gratis", "gratuito"]],
    resposta: "Os livros e e-books da ANAP ficam na Estante da ANAP, muitos com download gratuito: https://www.estantedaanap.org/bookstore",
  },
  {
    todas: [["curso", "cursos", "edan", "capacitacao", "formacao de professores"]],
    resposta: "Os cursos a distância da ANAP ficam na EDAN: são 35 cursos, de 30h a 180h, para professores e profissionais, com certificado verificável. Veja em https://www.edan.org.br",
  },
  {
    todas: [["educaanap", "eco legal", "criancas", "jogos", "infantil"]],
    resposta: "O EducaANAP (Eco Legal Interativo) é a parte da ANAP para crianças, com 20 edições de atividades e jogos sobre o meio ambiente: https://educaanap.org.br/",
  },
  {
    todas: [["certificado", "certificados"], ["evento", "congresso", "simposio", "forum", "participacao", "ouvinte"]],
    resposta: "Os certificados dos eventos ficam no site de cada evento. Veja a lista em https://amigosdanatureza.org/eventos.html. Se não encontrar o seu, deixe sua mensagem para a equipe de Eventos.",
  },
  {
    todas: [["evento", "eventos", "congresso", "simposio", "forum", "inscricao", "inscrever"]],
    resposta: "Os congressos, simpósios e fóruns da ANAP, com inscrições, chamadas de trabalhos, certificados e anais, estão em https://amigosdanatureza.org/eventos.html",
  },
  {
    todas: [["anais"]],
    resposta: "Os anais dos eventos da ANAP estão em https://amigosdanatureza.org/eventos.html#anais",
  },
  {
    todas: [["atlas", "mapa", "mapas"]],
    resposta: "Os Atlas do Instituto ANAP (Tupã, Estado de São Paulo e mais) estão na página do Instituto: https://amigosdanatureza.org/instituto.html",
  },
  {
    todas: [["cnpj"]],
    resposta: "O CNPJ da ANAP (Associação Amigos da Natureza da Alta Paulista) é 05.877.406/0001-70.",
  },
];

// Devolve o texto pronto, ou null para seguir com a IA.
export function respostaPronta(texto) {
  const t = sem(texto);
  if (!t || t.length > 120) return null;
  const palavras = t.split(" ").length;
  const tem = (p) => (` ${t} `).includes(` ${p}`) ;
  for (const r of RESPOSTAS) {
    if (r.curta && palavras > r.curta) continue;
    if (r.todas.every((grupo) => grupo.some(tem))) return r.resposta;
  }
  return null;
}
