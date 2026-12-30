// Respostas prontas: perguntas comuns respondidas na hora, sem chamar a IA (custo zero).
// Só entram aqui informações que já estão no site. Perguntas longas ou diferentes vão para a IA.

const sem = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

// Bom dia / Boa tarde / Boa noite pelo horário de Brasília.
function periodo() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}
export const SEM_ATENDENTES = "Agradecemos seu contato com a ANAP!\nNeste momento, nossa equipe não está disponível para atendimento imediato. Entretanto, você pode deixar sua mensagem para a equipe, com seu nome, e-mail e uma breve descrição da solicitação.\nNossa equipe dará continuidade ao atendimento assim que possível.\nAgradecemos sua compreensão e ficamos felizes com seu contato!";

// Cada item: "todas" = cada grupo precisa ter ao menos uma palavra presente.
const RESPOSTAS = [
  {
    todas: [["oi", "ola", "bom dia", "boa tarde", "boa noite", "hello"]], curta: 3,
    resposta: () => `${periodo()}! Seja bem-vindo(a) ao atendimento da ANAP. 🌿 Em que posso ajudar? Posso orientar sobre eventos, revistas científicas, livros e e-books, cursos e projetos da ANAP.`,
  },
  {
    todas: [["obrigad", "valeu", "agradeco", "grato", "grata"]], curta: 6,
    resposta: "Nós é que agradecemos pelo contato e pela confiança na ANAP!\nFoi um prazer atendê-lo(a). Sempre que precisar, estaremos à disposição.\nDesejamos muito sucesso em suas atividades acadêmicas e profissionais! 🌿",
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
    resposta: "Agradecemos seu interesse em publicar sua pesquisa em um dos periódicos científicos da ANAP!\nNosso portal reúne revistas científicas voltadas a diferentes áreas do conhecimento, com destaque para meio ambiente, sustentabilidade, arquitetura, urbanismo, planejamento territorial e áreas correlatas.\n🔗 https://publicacoes.amigosdanatureza.org.br/\nAntes de realizar a submissão, recomendamos consultar o escopo da revista, as diretrizes para autores, as normas de formatação e as condições de publicação.\nCaso queira, informe o título ou a temática de seu artigo. Posso ajudá-lo(a) a identificar os periódicos com maior afinidade temática com sua pesquisa.",
  },
  {
    todas: [["publicar", "lancar", "orcamento", "isbn"], ["livro", "ebook", "e book", "capitulo", "obra"]],
    resposta: "Ficamos muito felizes com seu interesse em publicar sua obra pela Editora ANAP!\nPara que nossa equipe editorial possa conhecer sua proposta, pedimos que informe, se possível:\n• Título provisório da obra;\n• Área do conhecimento;\n• Breve apresentação do conteúdo;\n• Número aproximado de páginas;\n• Quantidade de autores ou organizadores;\n• Interesse em publicação digital ou impressa.\nConheça nossa editora e as obras já publicadas.\n🔗 https://editoraanap.org/\n📚 https://estantedaanap.org/\n📧 editoraanap@gmail.com",
  },
  {
    todas: [["livro", "ebook", "e book", "baixar", "download", "estante", "gratis", "gratuito"]],
    resposta: "Que bom saber de seu interesse em nossas publicações!\nA ANAP disponibiliza um acervo de livros digitais para leitura e download gratuito, contribuindo para a democratização do acesso ao conhecimento científico.\n📚 https://estantedaanap.org/\nDesejamos uma excelente leitura! Caso esteja procurando uma obra ou temática específica, podemos ajudá-lo(a) a localizá-la.",
  },
  {
    todas: [["curso", "cursos", "edan", "capacitacao", "formacao de professores"]],
    resposta: "Será uma satisfação contar com sua participação em nossos cursos de formação e capacitação!\nA ANAP desenvolve iniciativas de educação a distância por meio da EDAN, com cursos voltados à educação ambiental, sustentabilidade, práticas pedagógicas e formação continuada.\n🎓 https://edan.org.br/\nCaso queira, informe sua área de atuação e a carga horária de que necessita. Posso ajudá-lo(a) a encontrar uma formação adequada aos seus objetivos.",
  },
  {
    todas: [["educaanap", "eco legal", "criancas", "jogos", "infantil"]],
    resposta: "O EducaANAP (Eco Legal Interativo) é a parte da ANAP para crianças, com 20 edições de atividades e jogos sobre o meio ambiente: https://educaanap.org.br/",
  },
  {
    todas: [["certificado", "certificados"], ["evento", "congresso", "simposio", "forum", "participacao", "ouvinte"]],
    resposta: "Será um prazer ajudá-lo(a) a localizar seu certificado!\nPara que possamos orientar, pedimos que informe, por gentileza:\n• Nome completo;\n• Nome do evento ou curso;\n• Ano de realização;\n• Tipo de certificado (participação, apresentação de trabalho, autoria, avaliação científica, organização ou conclusão de curso).",
  },
  {
    todas: [["evento", "eventos", "congresso", "simposio", "forum", "inscricao", "inscrever"]],
    resposta: "Ficamos felizes com seu interesse em participar dos eventos científicos promovidos pela ANAP!\nRealizamos congressos, simpósios, fóruns e encontros científicos destinados à divulgação de pesquisas, ao intercâmbio de conhecimentos e à formação acadêmica e profissional.\nVocê pode consultar os eventos, as programações, os períodos de submissão e as condições de participação em nosso portal.\n🔗 https://amigosdanatureza.org/eventos.html\nCaso tenha interesse em algum evento específico, informe o nome dele para que eu possa orientá-lo(a) de maneira mais direcionada.",
  },
  {
    todas: [["anais"]],
    resposta: "Será um prazer ajudá-lo(a) a localizar sua publicação!\nOs anais dos eventos da ANAP estão em 🔗 https://amigosdanatureza.org/eventos.html#anais\nSe não encontrar seu trabalho, informe o nome do evento, o ano ou edição, o título do trabalho e o nome de um dos autores.",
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
    if (r.todas.every((grupo) => grupo.some(tem))) return typeof r.resposta === "function" ? r.resposta() : r.resposta;
  }
  return null;
}
