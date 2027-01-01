
/* ===== Eventos =====
   Para adicionar um evento ao calendário, inclua um item nesta lista.
   inicio/fim: "AAAA-MM-DD" (deixe null enquanto a data não estiver definida).
   serie: clads | sbau | forum | clima | outros
   status: "aberto" (inscrições abertas) ou "realizado". */
var EVENTOS = [
  {"titulo": "IV Simpósio Brasileiro de Águas Urbanas", "serie": "sbau", "ano": 2026, "inicio": "2026-12-09", "fim": "2026-12-11", "status": "realizado", "formato": "Online", "resumo": "Drenagem, saneamento, rios urbanos e cidades resilientes", "link": "https://www.even3.com.br/iv-simposio-brasileiro-de-aguas-urbanas-744462/", "arte": "sbau-2026"},
  {"titulo": "V Congresso Latino-americano de Desenvolvimento Sustentável", "serie": "clads", "ano": 2026, "inicio": "2026-10-28", "fim": "2026-10-30", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/v-congresso-latino-americano-de-desenvolvimento-sustentavel-744461/", "anais": "anais-v-clads-2026.html", "nota": "Anais publicados em dezembro de 2026", "arte": "clads-2026"},
  {"titulo": "2º Seminário Nacional sobre a Educação Ambiental e a Cidade + Verde", "serie": "outros", "ano": 2026, "inicio": "2026-09-28", "fim": "2026-09-30", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/educacaoambiental-744460/", "arte": "seminario-ea-2026"},
  {"titulo": "III Congresso Brasileiro Mudanças Climáticas e a Resiliência Urbana", "serie": "clima", "ano": 2026, "inicio": "2026-09-23", "fim": "2026-09-25", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/iii-congresso-brasileiro-mudancas-climaticas-e-a-resiliencia-urbana-741291/", "arte": "clima-2026"},
  {"titulo": "III Latin American Symposium City, Architecture and Sustainability", "serie": "outros", "ano": 2026, "inicio": "2026-08-26", "fim": "2026-08-28", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/city-architecture-and-sustainability-2026-715004/", "arte": "city-2026"},
  {"titulo": "V Fórum Online de Educação, Meio Ambiente e Sustentabilidade", "serie": "forum", "ano": 2026, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/400", "inicio": "2026-05-06", "fim": "2026-05-08", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/v-femas-2026-686081/", "arte": "forum-2026"},
  {"titulo": "IV Congresso Latino-americano de Desenvolvimento Sustentável", "serie": "clads", "ano": 2025, "inicio": "2025-11-12", "fim": "2025-11-14", "formato": "Online", "parceria": "Com a FCE/UNESP, Câmpus de Tupã", "link": "https://www.even3.com.br/ivclads-603734/", "status": "realizado", "arte": "clads-2025"},
  {"titulo": "IV Simpósio Brasileiro Cidade, Paisagem e a Natureza e 1st International Congress Landscape, Urban Space and Sustainability", "serie": "outros", "ano": 2025, "inicio": "2025-10-29", "fim": "2025-10-31", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/congress-landscape-568015/", "arte": "paisagem-2025"},
  {"titulo": "III Simpósio Brasileiro de Águas Urbanas", "serie": "sbau", "ano": 2025, "inicio": "2025-09-24", "fim": "2025-09-26", "formato": "Online", "parceria": "Com o PPG em Ciências Ambientais da Universidade Brasil", "link": "https://www.even3.com.br/e/iii-simposio-brasileiro-de-aguas-urbanas-593956", "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/376", "status": "realizado", "arte": "sbau-2025"},
  {"titulo": "II Congresso Brasileiro Mudanças Climáticas e a Resiliência Urbana", "serie": "clima", "ano": 2025, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/372", "inicio": "2025-05-28", "fim": "2025-05-30", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/congresso-resilienciaurbana2025/", "arte": "clima-2025"},
  {"titulo": "IV Fórum Online de Educação, Meio Ambiente e Sustentabilidade", "serie": "forum", "ano": 2025, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/368", "inicio": "2025-03-12", "fim": "2025-03-14", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/vi-femas-2025/", "arte": "forum-2025"},
  {"titulo": "2º Congresso Internacional de Agronegócio, Tecnologia e Sustentabilidade", "serie": "outros", "ano": 2024, "inicio": "2024-12-04", "fim": "2024-12-06", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/agro2024/", "arte": "agro-2024"},
  {"titulo": "II Simpósio Brasileiro de Águas Urbanas", "serie": "sbau", "ano": 2024, "inicio": "2024-11-27", "fim": "2024-11-29", "formato": "Online", "parceria": "Com o PPG em Ciência Florestal da UNESP Botucatu", "link": "https://www.even3.com.br/aguas_urbanas_2024-473725/", "status": "realizado", "arte": "sbau-2024"},
  {"titulo": "III Congresso Latino-americano de Desenvolvimento Sustentável e XX Fórum Ambiental da Alta Paulista", "serie": "clads", "ano": 2024, "inicio": "2024-10-29", "fim": "2024-10-31", "formato": "Online", "parceria": "Com a FCE/UNESP, Câmpus de Tupã", "link": "https://www.even3.com.br/desenvolvimento-sustentavel-2024-454182/", "status": "realizado", "arte": "clads-2024"},
  {"titulo": "II Latin American Symposium City, Architecture and Sustainability", "serie": "outros", "ano": 2024, "inicio": "2024-07-29", "fim": "2024-07-31", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/city-architecture-and-sustainability-2024/", "arte": "city-2024"},
  {"titulo": "IV Encontro Técnico e Científico para Construção de Cidades Verdes", "serie": "outros", "ano": 2024, "inicio": "2024-05-29", "fim": "2024-05-31", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/cidadesverdes2024/", "arte": "cidades-verdes-2024"},
  {"titulo": "III Fórum Online de Educação, Meio Ambiente e Sustentabilidade", "serie": "forum", "ano": 2024, "inicio": "2024-05-08", "fim": "2024-05-10", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/iii-femas-2024/", "arte": "forum-2024"},
  {"titulo": "I Congresso Brasileiro Mudanças Climáticas e a Resiliência Urbana", "serie": "clima", "ano": 2024, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/345", "nota": "Anais em dois eixos: Mudanças Climáticas e Resiliência Urbana", "inicio": null, "fim": null, "status": "realizado", "formato": "Online"},
  {"titulo": "XIX Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/325", "inicio": "2023-12-05", "fim": "2023-12-08", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/forum-ambiental-2023/", "arte": "faap-2023"},
  {"titulo": "I Simpósio de Resíduos, Inovação e Sustentabilidade", "serie": "outros", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/322", "inicio": "2023-11-28", "fim": "2023-11-30", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/sris-2023/", "arte": "residuos-2023"},
  {"titulo": "III Simpósio Brasileiro Governança e Desenvolvimento Sustentável", "serie": "outros", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/320", "inicio": "2023-11-01", "fim": "2023-11-03", "status": "realizado", "formato": "Online", "arte": "governanca-2023"},
  {"titulo": "1º Seminário Nacional sobre a Educação Ambiental e a Cidade + Verde", "serie": "outros", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/318", "inicio": "2023-08-28", "fim": "2023-08-31", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/ea_cidadeverde/", "arte": "seminario-ea-2023"},
  {"titulo": "II Congresso Latino-americano de Desenvolvimento Sustentável", "serie": "clads", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/315", "link": "https://www.even3.com.br/anap-cla-desenvolvimento-sustentavel-302732/", "inicio": "2023-07-25", "fim": "2023-07-28", "status": "realizado", "formato": "Online", "arte": "clads-2023"},
  {"titulo": "I Latin American Symposium on City, Architecture and Sustainability", "serie": "outros", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/309", "inicio": "2023-06-28", "fim": "2023-06-30", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/city-architecture-and-sustainability-314170/", "arte": "city-2023"},
  {"titulo": "II Fórum Online de Educação, Meio Ambiente e Sustentabilidade", "serie": "forum", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/305", "inicio": "2023-04-26", "fim": "2023-04-28", "status": "realizado", "formato": "Online", "link": "https://www.even3.com.br/anap-educacao-ambiental/", "arte": "forum-2023"},
  {"titulo": "I Simpósio Brasileiro de Águas Urbanas", "serie": "sbau", "ano": 2023, "anais": "https://publicacoes.amigosdanatureza.org.br/index.php/anap/issue/view/297", "inicio": "2023-01-18", "fim": "2023-01-20", "status": "realizado", "formato": "Online", "arte": "sbau-2023"},
  {"titulo": "III Simpósio Brasileiro de Cidade, Paisagem e a Natureza", "serie": "outros", "ano": 2022, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1pv13uvnz4_5LOp4TKPjxxgCHA9Iv4lGS", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XVIII Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2022, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1quU62KWfwwSBrIXrbMhsrV5mG7ggmlvM", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "Simpósio Brasileiro Online de Gestão Urbana", "serie": "outros", "ano": 2022, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1QTpv-l8N6hHX6RdHCsJYgET9nHYmJwJE", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "Congresso Internacional de Agronegócio, Tecnologia e Sustentabilidade", "serie": "outros", "ano": 2022, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1_nGohAnAVgVqC9ERD-gxl0R5H5cuRt2Q", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "I Congresso Latino-americano de Desenvolvimento Sustentável", "serie": "clads", "ano": 2021, "anais": "https://www.researchgate.net/publication/352260987_Anais_do_Congresso_Latino-americano_de_Desenvolvimento_Sustentavel", "nota": "Anais publicados em 2021", "inicio": null, "fim": null, "status": "realizado", "formato": "Online"},
  {"titulo": "II Simpósio Brasileiro de Cidade, Paisagem e a Natureza", "serie": "outros", "ano": 2021, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1XsA_gSDEAs8hJ_d0M7nwPFzZXH6WbFXQ", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XVII Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2021, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/116arTMq4wtgNoEXeWYNi-RHGpn1zvRPY", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "1º Congresso Brasileiro “Espiritismo, Ciência e o Ambiente”", "serie": "outros", "ano": 2021, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1LAfbP7MQ-jWgBv83vN8L88Q12WmC63-e", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "V SiBOGU - Simpósio Brasileiro Online de Gestão Urbana", "serie": "outros", "ano": 2021, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1VXFj9en8e5EiDNFHsw5de-8Khhq9mWb-", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "I Simpósio Brasileiro de Cidade, Paisagem e a Natureza", "serie": "outros", "ano": 2020, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1mo7629Ac5pcL3aodLfeZuOlqFdvBp2_W", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "1º Simpósio Brasileiro Cidades + Resilientes", "serie": "outros", "ano": 2020, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1vt0dfdRHznuYDbqnv_OrmclYaTXeMF9U", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "I Simpósio Brasileiro de Biogeografia", "serie": "outros", "ano": 2020, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1b73L-HtY8Rw9Fl8lC8oyQ7pdrsVAfbwa", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XVI Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2020, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1UaPYRFt80SvkE4AzNVekq9r_1JX-shee", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "IV SiBOGU - Simpósio Brasileiro Online de Gestão Urbana", "serie": "outros", "ano": 2020, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1rHrxkHpmJb-v0SX85-xqu8qRlwsV5v6M", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XV Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2019, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/14FpUmYojC2DlXnJsSpV4z0iNyOvnDVJp", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "III SiBOGU - Simpósio Brasileiro Online de Gestão Urbana", "serie": "outros", "ano": 2019, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1hRqKeOSXe5QsxN3QyGXwQevoWoT496Zs", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XIV Fórum Ambiental da Alta Paulista - Edição Online", "serie": "forum", "ano": 2018, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/10RM6ekVnxiIgJsJHq35PULVaPW0WDo5A", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "V Simpósio Nacional de Gerenciamento de Cidades e 3ª Semana de Arquitetura e Urbanismo da UNIVAG", "serie": "outros", "ano": 2017, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1dJvhfWaDNmeDBrqr9efvKDg_y7mLcfAT", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "II Simpósio Brasileiro sobre Governança e Desenvolvimento Sustentável", "serie": "outros", "ano": 2017, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1PW-2xriXkNqo04cuuuvIypD-48XynDSk", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "XIII Fórum Ambiental da Alta Paulista", "serie": "forum", "ano": 2017, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1wreL2TJSriTKYaRTlJQYUQjnjobybpHE", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "I Fórum Online de Educação, Meio Ambiente e Sustentabilidade", "serie": "forum", "ano": 2017, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1Pf7-Z-ThprkGYfZGWC8yqGDaZC4WZpcd", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "I SiBOGU - Simpósio Brasileiro Online de Gestão Urbana", "serie": "outros", "ano": 2017, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/11Kx8r6KMU1fFLsieQD_Nup6GkvTfdH4-", "nota": "Anais no Google Drive da ANAP"},
  {"titulo": "IV Simpósio Nacional de Gerenciamento de Cidades", "serie": "outros", "ano": 2016, "inicio": null, "fim": null, "status": "realizado", "formato": "Online", "anais": "https://drive.google.com/drive/folders/1mmLjU4VzrJcuiAzAzMSkQLGp4F8OU2m3", "nota": "Anais no Google Drive da ANAP"},
];
/* Artes de divulgação (acervo do antigo site eventoanap.org.br): largura e altura da versão de exibição */
var ART = {"sbau-2026":[800,346],"clads-2026":[800,320],"seminario-ea-2026":[800,320],"clima-2026":[800,316],"city-2026":[800,320],"forum-2026":[800,318],"clads-2025":[800,320],"paisagem-2025":[800,311],"sbau-2025":[800,320],"clima-2025":[800,320],"forum-2025":[800,320],"forum-2024":[800,542],"cidades-verdes-2024":[800,543],"city-2024":[800,554],"clads-2024":[800,320],"sbau-2024":[800,320],"agro-2024":[800,320],"sbau-2023":[800,173],"forum-2023":[800,542],"clads-2023":[800,533],"faap-2023":[800,543],"residuos-2023":[800,543],"governanca-2023":[800,487],"seminario-ea-2023":[800,543],"city-2023":[800,541]};
var SERIES = {
  clads: { nome: "Congresso Latino-americano de Desenvolvimento Sustentável", curto: "Desenvolvimento Sustentável", cor: "var(--clads)" },
  sbau:  { nome: "Simpósio Brasileiro de Águas Urbanas", curto: "Águas Urbanas", cor: "var(--sbau)" },
  forum: { nome: "Fóruns", curto: "Fóruns", cor: "var(--forum)" },
  clima: { nome: "Mudanças Climáticas e Resiliência Urbana", curto: "Mudanças Climáticas", cor: "var(--clima)" },
  outros:{ nome: "Simpósios e seminários", curto: "Simpósios e seminários", cor: "var(--outros)" }
};
var MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
var MES3 = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];

/* ===== Destaques que se atualizam sozinhos =====
   O status de cada evento é calculado pela data: depois do último dia ele vira "realizado".
   Na página inicial, o card "Próximo evento" mostra o próximo evento com data marcada;
   sem nenhum, mostra o último realizado com link para o site do evento.
   O slide do banner com data-fim muda para "Evento realizado" e encaminha para o site
   do evento; 30 dias depois do fim ele sai do banner. */
try{(function () {
  var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  function dt(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  EVENTOS.forEach(function (e) { if (e.fim && dt(e.fim) < hoje) e.status = "realizado"; });
  var datados = EVENTOS.filter(function (e) { return e.inicio && e.fim; });
  var prox = datados.filter(function (e) { return dt(e.fim) >= hoje; }).sort(function (a, b) { return dt(a.inicio) - dt(b.inicio); });
  var feitos = datados.filter(function (e) { return dt(e.fim) < hoje; }).sort(function (a, b) { return dt(b.fim) - dt(a.fim); });
  function h(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dias(e) { var a = dt(e.inicio), b = dt(e.fim); return a.getMonth() === b.getMonth() ? (a.getDate() === b.getDate() ? a.getDate() : a.getDate() + "–" + b.getDate()) : a.getDate() + "/" + (a.getMonth() + 1) + "–" + b.getDate() + "/" + (b.getMonth() + 1); }
  function mesAno(e) { var b = dt(e.fim); return MES3[b.getMonth()] + " " + b.getFullYear(); }
  function site(e) { return e.link || e.anais || "eventos.html#historico"; }

  var card = document.querySelector(".hag-ev"), past = document.querySelector(".hag-past");
  if (card) {
    var e = prox[0] || feitos[0], aberto = !!prox[0];
    if (e) {
      card.href = site(e);
      card.innerHTML = '<span class="hag-date"><b>' + dias(e) + "</b>" + mesAno(e) + '</span><span class="hag-body"><small>' +
        h(aberto ? (e.formato || "Online") + (e.nota && dt(e.inicio) >= hoje ? " · " + e.nota.charAt(0).toLowerCase() + e.nota.slice(1) : "") : "Realizado em " + MESES[dt(e.fim).getMonth()] + " de " + dt(e.fim).getFullYear()) +
        "</small><strong>" + h(e.titulo) + "</strong><em>" + h(aberto ? (e.resumo || "Evento científico " + (e.formato || "online").toLowerCase()) : "Anais, certificados e gravações no site do evento") +
        '</em></span><span class="hag-go">' + (aberto ? "Inscreva-se →" : "Acessar o site do evento →") + "</span>";
      var h2 = document.getElementById("hag-h"); if (h2 && !aberto) h2.textContent = "Último evento";
    }
    var p = aberto ? feitos[0] : feitos[1];
    if (past && p) {
      past.href = site(p); past.target = "_blank"; past.rel = "noopener";
      past.innerHTML = "<small>Realizado em " + MESES[dt(p.fim).getMonth()] + "</small><strong>" + h(p.titulo) + "</strong><span>Acessar o site do evento →</span>";
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll(".slide[data-fim]"), function (sl) {
    var fim = dt(sl.getAttribute("data-fim"));
    if (fim >= hoje) return;
    if ((hoje - fim) / 864e5 > 30) { sl.parentNode.removeChild(sl); return; }
    var k = sl.querySelector(".kicker"); if (k) k.innerHTML = '<span>Evento realizado</span><span class="sep">' + h(sl.getAttribute("data-datas") || "") + "</span>";
    var tx = sl.querySelector(".slide-text p"); if (tx) tx.textContent = "Obrigado a todos que participaram. Anais, certificados e gravações estão no site do evento.";
    var b = sl.querySelector(".actions .btn"); if (b) b.firstChild.nodeValue = "Acessar o site do evento ";
    Array.prototype.forEach.call(sl.querySelectorAll(".ev-card [data-ate]"), function (r) { r.parentNode.removeChild(r); });
    var c = sl.querySelector(".ev-card [data-cert] dd"); if (c) c.textContent = "No site do evento";
  });
  var first = document.querySelector("#slides .slide");
  if (first && !first.classList.contains("is-active")) { first.classList.add("is-active"); first.hidden = false; }
})();}catch(_e){console.warn("ANAP:",_e&&_e.message)}

function d(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
function fmtRange(e) {
  if (!e.inicio) return "Datas na página do evento";
  var a = d(e.inicio), b = d(e.fim || e.inicio);
  if (a.getMonth() === b.getMonth()) return a.getDate() + " a " + b.getDate() + " de " + MESES[a.getMonth()] + " de " + a.getFullYear();
  return a.getDate() + " de " + MESES[a.getMonth()] + " a " + b.getDate() + " de " + MESES[b.getMonth()] + " de " + b.getFullYear();
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

/* Calendário */
try{(function () {
  var grid = document.getElementById("cal-grid"), title = document.getElementById("cal-title"), list = document.getElementById("agenda-list");
  var now = new Date(); now.setHours(0, 0, 0, 0);
  var view = new Date(now.getFullYear(), now.getMonth(), 1), selected = null;
  var dated = EVENTOS.filter(function (e) { return e.inicio; });

  (document.getElementById("cal-legend")||{}).innerHTML = Object.keys(SERIES).map(function (k) {
    return '<span><i style="--c:' + SERIES[k].cor + '"></i>' + SERIES[k].curto + "</span>";
  }).join("");

  function eventsOn(day) {
    return dated.filter(function (e) { return day >= d(e.inicio) && day <= d(e.fim || e.inicio); });
  }
  function item(e) {
    var c = SERIES[e.serie].cor, a = e.inicio ? d(e.inicio) : null;
    var date = a ? '<span class="ag-date" style="--c:' + c + '"><b>' + a.getDate() + "</b><small>" + MES3[a.getMonth()] + " " + a.getFullYear() + "</small></span>"
                 : '<span class="ag-date" style="--c:' + c + '"><b>•</b><small>em breve</small></span>';
    var meta = fmtRange(e) + " · " + (e.formato || "Online") + (e.status === "aberto" ? " · Inscrições abertas" : "");
    var tag = e.link ? "a" : "div";
    return "<" + tag + ' class="ag-item" style="--c:' + c + '"' + (e.link ? ' href="' + e.link + '" target="_blank" rel="noopener"' : "") + ">" + date +
      "<span><strong>" + esc(e.titulo) + '</strong><span class="m">' + meta + "</span></span></" + tag + ">";
  }
  function renderList() {
    var html = "";
    if (selected) {
      var evs = eventsOn(selected);
      html += "<h4>" + selected.getDate() + " de " + MESES[selected.getMonth()] + " de " + selected.getFullYear() + "</h4>" + evs.map(item).join("");
      html += '<button class="btn ghost" type="button" id="ag-clear" style="justify-self:start;padding:.55rem 1rem;font-size:.875rem">Ver próximos eventos</button>';
    } else {
      var open = EVENTOS.filter(function (e) { return e.status === "aberto"; });
      var upcoming = dated.filter(function (e) { return d(e.fim || e.inicio) >= now && e.status !== "aberto"; });
      var inMonth = dated.filter(function (e) { var a = d(e.inicio), b = d(e.fim || e.inicio); return a.getFullYear() * 12 + a.getMonth() <= view.getFullYear() * 12 + view.getMonth() && b.getFullYear() * 12 + b.getMonth() >= view.getFullYear() * 12 + view.getMonth(); });
      if (open.length) html += "<h4>Inscrições abertas</h4>" + open.map(item).join("");
      if (upcoming.length) html += "<h4>Próximos eventos</h4>" + upcoming.map(item).join("");
      if (!open.length && !upcoming.length) html += '<p class="ag-empty">Os eventos de ' + now.getFullYear() + ' já foram realizados. Veja o <a href="#historico">histórico</a>, com anais e páginas de cada evento.</p>';
      html += "<h4>Em " + MESES[view.getMonth()] + " de " + view.getFullYear() + "</h4>";
      html += inMonth.length ? inMonth.map(item).join("") : '<p class="ag-empty">Nenhum evento com data marcada neste mês. Use as setas para navegar ou veja o histórico abaixo.</p>';
    }
    if (list) list.innerHTML = html;
    var clr = document.getElementById("ag-clear");
    if (clr) clr.addEventListener("click", function () { selected = null; render(); });
  }
  function render() {
    title.textContent = MESES[view.getMonth()] + " " + view.getFullYear();
    var html = ["D", "S", "T", "Q", "Q", "S", "S"].map(function (x, i) { return '<span class="dow" aria-hidden="true">' + x + "</span>"; }).join("");
    var start = new Date(view); start.setDate(1 - view.getDay());
    for (var i = 0; i < 42; i++) {
      var day = new Date(start); day.setDate(start.getDate() + i);
      if (i >= 35 && day.getMonth() !== view.getMonth()) break;
      var evs = eventsOn(day), cls = "day";
      if (day.getMonth() !== view.getMonth()) cls += " out";
      if (+day === +now) cls += " today";
      if (selected && +day === +selected) cls += " sel";
      if (evs.length) {
        cls += " has";
        html += '<button type="button" class="' + cls + '" style="--c:' + SERIES[evs[0].serie].cor + '" data-day="' + (+day) + '" aria-label="' + day.getDate() + " de " + MESES[day.getMonth()] + ": " + esc(evs.map(function (e) { return e.titulo; }).join("; ")) + '">' + day.getDate() + "</button>";
      } else {
        html += '<span class="' + cls + '">' + day.getDate() + "</span>";
      }
    }
    if (grid) grid.innerHTML = html;
    grid.querySelectorAll("button.day").forEach(function (b) {
      b.addEventListener("click", function () { selected = new Date(+b.dataset.day); render(); });
    });
    renderList();
  }
  (document.getElementById("cal-prev")||document.createElement("i")).addEventListener("click", function () { view.setMonth(view.getMonth() - 1); selected = null; render(); });
  (document.getElementById("cal-next")||document.createElement("i")).addEventListener("click", function () { view.setMonth(view.getMonth() + 1); selected = null; render(); });
  (document.getElementById("cal-today")||document.createElement("i")).addEventListener("click", function () { view = new Date(now.getFullYear(), now.getMonth(), 1); selected = null; render(); });
  render();
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* Histórico */
try{(function () {
  var past = EVENTOS.filter(function (e) { return e.status === "realizado"; });
  var filtersEl = document.getElementById("filters"), tl = document.getElementById("timeline");
  var active = "todos";
  var counts = {}; past.forEach(function (e) { counts[e.serie] = (counts[e.serie] || 0) + 1; });
  var chips = [{ k: "todos", nome: "Todos", n: past.length }].concat(Object.keys(SERIES).filter(function (k) { return counts[k]; }).map(function (k) { return { k: k, nome: SERIES[k].curto, n: counts[k], cor: SERIES[k].cor }; }));
  if (filtersEl) filtersEl.innerHTML = chips.map(function (c) {
    return '<button type="button" class="chip" data-k="' + c.k + '" aria-pressed="' + (c.k === active) + '"' + (c.cor ? ' style="--c:' + c.cor + '"' : "") + ">" + (c.cor ? "<i></i>" : "") + c.nome + ' <span class="n">' + c.n + "</span></button>";
  }).join("");
  function render() {
    var items = past.filter(function (e) { return active === "todos" || e.serie === active; });
    var byYear = {};
    items.forEach(function (e) { (byYear[e.ano] = byYear[e.ano] || []).push(e); });
    if (tl) tl.innerHTML = Object.keys(byYear).sort(function (a, b) { return b - a; }).map(function (y) {
      return '<div class="year"><h3>' + y + "</h3><ul>" + byYear[y].map(function (e) {
        var links = "";
        if (e.anais) links += '<a href="' + e.anais + '"' + (/^https?:/.test(e.anais) ? ' target="_blank" rel="noopener"' : '') + '>Anais</a>';
        if (e.link) links += '<a href="' + e.link + '" target="_blank" rel="noopener">Página do evento</a>';
        var meta = e.inicio ? fmtRange(e) + " · " + e.formato : (e.nota || "");
        if (e.parceria) meta += (meta ? " · " : "") + e.parceria;
        var art = e.arte && ART[e.arte] ? '<a class="h-art" href="img/eventos/acervo/' + e.arte + '.jpg" target="_blank" rel="noopener" title="Abrir a arte em alta resolução"><img src="img/eventos/acervo/' + e.arte + '.w800.webp" width="' + ART[e.arte][0] + '" height="' + ART[e.arte][1] + '" alt="Arte de divulgação: ' + esc(e.titulo) + '" loading="lazy" decoding="async"></a>' : "";
        return '<li class="h-item' + (art ? ' has-art' : '') + '" style="--c:' + SERIES[e.serie].cor + '">' + art + '<b>' + esc(e.titulo) + "</b>" + (meta ? '<span class="m">' + esc(meta) + "</span>" : "") + (links ? '<span class="h-links">' + links + "</span>" : "") + "</li>";
      }).join("") + "</ul></div>";
    }).join("");
  }
  filtersEl.addEventListener("click", function (ev) {
    var b = ev.target.closest(".chip"); if (!b) return;
    active = b.dataset.k;
    filtersEl.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    render();
  });
  render();
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

try{(function () {
  /* Menu */
  var btn = document.getElementById("menu-btn"), nav = document.getElementById("nav-main");
  btn.addEventListener("click", function () { var open = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", open ? "true" : "false"); });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });

  /* Destaque do item do menu conforme a rolagem */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var targets = links.map(function (a) { var h = a.getAttribute("href").replace("#/", "#"); try { return document.querySelector(h); } catch (x) { return null; } });
  var toTop = document.getElementById("to-top");
  function onScroll() {
    var y = window.scrollY + 120, cur = -1;
    targets.forEach(function (t, i) { if (t && t.offsetTop <= y) cur = i; });
    
    toTop.classList.toggle("show", window.scrollY > 800);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* Contadores animados (o valor final já está no HTML) */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || "", from = el.hasAttribute("data-plain") ? end - 23 : 0, t0 = null;
        io.unobserve(el);
        function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1200), v = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3))); el.textContent = v + suf; if (p < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { io.observe(el); });
  }

  /* Busca de revistas */
  var q = document.getElementById("j-search"), items = Array.prototype.slice.call(document.querySelectorAll("#journal-grid li")), cnt = document.getElementById("j-count"), empty = document.getElementById("j-empty");
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  q.addEventListener("input", function () {
    var t = norm(q.value.trim()), n = 0;
    items.forEach(function (li) { var ok = !t || norm(li.textContent).indexOf(t) > -1; li.hidden = !ok; if (ok) n++; });
    cnt.textContent = n + (n === 1 ? " revista" : " revistas"); empty.hidden = n > 0;
  });

  /* Departamentos */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".dep-tab"));
  function selectTab(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, j = null;
      if (k === "ArrowDown" || k === "ArrowRight") j = (i + 1) % tabs.length;
      if (k === "ArrowUp" || k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (k === "Home") j = 0; if (k === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });

  /* Copiar contato */
  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var el = document.getElementById(b.dataset.copy), text = el.textContent.trim();
      var done = function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar"; }, 1800); };
      var fallback = function () { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selecionado"; };
      try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
    });
  });

  /* Formulário */
  var form = document.getElementById("msg-form"), note = document.getElementById("f-note");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { note.className = "form-note"; note.textContent = "Preencha nome, um e-mail válido e a mensagem para continuar."; return; }
    // Integração de envio a definir (serviço de formulários ou servidor próprio).
    note.className = "form-note ok"; note.textContent = "Formulário pronto. O envio será ativado na versão publicada; por enquanto, escreva para editoraanap@gmail.com.";
  });
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* ===== Livros =====
   Para incluir um livro na vitrine, acrescente um item nesta lista.
   capa: endereço da imagem da capa (se não carregar, aparece uma capa desenhada). */
var LIVROS = [{"titulo": "Anais do Congresso Latino-Americano de Desenvolvimento Sustentável (5ª edição)", "autores": "Sandra Medina Benini e Ricardo Miranda dos Santos (orgs.)", "ano": 2026, "isbn": "978-65-83518-14-9", "capa": "img/anais/v-clads-2026.w300.webp", "tema": "ambiente", "link": "anais-v-clads-2026.html"}, {"titulo": "Brasil Urbano: desenvolvimento, desafios habitacionais e sustentabilidade", "autores": "Jeane Aparecida Rombi de Godoy, Angelo Palmisano, Sandra Medina Benini e Erica Lemos Gulinelli (orgs.)", "ano": 2024, "isbn": "978-65-86753-80-6", "capa": "img/livros/l05.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/brasil-urbano"}, {"titulo": "Meio Ambiente: temas emergentes da contemporaneidade", "autores": "Juliana Heloisa Pinê Américo-Pinheiro, Sandra Medina Benini, Jeane Aparecida Rombi de Godoy e Rafael Silvio Bonilha Pinheiro (orgs.)", "ano": 2024, "isbn": "978-65-86753-85-1", "capa": "img/livros/l02.jpg", "tema": "ambiente", "link": "https://www.estantedaanap.org/product-page/meio-ambiente-temas-emergentes-da-contemporaneidade"}, {"titulo": "Biogeografia e Paisagem", "autores": "Leonice Seolin Dias, José Mariano Caccia Gouveia e Eduardo Salinas Chávez (orgs.); colaboração de Edson Vicente da Silva e Paulo Cesar Rocha", "ano": "", "isbn": "", "capa": "img/livros/biogeografia-paisagem.jpg", "tema": "paisagem", "link": "https://www.estantedaanap.org/"}, {"titulo": "A Menina Água e os Agrotóxicos", "autores": "Livia Moreira da Silva, João Adalberto Campato Jr, Cleber Fernando Menegasso Mansano e Juliana Heloisa Pinê Américo-Pinheiro; ilustrações de Geovana Bergamasco do Nascimento", "ano": null, "isbn": "978-65-83518-01-9", "capa": "img/livros/l06.jpg", "tema": "educacao", "link": "https://www.estantedaanap.org/product-page/a-menina-%C3%A1gua-e-os-agrot%C3%B3xicos"}, {"titulo": "Drenagem Urbana: soluções alternativas sustentáveis (2ª ed. ampliada)", "autores": "Adacto Benedicto Ottoni, Jeane Aparecida Rombi de Godoy e Fernanda Moço Foloni (orgs.)", "ano": 2023, "isbn": "978-65-86753-73-8", "capa": "img/livros/l12.jpg", "tema": "agua", "link": "https://www.estantedaanap.org/product-page/drenagem-urbana-solu%C3%A7%C3%B5es-alternativas-sustent%C3%A1veis-2-ed"}, {"titulo": "Paisagem: métodos e técnicas de análise e intervenção no Brasil, Portugal e Espanha", "autores": "Marta Enokibara, Geise Brizotti Pasquotto e Sandra Medina Benini (orgs.)", "ano": 2024, "isbn": "978-65-86753-76-9", "capa": "img/livros/l03.jpg", "tema": "paisagem", "link": "https://www.estantedaanap.org/product-page/paisagem"}, {"titulo": "Biogeografia: conceitos, metodologia e práticas", "autores": "Leonice Seolin Dias e Raul Borges Guimarães (orgs.)", "ano": 2016, "isbn": "", "capa": "img/livros/biogeografia-conceitos.jpg", "tema": "natureza", "link": "https://www.estantedaanap.org/"}, {"titulo": "Plant Hunting no Cerrado Paulista", "autores": "Fernanda Silva Gomes, Victor Augusto Bincoleto, Pedro Lemos Gomes, Veridiana de Lara Weiser e Marta Enokibara", "ano": 2025, "isbn": "978-65-83518-02-6", "capa": "img/livros/l00.jpg", "tema": "natureza", "link": "https://www.estantedaanap.org/product-page/plant-hunting-no-cerrado-paulista", "fit": "contain"}, {"titulo": "Jornal Educativo Socioambiental EcoLegal (5ª ed.)", "autores": "Jeane Aparecida Rombi de Godoy e Sandra Medina Benini", "ano": 2025, "isbn": "", "capa": "img/livros/l01.jpg", "tema": "educacao", "link": "https://www.estantedaanap.org/product-page/jornal-educativo-socioambiental-ecolegal-ed-5"}, {"titulo": "Bacias hidrográficas e segurança hídrica: planejamento, gestão e manejo integrado", "autores": "Edson Luís Piroli (org.)", "ano": 2024, "isbn": "978-65-86753-75-2", "capa": "img/livros/l04.jpg", "tema": "agua", "link": "https://www.estantedaanap.org/product-page/bacias-hidrogr%C3%A1ficas-e-seguran%C3%A7a-h%C3%ADdrica"}, {"titulo": "Geoprocessamento aplicado ao estudo de bacias hidrográficas: práticas com QGIS", "autores": "Donizeti Aparecido Pastori Nicolete e Edson Luís Piroli", "ano": 2024, "isbn": "978-65-86753-87-5", "capa": "img/livros/l07.jpg", "tema": "agua", "link": "https://www.estantedaanap.org/product-page/geoprocessamento-aplicado-ao-estudo-de-bacias-hidrogr%C3%A1ficas-pr%C3%A1ticas-com-qgis"}, {"titulo": "100 Praças de Cuiabá: materialização da apropriação do espaço público", "autores": "Joel Marcos Gatto", "ano": 2024, "isbn": "978-65-83518-00-2", "capa": "img/livros/l08.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/100-pra%C3%A7as-de-cuiab%C3%A1-materializa%C3%A7%C3%A3o-da-apropria%C3%A7%C3%A3o-do-espa%C3%A7o-p%C3%BAblico"}, {"titulo": "Infraestrutura, planejamento e meio ambiente: perspectivas urbanas no Brasil", "autores": "Jeane Aparecida Rombi de Godoy, Angelo Palmisano, Sandra Medina Benini e Erica Lemos Gulinelli (orgs.)", "ano": 2024, "isbn": "978-65-86753-81-3", "capa": "img/livros/l09.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/infraestrutura-planejamento-e-meio-ambiente"}, {"titulo": "Experiências Extensionistas em Engenharia Urbana", "autores": "Érico Masiero e Elza Luli Miyasaka (orgs.)", "ano": 2024, "isbn": "978-65-86753-86-8", "capa": "img/livros/l10.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/experi%C3%AAncias-extensionistas-em-engenharia-urbana"}, {"titulo": "Inteligências arquitetônicas e urbanas", "autores": "Evandro Fiorin, Sandra Medina Benini e Geise Brizotti Pasquotto (orgs.)", "ano": 2023, "isbn": "978-65-86753-69-1", "capa": "img/livros/l11.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/intelig%C3%AAncias-arquitet%C3%B4nicas-e-urbanas-1"}, {"titulo": "Cidades Sustentáveis: desafios e contribuições para a Agenda 2030 no Brasil", "autores": "Rosio Fernandez Baca Salcedo e Renata Cardoso Magagnin (orgs.)", "ano": 2022, "isbn": "978-65-86753-67-7", "capa": "img/livros/l13.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/product-page/cidades-sustent%C3%A1veis-desafios-e-contribui%C3%A7%C3%B5es-para-a-agenda-2030-no-brasil"}, {"titulo": "Impactos ambientais no território brasileiro", "autores": "Juliana Heloisa Pinê Américo-Pinheiro e Ricardo Miranda dos Santos (orgs.)", "ano": 2022, "isbn": "978-65-86753-55-4", "capa": "img/livros/l14.jpg", "tema": "ambiente", "link": "https://www.estantedaanap.org/product-page/impactos-ambientais-no-territ%C3%B3rio-brasileiro"}, {"titulo": "Anais Tchá Pesquisa (1ª ed.)", "autores": "Programa de Pós-Graduação em Arquitetura e Urbanismo e Graduação em Arquitetura e Urbanismo, UNIVAG", "ano": "", "isbn": "", "capa": "img/livros/anais-tcha-pesquisa.jpg", "tema": "cidade", "link": "https://www.estantedaanap.org/"}];
var TEMAS = {
  cidade:   { nome: "Cidade", cor: "#1d5a42" },
  agua:     { nome: "Água", cor: "#1f6f8b" },
  paisagem: { nome: "Paisagem", cor: "#8a6a2b" },
  ambiente: { nome: "Meio ambiente", cor: "#3d6aa3" },
  educacao: { nome: "Educação", cor: "#b4572e" },
  natureza: { nome: "Natureza", cor: "#5b7f2e" }
};
var CATALOGO = [["100 Praças de Cuiabá: materialização da apropriação do espaço público", "https://www.estantedaanap.org/product-page/100-pra%C3%A7as-de-cuiab%C3%A1-materializa%C3%A7%C3%A3o-da-apropria%C3%A7%C3%A3o-do-espa%C3%A7o-p%C3%BAblico"], ["A Menina Água e os Agrotóxicos", "https://www.estantedaanap.org/product-page/a-menina-%C3%A1gua-e-os-agrot%C3%B3xicos"], ["Agricultura modelo - V. 2", null], ["Ambiente construído e sustentabilidade", "https://www.estantedaanap.org/product-page/ambiente-constru%C3%ADdo-e-sustentabilidade"], ["Ambiência e Zootecnia de Precisão", "https://www.estantedaanap.org/product-page/ambi%C3%AAncia-e-zootecnia-de-precis%C3%A3o"], ["Anais do Congresso Latino-americano de Desenvolvimento Sustentável - vol. I", "https://www.estantedaanap.org/product-page/anais-do-congresso-latino-americano-de-desenvolvimento-sustent%C3%A1vel-vol-i"], ["Anais do Congresso Latino-americano de Desenvolvimento Sustentável - vol. II", "https://www.estantedaanap.org/product-page/anais-do-congresso-latino-americano-de-desenvolvimento-sustent%C3%A1vel-vol-ii"], ["Anais do Congresso Latino-Americano de Desenvolvimento Sustentável - 5ª edição (2026)", "anais-v-clads-2026.html"], ["Anais do Congresso Latino-americano de Desenvolvimento Sustentável - vol. III", "https://www.estantedaanap.org/product-page/anais-do-congresso-latino-americano-de-desenvolvimento-sustent%C3%A1vel-vol-iii"], ["Anais do Simpósio Brasileiro Cidade, Paisagem e a Natureza - Vol. I", "https://www.estantedaanap.org/product-page/anais-do-simp%C3%B3sio-brasileiro-cidade-paisagem-e-a-natureza-vol-i"], ["Anais do Simpósio Brasileiro Cidade, Paisagem e a Natureza - Vol. II", "https://www.estantedaanap.org/product-page/anais-do-simp%C3%B3sio-brasileiro-cidade-paisagem-e-a-natureza"], ["Análise ambiental: abordagem interdisciplinar aplicada aos recursos hídricos", null], ["Arquitetura e Construção com Terra no Brasil", "https://www.estantedaanap.org/product-page/arquitetura-e-constru%C3%A7%C3%A3o-com-terra-no-brasil"], ["Bacias hidrográficas e segurança hídrica", "https://www.estantedaanap.org/product-page/bacias-hidrogr%C3%A1ficas-e-seguran%C3%A7a-h%C3%ADdrica"], ["Biogeochemistry and ecosystem services in urban green-blue systems", "https://www.estantedaanap.org/product-page/biogeochemistry-and-ecosystem-services-in-urban-green-blue-systems"], ["Brasil Urbano", "https://www.estantedaanap.org/product-page/brasil-urbano"], ["Cana-de-açúcar: ambiente, trabalho e saúde", null], ["Cana-de-açúcar: expansão, métodos, tecnologias e impactos", null], ["Cartografia Biogeográfica e da Paisagem - Volume III", "https://www.estantedaanap.org/product-page/cartografia-biogeogr%C3%A1fica-e-da-paisagem-volume-iii"], ["Cidade e Meio Ambiente", null], ["Cidades Sustentáveis: desafios e contribuições para a Agenda 2030 no Brasil", "https://www.estantedaanap.org/product-page/cidades-sustent%C3%A1veis-desafios-e-contribui%C3%A7%C3%B5es-para-a-agenda-2030-no-brasil"], ["Desafio da Saúde Ambiental", null], ["Drenagem Urbana: Soluções Alternativas Sustentáveis - 2 ed.", "https://www.estantedaanap.org/product-page/drenagem-urbana-solu%C3%A7%C3%B5es-alternativas-sustent%C3%A1veis-2-ed"], ["Educação Ambiental na Escola", "https://www.estantedaanap.org/product-page/educa%C3%A7%C3%A3o-ambiental-na-escola-1"], ["Espécies Daninhas na Campina Experimental do Cerrado", "https://www.estantedaanap.org/product-page/esp%C3%A9cies-daninhas-na-campina-experimental-do-cerrado"], ["Estatuto da Cidade: avanços e desafios - 2 ed.", "https://www.estantedaanap.org/product-page/estatuto-da-cidade-avan%C3%A7os-e-desafios-2-ed"], ["Estudos Urbanos: uma abordagem interdisciplinar da cidade contemporânea", null], ["Experiências Extensionistas em Engenharia Urbana", "https://www.estantedaanap.org/product-page/experi%C3%AAncias-extensionistas-em-engenharia-urbana"], ["Explorando a dimensão dialógica da arquitetura e do urbanismo", "https://www.estantedaanap.org/product-page/explorando-a-dimens%C3%A3o-dial%C3%B3gica-da-arquitetura-e-do-urbanismo"], ["Flora Ruderal da Campina Experimental", "https://www.estantedaanap.org/product-page/flora-ruderal-da-campina-experimental"], ["Flora Ruderal da Campina Experimental: Parte II", "https://www.estantedaanap.org/product-page/flora-ruderal-da-campina-experimental-parte-ii"], ["Fórum ambiental: uma visão multidisciplinar da questão ambiental", null], ["Geoprocessamento aplicado a análises ambientais", null], ["Geoprocessamento aplicado ao estudo de bacias hidrográficas: práticas com QGIS", "https://www.estantedaanap.org/product-page/geoprocessamento-aplicado-ao-estudo-de-bacias-hidrogr%C3%A1ficas-pr%C3%A1ticas-com-qgis"], ["Geotecnologia aplicada no planejamento ambiental de bacias hidrográficas", null], ["Geotecnologias aplicadas às questões ambientais - Volume I", null], ["Geotecnologias aplicadas às questões ambientais - Volume II", null], ["Impactos ambientais no território brasileiro", "https://www.estantedaanap.org/product-page/impactos-ambientais-no-territ%C3%B3rio-brasileiro"], ["Infraestrutura, planejamento e meio ambiente", "https://www.estantedaanap.org/product-page/infraestrutura-planejamento-e-meio-ambiente"], ["Instrumentos de Gestão em Recursos Hídricos", "https://www.estantedaanap.org/product-page/instrumentos-de-gest%C3%A3o-em-recursos-h%C3%ADdricos"], ["Inteligências arquitetônicas e urbanas", "https://www.estantedaanap.org/product-page/intelig%C3%AAncias-arquitet%C3%B4nicas-e-urbanas-1"], ["Itinerários de estudos como aventura intelectual", "https://www.estantedaanap.org/product-page/itiner%C3%A1rios-de-estudos-como-aventura-intelectual"], ["Jardins na história", "https://www.estantedaanap.org/product-page/jardins-na-hist%C3%B3ria"], ["Jornal Educativo Socioambiental EcoLegal", "https://www.estantedaanap.org/product-page/jornal-educativo-socioambiental-ecolegal-ed-5"], ["Meio Ambiente: temas emergentes da contemporaneidade", "https://www.estantedaanap.org/product-page/meio-ambiente-temas-emergentes-da-contemporaneidade"], ["Morar em centros históricos: habitação social em São Paulo (Brasil)", "https://www.estantedaanap.org/product-page/morar-em-centros-hist%C3%B3ricos-habita%C3%A7%C3%A3o-social-em-s%C3%A3o-paulo-brasil"], ["O projeto do Urbano: praças rotatórias e o redesenho da periferia", "https://www.estantedaanap.org/product-page/o-projeto-do-urbano"], ["Paisagem: métodos e técnicas de análise e intervenção", "https://www.estantedaanap.org/product-page/paisagem"], ["Paisagem: Pesquisa histórica e aplicada no Brasil e América Latina", "https://www.estantedaanap.org/product-page/paisagem-pesquisa-hist%C3%B3rica-e-aplicada-no-brasil-e-am%C3%A9rica-latina"], ["Pensar o habitat a partir da cultura e da virtualidade", "https://www.estantedaanap.org/product-page/pensar-o-habitat-a-partir-da-cultura-e-da-virtualidade"], ["Pesquisa em Arquitetura e Urbanismo: as cidades e seus desafios", "https://www.estantedaanap.org/product-page/pesquisa-em-arquitetura-e-urbanismo-as-cidades-e-seus-desafios"], ["Planejamento e análises ambientais", "https://www.estantedaanap.org/product-page/planejamento-e-an%C3%A1lises-ambientais"], ["Plant Hunting no Cerrado Paulista", "https://www.estantedaanap.org/product-page/plant-hunting-no-cerrado-paulista"], ["Regularização Fundiária Sustentável", null], ["Resíduos sólidos urbanos: estudos aplicados", null], ["Sobre Projeto Urbano", "https://www.estantedaanap.org/product-page/sobre-projeto-urbano"], ["Sociedade e ambiente: uma abordagem interdisciplinar", "https://www.estantedaanap.org/product-page/sociedade-e-ambiente-uma-abordagem-interdisciplinar"], ["Sustentabilidade em sistemas agropecuários", null], ["Tecnologias em agricultura sustentável", null], ["Tecnologias sustentáveis e agronegócio", null], ["Água tratamento, efluentes e lodos", null]];

function coverHTML(b) {
  var t = TEMAS[b.tema];
  return '<div class="book" style="--bc:' + t.cor + '"><div class="gen"><small>Editora ANAP</small><b>' + esc(b.titulo.split(":")[0]) + "</b><i></i></div>" +
    (b.capa ? '<img src="' + b.capa + '" alt="Capa: ' + esc(b.titulo) + '" loading="lazy"' + (b.fit ? ' style="object-fit:contain;background:#2b3a2a"' : '') + ' onerror="this.remove()">' : "") + "</div>";
}

try{(function () {
  /* Leque de capas no banner */
  var fan = document.getElementById("fan");
  if (fan) fan.innerHTML = LIVROS.slice(0, 5).map(coverHTML).join("");

  /* Vitrine */
  var shelf = document.getElementById("shelf"), filters = document.getElementById("book-filters"), active = "todos";
  var counts = {}; LIVROS.forEach(function (b) { counts[b.tema] = (counts[b.tema] || 0) + 1; });
  if (filters) filters.innerHTML = [{ k: "todos", nome: "Todos", n: LIVROS.length }].concat(Object.keys(TEMAS).filter(function (k) { return counts[k]; }).map(function (k) { return { k: k, nome: TEMAS[k].nome, n: counts[k], cor: TEMAS[k].cor }; })).map(function (c) {
    return '<button type="button" class="chip" data-k="' + c.k + '" aria-pressed="' + (c.k === active) + '"' + (c.cor ? ' style="--c:' + c.cor + '"' : "") + ">" + (c.cor ? "<i></i>" : "") + c.nome + ' <span class="n">' + c.n + "</span></button>";
  }).join("");
  function render() {
    if (shelf) shelf.innerHTML = LIVROS.map(function (b, i) { return { b: b, i: i }; }).filter(function (x) { return active === "todos" || x.b.tema === active; }).map(function (x) {
      var b = x.b;
      return '<li><button type="button" class="shelf-item" data-i="' + x.i + '">' + coverHTML(b) + "<b>" + esc(b.titulo) + '</b><span class="m">' + (b.ano || "") + (b.ano ? " · " : "") + TEMAS[b.tema].nome + "</span></button></li>";
    }).join("");
    shelf.scrollLeft = 0;
  }
  filters.addEventListener("click", function (ev) {
    var c = ev.target.closest(".chip"); if (!c) return;
    active = c.dataset.k;
    filters.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
    render();
  });
  render();
  (document.getElementById("shelf-prev")||document.createElement("i")).addEventListener("click", function () { shelf.scrollBy({ left: -shelf.clientWidth * 0.8, behavior: "smooth" }); });
  (document.getElementById("shelf-next")||document.createElement("i")).addEventListener("click", function () { shelf.scrollBy({ left: shelf.clientWidth * 0.8, behavior: "smooth" }); });

  /* Detalhes do livro */
  var modal = document.getElementById("book-modal");
  shelf.addEventListener("click", function (ev) {
    var it = ev.target.closest(".shelf-item"); if (!it) return;
    var b = LIVROS[+it.dataset.i], t = TEMAS[b.tema];
    (document.getElementById("bm-cover")||{}).innerHTML = coverHTML(b);
    var tag = document.getElementById("bm-tema"); tag.textContent = t.nome; tag.style.setProperty("--c", t.cor);
    document.getElementById("bm-title").textContent = b.titulo;
    document.getElementById("bm-autores").textContent = b.autores;
    document.getElementById("bm-ano").textContent = b.ano || "Consulte a Estante";
    document.getElementById("bm-isbn").textContent = b.isbn || "Consulte a Estante";
    var bl = document.getElementById("bm-link"), ext = /^https?:/.test(b.link); bl.href = b.link; if (bl.firstChild && bl.firstChild.nodeType === 3) bl.firstChild.nodeValue = /estantedaanap/.test(b.link) ? "Baixar grátis na Estante " : "Ler e baixar grátis "; if (ext) { bl.target = "_blank"; bl.rel = "noopener"; } else { bl.removeAttribute("target"); }
    if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
  });
  function closeModal() { if (modal.close) modal.close(); else modal.removeAttribute("open"); }
  (document.getElementById("bm-close")||document.createElement("i")).addEventListener("click", closeModal);
  modal.addEventListener("click", function (ev) { if (ev.target === modal) closeModal(); });

  /* Catálogo pesquisável */
  var list = document.getElementById("cat-list"), q = document.getElementById("cat-search"), cnt = document.getElementById("cat-count");
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function renderCat() {
    var t = norm(q.value.trim());
    var items = CATALOGO.filter(function (c) { return !t || norm(c[0]).indexOf(t) > -1; });
    if (list) list.innerHTML = items.map(function (c) { return '<li><a href="' + (c[1] || "https://www.estantedaanap.org/bookstore") + '" target="_blank" rel="noopener">' + esc(c[0]) + "</a></li>"; }).join("") || '<li>Nenhum título encontrado aqui. Procure na Estante completa.</li>';
    cnt.textContent = items.length + " de " + CATALOGO.length + " títulos listados aqui · 221 obras publicadas pela Editora ANAP";
  }
  q.addEventListener("input", renderCat); renderCat();
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* Banner rotativo */
try{(function () {
  var root = document.getElementById("destaques"), slides = Array.prototype.slice.call(root.querySelectorAll(".slide")), dots = document.getElementById("dots");
  var i = 0, timer = null, DUR = 7000, paused = false;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.style.setProperty("--dur", DUR / 1000 + "s");
  if (dots) dots.innerHTML = slides.map(function (s, k) { return '<button type="button" class="dot" role="tab" aria-selected="' + (k === 0) + '" aria-label="Destaque ' + (k + 1) + '"></button>'; }).join("");
  var dotEls = Array.prototype.slice.call(dots.children);
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.hidden = k !== i; s.classList.toggle("is-active", k === i); });
    dotEls.forEach(function (d, k) { d.setAttribute("aria-selected", k === i ? "true" : "false"); });
    root.classList.toggle("on-light", false);
    restart();
  }
  function restart() {
    clearTimeout(timer);
    root.classList.remove("playing"); void root.offsetWidth;
    if (!paused && !reduce) { root.classList.add("playing"); timer = setTimeout(function () { show(i + 1); }, DUR); }
  }
  dotEls.forEach(function (d, k) { d.addEventListener("click", function () { show(k); }); });
  (document.getElementById("sl-prev")||document.createElement("i")).addEventListener("click", function () { show(i - 1); });
  (document.getElementById("sl-next")||document.createElement("i")).addEventListener("click", function () { show(i + 1); });
  var pb = document.getElementById("sl-pause");
  pb.addEventListener("click", function () {
    paused = !paused;
    pb.setAttribute("aria-label", paused ? "Retomar troca automática" : "Pausar troca automática");
    pb.querySelector("use").setAttribute("href", paused ? "#i-play2" : "#i-pause");
    restart();
  });
  var hover = false;
  root.addEventListener("mouseenter", function () { hover = true; clearTimeout(timer); root.classList.remove("playing"); });
  root.addEventListener("mouseleave", function () { hover = false; restart(); });
  root.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
  var x0 = null;
  root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  if (reduce) { paused = true; pb.querySelector("use").setAttribute("href", "#i-play2"); pb.setAttribute("aria-label", "Retomar troca automática"); }
  show(0);
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* ===== Animações ao rolar e barra de progresso ===== */
try{(function () {
  var bar = document.getElementById("progress");
  function onScroll() { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* Histórico e catálogo: mostrar mais */
try{(function () {
  function toggler(btnId, listId, more, less) {
    var b = document.getElementById(btnId), l = document.getElementById(listId);
    b.addEventListener("click", function () { var on = !l.classList.contains("all"); l.classList.toggle("all", on); b.setAttribute("aria-expanded", on); b.textContent = on ? less : more; if (!on) l.scrollIntoView({ block: "start" }); });
  }
  toggler("hist-more", "timeline", "Ver histórico completo", "Mostrar menos");
  toggler("cat-more", "cat-list", "Mostrar mais títulos", "Mostrar menos");
  var q = document.getElementById("cat-search"), l = document.getElementById("cat-list"), b = document.getElementById("cat-more");
  q.addEventListener("input", function () { var s = q.value.trim() !== ""; if (s) l.classList.add("all"); else if (b.getAttribute("aria-expanded") !== "true") l.classList.remove("all"); b.parentNode.hidden = s; });
  (document.getElementById("filters")||document.createElement("i")).addEventListener("click", function () { var tl = document.getElementById("timeline"); setTimeout(function () { document.getElementById("hist-more").parentNode.hidden = tl.querySelectorAll(".year").length <= 2; }, 0); });
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* Diretoria (janela) */
try{(function () {
  var m = document.getElementById("board-modal");
  document.querySelectorAll("[data-open-board]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); if (m.showModal) m.showModal(); else m.setAttribute("open", ""); }); });
  function close() { if (m.close) m.close(); else m.removeAttribute("open"); }
  m.querySelector("[data-close]").addEventListener("click", close);
  m.addEventListener("click", function (e) { if (e.target === m) close(); });
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* ===== Radar dos concursos =====
   Concursos com data "ate" (fim das inscrições) já passada somem sozinhos da lista. */
var CONCURSOS = [
 {
  "orgao": "CETESB",
  "uf": "SP",
  "nome": "Companhia Ambiental do Estado de São Paulo",
  "cargos": "Analista Ambiental (11 especialidades), Técnico Ambiental, Analista Administrativo, Advogado e TI",
  "vagas": "107 + cadastro reserva",
  "salario": "R$ 5,4 mil a R$ 12 mil",
  "banca": "FCC",
  "ate": "2026-12-14",
  "prova": "21/02/2027",
  "link": "https://www.concursosfcc.com.br/index.html"
 },
 {
  "orgao": "IMA-SC",
  "uf": "SC",
  "nome": "Instituto do Meio Ambiente de Santa Catarina",
  "cargos": "Cargos de nível técnico e superior",
  "vagas": "18 + cadastro reserva",
  "salario": "R$ 7,8 mil a R$ 12,3 mil",
  "banca": "FURB",
  "ate": "2026-12-14",
  "prova": "14/02/2027",
  "link": "https://concursos.furb.br/concurso/584-instituto-do-meio-ambiente-de-santa-catarina-concurso"
 },
 {
  "orgao": "SP Águas",
  "uf": "SP",
  "nome": "Agência de Águas do Estado de São Paulo",
  "cargos": "Especialista em Regulação e Fiscalização de Recursos Hídricos e Analista de Suporte à Regulação",
  "vagas": "190 + cadastro reserva",
  "salario": "R$ 10,4 mil a R$ 12,1 mil",
  "banca": "FGV",
  "ate": "2026-12-17",
  "prova": "31/01/2027",
  "link": "https://conhecimento.fgv.br/concursos/spaguas26"
 },
 {
  "orgao": "IPA",
  "uf": "SP",
  "nome": "Instituto de Pesquisas Ambientais de São Paulo",
  "cargos": "Pesquisador Científico I (45 especialidades)",
  "vagas": "98",
  "salario": "R$ 9,1 mil",
  "banca": "Vunesp",
  "ate": "2026-12-22",
  "prova": "14/02/2027",
  "link": "https://www.vunesp.com.br/SEAB2601"
 }
];
var CONCURSOS_PREVISTOS = [["MMA", "Ministério do Meio Ambiente", "Pedido de 400 vagas de Analista Ambiental"], ["SEMAS-PA", "Secretaria de Meio Ambiente do Pará", "479 vagas previstas"], ["SEMA-MA", "Secretaria de Meio Ambiente do Maranhão", "113 vagas e cadastro reserva, banca FCC"], ["SEMA-BA", "Secretaria do Meio Ambiente da Bahia", "110 vagas, comissão formada"], ["IBRAM-DF", "Instituto Brasília Ambiental", "100 vagas, aguarda autorização"], ["Campinas-SP", "Prefeitura de Campinas", "18 vagas na área ambiental, banca FCC"]];
try{(function () {
  if (!document.getElementById("radar-list")) return;
  var box = document.getElementById("radar-list"), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  function dd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function br(s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  var abertos = CONCURSOS.filter(function (c) { return dd(c.ate) >= hoje; }).sort(function (a, b) { return a.ate < b.ate ? -1 : 1; });
  if (box) box.innerHTML = abertos.map(function (c) {
    var dias = Math.round((dd(c.ate) - hoje) / 864e5);
    var tag = dias === 0 ? "<b>Hoje</b>último dia" : "<b>" + dias + "</b>" + (dias === 1 ? "dia" : "dias");
    return '<article class="c-card"><div class="c-top"><h3>' + esc(c.orgao) + " · " + c.uf + "<small>" + esc(c.nome) + '</small></h3><span class="c-days' + (dias <= 7 ? " urg" : "") + '">' + tag + '</span></div><dl><dt>Cargos</dt><dd>' + esc(c.cargos) + "</dd><dt>Vagas</dt><dd>" + esc(c.vagas) + "</dd><dt>Salário</dt><dd>" + esc(c.salario) + "</dd><dt>Inscrições</dt><dd>até " + br(c.ate) + "</dd><dt>Prova</dt><dd>" + esc(c.prova) + "</dd><dt>Banca</dt><dd>" + esc(c.banca) + '</dd></dl><a class="btn ghost" href="' + c.link + '" target="_blank" rel="noopener">Ver edital na banca ↗</a></article>';
  }).join("") || '<p class="radar-empty">No momento não há concursos com inscrições abertas no radar. Confira os previstos abaixo.</p>';
  (document.getElementById("radar-prev")||{}).innerHTML = CONCURSOS_PREVISTOS.map(function (p) { return "<li><b>" + esc(p[0]) + "</b><span>" + esc(p[1]) + ". " + esc(p[2]) + ".</span></li>"; }).join("");
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}

/* ===== ANAP Notícias: portal com matérias completas =====
   Para atualizar: edite portal_data.py (ou os arrays PN_ARTIGOS e PN_BIOMAS abaixo).
   Cada matéria é texto próprio da ANAP e precisa ter a fonte primária (veículo, data e link). */
var PN_EDITORIAS = {"clima": {"nome": "Clima", "cor": "#b4572e", "desc": "Aquecimento global, eventos extremos, El Niño e as negociações do clima."}, "biomas": {"nome": "Florestas e biomas", "cor": "#17603f", "desc": "Desmatamento, queimadas e a situação da Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa."}, "bio": {"nome": "Biodiversidade", "cor": "#5b6b1f", "desc": "Fauna, flora, áreas protegidas e a ciência da conservação."}, "oceanos": {"nome": "Oceanos e água", "cor": "#1d5f8a", "desc": "Mar, rios, recursos hídricos e a exploração dos oceanos."}, "poluicao": {"nome": "Poluição", "cor": "#6b4c8a", "desc": "Plásticos, resíduos, contaminação do ar, da água e do solo."}, "politica": {"nome": "Política e economia", "cor": "#8a6a10", "desc": "Leis, acordos internacionais, financiamento e subsídios ambientais."}};
var PN_FOTOS = {"piracema-2026-2027-fiscalizacao-nos-rios-da-regiao": {"src": "img/noticias/s.jpg", "leg": "Dourado (Salminus brasiliensis), um dos peixes que sobem os rios na piracema", "cred": "David Morimoto / Wikimedia Commons (CC BY-SA 2.0)"}, "poluicao-do-tiete-cai-e-agua-melhora-a-caminho-do-interior": {"src": "img/noticias/t.jpg", "leg": "Rio Tietê em Barra Bonita (SP), com a usina ao fundo", "cred": "José Reynaldo da Fonseca / Wikimedia Commons (CC BY 2.5)"}, "exposicao-revela-biodiversidade-do-pontal-do-paranapanema": {"src": "img/noticias/u.jpg", "leg": "Mico-leão-preto, espécie símbolo do Pontal do Paranapanema", "cred": "Alan Hill / Wikimedia Commons (CC BY-SA 2.0)"}, "escolas-do-interior-usam-ia-e-horta-para-cuidar-do-ambiente": {"src": "img/noticias/v.jpg", "leg": "Horta comunitária (imagem ilustrativa)", "cred": "Dornicke / Wikimedia Commons (CC BY-SA 4.0)"}, "cobranca-pela-agua-do-paranapanema-fica-para-2027": {"src": "img/noticias/w.jpg", "leg": "Rio Paranapanema entre Bernardino de Campos e Timburi (SP)", "cred": "José Reynaldo da Fonseca / Wikimedia Commons (CC BY-SA 3.0)"}, "amazonia-pior-novembro-de-queimadas-em-22-anos": {"src": "img/noticias/a.jpg", "leg": "Queimada em Rio Branco (AC), agosto de 2020", "cred": "Sérgio Vale/Amazônia Real / Wikimedia Commons (CC BY 2.0)"}, "planeta-passa-de-2-graus-pela-primeira-vez-em-um-mes": {"src": "img/noticias/b.jpg", "leg": "Termômetro de rua marca 39 °C durante onda de calor", "cred": "Radosław Drożdżewski / Wikimedia Commons (CC BY-SA 4.0)"}, "el-nino-mais-forte-desde-1950-deve-durar-ate-marco": {"src": "img/noticias/c.jpg", "leg": "Seca na Amazônia em outubro de 2023", "cred": "Judison Godinho de Sousa / Wikimedia Commons (CC BY 4.0)"}, "cop31-termina-sem-consenso-sobre-texto-final": {"src": "img/noticias/d.jpg", "leg": "Plenária da COP31, em Antalya (Turquia), novembro de 2026", "cred": "Press Information Department / Wikimedia Commons (Domínio público)"}, "2026-deve-empatar-com-2024-como-ano-mais-quente": {"src": "img/noticias/e.jpg", "leg": "Solo rachado pela seca", "cred": "CSIRO / Wikimedia Commons (CC BY 3.0)"}, "desmatamento-na-amazonia-e-no-cerrado-cai-ao-menor-nivel": {"src": "img/noticias/f.jpg", "leg": "Vista aérea da Floresta Amazônica", "cred": "lubasi / Wikimedia Commons (CC BY-SA 2.0)"}, "mapbiomas-desmatamento-no-brasil-fica-abaixo-de-1-milhao-de-hectares": {"src": "img/noticias/g.jpg", "leg": "Área desmatada e queimada na Amazônia, 2020", "cred": "Amazônia Real / Wikimedia Commons (CC BY 2.0)"}, "desmatamento-em-unidades-de-conservacao-cai-17-por-cento": {"src": "img/noticias/h.jpg", "leg": "Floresta Nacional do Tapajós (PA)", "cred": "Mariana Cenedesi / Wikimedia Commons (CC BY-SA 4.0)"}, "estudo-na-nature-liga-emissoes-da-amazonia-a-acao-humana": {"src": "img/noticias/i.jpg", "leg": "Torre ATTO, observatório de clima no meio da Floresta Amazônica", "cred": "MCTI / Wikimedia Commons (CC BY 2.0)"}, "fundo-florestas-tropicais-para-sempre-abaixo-da-meta": {"src": "img/noticias/j.jpg", "leg": "Rio cercado de floresta na Amazônia", "cred": "Neil Palmer/CIAT / Wikimedia Commons (CC BY-SA 2.0)"}, "brasil-aprova-roteiro-para-zerar-desmatamento-ate-2030": {"src": "img/noticias/k.jpg", "leg": "Fiscais do Ibama em operação contra garimpo ilegal na Terra Indígena Tenharim do Igarapé Preto (AM)", "cred": "Ibama / Wikimedia Commons (CC BY-SA 2.0)"}, "eua-arrendam-area-do-pacifico-para-mineracao-em-mar-profundo": {"src": "img/noticias/l.jpg", "leg": "Nódulos de manganês no fundo do Pacífico, a mais de 4 mil metros", "cred": "ROV Kiel 6000/GEOMAR / Wikimedia Commons (CC BY 4.0)"}, "tratado-global-contra-o-plastico-segue-sem-acordo": {"src": "img/noticias/m.jpg", "leg": "Lixo plástico em praia de Acra, Gana", "cred": "Muntaka Chasant / Wikimedia Commons (CC BY-SA 4.0)"}, "combustiveis-fosseis-ficam-com-70-por-cento-dos-subsidios": {"src": "img/noticias/n.jpg", "leg": "Plataforma de petróleo P-51 na Bacia de Campos", "cred": "Divulgação Petrobras/Agência Brasil / Wikimedia Commons (CC BY 3.0 BR)"}, "dezembro-deve-ter-calor-acima-da-media": {"src": "img/noticias/o.jpg", "leg": "Praia de Ipanema lotada em dia de calor, no Rio de Janeiro", "cred": "DiegoL569 / Wikimedia Commons (CC BY-SA 4.0)"}, "oncas-pintadas-do-pantanal-sao-mais-sociaveis": {"src": "img/noticias/p.jpg", "leg": "Onça-pintada no Parque Estadual Encontro das Águas, no Pantanal (MT)", "cred": "Thomas Fuhrmann / Wikimedia Commons (CC BY-SA 4.0)"}, "guterres-nao-se-pode-construir-a-paz-num-planeta-em-chamas": {"src": "img/noticias/q.jpg", "leg": "António Guterres na COP31, em Antalya", "cred": "Xuthoria / Wikimedia Commons (CC BY-SA 4.0)"}, "o-que-a-ciencia-mostrou-manguezais-sargaco-areas-protegidas": {"src": "img/noticias/r.jpg", "leg": "Ilhota de manguezal", "cred": "Armusaofficial / Wikimedia Commons (CC BY-SA 4.0)"}, "relatorio-do-artico-2026-acidificacao-e-recorde-de-verde": {"src": "img/noticias/x.jpg", "leg": "Gelo marinho no Ártico visto de avião durante levantamento da NASA", "cred": "NASA Goddard Space Flight Center / Wikimedia Commons (Domínio público)"}, "enfraquecimento-de-corrente-do-atlantico-nao-deve-esfriar-a-europa": {"src": "img/noticias/y.jpg", "leg": "Ondas do Oceano Atlântico Norte", "cred": "Gordon Hatton / Wikimedia Commons (CC BY-SA 2.0)"}, "recifes-mais-quentes-ajudam-corais-a-se-adaptar": {"src": "img/noticias/z.jpg", "leg": "Corais sob estresse de calor ficam coloridos antes de branquear", "cred": "Ryan Goehrung / Wikimedia Commons (CC BY-SA 4.0)"}, "governo-dobra-efetivo-contra-incendios-no-para": {"src": "img/noticias/za.jpg", "leg": "Brigadistas do Prevfogo/Ibama em combate a incêndio (imagem de arquivo)", "cred": "Augusto Dauster/Ibama / Wikimedia Commons (CC BY-SA 2.0)"}, "brasil-ganha-primeiro-mapa-dos-habitats-do-fundo-do-mar": {"src": "img/noticias/zb.jpg", "leg": "Peixes e corais no recife de Abrolhos (BA)", "cred": "Amgauna / Wikimedia Commons (CC BY-SA 4.0)"}, "conama-aprova-novas-regras-para-solo-nascentes-e-poluentes": {"src": "img/noticias/zc.jpg", "leg": "Nascente de água (imagem ilustrativa)", "cred": "Carlospeixottodf / Wikimedia Commons (CC BY-SA 4.0)"}, "mma-reconhece-onze-rppns-e-mosaico-dos-veadeiros": {"src": "img/noticias/zd.jpg", "leg": "Saltos do Rio Preto, na Chapada dos Veadeiros (GO)", "cred": "Marcelo Camargo/Agência Brasil / Wikimedia Commons (CC BY 3.0 BR)"}, "tupa-fica-entre-as-5-melhores-no-ranking-ambiental-paulista": {"src": "img/noticias/ze.jpg", "leg": "Vista de Tupã a partir do Edifício Cinquentenário", "cred": "CoelhoVoador.net / Wikimedia Commons (CC BY 3.0)"}, "manchas-de-oleo-atingem-praias-do-nordeste": {"src": "img/noticias/zf.jpg", "leg": "Voluntários retiram óleo de praia do Nordeste em 2019 (imagem de arquivo)", "cred": "Joyca Farias / Wikimedia Commons (CC BY 2.0)"}, "livro-vermelho-60-por-cento-da-flora-avaliada-ameacada": {"src": "img/noticias/zg.jpg", "leg": "Cacto Tacinga palmadora em flor na Caatinga da Paraíba", "cred": "Renalle Ruana Pessoa Ramos / Wikimedia Commons (CC BY-SA 3.0)"}, "brasil-tem-8-3-milhoes-de-hectares-em-recuperacao": {"src": "img/noticias/zh.jpg", "leg": "Produção de mudas de espécies nativas para restauração (imagem ilustrativa)", "cred": "Tatiana de Lima / Wikimedia Commons (CC BY-SA 4.0)"}, "vazamento-de-produto-toxico-em-lajinha-ameaca-bacia-do-rio-doce": {"src": "img/noticias/zi.jpg", "leg": "Rio Doce em Galileia (MG) (imagem de arquivo)", "cred": "Eurico Zimbres / Wikimedia Commons (CC BY-SA 3.0)"}, "oleo-no-nordeste-sem-novas-manchas-amostras-em-analise": {"src": "img/noticias/zj.jpg", "leg": "Praia de Pitimbu (PB), município mais atingido pelas manchas de óleo (imagem de arquivo)", "cred": "Eduardo Ribeiro de Paiva / Wikimedia Commons (CC BY-SA 4.0)"}, "fundo-amazonia-aprova-66-milhoes-para-monitorar-florestas": {"src": "img/noticias/zk.jpg", "leg": "Vista aérea da Floresta Amazônica perto de Manaus (AM)", "cred": "Neil Palmer/CIAT / Wikimedia Commons (CC BY-SA 2.0)"}, "br-319-ganha-plano-de-muro-verde-com-bndes": {"src": "img/noticias/zl.jpg", "leg": "Trecho da BR-319 em meio à floresta, no Amazonas (imagem de arquivo)", "cred": "Ben Sutherland / Wikimedia Commons (CC BY 2.0)"}, "el-nino-recorde-ja-afeta-lavouras-e-criancas-na-africa-e-na-asia": {"src": "img/noticias/zm.jpg", "leg": "Família em lavoura de milho castigada pela seca na África (imagem ilustrativa)", "cred": "Hannahlongole / Wikimedia Commons (CC BY-SA 4.0)"}, "conferencia-da-onu-sobre-agua-termina-com-53-bilhoes": {"src": "img/noticias/zn.jpg", "leg": "Água de nascente corre por cano de bambu nas montanhas Uluguru, na Tanzânia", "cred": "Erasmus Kamugisha / Wikimedia Commons (CC BY-SA 4.0)"}, "sp-reune-29-bilhoes-em-plano-de-resiliencia-climatica": {"src": "img/noticias/zo.jpg", "leg": "Rio Tietê em Araçatuba (SP)", "cred": "Barão de Itararé / Wikimedia Commons (CC BY-SA 4.0)"}, "fogo-em-areas-umidas-leva-fumaca-a-santarem": {"src": "img/noticias/zp.jpg", "leg": "Imagem de satélite da NASA mostra focos de incêndio e fumaça perto do rio Xingu, no Pará", "cred": "Jesse Allen/NASA Earth Observatory / Wikimedia Commons (Domínio público)"}, "brigadista-florestal-vira-profissao-regulamentada": {"src": "img/noticias/zq.jpg", "leg": "Brigadistas do Ibama em ação de combate a incêndio florestal", "cred": "Ibama / Wikimedia Commons (CC BY-SA 2.0)"}, "brasil-tem-plano-nacional-contra-o-calor-extremo": {"src": "img/noticias/zr.jpg", "leg": "Rua arborizada no Ipiranga, em São Paulo: a sombra das árvores reduz a temperatura", "cred": "Wilfredo Rodríguez (Wilfredor) / Wikimedia Commons (CC0)"}, "oleo-no-nordeste-chega-a-13-municipios-em-dez-dias": {"src": "img/noticias/zs.jpg", "leg": "Caranguejo maria-farinha (Ocypode quadrata) na areia da praia", "cred": "João D'Andretta / Wikimedia Commons (CC BY 4.0)"}, "novo-mapa-da-lei-da-mata-atlantica-75-por-cento-de-sp": {"src": "img/noticias/zt.jpg", "leg": "Mata Atlântica no Parque Estadual Intervales, no sul de São Paulo", "cred": "Bjørn Christian Tørrissen / Wikimedia Commons (CC BY-SA 3.0)"}, "chuvas-do-el-nino-matam-mais-de-100-no-equador": {"src": "img/noticias/zu.jpg", "leg": "Rua alagada pela chuva em Puyo, no Equador (foto de arquivo)", "cred": "Wendy Jimpikit / Wikimedia Commons (CC BY-SA 4.0)"}, "areia-para-construcao-esta-acabando-alerta-pnuma": {"src": "img/noticias/zv.jpg", "leg": "Draga de areia em rio do condado de Tongshan, na China", "cred": "Vmenkov / Wikimedia Commons (CC BY-SA 3.0)"}, "jorge-viana-sera-o-novo-ministro-do-meio-ambiente": {"src": "img/noticias/zw.jpg", "leg": "Jorge Viana discursa no plenário do Senado, em 2016, quando era senador pelo Acre", "cred": "Waldemir Barreto/Agência Senado / Wikimedia Commons (CC BY 2.0)"}, "para-ganha-103-milhoes-e-mais-brigadistas-contra-incendios": {"src": "img/noticias/zx.jpg", "leg": "Sobrevoo do Ibama sobre área atingida por incêndio na Amazônia (foto de arquivo)", "cred": "Ibama / Wikimedia Commons (CC BY-SA 2.0)"}, "oleo-no-nordeste-aparece-em-5-de-36-praias-vistoriadas": {"src": "img/noticias/zy.jpg", "leg": "Via Costeira de Natal (RN), um dos trechos onde a Marinha encontrou fragmentos de óleo", "cred": "Patrick-br / Wikimedia Commons (CC BY-SA 3.0)"}, "conama-define-regras-para-proteger-nascentes-e-olhos-dagua": {"src": "img/noticias/zz.jpg", "leg": "Nascente em meio à mata: o entorno passa a ter regras nacionais de proteção", "cred": "Kleitim do Chinelo / Wikimedia Commons (CC0)"}, "ariranha-e-pintado-entram-na-lista-de-especies-migratorias": {"src": "img/noticias/zza.jpg", "leg": "Ariranha (Pteronura brasiliensis) come um peixe no Parque Estadual Encontro das Águas, no Pantanal", "cred": "Giles Laurent / Wikimedia Commons (CC BY-SA 4.0)"}, "cabo-verde-colheita-de-milho-55-por-cento-abaixo-da-media": {"src": "img/noticias/zzb.jpg", "leg": "Milharal em Achada Falcão, na ilha de Santiago, em Cabo Verde", "cred": "Xandu / Wikimedia Commons (Domínio público)"}, "comercio-de-produtos-florestais-chega-a-489-bilhoes-de-dolares": {"src": "img/noticias/zzc.jpg", "leg": "Plantação de eucalipto no Parque do Itaim, em Taubaté (SP)", "cred": "Themium / Wikimedia Commons (CC0)"}};
var PN_ARTIGOS = [
{
"slug": "para-ganha-103-milhoes-e-mais-brigadistas-contra-incendios",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-31",
"titulo": "Combate ao fogo no Pará ganha R$ 103 milhões e mais brigadistas; multas já passam de R$ 265 milhões",
"linha": "Governo federal, prefeitura de Santarém e equipe do governador eleito combinaram manter o combate durante a troca de governo.",
"num": "R$ 103,1 mi",
"numTxt": "em crédito extraordinário para Ibama e ICMBio",
"corpo": [
"O governo federal anunciou na quinta-feira (31) um crédito extraordinário de R$ 103,1 milhões para o Ibama e o ICMBio e o reforço de brigadistas no combate aos incêndios no oeste do Pará. O anúncio foi feito em Santarém, ao fim de uma missão de cinco ministérios, que também combinou com a prefeitura e com a equipe do governador eleito, Daniel Santos, a continuidade das ações durante a troca de governo estadual.",
"O dinheiro veio de duas medidas provisórias publicadas em 30 de dezembro. O Ibama fica com R$ 87,2 milhões, sendo R$ 46,9 milhões para prevenção e controle de incêndios e R$ 40,3 milhões para fiscalização. O ICMBio recebe R$ 15,9 milhões. O órgão está contratando 60 brigadistas em caráter emergencial, e o governo vai fornecer equipamentos de proteção a brigadistas voluntários de comunidades indígenas.",
[
"h",
"Quase 5 milhões de litros de água"
],
"Mais de mil profissionais federais atuam no Pará, quase 900 deles no oeste do estado, com 19 aeronaves. Até 30 de dezembro, foram 2.251 lançamentos de água, com cerca de 4,8 milhões de litros. A prioridade segue sendo Porto de Moz, onde fica a Reserva Extrativista Verde para Sempre. Na quarta-feira, aviões KC-390 da Força Aérea fizeram cinco lançamentos na área. A partir de 6 de janeiro, o novo governo estadual pretende remanejar brigadistas para reforçar o trabalho.",
"A fiscalização aplicou 138 autos de infração no oeste do Pará, que somam R$ 265,2 milhões em multas, e embargou 152 mil hectares, a maioria de floresta queimada ilegalmente. O embargo proíbe o uso da área atingida, e os autos são enviados à Polícia Federal, que investiga a origem dos incêndios."
],
"entenda": [
"Crédito extraordinário é um reforço no orçamento, liberado por medida provisória em situações urgentes e imprevisíveis.",
"O embargo impede plantar ou criar gado numa área desmatada ou queimada ilegalmente, para que ela possa se recuperar.",
"Brigadistas voluntários de comunidades indígenas atuam na prevenção e no primeiro combate ao fogo em seus territórios."
],
"numeros": [
[
"R$ 265,2 mi",
"em multas no oeste do Pará"
],
[
"152 mil ha",
"embargados"
],
[
"2.251",
"lançamentos de água"
],
[
"19",
"aeronaves em operação"
]
],
"importa": "A troca de governos estaduais em 1º de janeiro poderia interromper o combate no pior momento. O acordo entre União, estado e prefeitura tenta evitar essa lacuna, enquanto a fumaça segue afetando a saúde de quem vive em Santarém.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Governo Federal reforça combate a incêndios no Pará e alinha continuidade com novo governo estadual e prefeitura",
"data": "2026-12-31",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-reforca-combate-a-incendios-no-para-e-alinha-continuidade-com-novo-governo-estadual-e-prefeitura"
},
"dados": "MMA, Ibama e ICMBio"
},
{
"slug": "ariranha-e-pintado-entram-na-lista-de-especies-migratorias",
"ed": "bio",
"regiao": "brasil",
"data": "2026-12-31",
"titulo": "Ariranha, pintado e tubarões-martelo entram na lista brasileira de espécies migratórias protegidas",
"linha": "Portaria do MMA inclui 40 novos grupos de animais aprovados na conferência da ONU realizada em Campo Grande. Lista tem 513 táxons, 157 com registro no Brasil.",
"num": "40",
"numTxt": "novos táxons incluídos na lista de espécies migratórias",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) publicou a Portaria nº 1.872, de 29 de dezembro de 2026, que atualiza a lista de animais silvestres migratórios protegidos pela Convenção sobre Espécies Migratórias (CMS), tratado ligado à ONU. A nova lista inclui 40 táxons, entre espécies, subespécies e grupos de animais, aprovados pelos países na COP15 da CMS, realizada em março de 2026 em Campo Grande (MS).",
"Entre os animais que vivem no Brasil e passam a integrar a lista estão o pintado (Pseudoplatystoma corruscans), peixe que sobe os rios da bacia do Paraná para se reproduzir, e a ariranha (Pteronura brasiliensis). Também entraram tubarões, como o tubarão-martelo-comum e o tubarão-raposa, e aves que percorrem longas distâncias, como maçaricos que vêm da América do Norte e o caboclinho-do-pantanal.",
[
"h",
"513 táxons no total"
],
"A lista reúne 513 táxons: 301 aves, 134 mamíferos, 66 peixes, 11 répteis e um inseto. Do total, 157 têm registro no Brasil, sendo 53 no Anexo I da Convenção, para espécies ameaçadas, com proibição de captura, e 104 no Anexo II, para espécies que precisam de cooperação internacional para seu manejo.",
"Com a COP15, o Brasil assumiu a presidência da Convenção até 2029. O MMA, o MCTI e o CNPq preveem lançar em 2027 uma chamada pública para financiar pesquisas sobre aves migratórias das rotas das Américas, incluindo as áreas onde elas descansam e se alimentam."
],
"entenda": [
"Táxon é qualquer grupo usado na classificação dos seres vivos, como uma espécie ou uma subespécie.",
"Espécies migratórias cruzam fronteiras, por isso sua proteção depende de acordos entre países.",
"O pintado faz a piracema: sobe os rios na época de chuvas para desovar, o que exige rios sem barreiras e com matas ciliares."
],
"numeros": [
[
"513",
"táxons na lista"
],
[
"157",
"com ocorrência no Brasil"
],
[
"301",
"aves"
],
[
"2029",
"fim da presidência brasileira da CMS"
]
],
"importa": "O pintado é um peixe importante dos rios do interior paulista, como o Paraná, o Tietê e o Paranapanema. Sua inclusão reforça a necessidade de proteger a piracema e de garantir passagem para os peixes nas barragens.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "MMA atualiza lista de espécies migratórias protegidas por convenção internacional",
"data": "2026-12-31",
"link": "https://www.gov.br/mma/pt-br/noticias/mma-atualiza-lista-de-especies-migratorias-protegidas-por-convencao-internacional"
},
"dados": "MMA (Portaria GM/MMA nº 1.872/2026) e CMS"
},
{
"slug": "cabo-verde-colheita-de-milho-55-por-cento-abaixo-da-media",
"ed": "clima",
"regiao": "mundo",
"data": "2026-12-31",
"titulo": "Chuva atrasada derruba colheita de milho em Cabo Verde para 55% abaixo da média, alerta FAO",
"linha": "Milho é praticamente o único cereal cultivado no arquipélago. Preço no varejo subiu até 25%, e 33,5 mil pessoas estão em insegurança alimentar grave.",
"num": "−55%",
"numTxt": "na produção de milho em relação à média dos cinco anos anteriores",
"corpo": [
"A produção de milho em Cabo Verde em 2026 deve ficar em cerca de 912 toneladas, aproximadamente 55% abaixo da média dos cinco anos anteriores, que já era baixa. A previsão é da Organização das Nações Unidas para a Alimentação e a Agricultura (FAO), com base em dados oficiais, e foi divulgada pela ONU News em 31 de dezembro. O milho é praticamente o único cereal plantado no arquipélago, e a colheita termina em janeiro.",
"As chuvas chegaram com atraso, só no fim de setembro, na maioria das áreas produtoras, o que prejudicou o plantio e a germinação e obrigou agricultores a semear de novo. Em Santiago e no Fogo, o volume ficou perto da média, mas mal distribuído. Nas ilhas de Maio, Santo Antão e São Vicente, choveu abaixo do normal. A área plantada caiu cerca de um terço.",
[
"h",
"Milho mais caro"
],
"Entre junho e novembro, o preço do milho local no varejo subiu até 25% nos mercados acompanhados. Já a farinha de trigo e o arroz importados ficaram com preços próximos aos do ano anterior. Cerca de 33,5 mil pessoas enfrentaram insegurança alimentar aguda em nível de crise entre junho e agosto, 7% da população analisada.",
"Com menos pasto e forragem para os animais, o governo cabo-verdiano criou em outubro um subsídio de 50% para a compra de ração, válido até o fim de 2026."
],
"entenda": [
"Cabo Verde é um país de língua portuguesa formado por dez ilhas no Atlântico, a oeste da costa africana, com clima muito seco.",
"Insegurança alimentar aguda em nível de crise (Fase 3) significa que as famílias já não conseguem se alimentar sem vender bens ou cortar gastos essenciais.",
"Chuva mal distribuída pode prejudicar a lavoura mesmo quando o total do ano fica perto da média."
],
"numeros": [
[
"912 t",
"de milho previstas em 2026"
],
[
"+25%",
"no preço do milho local"
],
[
"33,5 mil",
"pessoas em insegurança alimentar grave"
],
[
"−1/3",
"de área plantada"
]
],
"importa": "O caso mostra como pequenos países insulares dependem da regularidade das chuvas, algo cada vez mais incerto com a mudança do clima. Cabo Verde é parceiro do Brasil na comunidade de países de língua portuguesa.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "Cabo Verde deve ter colheita de milho 55% abaixo da média, alerta FAO",
"data": "2026-12-31",
"link": "https://news.un.org/pt/story/2026/12/1855286"
},
"dados": "FAO (Organização das Nações Unidas para a Alimentação e a Agricultura)"
},
{
"slug": "comercio-de-produtos-florestais-chega-a-489-bilhoes-de-dolares",
"ed": "biomas",
"regiao": "mundo",
"data": "2026-12-31",
"titulo": "Comércio mundial de produtos florestais volta a crescer e chega a US$ 489 bilhões; Brasil é o 2º maior exportador líquido",
"linha": "Relatório da FAO mostra recorde na produção de papel e papelão e alta de 7% nos pellets de madeira e nos produtos florestais não madeireiros.",
"num": "US$ 15 bi",
"numTxt": "de saldo comercial do Brasil em produtos florestais",
"corpo": [
"O comércio internacional de madeira, celulose e papel cresceu 0,3% em 2025 e chegou a US$ 489 bilhões, encerrando a queda observada depois da pandemia, segundo o relatório anual da FAO sobre produtos florestais, divulgado em Roma e destacado pela ONU News em 31 de dezembro. O valor ainda está abaixo do recorde de US$ 549 bilhões, de 2022.",
"A China teve o maior saldo positivo no setor, de US$ 19 bilhões, seguida pelo Brasil, com US$ 15 bilhões. Os Estados Unidos foram os maiores importadores líquidos, com déficit de US$ 38 bilhões. Desde 2021, o consumo de madeira em tora para uso industrial vem crescendo no Brasil, enquanto cai em grandes produtores como Canadá, Rússia e Estados Unidos.",
[
"h",
"Papel de embalagem em alta"
],
"A produção mundial de papel e papelão bateu recorde, com 424 milhões de toneladas, puxada por embalagens e papéis sanitários, que compensaram a queda do papel para impressão. A produção de pellets de madeira, usados como combustível, cresceu 7% e também atingiu o maior nível já registrado. As exportações de produtos florestais não madeireiros, como borracha natural, bambu, cortiça, cogumelos e castanhas, subiram 7% e chegaram a US$ 28 bilhões.",
"A extração de madeira para energia somou 1,96 bilhão de metros cúbicos, praticamente estável desde 2021. A África respondeu por 38% desse total e produziu dois terços dos cerca de 59 milhões de toneladas de carvão vegetal do mundo."
],
"entenda": [
"Exportador líquido é o país que vende mais do que compra em determinado setor.",
"Pellets são pequenos cilindros de serragem prensada usados para gerar calor e energia.",
"Produtos florestais não madeireiros são os que se tiram da floresta sem derrubar árvores, como castanhas, óleos, borracha e frutos."
],
"numeros": [
[
"US$ 489 bi",
"em comércio de produtos florestais"
],
[
"424 mi t",
"de papel e papelão, recorde"
],
[
"+7%",
"nos pellets de madeira"
],
[
"US$ 28 bi",
"em produtos não madeireiros"
]
],
"importa": "O Brasil é potência em celulose e papel, grande parte vinda de plantações de eucalipto, inclusive em São Paulo. O crescimento dos produtos não madeireiros mostra que a floresta em pé também gera renda.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "Comércio internacional de produtos florestais atinge US$ 489 bilhões",
"data": "2026-12-31",
"link": "https://news.un.org/pt/story/2026/12/1855282"
},
"dados": "FAO, Global Forest Products Facts and Figures 2025"
},
{
"slug": "jorge-viana-sera-o-novo-ministro-do-meio-ambiente",
"ed": "politica",
"regiao": "brasil",
"data": "2026-12-30",
"titulo": "Jorge Viana será o novo ministro do Meio Ambiente; posse é em 5 de janeiro",
"linha": "Engenheiro florestal, ex-governador do Acre e aliado histórico de Chico Mendes, ele assume a pasta com a meta de zerar o desmatamento até 2030.",
"num": "5/1",
"numTxt": "data da posse dos novos ministros, no Palácio do Planalto",
"corpo": [
"O presidente Luiz Inácio Lula da Silva anunciou na quarta-feira (30) que Jorge Viana será o novo ministro do Meio Ambiente e Mudança do Clima no próximo mandato. Ele sucede João Paulo Capobianco, que comandava a pasta desde abril de 2026. A posse dos ministros está marcada para 5 de janeiro de 2027, no Palácio do Planalto, em Brasília.",
"Nascido em Rio Branco (AC) em 1959, Viana é engenheiro florestal formado pela Universidade de Brasília. Nos anos 1980, atuou com o movimento dos seringueiros no Acre, ao lado de Chico Mendes. Foi prefeito de Rio Branco de 1993 a 1996 e governou o Acre por dois mandatos, de 1999 a 2006. No primeiro mês como governador, sancionou uma lei que criou subsídio para produtores de borracha natural, atividade que gera renda com a floresta em pé.",
[
"h",
"Relator do Código Florestal"
],
"No Senado, onde representou o Acre de 2011 a 2019, foi primeiro vice-presidente da Casa e presidiu a comissão mista do Congresso sobre mudanças climáticas. Na Comissão de Meio Ambiente, relatou os projetos que deram origem ao Código Florestal, de 2012, e à Lei da Biodiversidade, de 2015. De 2023 a abril de 2026, presidiu a ApexBrasil, agência de promoção de exportações.",
"Entre as tarefas do novo ministro está a política de combate ao desmatamento, que o Brasil pretende zerar até 2030. Entre agosto de 2025 e julho de 2026, o desmatamento na Amazônia foi estimado em 3.335 km², queda de 41,8% em relação ao período anterior e a menor taxa desde o início da série do Inpe, em 1988. A pasta também conduz o Plano Clima, que orienta até 2035 o corte de emissões e a adaptação do país."
],
"entenda": [
"O Código Florestal define as Áreas de Preservação Permanente, como matas ciliares e topos de morro, e a Reserva Legal das propriedades rurais.",
"A Lei da Biodiversidade regula o uso do patrimônio genético e dos conhecimentos tradicionais, com repartição de benefícios.",
"O Plano Clima é o principal instrumento de planejamento da política climática brasileira até 2035."
],
"numeros": [
[
"3.335 km²",
"desmatados na Amazônia (ago/2025 a jul/2026)"
],
[
"−41,8%",
"em relação ao período anterior"
],
[
"1988",
"início da série do Inpe"
],
[
"2030",
"meta de desmatamento zero"
]
],
"importa": "O ministro define as prioridades de fiscalização, de financiamento e de regras ambientais que chegam às prefeituras e aos produtores rurais, inclusive no interior paulista, onde o Código Florestal orienta a recuperação de matas ciliares.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Presidente Lula anuncia Jorge Viana como novo ministro do Meio Ambiente e Mudança do Clima",
"data": "2026-12-30",
"link": "https://www.gov.br/mma/pt-br/noticias/presidente-lula-anuncia-jorge-viana-como-novo-ministro-do-meio-ambiente-e-mudanca-do-clima"
},
"dados": "MMA e Inpe (Prodes)"
},
{
"slug": "oleo-no-nordeste-aparece-em-5-de-36-praias-vistoriadas",
"ed": "oceanos",
"regiao": "brasil",
"data": "2026-12-30",
"titulo": "Óleo no Nordeste aparece em 5 de 36 praias vistoriadas; Pernambuco está há 7 dias sem registros",
"linha": "Análises indicam que o material é petróleo cru de mesma origem. Satélite apontou duas manchas suspeitas no mar, ainda não confirmadas.",
"num": "5 de 36",
"numTxt": "localidades vistoriadas com vestígios de óleo em 29/12",
"corpo": [
"As equipes que monitoram o óleo no litoral do Nordeste vistoriaram 36 localidades na terça-feira (29) e encontraram vestígios em cinco: duas no Rio Grande do Norte e três na Paraíba. Em Pernambuco, as seis praias vistoriadas estavam limpas, e o estado completou sete dias seguidos sem novas ocorrências, segundo o Ibama. A Marinha avalia que os resíduos continuam restritos à areia, sem manchas visíveis no mar.",
"No Rio Grande do Norte, houve pequenos fragmentos secos ao longo de cerca de dois quilômetros da Via Costeira, em Natal, e resíduos em Sibaúma, em Tibau do Sul. Na véspera, tinham sido dez pontos com ocorrência. Em Muriú, em Ceará-Mirim, onde houve a maior concentração do estado, o óleo foi classificado como esparso, cobrindo de 1% a 10% da areia. Na Paraíba, houve vestígios em Mataraca, na Baía da Traição e em Rio Tinto.",
[
"h",
"Mesma origem"
],
"As análises feitas pela Petrobras classificaram as amostras do Rio Grande do Norte e da Paraíba como petróleo cru e mostraram que os óleos têm a mesma identidade. Imagens de satélite de 25 e 28 de dezembro indicaram duas feições suspeitas no mar, a cerca de 14 milhas de Nísia Floresta (RN) e 17 milhas de João Pessoa (PB), mas com baixo grau de confiança. Outras 14 amostras foram enviadas a laboratórios da UFRN, da ANP e da Marinha. A Polícia Federal coordena a investigação.",
"Desde 13 de dezembro, mais de 50 praias e trechos em cerca de 20 municípios tiveram óleo em algum momento. Na Paraíba e em Pernambuco, foram recolhidas cerca de 5,2 toneladas de resíduos com areia, quase todas em Pitimbu. Em 2019, o total chegou a 5,4 mil toneladas em 130 municípios de 11 estados. O grupo de acompanhamento considera as ocorrências localizadas e, por enquanto, não vê motivo para acionar o Plano Nacional de Contingência."
],
"entenda": [
"Petróleo cru é o óleo como sai do poço, antes de ser refinado em gasolina, diesel e outros produtos.",
"Comparar a 'impressão digital' química das amostras ajuda a saber se o óleo veio de uma única fonte.",
"O Plano Nacional de Contingência é acionado em incidentes de grande porte com óleo em águas brasileiras."
],
"numeros": [
[
"50+",
"praias e trechos atingidos desde 13/12"
],
[
"~20",
"municípios"
],
[
"5,2 t",
"de resíduos recolhidos na PB e em PE"
],
[
"5,4 mil t",
"recolhidas no desastre de 2019"
]
],
"importa": "A queda nas ocorrências é uma boa notícia para pescadores e para o turismo de verão, mas a origem do óleo segue desconhecida. Sem identificar o responsável, não há como cobrar a reparação dos danos.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Monitoramento do Governo Federal encontra óleo em 5 das 36 localidades inspecionadas; ocorrências diminuem no Rio Grande do Norte",
"data": "2026-12-30",
"link": "https://www.gov.br/mma/pt-br/noticias/monitoramento-do-governo-federal-encontra-oleo-em-5-das-36-localidades-inspecionadas-ocorrencias-diminuem-no-rio-grande-do-norte"
},
"dados": "Grupo de Acompanhamento e Avaliação (Ibama, Marinha e ANP)"
},
{
"slug": "conama-define-regras-para-proteger-nascentes-e-olhos-dagua",
"ed": "politica",
"regiao": "brasil",
"data": "2026-12-30",
"titulo": "Conama define regras nacionais para proteger nascentes e olhos d'água, inclusive as que secam no inverno",
"linha": "Resolução segue decisão do STF: o entorno de nascentes intermitentes também é Área de Preservação Permanente, com faixa de 50 metros.",
"num": "50 m",
"numTxt": "de faixa de proteção no entorno de nascentes e olhos d'água",
"corpo": [
"O Conselho Nacional do Meio Ambiente (Conama) publicou em 24 de dezembro a Resolução nº 521/2026, que atualiza as regras de proteção de nascentes e olhos d'água e as adequa ao Código Florestal e ao entendimento do Supremo Tribunal Federal (STF). A norma cria critérios únicos para todo o país para identificar e delimitar as Áreas de Preservação Permanente (APPs) em volta desses pontos, perenes ou intermitentes, e já está em vigor.",
"Nascentes e olhos d'água são os lugares onde a água do subsolo chega à superfície e alimenta os rios dos quais dependem a agricultura, a pecuária e o abastecimento das cidades. Muitos são intermitentes: a água brota na época das chuvas, quando o lençol freático sobe, e pode sumir na estação seca. Isso é comum no Cerrado e na Caatinga, mas o fato de secarem por um período não diminui sua importância.",
[
"h",
"Decisão do STF"
],
"Em 2018, ao julgar o Código Florestal, o STF decidiu que o entorno de nascentes e olhos d'água intermitentes também é APP. Faltavam, porém, critérios claros sobre onde e quando identificar esses afloramentos. A nova resolução diferencia os dois: a nascente dá origem a um curso d'água, e o olho d'água pode não formar rio ou córrego. Ela também define como medir a faixa de 50 metros em volta desses pontos, com regras diferentes para afloramentos pontuais e difusos.",
"Segundo o MMA, a regra dá segurança jurídica a proprietários que validam o Cadastro Ambiental Rural (CAR). A Associação Brasileira de Entidades Estaduais de Meio Ambiente (Abema) declarou apoio à regulamentação. \"Proteger esses lugares é proteger as próprias fontes de abastecimento dos nossos rios\", afirmou o professor Rafael Oliveira, da Unicamp."
],
"entenda": [
"APP é uma área protegida por lei que deve manter a vegetação nativa, como as margens de rios e o entorno de nascentes.",
"Nascente intermitente é a que só tem água em parte do ano, geralmente na estação chuvosa.",
"O Cadastro Ambiental Rural (CAR) é o registro obrigatório dos imóveis rurais, com suas APPs e Reserva Legal."
],
"numeros": [
[
"nº 521",
"número da nova resolução"
],
[
"50 m",
"de APP no entorno"
],
[
"2018",
"ano da decisão do STF"
],
[
"2002",
"ano da regra anterior (Resolução 303)"
]
],
"importa": "No oeste paulista, muitas nascentes dos córregos que abastecem as cidades ficam em pastos e lavouras e secam no inverno. A regra deixa claro que elas também precisam de proteção, o que pesa na validação do CAR e nos projetos de recuperação de matas ciliares.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Conama reforça proteção de nascentes e olhos d'água para ampliar a segurança hídrica no campo e nas cidades",
"data": "2026-12-30",
"link": "https://www.gov.br/mma/pt-br/noticias/conama-reforca-protecao-de-nascentes-e-olhos-d2019agua-para-ampliar-a-seguranca-hidrica-no-campo-e-nas-cidades"
},
"dados": "Conama (Resolução nº 521/2026) e MMA"
},
{
"slug": "brigadista-florestal-vira-profissao-regulamentada",
"ed": "politica",
"regiao": "brasil",
"data": "2026-12-29",
"titulo": "Congresso aprova regulamentação da profissão de brigadista florestal; texto vai à sanção",
"linha": "Projeto garante equipamentos de proteção, seguro de vida e assistência médica e psicológica. Presidente tem até 14 de janeiro para sancionar.",
"num": "14/01/2027",
"numTxt": "prazo para a sanção ou o veto presidencial",
"corpo": [
"O Senado aprovou em 21 de dezembro o projeto de lei que regulamenta a profissão de brigadista florestal no Brasil. Como a Câmara já havia aprovado o texto, em 17 de dezembro, a proposta foi enviada à Presidência da República em 23 de dezembro. O presidente tem até 14 de janeiro de 2027 para sancionar ou vetar.",
"O projeto, o PL 3.485/2024, define regras para formação, contratação e exercício da atividade. Entre as garantias estão equipamentos de proteção individual, seguro de vida e contra acidentes, adicional de periculosidade ou insalubridade conforme a lei, e assistência médica e psicológica. Para exercer a profissão será preciso fazer um curso de capacitação seguindo as normas do Comitê Nacional de Manejo Integrado do Fogo.",
[
"h",
"Voluntários e comunidades tradicionais"
],
"O texto também reconhece as brigadas voluntárias e comunitárias: enquanto estiverem vinculados a órgãos responsáveis, os voluntários terão direito a equipamentos, seguro e assistência. A proposta valoriza os conhecimentos de povos indígenas, quilombolas e comunidades tradicionais na prevenção de incêndios e prevê a contratação preferencial de seus integrantes como brigadistas em seus territórios.",
"A lei cria quatro funções nas brigadas: brigadista florestal, chefe de esquadrão, chefe de brigada e coordenador. Ela mantém a distinção entre brigadista florestal e bombeiro civil, por causa das particularidades do trabalho em áreas naturais. Se sancionada, entra em vigor na data da publicação, e os detalhes técnicos serão definidos em regulamento."
],
"entenda": [
"Brigadistas florestais atuam na prevenção, no monitoramento e no combate a incêndios em áreas naturais, além da educação ambiental.",
"No governo federal, eles trabalham principalmente no Prevfogo, do Ibama, e nas unidades de conservação do ICMBio.",
"Manejo integrado do fogo combina conhecimento científico e tradicional para prevenir grandes incêndios, inclusive com queimas planejadas."
],
"numeros": [
[
"4",
"funções previstas nas brigadas"
],
[
"21/12",
"aprovação no Senado"
],
[
"17/12",
"aprovação na Câmara"
],
[
"14/01/2027",
"prazo para sanção"
]
],
"importa": "Os brigadistas estiveram na linha de frente de um ano de incêndios recordes no Pará e em outros biomas. Garantir proteção e regras claras ajuda a manter essas equipes, inclusive as brigadas voluntárias que atuam no interior de São Paulo na época de seca.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Congresso aprova regulamentação da profissão de brigadista florestal; texto vai à sanção",
"data": "2026-12-29",
"link": "https://www.gov.br/mma/pt-br/noticias/congresso-aprova-regulamentacao-da-profissao-de-brigadista-florestal-texto-vai-a-sancao"
},
"dados": "MMA e Congresso Nacional (PL 3.485/2024)"
},
{
"slug": "fogo-em-areas-umidas-leva-fumaca-a-santarem",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-28",
"titulo": "Fogo em áreas alagáveis leva fumaça a Santarém, e governo reforça combate com seis aviões",
"linha": "Incêndios migraram para Porto de Moz, Prainha e Almeirim, no Pará. Área queimada na Amazônia em 2026 é 58,7% menor que a de 2024.",
"num": "−58,7%",
"numTxt": "de área queimada na Amazônia em 2026 em relação a 2024, até 27/12",
"corpo": [
"O governo federal reforçou a partir desta terça-feira (29) o combate aos incêndios na Reserva Extrativista Verde para Sempre, em Porto de Moz (PA), uma das principais origens da fumaça que tem piorado a qualidade do ar em Santarém. Seis aviões Air Tractor, que lançam água, vão atuar na área, e outros dois seguem em Santarém, segundo o Ministério do Meio Ambiente e Mudança do Clima (MMA).",
"Os focos mudaram de lugar. Há cerca de um mês, a situação mais crítica estava no Chapadão, perto de Uruará e Santarém. Agora, a atenção está em Porto de Moz, Prainha e Almeirim. Nessas áreas alagáveis, com capins de várzea e aningais, a queima é lenta e incompleta e solta mais partículas, o que deixa a fumaça mais densa. Os ventos que sopram de leste para oeste ao longo do rio Amazonas levam essa fumaça até Santarém.",
[
"h",
"Área queimada está em queda"
],
"Segundo o boletim do Prevfogo/Ibama de 26 de dezembro, 295 incêndios florestais já foram extintos no Pará, e 1.141 profissionais estavam mobilizados no estado, com 17 aeronaves no oeste paraense. De acordo com o sistema Alarmes, da UFRJ, a área queimada no Pará caiu de 1,36 milhão de hectares em outubro, o pico do ano, para 917 mil em novembro e 252 mil em dezembro, até o dia 27.",
"No bioma Amazônia, foram 6,09 milhões de hectares queimados entre 1º de janeiro e 27 de dezembro, 58,7% menos que no mesmo período de 2024, ano do El Niño anterior. O governo alerta que as primeiras chuvas de dezembro podem estimular o uso do fogo para limpar pastos, mas ainda não foram suficientes para encerrar os efeitos da estiagem. Um decreto estadual suspendeu as autorizações de queima no Pará até 12 de março de 2027, e em 31 municípios até a queima controlada está proibida."
],
"entenda": [
"Aningais são formações de aninga, uma planta típica de margens alagáveis de rios amazônicos.",
"Fogo em vegetação úmida queima devagar e de forma incompleta, por isso produz mais fumaça e partículas finas que fazem mal à saúde.",
"O uso do fogo sem autorização, ou em desacordo com a lei, pode ser crime ambiental."
],
"numeros": [
[
"6,09 mi ha",
"queimados na Amazônia em 2026, até 27/12"
],
[
"295",
"incêndios extintos no Pará"
],
[
"1.141",
"profissionais mobilizados no estado"
],
[
"8",
"aviões de combate na região"
]
],
"importa": "A fumaça afeta a saúde de quem vive em Santarém e no entorno, sobretudo crianças e idosos. A queda da área queimada em relação a 2024 mostra o efeito do combate, mas o risco continua enquanto a vegetação estiver seca.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Governo Federal reforça combate a fogo em áreas úmidas que leva fumaça a Santarém",
"data": "2026-12-28",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-reforca-combate-a-fogo-em-areas-umidas-que-leva-fumaca-a-santarem"
},
"dados": "MMA, Prevfogo/Ibama e Sistema Alarmes (Lasa/UFRJ)"
},
{
"slug": "chuvas-do-el-nino-matam-mais-de-100-no-equador",
"ed": "clima",
"regiao": "mundo",
"data": "2026-12-28",
"titulo": "Chuvas do El Niño matam mais de 100 pessoas no Equador, e ONU envia ajuda",
"linha": "No Natal, choveu em 12 horas mais do que o esperado para todo o mês na província de Esmeraldas. Vazamento de petróleo agravou a emergência.",
"num": "108",
"numTxt": "mortes causadas pelas enchentes no Equador desde agosto",
"corpo": [
"As enchentes e deslizamentos de terra associados ao El Niño causaram pelo menos 108 mortes no Equador desde agosto, segundo balanço citado pela ONU News em 28 de dezembro. Ao todo, 90 pessoas ficaram feridas e pelo menos 186 mil foram atingidas. Nos últimos dias, ao menos 18 pessoas morreram na província de Esmeraldas, no litoral noroeste.",
"Durante o Natal, foram registrados 114 milímetros de chuva em apenas 12 horas, mais do que o esperado para todo o mês de dezembro. A emergência foi agravada por um derramamento de petróleo que contaminou rios e chegou ao interior de casas. Em meados de dezembro, o governo equatoriano decretou estado de emergência nacional por 90 dias.",
[
"h",
"Comunidades isoladas"
],
"Agências da ONU avaliam as necessidades das comunidades isoladas pelas cheias. O Programa Mundial de Alimentos (WFP) vai levar refeições e estuda a entrega de cestas e de dinheiro, com prioridade para crianças pequenas e gestantes. O Unicef prepara espaços de proteção para crianças, e a agência para refugiados envia abrigos. Deslizamentos bloquearam estradas e dificultam o transporte.",
"Esmeraldas já estava entre as províncias com maior insegurança alimentar do país. Segundo a ONU, as enchentes também ameaçam o abastecimento de água potável, o que aumenta o risco de doenças."
],
"entenda": [
"Um milímetro de chuva equivale a um litro de água por metro quadrado.",
"O El Niño costuma trazer chuvas muito acima da média à costa do Equador e do norte do Peru.",
"O fenômeno atual é o mais intenso desde 1950, segundo a Organização Meteorológica Mundial, e deve durar até março de 2027."
],
"numeros": [
[
"108",
"mortes desde agosto"
],
[
"186 mil",
"pessoas atingidas"
],
[
"114 mm",
"de chuva em 12 horas no Natal"
],
[
"90 dias",
"de emergência nacional"
]
],
"importa": "O mesmo El Niño que provoca enchentes no Equador está ligado à seca e às queimadas na Amazônia brasileira. O episódio mostra como um único fenômeno climático pode gerar desastres opostos em países vizinhos.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "ONU leva apoio ao Equador após chuvas que mataram mais de 100",
"data": "2026-12-28",
"link": "https://news.un.org/pt/story/2026/12/1855250"
},
"dados": "ONU News, com dados do governo do Equador, WFP e Unicef"
},
{
"slug": "areia-para-construcao-esta-acabando-alerta-pnuma",
"ed": "poluicao",
"regiao": "mundo",
"data": "2026-12-28",
"titulo": "Areia para construção está sendo extraída mais rápido do que a natureza repõe, alerta ONU",
"linha": "Humanidade consome cerca de 50 bilhões de toneladas por ano, e demanda deve crescer 45% até 2060. Extração prejudica rios, praias e o fundo do mar.",
"num": "50 bi t",
"numTxt": "de areia consumidas por ano no mundo",
"corpo": [
"A areia usada na construção civil está sendo extraída muito mais rápido do que a natureza consegue repor, segundo relatório do Programa das Nações Unidas para o Meio Ambiente (Pnuma) destacado pela ONU News em 28 de dezembro. A humanidade consome cerca de 50 bilhões de toneladas por ano, e o uso para construção deve crescer 45% até 2060.",
"A areia dos desertos não resolve o problema: seus grãos são finos e arredondados demais para o concreto comum. Por isso, a areia de construção costuma ser retirada de rios e do litoral. Dragas aspiram o fundo do mar e deixam para trás um leito sem vida para peixes, tartarugas, aves e caranguejos. Segundo o relatório, metade das empresas de dragagem atua em áreas marinhas protegidas.",
[
"h",
"Praias e dunas protegem a costa"
],
"Praias e dunas absorvem a energia das ondas, protegem a costa da erosão e impedem que a água salgada invada os aquíferos de água doce. Quando a areia some, as comunidades costeiras ficam mais expostas a tempestades. A areia também é matéria-prima de vidro e painéis solares, o que a torna importante para a transição energética.",
"Pascal Peduzzi, do Pnuma, fala em uma “ilusão de abundância” e defende usar a areia com mais inteligência. Entre os exemplos citados estão Estocolmo, que reaproveita rochas escavadas nas obras do metrô, e a Holanda, que usa ventos, ondas e correntes para reabastecer as praias."
],
"entenda": [
"O concreto é feito de cimento, água, brita e areia; a areia é o material sólido mais usado no mundo depois da água.",
"A extração de areia de rios pode aprofundar o leito, derrubar margens e afetar a reprodução de peixes.",
"Reciclar entulho de obras é uma das formas de reduzir a retirada de areia da natureza."
],
"numeros": [
[
"50 bi t",
"consumidas por ano"
],
[
"+45%",
"de demanda até 2060"
],
[
"50%",
"das dragadoras atuam em áreas protegidas"
]
],
"importa": "A extração de areia em rios, inclusive no interior paulista, é uma atividade que exige licenciamento e fiscalização. Reaproveitar entulho de construção e controlar os portos de areia ajuda a proteger rios e matas ciliares.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "Escassez de areia para construção pode travar o desenvolvimento, diz relatório",
"data": "2026-12-28",
"link": "https://news.un.org/pt/story/2026/12/1855253"
},
"dados": "Pnuma (Programa das Nações Unidas para o Meio Ambiente)"
},
{
"slug": "brasil-tem-plano-nacional-contra-o-calor-extremo",
"ed": "clima",
"regiao": "brasil",
"data": "2026-12-23",
"titulo": "Brasil conclui plano nacional contra o calor extremo; ondas de calor passaram de 7 para 52 dias por ano",
"linha": "Plano prioriza árvores, sombra e ventilação antes do ar-condicionado. Em escola de Teresina, arborização baixou a temperatura do pátio de 40,5 °C para 29,7 °C.",
"num": "52 dias",
"numTxt": "por ano de ondas de calor no Brasil na década de 2010, contra 7 entre 1961 e 1990",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) concluiu o Plano Nacional de Ação pelo Resfriamento e Combate ao Calor Extremo (PNAR), que orienta políticas para proteger a população das altas temperaturas e reduzir as emissões ligadas à climatização. O plano é a entrega brasileira ao Compromisso Global pelo Resfriamento, assinado por 76 países na COP28.",
"O diagnóstico mostra que a média anual de dias com ondas de calor no país passou de sete, entre 1961 e 1990, para 52 na década de 2010. Os efeitos são desiguais e atingem principalmente crianças, idosos, trabalhadores expostos ao sol, famílias de baixa renda e moradores de periferias.",
[
"h",
"Sombra antes do ar-condicionado"
],
"O plano dá prioridade a baixar a temperatura das cidades e das construções antes de ampliar o uso de aparelhos. Primeiro vêm arborização, ventilação natural, sombreamento e outras soluções baseadas na natureza. Depois, ventiladores de teto e aparelhos mais eficientes. Em uma escola municipal de Teresina (PI), a combinação de árvores e cobertura vegetal reduziu a temperatura da superfície do pátio de 40,5 °C para 29,7 °C no horário analisado.",
"O PNAR tem seis eixos, 16 metas e horizonte até 2035, com protocolos de resposta ao calor, sistemas de alerta e adequação térmica de escolas e unidades de saúde. Junto com o plano, o MMA publicou um manual técnico de plantio de árvores urbanas e um guia de zoneamento ambiental para os municípios. Segundo o ministério, as medidas de eficiência podem cortar cerca de 38% das emissões associadas ao resfriamento em 2035."
],
"entenda": [
"Onda de calor é um período de dias seguidos com temperaturas bem acima do normal para a região e a época do ano.",
"Árvores reduzem a temperatura com sombra e com a evaporação da água pelas folhas.",
"Ar-condicionado alivia o calor dentro de casa, mas consome energia e usa gases que podem aquecer o planeta."
],
"numeros": [
[
"7 → 52",
"dias de onda de calor por ano"
],
[
"−10,8 °C",
"no pátio da escola de Teresina com arborização"
],
[
"16",
"metas até 2035"
],
[
"368",
"contribuições na consulta pública"
]
],
"importa": "O oeste paulista é uma das regiões mais quentes do estado, e o verão de El Niño tende a trazer mais dias de calor intenso. Arborizar ruas, praças e escolas é uma das medidas mais baratas e eficazes ao alcance das prefeituras.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "MMA finaliza plano nacional para enfrentar o calor extremo e amplia planejamento ambiental com arborização urbana",
"data": "2026-12-23",
"link": "https://www.gov.br/mma/pt-br/noticias/mma-finaliza-plano-nacional-para-enfrentar-o-calor-extremo-e-amplia-planejamento-ambiental-com-arborizacao-urbana"
},
"dados": "MMA, com apoio técnico do PNUMA (PNAR)"
},
{
"slug": "oleo-no-nordeste-chega-a-13-municipios-em-dez-dias",
"ed": "oceanos",
"regiao": "brasil",
"data": "2026-12-23",
"titulo": "Óleo no Nordeste chega a 13 municípios em dez dias, mas cobre menos de 1% da areia",
"linha": "Caranguejos foram atingidos numa reserva extrativista entre PB e PE. Origem segue desconhecida, e o responsável pode pagar multa de até R$ 50 milhões.",
"num": "13",
"numTxt": "municípios da PB, do RN e de PE com registro de óleo até 23/12",
"corpo": [
"Dez dias depois dos primeiros registros, o óleo que aparece nas praias do Nordeste já foi encontrado em 13 municípios: nove na Paraíba, três no Rio Grande do Norte e um em Pernambuco. Nas vistorias de 22 de dezembro, porém, os resíduos cobriam menos de 1% da faixa de areia nos trechos atingidos, o menor grau na metodologia internacional usada pelo Ibama, e nenhuma mancha foi vista no mar.",
"Os primeiros resíduos chegaram à Paraíba em 13 de dezembro. Em Pitimbu (PB), o município mais atingido, o óleo chegou a ocupar de 11% a 50% da areia avaliada na primeira vistoria. Nos últimos dias, houve registros também em João Pessoa, Cabedelo, Conde, Rio Tinto e perto da aldeia Coqueirinho, em território indígena potiguara, em Marcação. O Ministério do Meio Ambiente lembra que o óleo pode voltar a praias já limpas, levado por ondas e marés.",
[
"h",
"Fauna atingida"
],
"Na Reserva Extrativista Acaú-Goiana, entre a Paraíba e Pernambuco, o ICMBio registrou caranguejos maria-farinha atingidos pelo óleo. A segurança dos pescados e mariscos das áreas afetadas ainda está em avaliação. Parte das equipes que limpam as praias foi treinada pelo projeto Praia Sem Óleo, do Ibama, criado depois do desastre de 2019.",
"A origem do óleo não foi identificada. A Polícia Federal abriu inquérito, e as Capitanias dos Portos dos três estados abriram inquéritos administrativos. Cerca de 30 navios passaram perto de uma mancha suspeita vista por satélite, e a Marinha coletou amostras de dois petroleiros. Se identificado, o responsável terá de pagar a limpeza e a reparação dos danos e pode receber multa de até R$ 50 milhões."
],
"entenda": [
"O grau de cobertura mede quanto da faixa de areia está tomado por óleo; menos de 1% é o nível mais baixo da escala usada pelo Ibama.",
"Pelotas de óleo, parecidas com bolas de piche, se formam quando o petróleo envelhece no mar.",
"O caranguejo maria-farinha vive na areia das praias e é um indicador da saúde do ambiente costeiro."
],
"numeros": [
[
"13",
"municípios atingidos"
],
[
"<1%",
"da areia coberta nos trechos afetados"
],
[
"30",
"navios rastreados perto de mancha suspeita"
],
[
"R$ 50 mi",
"multa máxima ao responsável"
]
],
"importa": "Mesmo menor que o de 2019, o episódio afeta pescadores, marisqueiras e o turismo de verão no litoral nordestino. Identificar o culpado é importante para cobrar a reparação e desestimular o descarte ilegal de óleo no mar.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Governo Federal atua há dez dias contra óleo no Nordeste; resíduos cobrem menos de 1% da areia nos trechos atingidos",
"data": "2026-12-23",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-atua-ha-dez-dias-contra-oleo-no-nordeste-residuos-cobrem-menos-de-1-da-areia-nos-trechos-atingidos"
},
"dados": "Grupo de Acompanhamento e Avaliação (Ibama, Marinha e ANP) e ICMBio"
},
{
"slug": "novo-mapa-da-lei-da-mata-atlantica-75-por-cento-de-sp",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-21",
"titulo": "Novo mapa da Lei da Mata Atlântica é 20 vezes mais detalhado; regras valem em 75% de SP",
"linha": "Mapa do IBGE e do MMA mostra pequenos fragmentos e áreas de transição. Ferramenta orienta licenciamento, fiscalização e proprietários rurais.",
"num": "20×",
"numTxt": "mais detalhado que o mapa anterior, de 2012",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) e o IBGE lançaram em 17 de dezembro, no Rio de Janeiro, a nova edição do Mapa da Área de Aplicação da Lei da Mata Atlântica (Lei nº 11.428/2006). O material é 20 vezes mais detalhado que o de 2012: antes, cada centímetro do mapa equivalia a 50 quilômetros no terreno; agora, equivale a 2,5 quilômetros.",
"Com isso, o mapa passa a mostrar separadamente pequenos fragmentos de vegetação, encraves e áreas de transição que antes eram incorporados às formações vizinhas. A área de aplicação é o território onde valem as regras da lei para corte, supressão e uso da vegetação nativa, além dos incentivos à regeneração. Ela inclui florestas e ecossistemas associados, como manguezais, restingas, campos de altitude e brejos interioranos.",
[
"h",
"São Paulo tem três quartos do território sob a lei"
],
"Minas Gerais é o estado com a maior área sob a lei, 267,9 mil km² (46% do território). Em seguida vêm o Paraná, com 196,2 mil km² (98%), e São Paulo, com 187,1 mil km², o equivalente a 75% do estado. Santa Catarina, Espírito Santo e Rio de Janeiro estão inteiros dentro da área de aplicação.",
"O MMA ressalta que o mapa representa a vegetação original, e não a cobertura atual, por isso não indica quanto de floresta existe hoje. Ele está disponível no portal do IBGE em PDF e em formato vetorial, para uso em sistemas de informação geográfica por órgãos ambientais, proprietários rurais e empreendedores."
],
"entenda": [
"A Lei da Mata Atlântica, de 2006, é a única lei brasileira dedicada à proteção de um bioma específico.",
"Encraves são manchas de um tipo de vegetação dentro de outro bioma, como trechos de floresta no meio do Cerrado.",
"O mapa vale também para partes da Caatinga, do Cerrado, do Pampa e do Pantanal, nos tipos de vegetação previstos na lei."
],
"numeros": [
[
"1:250.000",
"nova escala do mapa"
],
[
"75%",
"do território paulista sob a lei"
],
[
"187,1 mil km²",
"de SP na área de aplicação"
],
[
"2012",
"ano da versão anterior"
]
],
"importa": "No interior paulista, onde restam fragmentos de mata no meio de pastos e lavouras, um mapa mais detalhado ajuda a definir com precisão onde valem as regras de proteção, o que pesa no licenciamento e no Cadastro Ambiental Rural.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Mapa da Lei da Mata Atlântica ganha nova edição com detalhamento 20 vezes maior",
"data": "2026-12-21",
"link": "https://www.gov.br/mma/pt-br/noticias/mapa-da-lei-da-mata-atlantica-ganha-nova-edicao-com-detalhamento-20-vezes-maior"
},
"dados": "IBGE e MMA (Mapa da Área de Aplicação da Lei nº 11.428/2006)"
},
{
"slug": "oleo-no-nordeste-sem-novas-manchas-amostras-em-analise",
"ed": "oceanos",
"regiao": "brasil",
"data": "2026-12-19",
"titulo": "Óleo no Nordeste: governo não registra novas manchas e envia amostras para análise",
"linha": "Sobrevoo de 276 km no litoral da Paraíba não encontrou óleo. Nove municípios de três estados seguem com registros, e a origem do material ainda é desconhecida.",
"num": "276 km",
"numTxt": "de litoral paraibano sobrevoados sem sinal de novas manchas",
"corpo": [
"O governo federal não registrou novas ocorrências de óleo nas praias do Nordeste ao longo da sexta-feira (18), segundo o primeiro relatório diário do Grupo de Acompanhamento e Avaliação (GAA), formado por Ibama, Marinha e Agência Nacional do Petróleo (ANP). Até a manhã de sábado (19), continuavam os registros em nove municípios: seis na Paraíba, dois no Rio Grande do Norte e um em Pernambuco.",
"Um sobrevoo percorreu 276 quilômetros do litoral paraibano, de sul a norte, sem encontrar manchas. A Marinha enviou o navio-patrulha Araguari para procurar vestígios no mar entre o sul de Pernambuco e o Rio Grande do Norte, também sem avistar óleo. Em terra, equipes acharam pequenas quantidades de resíduos em Pitimbu (PB). Segundo o Ministério do Meio Ambiente (MMA), não há registro de impacto sobre fauna, manguezais, recifes ou unidades de conservação.",
[
"h",
"Origem ainda é investigada"
],
"Em Pitimbu, o município mais atingido, foram recolhidas cerca de cinco toneladas de resíduos entre 14 e 18 de dezembro, sendo três de óleo e duas de óleo misturado com areia. O material será levado a uma indústria cimenteira para destinação adequada. Em Goiana (PE), foram retirados 2,1 quilos. O volume total derramado continua desconhecido, e o grupo diz que, por ora, não é possível ligar as ocorrências a um grande derramamento ou a uma única fonte.",
"Amostras foram enviadas ao Instituto de Estudos do Mar Almirante Paulo Moreira, da Marinha, em Arraial do Cabo (RJ), e também serão analisadas pelo Ibama, para identificar a composição química e ajudar a descobrir a origem. A ANP não encontrou registro de incidentes nas instalações de petróleo da região. O GAA manteve a avaliação de que não é preciso acionar o Plano Nacional de Contingência, decisão que pode ser revista.",
"O ministro João Paulo Capobianco afirmou que, pelas informações disponíveis, o episódio tem dimensão muito menor que o de 2019, quando o óleo atingiu cerca de 130 municípios de 11 estados e foram recolhidas 5,4 mil toneladas de resíduos."
],
"entenda": [
"Manchas de óleo podem vir de lavagem irregular de tanques, vazamentos de navios ou de instalações de petróleo; a análise química ajuda a apontar a origem.",
"O Plano Nacional de Contingência organiza a resposta do país a grandes incidentes de poluição por óleo no mar.",
"Quem encontrar resíduos não deve tocá-los: a orientação é fotografar de longe e avisar o Ibama pelo Sistema Nacional de Emergências Ambientais (Siema)."
],
"numeros": [
[
"9",
"municípios com registros de óleo"
],
[
"5 t",
"de resíduos recolhidos em Pitimbu (PB)"
],
[
"276 km",
"de litoral sobrevoados"
],
[
"130",
"municípios atingidos em 2019, para comparação"
]
],
"importa": "O litoral nordestino ainda guarda marcas do desastre de 2019, que afetou pesca, turismo e ecossistemas costeiros. Descobrir a origem do óleo é essencial para responsabilizar os culpados e evitar novos episódios.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Governo Federal não registra novas ocorrências de óleo no litoral do Nordeste nas últimas 24 horas",
"data": "2026-12-19",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-nao-registra-novas-ocorrencias-de-oleo-no-litoral-do-nordeste-nas-ultimas-24-horas"
},
"dados": "Grupo de Acompanhamento e Avaliação (Ibama, Marinha e ANP) e Prefeitura de Pitimbu"
},
{
"slug": "sp-reune-29-bilhoes-em-plano-de-resiliencia-climatica",
"ed": "clima",
"regiao": "interior",
"data": "2026-12-18",
"titulo": "São Paulo reúne R$ 29 bilhões em plano contra enchentes e eventos extremos até 2029",
"linha": "Plano estadual tem 181 iniciativas. Diante do El Niño, operação de alerta substituiu a antiga Operação Chuvas e emite boletins diários aos municípios.",
"num": "R$ 29 bi",
"numTxt": "em investimentos previstos no plano de resiliência climática de SP até 2029",
"corpo": [
"O Governo de São Paulo reúne R$ 29 bilhões em investimentos até 2029 no Plano Estadual de Resiliência às Mudanças Climáticas (PEARC), segundo balanço divulgado pela Secretaria de Meio Ambiente, Infraestrutura e Logística (Semil) em 18 de dezembro. São 181 iniciativas, com foco na prevenção de alagamentos e enchentes e na resposta a eventos climáticos extremos.",
"Em outubro, diante da previsão de agravamento das condições climáticas por causa do El Niño, o estado lançou a operação São Paulo Sempre Alerta – Operação El Niño 2026/2027, que substituiu a tradicional Operação Chuvas. A iniciativa criou um gabinete especial, níveis de alerta para os municípios e boletins diários sobre riscos de tempestades e ondas de calor.",
[
"h",
"Rios, piscinões e esgoto"
],
"Uma das frentes é o programa IntegraTietê, na maior bacia hidrográfica paulista, que concentra cerca de 28 milhões de habitantes. Desde 2023, a agência SP Águas retirou 7,1 milhões de metros cúbicos de sedimentos dos rios Tietê e Pinheiros, com investimento de R$ 1,49 bilhão, para ampliar a capacidade de escoamento da água nas chuvas fortes.",
"O saneamento também entra no plano: segundo o governo, a meta é antecipar para 2029 a universalização nos municípios atendidos pela Sabesp, com água potável para 99% da população e coleta e tratamento de esgoto para 90%. Monitoramento da Cetesb mostrou redução de 29,4% na carga de poluição levada pelo Tietê na Grande São Paulo entre 2024 e 2026."
],
"entenda": [
"Resiliência climática é a capacidade de uma cidade ou região de se preparar para eventos extremos, resistir a eles e se recuperar rápido.",
"Desassoreamento é a retirada de areia e terra acumuladas no fundo dos rios, que reduzem o espaço para a água passar.",
"O El Niño tende a aumentar a irregularidade das chuvas e o calor no Sudeste, com risco de temporais concentrados."
],
"numeros": [
[
"181",
"iniciativas no plano estadual"
],
[
"R$ 29 bi",
"até 2029"
],
[
"7,1 mi m³",
"de sedimentos retirados do Tietê e do Pinheiros"
],
[
"−29,4%",
"de poluição no Tietê na Grande SP (2024–2026)"
]
],
"importa": "Temporais e ondas de calor já são frequentes no interior paulista. Os níveis de alerta e os boletins diários da operação El Niño chegam a todos os municípios, e acompanhar esses avisos ajuda a população e as prefeituras a se prepararem.",
"fonte": {
"veiculo": "Semil – Governo do Estado de São Paulo",
"autor": "Redação",
"titulo": "Estratégia de resiliência climática de SP reúne R$ 29 bi em investimentos até 2029",
"data": "2026-12-18",
"link": "https://semil.sp.gov.br/2026/12/estrategia-de-resiliencia-climatica-de-sp-reune-r-29-bilhoes-em-investimentos-ate-2029/"
},
"dados": "Semil, SP Águas, Sabesp e Cetesb"
},
{
"slug": "manchas-de-oleo-atingem-praias-do-nordeste",
"ed": "oceanos",
"regiao": "brasil",
"data": "2026-12-18",
"titulo": "Manchas de óleo chegam a nove cidades do Nordeste e governo fará reuniões diárias",
"linha": "Paraíba, Pernambuco e Rio Grande do Norte registram óleo nas praias. Origem ainda é investigada, e Pitimbu (PB) já recolheu cerca de 5 toneladas de resíduos.",
"num": "5 t",
"numTxt": "de resíduos oleosos recolhidos em Pitimbu (PB) entre 14 e 18 de dezembro",
"corpo": [
"O governo federal ampliou o monitoramento das manchas de óleo que apareceram no litoral de Paraíba, Pernambuco e Rio Grande do Norte. Até sexta-feira (18), havia registro de óleo em nove municípios dos três estados, segundo o Ministério do Meio Ambiente e Mudança do Clima (MMA).",
"Pitimbu, no litoral sul da Paraíba, é a cidade mais atingida. A prefeitura estima ter recolhido cerca de cinco toneladas de resíduos entre 14 e 18 de dezembro: três toneladas de óleo e duas de óleo misturado com areia. Também houve registros na Praia do Forte, em Natal, e na Praia de Santa Rita, em Extremoz (RN).",
[
"h",
"Origem ainda é desconhecida"
],
"O Ibama cruza imagens de satélite, dados de rastreamento de navios e modelagem para descobrir de onde veio o óleo. Imagens de 4 de dezembro mostraram uma mancha suspeita de cerca de 4,5 km, e duas manchas menores foram vistas no dia 16. Cerca de 30 embarcações, entre petroleiros e navios mercantes, passaram perto da área. A Marinha inspecionou dois petroleiros e coletou amostras, que serão analisadas para confirmar se o material é petróleo e se tem a mesma origem nos diferentes pontos.",
"O grupo formado por Ibama, Marinha e Agência Nacional do Petróleo (ANP) vai se reunir diariamente nos dias 19, 20 e 21 de dezembro. Por enquanto, o grupo avaliou que o caso não exige o acionamento do Plano Nacional de Contingência, mas a decisão pode ser revista. Segundo o ministro João Paulo Capobianco, até agora não há indício de contaminação do pescado.",
"O ministro afirmou que o episódio parece ter dimensão muito menor que o de 2019, quando o óleo atingiu cerca de 130 municípios de 11 estados. A orientação é não tocar no material, fotografá-lo de longe e avisar o Ibama pelo sistema Siema."
],
"entenda": [
"Óleo derramado no mar pode viajar centenas de quilômetros levado pelas correntes até chegar às praias.",
"Satélites ajudam a localizar manchas, e o cruzamento com a rota dos navios permite apontar possíveis responsáveis.",
"O Plano Nacional de Contingência é acionado em incidentes de grande porte e coordena a resposta de vários órgãos federais."
],
"numeros": [
[
"9",
"municípios com registro de óleo"
],
[
"3",
"estados atingidos (PB, PE e RN)"
],
[
"~30",
"navios passaram perto da mancha"
],
[
"4,5 km",
"mancha suspeita vista por satélite"
]
],
"importa": "O vazamento de 2019 mostrou que o óleo afeta a pesca, o turismo e a saúde de quem mora no litoral. Identificar a origem rápido é o que permite responsabilizar quem poluiu e conter o dano.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima",
"autor": "Assessoria Especial de Comunicação Social do MMA",
"titulo": "Governo Federal intensifica monitoramento de manchas de óleo no Nordeste e terá reuniões diárias para avaliar resposta",
"data": "2026-12-18",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-intensifica-monitoramento-de-manchas-de-oleo-no-nordeste-e-tera-reunioes-diarias-para-avaliar-resposta"
},
"dados": "MMA, Ibama, Marinha do Brasil, ANP e Prefeitura de Pitimbu"
},
{
"slug": "fundo-amazonia-aprova-66-milhoes-para-monitorar-florestas",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-17",
"titulo": "Fundo Amazônia aprova R$ 66 milhões para vizinhos monitorarem florestas com tecnologia do Inpe",
"linha": "Sete países amazônicos vão usar sistemas como Prodes e Deter. Outra parte do dinheiro vai acelerar a análise do Cadastro Ambiental Rural no Brasil.",
"num": "R$ 66 mi",
"numTxt": "aprovados pelo Fundo Amazônia para dois novos projetos",
"corpo": [
"O Fundo Amazônia aprovou R$ 66 milhões para dois novos projetos, anunciados na quarta-feira (16), no Rio de Janeiro, durante a reunião anual com os países doadores. O fundo é gerido pelo Banco Nacional de Desenvolvimento Econômico e Social (BNDES) e coordenado pelo Ministério do Meio Ambiente e Mudança do Clima (MMA).",
"O maior projeto, de R$ 53 milhões, será executado pela Organização do Tratado de Cooperação Amazônica (OTCA). Bolívia, Colômbia, Equador, Guiana, Peru, Suriname e Venezuela vão receber capacitação e ferramentas do Instituto Nacional de Pesquisas Espaciais (Inpe), como os sistemas Prodes e Deter, além de métodos de monitoramento do fogo e de inteligência artificial. Cada país terá uma unidade de observação florestal.",
[
"h",
"Cadastro rural mais rápido"
],
"Os outros R$ 13 milhões vão para a Fundação Brasileira para o Desenvolvimento Sustentável (FBDS), em parceria com o Serviço Florestal Brasileiro. O projeto vai produzir e atualizar mapas de uso do solo, vegetação nativa, rios, relevo e áreas protegidas em 26 unidades da federação. Esses dados alimentam a análise automática do Cadastro Ambiental Rural (CAR) e ajudam a identificar Áreas de Preservação Permanente, Reservas Legais e passivos ambientais.",
"Segundo o MMA, desde a retomada do fundo, em 2023, a média anual de aprovações quadruplicou e chegou a R$ 1,3 bilhão. No período, R$ 615 milhões foram para prevenção e combate a incêndios em 14 estados e R$ 433 milhões para regularização ambiental e fundiária. Na reunião, a Noruega informou o desembolso de US$ 60 milhões, e a Alemanha disse preparar nova contribuição.",
"O encontro também homenageou o cacique Raoni Metuktire, liderança kayapó que morreu em 14 de dezembro, aos 94 anos."
],
"entenda": [
"O Fundo Amazônia recebe doações internacionais para ações que reduzam o desmatamento; foi criado em 2008 e tem nove doadores.",
"O Prodes mede o desmatamento anual por satélite, e o Deter emite alertas quase diários para orientar a fiscalização.",
"O Cadastro Ambiental Rural é o registro obrigatório dos imóveis rurais, com a localização de áreas protegidas dentro de cada propriedade."
],
"numeros": [
[
"R$ 53 mi",
"para monitoramento em 7 países"
],
[
"R$ 13 mi",
"para acelerar o CAR"
],
[
"R$ 1,3 bi",
"média anual aprovada desde 2023"
],
[
"160+",
"projetos aprovados em 18 anos"
]
],
"importa": "O desmatamento não respeita fronteiras: monitorar a floresta nos países vizinhos com a mesma tecnologia ajuda a proteger toda a Amazônia. E um CAR analisado com rapidez é a base para cobrar a recuperação de nascentes e matas ciliares, inclusive no interior paulista.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Fundo Amazônia aprova R$ 66 milhões para monitoramento florestal em sete países amazônicos e para agilizar o CAR no Brasil",
"data": "2026-12-17",
"link": "https://www.gov.br/mma/pt-br/noticias/fundo-amazonia-aprova-r-66-milhoes-para-monitoramento-florestal-em-sete-paises-amazonicos-e-para-agilizar-o-car-no-brasil"
},
"dados": "MMA e BNDES (Fundo Amazônia)"
},
{
"slug": "br-319-ganha-plano-de-muro-verde-com-bndes",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-17",
"titulo": "Governo e BNDES estudam “muro verde” de florestas para conter desmatamento na BR-319",
"linha": "Acordo de até R$ 15 milhões vai estruturar até cinco projetos-piloto de uso sustentável em 2,4 milhões de hectares de florestas públicas entre Manaus e Porto Velho.",
"num": "2,4 mi ha",
"numTxt": "de florestas públicas no entorno da BR-319",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) e o BNDES assinaram na quarta-feira (16) um acordo de cooperação para estudar e estruturar projetos de uso sustentável das florestas públicas ao longo da BR-319, rodovia de 885 quilômetros que liga Manaus (AM) a Porto Velho (RO).",
"A ideia é avaliar a formação de um “muro verde” ao longo da estrada: ocupar as florestas públicas da região com atividades econômicas legais, como manejo de madeira e de produtos não madeireiros, pagamento por serviços ambientais e créditos de carbono, para dificultar a grilagem e o desmatamento. O entorno da rodovia tem cerca de 2,4 milhões de hectares de florestas públicas com potencial para concessões.",
[
"h",
"Até cinco projetos-piloto"
],
"Os trabalhos devem durar até 36 meses e custar até R$ 15 milhões, pagos pelo fundo de estruturação de projetos do BNDES. Estão previstos diagnóstico, análise de viabilidade, até cinco projetos-piloto e, no fim, licitação. O processo inclui consulta livre, prévia e informada a povos indígenas e comunidades tradicionais, como determina a Convenção 169 da Organização Internacional do Trabalho.",
"Na região, o banco já apoia três concessões de manejo florestal, nas Florestas Nacionais de Humaitá e de Balata-Tufari e na Gleba Castanho. Segundo o ministro João Paulo Capobianco, o objetivo é prevenir a grilagem, o desmatamento e a degradação que costumam acompanhar a abertura e a operação de rodovias na Amazônia."
],
"entenda": [
"Estradas abertas na floresta costumam atrair grilagem e ocupação ilegal, por facilitarem o acesso a áreas antes isoladas.",
"Concessão florestal é quando o governo autoriza uma empresa a explorar a floresta de forma manejada, sem derrubá-la, pagando por isso e seguindo regras ambientais.",
"A BR-319 corta uma das áreas mais preservadas da Amazônia, e sua pavimentação é alvo de debate há anos."
],
"numeros": [
[
"885 km",
"de extensão da BR-319"
],
[
"R$ 15 mi",
"valor máximo dos estudos"
],
[
"36 meses",
"prazo dos trabalhos"
],
[
"5",
"projetos-piloto previstos"
]
],
"importa": "A BR-319 atravessa uma região de floresta ainda bem conservada. Planejar a ocupação legal da floresta antes que o desmatamento avance pode evitar a repetição do que aconteceu ao longo de outras rodovias da região.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "MMA e BNDES firmam acordo para estruturar projetos de uso sustentável das florestas públicas no entorno da BR-319",
"data": "2026-12-17",
"link": "https://www.gov.br/mma/pt-br/noticias/mma-e-bndes-firmam-acordo-para-estruturar-projetos-de-uso-sustentavel-das-florestas-publicas-no-entorno-da-br-319"
},
"dados": "MMA e BNDES"
},
{
"slug": "el-nino-recorde-ja-afeta-lavouras-e-criancas-na-africa-e-na-asia",
"ed": "clima",
"regiao": "mundo",
"data": "2026-12-17",
"titulo": "El Niño recorde já atrasa plantios e ameaça crianças na África e na Ásia, alerta a ONU",
"linha": "Agências da ONU relatam seca em Moçambique e no Timor-Leste e risco de enchentes no Burundi. Fenômeno deve durar até março de 2027.",
"num": "2 milhões",
"numTxt": "de crianças expostas aos riscos do El Niño no Burundi, segundo o Unicef",
"corpo": [
"O El Niño em curso, o mais intenso registrado desde 1950 segundo a Organização Meteorológica Mundial (OMM), já provoca efeitos em países da África e da Ásia, de acordo com relatos de agências da ONU publicados entre 14 e 17 de dezembro. A previsão é que o fenômeno persista pelo menos até março de 2027.",
"Em Moçambique, agricultores do norte do país tiveram de adiar o plantio em dois meses porque a estação chuvosa, que costuma começar em outubro, atrasou. O Fundo Internacional de Desenvolvimento Agrícola (Ifad) distribui variedades de mandioca mais resistentes à seca e alertas meteorológicos por celular. No Timor-Leste, a FAO relata rios e poços secando: famílias caminham até 3 quilômetros para buscar água potável.",
[
"h",
"Seca de um lado, chuva demais do outro"
],
"No Burundi, o efeito é o oposto: chuvas acima da média aumentam o risco de inundações e deslizamentos. O Unicef estima que mais de 2 milhões de crianças estejam expostas, num país que já enfrenta surto de cólera. Até 28 de novembro, eventos climáticos severos haviam afetado mais de 61 mil pessoas e deslocado mais de 9,2 mil.",
"As agências defendem agir antes do pico da crise. No Timor-Leste, tanques de água instalados antes da seca de 2023–2024 reduziram as caminhadas diárias de 200 para 20 metros. No Laos, sementes de arroz tolerantes à seca aumentaram a produtividade em mais de 50%, segundo a FAO."
],
"entenda": [
"El Niño é o aquecimento anormal das águas do Pacífico equatorial, que altera chuvas e temperaturas em boa parte do planeta.",
"O mesmo fenômeno pode trazer seca a uma região e chuvas extremas a outra.",
"No Brasil, o El Niño costuma deixar o Norte e o Nordeste mais secos e o Sul mais chuvoso, além de elevar as temperaturas em várias regiões."
],
"numeros": [
[
"2 meses",
"de atraso no plantio no norte de Moçambique"
],
[
"3 km",
"caminhados por água no Timor-Leste"
],
[
"61 mil",
"pessoas afetadas no Burundi até 28/11"
],
[
"mar/2027",
"previsão de duração do fenômeno"
]
],
"importa": "O mesmo El Niño já influencia o clima brasileiro, com calor acima da média e chuva irregular. Os exemplos de prevenção, como reservatórios e sementes resistentes, valem também para agricultores do interior de São Paulo.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "Pequenos agricultores, em Moçambique, já sentem efeitos de um forte El Niño",
"data": "2026-12-17",
"link": "https://news.un.org/pt/story/2026/12/1855196"
},
"dados": "OMM, Ifad, FAO e Unicef (ONU News, reportagens de 14, 15 e 17/12/2026)"
},
{
"slug": "livro-vermelho-60-por-cento-da-flora-avaliada-ameacada",
"ed": "bio",
"regiao": "brasil",
"data": "2026-12-17",
"titulo": "Seis em cada dez plantas avaliadas na Caatinga, no Pampa e no Pantanal estão ameaçadas",
"linha": "Novo Livro Vermelho da Flora avaliou 1.180 espécies e classificou 702 como ameaçadas. Governo também lançou catálogo com quase 190 mil espécies do país.",
"num": "59,5%",
"numTxt": "das plantas avaliadas nos três biomas estão ameaçadas de extinção",
"corpo": [
"Das 1.180 espécies, subespécies e variedades de plantas avaliadas na Caatinga, no Pampa e no Pantanal, 702 estão ameaçadas de extinção, o equivalente a 59,5%. O dado está no novo Livro Vermelho da Flora do Brasil, apresentado pelo Ministério do Meio Ambiente e Mudança do Clima (MMA) e pelo Jardim Botânico do Rio de Janeiro.",
"Entre as ameaçadas, 130 estão criticamente em perigo, 369 em perigo e 203 na categoria vulnerável. O Pampa tem a maior proporção: 103 das 134 espécies avaliadas (76,9%). No Pantanal são 35 de 55 (63,6%) e, na Caatinga, 564 de 991 (56,9%). A obra reuniu mais de 100 pesquisadores e colaboradores.",
"Um ponto de atenção: 270 das plantas ameaçadas, 38,5% do total, não têm registro conhecido em unidades de conservação ou terras indígenas analisadas.",
[
"h",
"Catálogo reúne quase 190 mil espécies"
],
"No dia 17, o MMA e o Jardim Botânico lançaram o Catálogo da Vida do Brasil, com 189.898 espécies, entre animais, plantas, fungos, algas, bactérias, arqueias e fósseis. Só a Mata Atlântica soma mais de 41 mil espécies conhecidas. O governo também apresentou um novo mapa de áreas prioritárias para conservação da flora nos seis biomas, que atualiza o mapeamento de 2014.",
"Na mesma semana, a Comissão Nacional de Biodiversidade (Conabio) recomendou por unanimidade a atualização da lista oficial da fauna ameaçada de extinção. Segundo o 7º Relatório Nacional à Convenção sobre Diversidade Biológica, o Brasil avançou nas 25 metas nacionais de biodiversidade, mas só 11 estão no ritmo para serem cumpridas até 2030."
],
"entenda": [
"Os livros e listas vermelhas classificam o risco de extinção das espécies com critérios da União Internacional para a Conservação da Natureza (IUCN).",
"As categorias vão de vulnerável a criticamente em perigo, o nível mais grave antes da extinção na natureza.",
"Essas listas orientam licenciamento, fiscalização e a criação de áreas protegidas."
],
"numeros": [
[
"702",
"plantas ameaçadas"
],
[
"130",
"criticamente em perigo"
],
[
"76,9%",
"das espécies avaliadas no Pampa estão ameaçadas"
],
[
"189.898",
"espécies no Catálogo da Vida do Brasil"
]
],
"importa": "Saber quais espécies correm risco e onde elas estão é o primeiro passo para protegê-las. O fato de quase 40% das plantas ameaçadas estarem fora de áreas protegidas mostra onde estão as lacunas.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima",
"autor": "Assessoria Especial de Comunicação Social do MMA",
"titulo": "MMA e Jardim Botânico lançam catálogo com 190 mil espécies da biodiversidade brasileira e novo Livro Vermelho da flora",
"data": "2026-12-17",
"link": "https://www.gov.br/mma/pt-br/noticias/mma-e-jardim-botanico-lancam-catalogo-com-190-mil-especies-da-biodiversidade-brasileira-e-novo-livro-vermelho-da-flora"
},
"dados": "Livro Vermelho da Flora do Brasil: Caatinga, Pampa e Pantanal (JBRJ/CNCFlora); Catálogo da Vida do Brasil; MMA e Conabio"
},
{
"slug": "vazamento-de-produto-toxico-em-lajinha-ameaca-bacia-do-rio-doce",
"ed": "poluicao",
"regiao": "brasil",
"data": "2026-12-17",
"titulo": "Vazamento de produto tóxico em Lajinha (MG) mata peixes e ameaça bacia do Rio Doce",
"linha": "Acidente com caminhão espalhou entre 4 mil e 5 mil litros de preservativo de madeira com arsênio. Ibama acompanha a limpeza.",
"num": "até 5 mil L",
"numTxt": "de produto químico tóxico vazaram após acidente em rodovia",
"corpo": [
"Um acidente rodoviário em Lajinha (MG) provocou o vazamento de 4 mil a 5 mil litros de um preservativo de madeira considerado altamente tóxico. O caso ocorreu em 15 de dezembro e é acompanhado pelo Ibama, segundo o Ministério do Meio Ambiente e Mudança do Clima (MMA).",
"O produto, OSMOSE K33 C60, é à base de arseniato de cobre cromatado (CCA). Segundo o MMA, a substância persiste no ambiente e tende a se acumular nos peixes.",
[
"h",
"Risco para o Rio Doce"
],
"Parte do líquido atingiu o solo e outra parte chegou a um curso d'água próximo, com risco de a contaminação se espalhar pela bacia do Rio Doce. Houve mortandade de peixes na região, e técnicos alertam que outros animais que bebem água no córrego também podem ser expostos. O produto ainda se espalhou por trechos da rodovia e ruas residenciais.",
"O Ibama enviou equipes de Minas Gerais e do Espírito Santo, com apoio técnico de Brasília. A limpeza é feita por empresas contratadas pela transportadora e pela fabricante. O órgão atua com a Agência Nacional de Águas e Saneamento Básico (ANA) e os órgãos ambientais dos dois estados."
],
"entenda": [
"O CCA é usado para proteger madeira contra fungos e insetos.",
"Arsênio e cromo são metais tóxicos que podem permanecer por muito tempo no solo e na água.",
"A bacia do Rio Doce atravessa Minas Gerais e o Espírito Santo, por isso os órgãos ambientais dos dois estados acompanham o caso."
],
"numeros": [
[
"15/12",
"data do acidente"
],
[
"4 a 5 mil L",
"volume estimado do vazamento"
],
[
"2",
"estados com órgãos ambientais envolvidos (MG e ES)"
]
],
"importa": "O transporte de produtos perigosos por rodovias passa perto de rios e nascentes em todo o país. Um vazamento pequeno em volume pode contaminar a água e matar peixes por longos trechos.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima",
"autor": "Assessoria Especial de Comunicação Social do MMA",
"titulo": "Governo Federal mobiliza equipes para monitorar impactos de vazamento de produto químico em Minas Gerais",
"data": "2026-12-17",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-mobiliza-equipes-para-monitorar-impactos-de-vazamento-de-produto-quimico-em-minas-gerais"
},
"dados": "Ibama e MMA"
},
{
"slug": "brasil-tem-8-3-milhoes-de-hectares-em-recuperacao",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-11",
"titulo": "Brasil tem 8,3 milhões de hectares de vegetação nativa em recuperação, 69% da meta para 2030",
"linha": "Balanço do governo soma áreas em regeneração em propriedades rurais e terras públicas. Novo sistema do Inpe permite acompanhar os dados por município.",
"num": "8,3 mi ha",
"numTxt": "de vegetação nativa em processo de recuperação no país",
"corpo": [
"O Brasil tem 8,3 milhões de hectares de vegetação nativa em processo de recuperação, segundo balanço divulgado pelo Ministério do Meio Ambiente e Mudança do Clima (MMA). A área equivale a 69% da meta de 12 milhões de hectares até 2030 prevista no Plano Nacional de Recuperação da Vegetação Nativa (Planaveg), que integra o compromisso climático do país no Acordo de Paris.",
"Outros 513 mil hectares aguardam verificação antes de entrar na conta oficial. O cálculo combina vegetação secundária identificada por sensoriamento remoto e projetos formais de recuperação, retirando sobreposições para que cada área seja contada uma vez só.",
[
"h",
"Onde está a recuperação"
],
"A maior parte está em imóveis rurais inscritos no Cadastro Ambiental Rural (CAR): 4,5 milhões de hectares em Reservas Legais e 1,2 milhão em Áreas de Preservação Permanente, como margens de rios e nascentes, somando 5,8 milhões de hectares. Em terras públicas, há 1,4 milhão de hectares em unidades de conservação, 991,6 mil em terras indígenas e 16,6 mil em manguezais.",
"Os dados podem ser consultados no Sinaveg, sistema de monitoramento lançado em primeira versão na plataforma TerraBrasilis, do Inpe, com filtros por bioma, estado e município. O governo também assinou protocolo para tornar permanente o TerraClass, programa que mapeia o uso e a cobertura da terra em todos os biomas, com atualização anual prevista a partir de 2028."
],
"entenda": [
"Vegetação secundária é a mata que volta a crescer em áreas antes desmatadas.",
"Reserva Legal é a parte de cada imóvel rural que deve manter vegetação nativa, e as APPs protegem áreas sensíveis, como beiras de rio.",
"A recuperação da vegetação retira carbono da atmosfera e ajuda a proteger a água e o solo."
],
"numeros": [
[
"12 mi ha",
"meta do Planaveg até 2030"
],
[
"69%",
"da meta já alcançada"
],
[
"513 mil ha",
"aguardam verificação"
],
[
"5,8 mi ha",
"em imóveis rurais do CAR"
]
],
"importa": "Grande parte da recuperação acontece dentro de propriedades rurais, em Reservas Legais e beiras de rio. No interior paulista, onde restam poucos fragmentos de mata, a regeneração dessas áreas é decisiva para proteger nascentes e mananciais.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima",
"autor": "Assessoria Especial de Comunicação Social do MMA",
"titulo": "Brasil tem 8,3 milhões de hectares em processo de recuperação da vegetação nativa",
"data": "2026-12-11",
"link": "https://www.gov.br/mma/pt-br/noticias/brasil-tem-8-3-milhoes-de-hectares-em-processo-de-recuperacao-da-vegetacao-nativa"
},
"dados": "MMA/Planaveg, Sinaveg e TerraBrasilis (Inpe)"
},
{
"slug": "conferencia-da-onu-sobre-agua-termina-com-53-bilhoes",
"ed": "oceanos",
"regiao": "mundo",
"data": "2026-12-10",
"titulo": "Conferência da ONU sobre água termina com US$ 53 bi; meta exige US$ 1 trilhão por ano",
"linha": "Encontro em Abu Dhabi, o terceiro da história sobre o tema, discutiu quem paga a conta para levar água e saneamento a todos até 2030.",
"num": "US$ 53 bi",
"numTxt": "em financiamento anunciado na Conferência da ONU sobre Água",
"corpo": [
"A Conferência da ONU sobre Água terminou em 10 de dezembro, em Abu Dhabi, nos Emirados Árabes Unidos, com mais de US$ 53 bilhões em financiamento anunciado, além de novas parcerias e iniciativas. O encontro de três dias foi organizado pelos Emirados Árabes Unidos e pelo Senegal e foi apenas o terceiro da história dedicado ao tema.",
"A pergunta que dominou os debates foi quem paga a conta. Segundo Álvaro Lario, presidente da ONU-Água e do Fundo Internacional de Desenvolvimento Agrícola, cumprir o Objetivo de Desenvolvimento Sustentável 6, que prevê água e saneamento para todos, exigirá cerca de US$ 1 trilhão por ano.",
[
"h",
"Água não é infinita nem gratuita"
],
"Participantes argumentaram que o problema não é só a quantidade de dinheiro, mas o modo como a água é valorizada, tratada por muito tempo como um bem invisível, infinito e gratuito. Um representante do Banco Mundial lembrou que, quando os serviços não cobrem seus custos, eles se deterioram e os mais pobres pagam mais caro, comprando água de terceiros ou caminhando quilômetros para buscá-la.",
"A ministra da Água da África do Sul, Pemmy Majodina, contou que sua aldeia natal ainda não tem água encanada. Em novembro, a Assembleia Geral da ONU aprovou a realização de conferências sobre água e saneamento a cada três anos, a partir de 2031."
],
"entenda": [
"O ODS 6 é um dos 17 Objetivos de Desenvolvimento Sustentável da ONU e prevê acesso universal à água potável e ao saneamento até 2030.",
"O encontro de Abu Dhabi foi apenas o terceiro da história da ONU dedicado exclusivamente à água.",
"Mulheres e crianças são as mais afetadas pela falta de água, porque costumam ser as responsáveis por buscá-la."
],
"numeros": [
[
"US$ 53 bi",
"anunciados no encontro"
],
[
"US$ 1 tri",
"por ano para cumprir o ODS 6"
],
[
"3 dias",
"de conferência"
],
[
"2031",
"próxima rodada trienal prevista"
]
],
"importa": "No Brasil, milhões de pessoas ainda não têm coleta de esgoto, e o país enfrenta secas cada vez mais severas. O debate sobre financiamento e valor da água define como serão pagos os investimentos em saneamento também aqui.",
"fonte": {
"veiculo": "ONU News",
"autor": "Redação",
"titulo": "Conferência da ONU sobre água encerra com forte apelo à ação",
"data": "2026-12-10",
"link": "https://news.un.org/pt/story/2026/12/1855142"
},
"dados": "Conferência da ONU sobre Água 2026 (DESA/ONU-Água)"
},
{
"slug": "brasil-ganha-primeiro-mapa-dos-habitats-do-fundo-do-mar",
"ed": "oceanos",
"regiao": "brasil",
"data": "2026-12-10",
"titulo": "Brasil ganha primeiro sistema nacional para mapear os habitats do fundo do mar",
"linha": "Mapeamento inicial identifica 22 tipos de ambiente na margem continental brasileira. Programa prevê R$ 17 milhões e 100 dias de expedições no Maranhão e no Rio Grande do Sul.",
"num": "22",
"numTxt": "classes de ambientes do fundo marinho identificadas",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) apresentou o primeiro sistema nacional de classificação e mapeamento dos habitats do fundo marinho do Brasil. O lançamento ocorreu na terça-feira (8), em Itajaí (SC), e faz parte do novo ciclo do programa Revimar, voltado à avaliação e ao uso sustentável dos recursos do mar.",
"O primeiro mapa nacional tem resolução de 1 quilômetro e organiza o fundo do mar em três níveis: províncias geomorfológicas, zonas biológicas e tipos de substrato. Ao todo, foram identificadas 22 classes de ambientes ao longo da margem continental brasileira.",
[
"h",
"Expedições em duas áreas-piloto"
],
"O programa conta com R$ 17 milhões para três anos, recursos do portfólio Fundo Marinho do Funbio. O valor inclui 100 dias de expedições oceanográficas em duas áreas-piloto, Maranhão e Rio Grande do Sul, com 50 dias em cada uma.",
"A metodologia foi construída em cerca de um ano e meio, em quatro oficinas com pesquisadores e órgãos públicos como ICMBio, Ibama e Ministério da Pesca e Aquicultura. O sistema será detalhado em três escalas: mega-habitats, usados no Planejamento Espacial Marinho; meso-habitats, para unidades de conservação; e macro-habitats, para o licenciamento de projetos de energia eólica no mar e de petróleo e gás. Novas versões devem sair a cada um ou dois anos.",
"Uma consulta pública foi aberta para receber contribuições de cientistas e da sociedade. Também foram apresentadas uma minuta de portaria para institucionalizar o Revimar no MMA e uma carta de intenções com o Instituto Nacional de Pesquisas Oceânicas (INPO)."
],
"entenda": [
"O fundo do mar não é uniforme: há recifes, bancos de algas, lama, areia e cânions, cada um com espécies diferentes.",
"Saber onde está cada tipo de habitat ajuda a decidir onde proteger, onde pescar e onde instalar estruturas como turbinas eólicas e plataformas.",
"O Planejamento Espacial Marinho organiza os usos do mar para reduzir conflitos entre atividades econômicas e conservação."
],
"numeros": [
[
"22",
"classes de ambientes mapeadas"
],
[
"1 km",
"resolução do primeiro mapa"
],
[
"R$ 17 mi",
"em três anos"
],
[
"100 dias",
"de expedições oceanográficas"
]
],
"importa": "Grande parte do fundo do mar brasileiro ainda é pouco conhecida, o que dificulta proteger áreas sensíveis e avaliar os impactos de petróleo, gás e eólicas no mar. Um mapa nacional dá base técnica para essas decisões, que avançam com a expansão da energia offshore.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "MMA apresenta sistema inédito de classificação e mapeamento dos habitats do fundo marinho brasileiro",
"data": "2026-12-10",
"link": "https://www.gov.br/mma/pt-br/noticias/mma-apresenta-sistema-inedito-de-classificacao-e-mapeamento-dos-habitats-do-fundo-marinho-brasileiro"
},
"dados": "MMA, programa Revimar, com recursos do Fundo Marinho/Funbio"
},
{
"slug": "conama-aprova-novas-regras-para-solo-nascentes-e-poluentes",
"ed": "poluicao",
"regiao": "brasil",
"data": "2026-12-09",
"titulo": "Conama aprova novas regras para solo contaminado, nascentes e emissão de poluentes",
"linha": "Conselho aprovou seis resoluções na última reunião do ano, entre elas um registro público de emissões de poluentes e limites para máquinas agrícolas. Em 2026, foram 16.",
"num": "16",
"numTxt": "resoluções aprovadas pelo Conama em 2026",
"corpo": [
"O Conselho Nacional do Meio Ambiente (Conama) aprovou seis resoluções em sua 152ª reunião ordinária, realizada nos dias 2 e 3 de dezembro, na sede do Ibama, em Brasília. Com elas, o conselho fechou 2026 com 16 resoluções aprovadas, segundo balanço divulgado pelo Ministério do Meio Ambiente e Mudança do Clima (MMA) na quarta-feira (9).",
"Uma das resoluções revisa a norma de 2009 sobre qualidade do solo. O texto atualiza os critérios e valores orientadores para substâncias químicas no solo e as diretrizes para o gerenciamento de áreas contaminadas. Outra revisa a regra de 2002 sobre Áreas de Preservação Permanente (APPs) para alinhá-la ao Código Florestal e ao entendimento do Supremo Tribunal Federal sobre nascentes e olhos d'água, inclusive os intermitentes.",
[
"h",
"Registro público de poluentes"
],
"O conselho criou o Registro de Emissões e Transferência de Poluentes (RETP), sistema para coletar, processar e divulgar ao público dados sobre emissões e transferências de poluentes. Também aprovou uma nova fase do Proconve, o programa de controle da poluição do ar por veículos: a MAR-II estabelece limites de emissão para máquinas agrícolas e rodoviárias novas e controle de ruído para as rodoviárias.",
"As outras duas resoluções tratam de resíduos sólidos: uma traz diretrizes para a fiscalização pelos órgãos ambientais e outra define critérios básicos para que os municípios regulamentem os grandes geradores de resíduos.",
"Desde a recomposição do conselho, em maio de 2023, o Conama fez 13 consultas públicas e 17 análises de impacto regulatório, segundo o MMA."
],
"entenda": [
"O Conama é o órgão colegiado que define normas e padrões ambientais nacionais, com representantes do governo, de estados, municípios, empresas e sociedade civil.",
"Áreas contaminadas são terrenos com substâncias tóxicas no solo ou na água subterrânea, como antigos postos de combustível, lixões e indústrias.",
"As Áreas de Preservação Permanente protegem margens de rios e nascentes e são essenciais para a quantidade e a qualidade da água."
],
"numeros": [
[
"6",
"resoluções na última reunião do ano"
],
[
"16",
"resoluções aprovadas em 2026"
],
[
"13",
"consultas públicas desde 2023"
],
[
"17",
"análises de impacto regulatório"
]
],
"importa": "As novas regras afetam a recuperação de terrenos contaminados, a proteção de nascentes e a poluição de tratores e colheitadeiras, máquinas presentes em toda a zona rural. No interior paulista, onde agricultura e nascentes convivem, as mudanças sobre APPs e máquinas agrícolas têm efeito direto.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Conama encerra 2026 com avanços na proteção ambiental e 16 resoluções aprovadas no ano",
"data": "2026-12-09",
"link": "https://www.gov.br/mma/pt-br/noticias/conama-encerra-2026-com-avancos-na-protecao-ambiental-e-16-resolucoes-aprovadas-no-ano"
},
"dados": "Conselho Nacional do Meio Ambiente (Conama) / MMA"
},
{
"slug": "mma-reconhece-onze-rppns-e-mosaico-dos-veadeiros",
"ed": "bio",
"regiao": "brasil",
"data": "2026-12-09",
"titulo": "Governo reconhece 11 reservas particulares, cinco em SP, e mosaico na Chapada dos Veadeiros",
"linha": "Novas RPPNs ficam em Goiás, Minas, Mato Grosso, Santa Catarina e São Paulo. Mosaico Veadeiros-Paranã reúne 51 áreas protegidas e mais de 1 milhão de hectares.",
"num": "830",
"numTxt": "reservas particulares federais no Brasil",
"corpo": [
"O Ministério do Meio Ambiente e Mudança do Clima (MMA) reconheceu 11 Reservas Particulares do Patrimônio Natural (RPPNs) na quarta-feira (9), em cerimônia em Pirenópolis (GO). Os documentos foram assinados pelo ministro João Paulo Capobianco e pelos presidentes do ICMBio, Mauro Pires, e do Ibama, Jair Schmitt.",
"Dez reservas são novas: Tapeti (Aragoiânia/GO), Fazenda Chapada (Jequitaí/MG), Castanheira (Novo Mundo/MT), Chácara dos Horizontes (Cavalcante/GO), Arroio Espraiado (Urubici/SC) e cinco glebas da Reserva do Pinhal, em Piracaia (SP). A RPPN Fazenda Macedônia, em Ipaba (MG), foi ampliada. Com isso, o país soma 830 RPPNs federais, que cobrem 546,3 mil hectares, e outros 241 pedidos de reconhecimento estão em análise.",
[
"h",
"Mosaico une 51 áreas protegidas"
],
"Na mesma cerimônia, o ministério reconheceu o Mosaico Veadeiros-Paranã, entre a Chapada dos Veadeiros e o Vale do Paranã, em Goiás. Ele reúne 51 áreas protegidas — 3 federais, 5 estaduais, 4 municipais e 39 RPPNs — que somam mais de 1 milhão de hectares. Entre as unidades federais estão o Parque Nacional da Chapada dos Veadeiros e a Floresta Nacional de Mata Grande.",
"ICMBio e Ibama também assinaram um protocolo de intenções para estudar formas de incentivar a criação e a proteção de RPPNs, como o uso de compensação ambiental e a conversão de multas em serviços de conservação. Segundo Schmitt, o Ibama reativou o programa de conversão de multas e pretende incluir as reservas particulares em futuros editais."
],
"entenda": [
"A RPPN é uma unidade de conservação criada em terra privada por vontade do próprio dono, em caráter perpétuo.",
"É a categoria de unidade de conservação mais numerosa do Brasil.",
"Um mosaico é um conjunto de áreas protegidas próximas que passam a ser geridas de forma integrada, o que facilita o combate ao fogo e a conexão entre habitats."
],
"numeros": [
[
"11",
"RPPNs reconhecidas"
],
[
"830",
"RPPNs federais no país"
],
[
"546,3 mil ha",
"protegidos por RPPNs federais"
],
[
"51",
"áreas no Mosaico Veadeiros-Paranã"
]
],
"importa": "As reservas particulares mostram que proprietários rurais podem contribuir diretamente para a conservação, inclusive no estado de São Paulo, onde resta pouca vegetação nativa. A ideia de usar multas e compensações para financiar RPPNs pode abrir caminho para novas reservas em fazendas do interior.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Em Pirenópolis, MMA reconhece onze RPPNs e o Mosaico dos Veadeiros-Paranã",
"data": "2026-12-09",
"link": "https://www.gov.br/mma/pt-br/noticias/em-pirenopolis-mma-reconhece-onze-rppns-e-o-mosaico-dos-veadeiros-parana"
},
"dados": "MMA, ICMBio e Ibama"
},
{
"slug": "enfraquecimento-de-corrente-do-atlantico-nao-deve-esfriar-a-europa",
"ed": "oceanos",
"regiao": "mundo",
"data": "2026-12-09",
"titulo": "Enfraquecimento de corrente do Atlântico não deve esfriar a maior parte da Europa, diz estudo",
"linha": "Estudo na Nature com 72 simulações indica que, até 2100, o aquecimento global deve superar o efeito de resfriamento da corrente na maior parte do continente. Irlanda e Reino Unido são a exceção possível.",
"num": "35–50%",
"numTxt": "de enfraquecimento da corrente já bastariam para resfriar a Irlanda e a Grã-Bretanha",
"corpo": [
"O enfraquecimento da Circulação Meridional de Revolvimento do Atlântico (AMOC), sistema de correntes que leva calor dos trópicos ao Atlântico Norte, provavelmente não vai deixar a maior parte da Europa mais fria do que era antes da Revolução Industrial até o fim do século. A conclusão é de um estudo publicado em 9 de dezembro na revista científica Nature.",
"Os autores, Eduardo Alastrué de Asenjo e Felix Schaumann, rodaram 72 novas simulações com um modelo do sistema terrestre do Instituto Max Planck, combinando diferentes cenários de emissões com diferentes graus de enfraquecimento da corrente. O efeito do enfraquecimento sobre as temperaturas europeias se mostrou quase linear e independente do cenário, o que permitiu calcular quanto a AMOC precisaria enfraquecer para esfriar cada região.",
[
"h",
"Ilhas Britânicas são mais vulneráveis"
],
"A exceção mais provável está nas Ilhas Britânicas: Irlanda e Grã-Bretanha poderiam ficar abaixo das temperaturas pré-industriais já com um enfraquecimento moderado da corrente, de 35% a 50%. Já em grande parte da Europa, um resfriamento líquido só ocorreria em cenários de baixas emissões combinados com um enfraquecimento forte, além do que projetam os modelos climáticos do CMIP6.",
"O estudo trata de médias de temperatura no fim do século e não avalia eventos extremos, como ondas de frio e tempestades, que também podem ser afetados por mudanças na circulação oceânica."
],
"entenda": [
"A AMOC funciona como uma esteira: leva águas quentes da superfície para o norte e devolve águas frias e profundas para o sul.",
"Modelos climáticos indicam que o derretimento de gelo e o aquecimento tendem a enfraquecer esse sistema ao longo do século.",
"Mudanças na AMOC afetam também o Atlântico Sul, com reflexos possíveis no regime de chuvas da América do Sul."
],
"numeros": [
[
"72",
"simulações do clima no estudo"
],
[
"35–50%",
"de enfraquecimento que já esfriaria as Ilhas Britânicas"
],
[
"2100",
"horizonte das projeções"
]
],
"importa": "A AMOC é um dos grandes sistemas de circulação do planeta, e alterações nela podem mudar padrões de chuva e temperatura também no Atlântico Sul e na América do Sul. Entender seus efeitos ajuda a separar riscos reais de cenários exagerados.",
"fonte": {
"veiculo": "Nature",
"autor": "Eduardo Alastrué de Asenjo e Felix Schaumann",
"titulo": "AMOC weakening unlikely to cool large parts of Europe in a warming climate",
"data": "2026-12-09",
"link": "https://www.nature.com/articles/s41586-026-11361-2"
},
"dados": "Estudo publicado na Nature (DOI 10.1038/s41586-026-11361-2)"
},
{
"slug": "governo-dobra-efetivo-contra-incendios-no-para",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-08",
"titulo": "Governo dobra efetivo federal no combate aos incêndios no Pará",
"linha": "Cerca de 1.400 agentes federais atuam agora na região de Santarém, ao lado de forças estaduais e brigadistas voluntários. 108 municípios do estado estão em emergência.",
"num": "1.400",
"numTxt": "agentes federais no combate ao fogo no Pará",
"corpo": [
"O governo federal dobrou o número de agentes que atuam no combate aos incêndios florestais no Pará. Segundo o Ministério do Meio Ambiente e Mudança do Clima (MMA), o efetivo federal passou de cerca de 700 pessoas, no início de dezembro, para 1.400 na terça-feira (8), quando os ministros João Paulo Capobianco (Meio Ambiente) e Waldez Góes (Integração e Desenvolvimento Regional) estiveram em Santarém, no oeste do estado.",
"Os agentes federais trabalham ao lado de 516 integrantes de forças estaduais, como Corpo de Bombeiros e polícias Civil e Militar, e de 1.048 brigadistas voluntários apoiados pela Defesa Civil. Somados, são quase 3 mil profissionais, de acordo com o ministro do Meio Ambiente. O Ministério da Defesa instalou na região um comando conjunto das três Forças Armadas, com cerca de 120 militares a mais.",
[
"h",
"Aviões lançaram milhões de litros de água"
],
"As Forças Armadas já despejaram 996 mil litros de água na região de Santarém e 2,348 milhões de litros no Amazonas e no Pará, com dois aviões KC-390 e um helicóptero do Exército. O programa Respad, do Ministério da Justiça, enviou mais de 150 bombeiros militares e cerca de 30 viaturas de dez unidades da federação. Segundo Capobianco, a operação reduziu a área queimada e os focos de calor.",
"A seca e o fogo levaram 108 dos 144 municípios paraenses a ter decretos de emergência reconhecidos pela União. O governo aprovou mais de R$ 70 milhões em ajuda humanitária, e 96 mil cestas básicas foram destinadas ao Pará. A Força Nacional do SUS atende 11 aldeias indígenas afetadas.",
"A Polícia Federal informou que trabalha para identificar e responsabilizar os autores dos incêndios e bloquear seus bens. Em balanço anterior, o MMA havia relacionado a crise à estiagem no Baixo Tapajós e a atividades ilegais, como grilagem de terras."
],
"entenda": [
"Na Amazônia, o fogo raramente começa sozinho: ele costuma ser usado para limpar áreas desmatadas ou pastos e escapa do controle.",
"Em anos de seca forte, a floresta fica mais seca e as chamas se espalham com mais facilidade, inclusive em mata em pé.",
"O reconhecimento federal de situação de emergência permite que os municípios recebam recursos e ajuda humanitária da União."
],
"numeros": [
[
"1.400",
"agentes federais em campo"
],
[
"quase 3 mil",
"profissionais no total"
],
[
"108 de 144",
"municípios do Pará em emergência"
],
[
"R$ 70 mi",
"em ajuda humanitária aprovada"
]
],
"importa": "Os incêndios no Pará ocorrem depois do pior novembro de queimadas na Amazônia em 22 anos e afetam a saúde, o abastecimento e comunidades indígenas. A mobilização mostra o custo de combater o fogo depois que ele se espalha, o que reforça a importância da prevenção e da fiscalização contra o desmatamento e a grilagem.",
"fonte": {
"veiculo": "Ministério do Meio Ambiente e Mudança do Clima (MMA)",
"autor": "Redação",
"titulo": "Governo Federal dobra efetivo federal e amplia operação integrada de combate aos incêndios no Pará",
"data": "2026-12-08",
"link": "https://www.gov.br/mma/pt-br/noticias/governo-federal-dobra-efetivo-federal-e-amplia-operacao-integrada-de-combate-aos-incendios-no-para"
},
"dados": "MMA, Ministério da Integração e Desenvolvimento Regional, Ministério da Defesa e Polícia Federal"
},
{
"slug": "relatorio-do-artico-2026-acidificacao-e-recorde-de-verde",
"ed": "clima",
"regiao": "mundo",
"data": "2026-12-08",
"titulo": "Ártico fica mais verde, mais sujeito a incêndios e com mar mais ácido, diz relatório anual",
"linha": "Edição 2026 do Arctic Report Card, feita sem o apoio do governo dos EUA, aponta recorde de vegetação na tundra e gelo marinho no menor nível de inverno já medido.",
"num": "2 a 4×",
"numTxt": "mais rápida que a média global é a acidificação do mar no setor do Pacífico do Ártico",
"corpo": [
"O Ártico registrou em 2026 a tundra mais verde da série histórica de satélites, um novo recorde negativo na extensão máxima do gelo marinho e uma acidificação do oceano bem acima da média mundial. Os dados estão no Arctic Report Card 2026, apresentado em 8 de dezembro no encontro anual da União Geofísica Americana (AGU), em São Francisco, nos Estados Unidos.",
"Segundo o relatório, 2026 foi o sexto ano mais quente no Ártico desde 1900, e os dez anos mais quentes da região ocorreram todos a partir de 2016. A extensão máxima do gelo marinho, medida em março, ficou no menor nível do registro por satélite pelo segundo ano seguido. A camada de gelo da Groenlândia perdeu massa pelo 30º ano consecutivo.",
[
"h",
"Oceano corrosivo e caranguejos em queda"
],
"Na porção do Ártico ligada ao Oceano Pacífico, a água do mar está se acidificando de duas a quatro vezes mais rápido que a média global, e a região já é a primeira bacia oceânica com condições corrosivas extensas. Segundo o documento, a acidificação explica cerca de 45% da queda no número de caranguejos-reais-vermelhos jovens no Mar de Bering desde 2000.",
"O relatório também registra uma sequência de grandes temporadas de incêndios no Ártico canadense entre 2023 e 2026. As populações de ursos-polares mostram efeitos variados da perda de gelo marinho, conforme a região.",
"Publicado há mais de 20 anos, o relatório perdeu o apoio do governo federal dos EUA, anunciado em meados de 2026. A edição deste ano foi sustentada pela AGU e parceiros, com editores da Universidade do Alasca em Fairbanks e da Universidade do Colorado, e reuniu 94 especialistas de 11 países."
],
"entenda": [
"O Arctic Report Card é um balanço anual, revisado por cientistas, sobre o estado do clima e dos ecossistemas do Ártico.",
"A acidificação acontece quando o oceano absorve gás carbônico da atmosfera, o que dificulta a formação de conchas e carapaças de animais marinhos.",
"O chamado esverdeamento da tundra ocorre quando o calor e o degelo antecipado favorecem o crescimento de plantas em áreas antes dominadas por neve e gelo."
],
"numeros": [
[
"6º",
"ano mais quente no Ártico desde 1900"
],
[
"30 anos",
"seguidos de perda de gelo na Groenlândia"
],
[
"45%",
"da queda de caranguejos-reais jovens ligada à acidificação"
],
[
"94",
"especialistas de 11 países no relatório"
]
],
"importa": "O Ártico funciona como um termômetro do aquecimento global: a perda de gelo eleva o nível do mar e altera a circulação da atmosfera e dos oceanos em todo o planeta, inclusive no Atlântico Sul. A edição deste ano também mostra que o monitoramento climático depende de financiamento científico estável.",
"fonte": {
"veiculo": "AGU Newsroom (União Geofísica Americana)",
"autor": "Redação",
"titulo": "The Arctic is becoming greener and more fire-prone while its ocean waters are increasingly acidic",
"data": "2026-12-09",
"link": "https://news.agu.org/press-release/the-arctic-is-becoming-greener-and-more-fire-prone-while-its-ocean-waters-are-increasingly-acidic/"
},
"dados": "Arctic Report Card 2026 (AGU, Universidade do Alasca em Fairbanks e Universidade do Colorado)"
},
{
"slug": "recifes-mais-quentes-ajudam-corais-a-se-adaptar",
"ed": "bio",
"regiao": "mundo",
"data": "2026-12-08",
"titulo": "Proteger os recifes mais quentes pode ajudar corais de outras áreas a resistir ao calor",
"linha": "Modelagem com mais de 3 mil recifes indica que larvas de corais já adaptadas ao calor podem levar essa resistência a recifes vizinhos.",
"num": "3 mil",
"numTxt": "recifes de coral incluídos nas simulações do estudo",
"corpo": [
"Recifes de coral que já vivem em águas muito quentes podem ser peças importantes para ajudar outros recifes a se adaptar ao aquecimento dos oceanos. É o que indica um estudo internacional co-liderado pelo pesquisador Daniel Forrest, da Universidade da Colúmbia Britânica (UBC), no Canadá, divulgado pela universidade em 8 de dezembro.",
"A equipe usou modelos de computador para testar diferentes estratégias de conservação em mais de 3 mil recifes de alguns dos principais ecossistemas de coral do mundo. Os resultados indicam que proteger os recifes expostos ao calor extremo ajuda a espalhar genes de tolerância ao calor, porque as larvas desses corais são levadas pelas correntes até outros recifes.",
[
"h",
"Mudança de foco na conservação"
],
"A conclusão contraria a estratégia mais comum, que prioriza recifes em águas mais frias, vistos como refúgios contra o calor. Os pesquisadores ressaltam, porém, que os recifes mais quentes também correm mais risco, já que estão mais próximos do limite de temperatura que os corais suportam.",
"Os autores recomendam proteger uma mistura variada de recifes, em diferentes faixas de temperatura, levando em conta as correntes que os conectam. O estudo chega no momento em que os países buscam proteger 30% dos oceanos até 2030, e os pesquisadores lembram que nenhuma área protegida substitui a redução das emissões de gases de efeito estufa."
],
"entenda": [
"Corais são animais que vivem em associação com algas; quando a água esquenta demais, eles perdem essas algas e branqueiam.",
"Na fase de larva, os corais podem ser levados pelas correntes a outros recifes, onde se fixam e crescem.",
"Áreas marinhas protegidas limitam atividades como pesca e turismo para reduzir a pressão sobre os ecossistemas."
],
"numeros": [
[
"3 mil+",
"recifes simulados"
],
[
"30%",
"dos oceanos protegidos até 2030, meta global"
],
[
"8/12/2026",
"divulgação pela UBC"
]
],
"importa": "O Brasil tem recifes de coral no litoral do Nordeste, como os de Abrolhos e da Costa dos Corais, expostos ao aquecimento do oceano. Estratégias que consideram a conexão entre recifes podem orientar a escolha de novas áreas protegidas no litoral brasileiro.",
"fonte": {
"veiculo": "UBC News (Universidade da Colúmbia Britânica)",
"autor": "Redação",
"titulo": "Coral reefs in hot water could help others adapt to climate change",
"data": "2026-12-08",
"link": "https://news.ubc.ca/2026/12/coral-reefs-in-hot-water-could-help-others-adapt-to-climate-change/"
},
"dados": "Estudo co-liderado por Daniel Forrest (UBC), divulgado pela Universidade da Colúmbia Britânica"
},
{
"slug": "tupa-fica-entre-as-5-melhores-no-ranking-ambiental-paulista",
"ed": "politica",
"regiao": "interior",
"data": "2026-12-08",
"titulo": "Tupã fica em 5º lugar no ranking ambiental paulista entre cidades de 50 mil a 100 mil habitantes",
"linha": "Com 89,5 pontos, o município foi certificado no Programa Município VerdeAzul 2025/2026. Tupi Paulista, Garça, Ibirarema e Campos Novos Paulista também aparecem entre os mais bem avaliados da região.",
"num": "89,5",
"numTxt": "pontos de Tupã no Ranking Ambiental Paulista 2025/2026",
"corpo": [
"Tupã ficou em quinto lugar entre os 48 municípios paulistas com 50 mil a 99.999 habitantes no Ranking Ambiental Paulista do ciclo 2025/2026, divulgado pela Secretaria de Meio Ambiente, Infraestrutura e Logística (Semil) do Governo de São Paulo. Com 89,5 pontos, a cidade recebeu a certificação do Programa Município VerdeAzul (PMVA), concedida a quem soma 75 pontos ou mais.",
"O primeiro lugar do grupo ficou com Bertioga (97 pontos), seguida de Louveira, Lençóis Paulista e São Roque. Os vencedores de cada faixa de população foram homenageados em 7 de dezembro, no Palácio dos Bandeirantes, com o Prêmio Governador Franco Montoro.",
[
"h",
"Destaques do oeste paulista"
],
"Outras cidades da região também ficaram bem colocadas. Entre os municípios de 10 mil a 49.999 habitantes, Tupi Paulista foi o 4º colocado, com 95 pontos, e Garça ficou em 11º, com 88,25. Entre os menores, com até 9.999 habitantes, Ibirarema (94,5) e Campos Novos Paulista (93,5) ficaram em 4º e 5º lugares, Pracinha em 10º (90) e Salmourão em 20º (83,75). No grupo das cidades médias, Presidente Prudente obteve 79,5 pontos e também foi certificada; Bauru (71,25) e Marília (51,75) ficaram como qualificadas.",
"Neste ciclo, 368 dos 645 municípios paulistas participaram. Foram 117 certificados, 88 qualificados (de 50 a 74,99 pontos) e 163 ainda em processo, abaixo de 50 pontos. A equipe técnica da Semil analisou mais de 100 mil documentos enviados pelas prefeituras."
],
"entenda": [
"O Município VerdeAzul é um programa do governo paulista, criado há 19 anos, que avalia a gestão ambiental das prefeituras.",
"A nota, de 0 a 100, considera dez diretivas: governança ambiental, adaptação às mudanças climáticas, educação ambiental, saneamento, resíduos sólidos, qualidade do ar, biodiversidade, arborização urbana, recursos hídricos e zoneamento ecológico-econômico.",
"As cidades competem dentro de grupos de população e podem perder até 20 pontos por passivos ambientais sob responsabilidade da prefeitura."
],
"numeros": [
[
"5º",
"lugar de Tupã entre 48 municípios do grupo"
],
[
"89,5",
"pontos de Tupã"
],
[
"368",
"municípios participantes"
],
[
"117",
"municípios certificados no estado"
]
],
"importa": "O ranking mostra, com critérios públicos, como cada prefeitura cuida de temas que afetam o dia a dia, como arborização, lixo, esgoto e água. Para Tupã e a Alta Paulista, a boa colocação é um reconhecimento e também uma referência para cobrar avanços nas áreas em que a nota ainda pode crescer.",
"fonte": {
"veiculo": "Semil – Governo do Estado de São Paulo",
"autor": "Redação",
"titulo": "Ranking Ambiental Paulista – Ciclo 2025 / 2026",
"data": "2026-12-08",
"link": "https://semil.sp.gov.br/2026/12/ranking-ambiental-paulista-ciclo-2025-2026/"
},
"dados": "Semil, Diretoria de Planejamento Ambiental, Programa Município VerdeAzul (ciclo 2025/2026)"
},
{
"slug": "escolas-do-interior-usam-ia-e-horta-para-cuidar-do-ambiente",
"ed": "poluicao",
"regiao": "interior",
"data": "2026-12-05",
"titulo": "Escolas do interior usam inteligência artificial e horta para ensinar a cuidar do ambiente",
"linha": "Em Votorantim, alunos criaram uma estação que identifica lixo boiando nos rios. Em Presidente Prudente, mais de 200 crianças aprendem agroecologia e clima com a Unesp.",
"num": "200+",
"numTxt": "alunos de 4 escolas municipais de Presidente Prudente no projeto com a Unesp",
"corpo": [
"Dois projetos escolares do interior paulista mostram como a educação básica pode ajudar a enfrentar a poluição dos rios e as mudanças climáticas.",
[
"h",
"Uma estação que conta o lixo nos rios"
],
"Em Votorantim, na região de Sorocaba, três estudantes do Sesi desenvolveram o Aqua Monitor, uma estação com câmeras e inteligência artificial treinada para reconhecer resíduos que flutuam na água. O sistema identifica até cinco tipos de material, como garrafas, papelão, papel, plástico e latas, e organiza os dados numa plataforma digital.",
"Os primeiros testes, num lago e numa piscina, conseguiram identificar e contar garrafas PET. A próxima etapa é instalar a estação num córrego do município. A ideia é que, no futuro, os dados ajudem prefeituras a planejar ações contra a poluição.",
[
"h",
"Horta, clima e cultura em Prudente"
],
"Em Presidente Prudente, mais de 200 alunos de quatro escolas municipais participam de um projeto da Secretaria Municipal de Educação com a Unesp. Na Escola Municipal Carlos Castilho Cabral, as crianças cuidam de uma horta e aprendem agroecologia, temperatura, arborização e mudanças climáticas, ao lado de aulas de dança urbana, hip-hop, escrita criativa e cinema. A proposta é que os alunos levem o que aprendem para casa e para a comunidade."
],
"entenda": [
"Visão computacional é a área da inteligência artificial que ensina o computador a reconhecer objetos em imagens.",
"Agroecologia é o cultivo de alimentos com práticas que respeitam o solo, a água e a biodiversidade.",
"Projetos de extensão universitária levam o conhecimento da universidade para escolas e comunidades."
],
"numeros": [
[
"5",
"tipos de resíduo reconhecidos pela IA"
],
[
"3",
"estudantes criadores do Aqua Monitor"
],
[
"4",
"escolas municipais em Prudente"
],
[
"200+",
"crianças participantes"
]
],
"importa": "Educação ambiental desde cedo forma cidadãos que cuidam da cidade e dos rios. Os dois exemplos mostram que escolas do interior também produzem conhecimento e soluções, não apenas as universidades.",
"fonte": {
"veiculo": "g1 Bauru e Marília (TV TEM)",
"autor": "Tem Solução",
"titulo": "Tem Solução: estudantes do interior de SP criam estação com inteligência artificial para identificar lixo nos rios",
"data": "2026-12-05",
"link": "https://g1.globo.com/sp/bauru-marilia/noticia/2026/12/05/tem-solucao-estudantes-do-interior-de-sp-criam-estacao-com-inteligencia-artificial-para-identificar-lixo-nos-rios.ghtml"
},
"dados": "Sesi Votorantim, Prefeitura de Presidente Prudente e Unesp"
},
{
"slug": "exposicao-revela-biodiversidade-do-pontal-do-paranapanema",
"ed": "bio",
"regiao": "interior",
"data": "2026-12-04",
"titulo": "Desenhos de estudantes e fotos de fauna levam mais de mil pessoas a exposição no Pontal",
"linha": "Mostra do IPÊ em Teodoro Sampaio reuniu 86 desenhos de alunos de 12 escolas. O vencedor retrata uma onça-pintada cruzando a rodovia.",
"num": "1.000+",
"numTxt": "visitantes em quatro dias de exposição em Teodoro Sampaio",
"corpo": [
"A exposição \"I Biodiversidade Revelada: Arte que Inspira a Conservação\", promovida pelo Projeto Corredores de Vida, do IPÊ (Instituto de Pesquisas Ecológicas), recebeu mais de mil visitantes entre 24 e 27 de novembro, em Teodoro Sampaio, no Pontal do Paranapanema. A mostra reuniu desenhos de estudantes, fotografias da fauna e da flora regional e peças de artesanato.",
"O concurso de desenho teve a participação de 12 escolas de Teodoro Sampaio, Mirante do Paranapanema e Rosana. Das 86 obras inscritas, 12 foram escolhidas para ilustrar o calendário ecológico 2027 do projeto.",
[
"h",
"Uma onça na estrada"
],
"O desenho mais votado foi de um aluno do 9º ano de Teodoro Sampaio, que se inspirou numa cena real: uma onça-pintada atravessando a rodovia, vista a caminho do médico. O trabalho vai ilustrar o mês de janeiro do calendário. Na mesma escola, uma professora de Arte preparou cerca de 30 jovens a partir de um guia do IPÊ sobre a fauna e a flora da Mata Atlântica, e seis deles ficaram entre os vencedores.",
"As fotografias expostas foram feitas por fotógrafos da região, entre eles um morador vizinho ao Parque Estadual Morro do Diabo que há cerca de 15 anos registra os animais que visitam sua propriedade."
],
"entenda": [
"O Pontal do Paranapanema, no extremo oeste paulista, guarda alguns dos maiores remanescentes de Mata Atlântica do interior do estado.",
"O Parque Estadual Morro do Diabo, em Teodoro Sampaio, é a principal área protegida da região.",
"Corredores de vida são faixas de mata replantada que ligam fragmentos de floresta e permitem a passagem de animais."
],
"numeros": [
[
"86",
"desenhos inscritos"
],
[
"12",
"escolas de 3 municípios"
],
[
"12",
"desenhos no calendário 2027"
],
[
"4 dias",
"de exposição"
]
],
"importa": "Aproximar crianças e famílias da fauna local é uma das formas mais eficazes de proteger a Mata Atlântica do oeste paulista, onde ainda vivem espécies ameaçadas como a onça-pintada e o mico-leão-preto.",
"fonte": {
"veiculo": "IPÊ – Instituto de Pesquisas Ecológicas",
"autor": "IPÊ",
"titulo": "Fotografias e desenhos: diferentes olhares revelam a biodiversidade do Pontal do Paranapanema",
"data": "2026-12-04",
"link": "https://ipe.org.br/nao-categorizado/fotografias-e-desenhos-diferentes-olhares-revelam-a-biodiversidade-do-pontal-do-paranapanema/"
},
"dados": "IPÊ, Projeto Corredores de Vida"
},
{
"slug": "amazonia-pior-novembro-de-queimadas-em-22-anos",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-12-04",
"destaque": 1,
"titulo": "Amazônia tem o pior novembro de queimadas em 22 anos",
"linha": "Fumaça fechou a universidade de Santarém e lotou atendimentos de saúde no oeste do Pará. Para o Ministério Público Federal, quase todo o fogo é criminoso e ligado à grilagem.",
"num": "21.638",
"numTxt": "focos de fogo no bioma Amazônia em novembro de 2026",
"corpo": [
"O satélite de referência do Instituto Nacional de Pesquisas Espaciais (INPE) registrou 21.638 focos de fogo no bioma Amazônia em novembro de 2026. É o maior número para o mês desde 2004 e o terceiro maior de toda a série histórica, que começa em 1998. Só o Pará concentrou 14.582 focos, cerca de dois em cada três.",
"A fumaça cobriu cidades do oeste paraense durante semanas. Em Santarém, a terça-feira 1º de dezembro teve 58 atendimentos por intoxicação, o maior número registrado em um único dia. A Universidade Federal do Oeste do Pará (Ufopa) suspendeu as atividades presenciais em suas oito unidades.",
[
"h",
"Fogo onde a floresta já foi derrubada"
],
"Segundo o painel TerraBrasilis, do próprio INPE, 76,1% dos focos de novembro estavam em áreas de desmatamento recente ou consolidado. Na prática, isso indica que o fogo está sendo usado para limpar terrenos abertos ilegalmente, e não surgindo de forma espontânea na mata.",
"Em ação apresentada em 30 de novembro, o Ministério Público Federal afirma que quase todos os incêndios no Pará são criminosos e estão ligados ao desmatamento ilegal e à grilagem de terras públicas. O MPF processa a União, o governo do Pará, 28 municípios e órgãos federais.",
[
"h",
"Contraste com a queda do desmatamento"
],
"O recorde de fogo chama a atenção porque acontece no mesmo ano em que o desmatamento na Amazônia caiu ao menor nível já medido. O sistema Prodes, do INPE, mostrou queda de 41,8% entre agosto de 2025 e julho de 2026. Esse período, porém, terminou antes da temporada de queimadas, e o fogo em áreas já desmatadas não entra na conta do corte raso."
],
"entenda": [
"Foco de fogo é um ponto de calor detectado por satélite. Um mesmo incêndio grande pode gerar vários focos.",
"O INPE mede o desmatamento (Prodes) e as queimadas (Programa Queimadas) com sistemas diferentes.",
"Grilagem é a apropriação ilegal de terras públicas, muitas vezes com desmatamento e fogo para simular ocupação."
],
"numeros": [
[
"21.638",
"focos no bioma em novembro"
],
[
"14.582",
"focos só no Pará"
],
[
"76,1%",
"dos focos em áreas desmatadas"
],
[
"58",
"atendimentos por intoxicação em Santarém em 1 dia"
]
],
"importa": "A fumaça das queimadas afeta a saúde de quem mora longe do fogo e agrava doenças respiratórias, sobretudo em crianças e idosos. O dado também mostra que reduzir o corte raso não basta: é preciso fiscalizar o uso do fogo em áreas já abertas.",
"fonte": {
"veiculo": "Repórter Brasil",
"autor": "Daniel Camargos",
"titulo": "Fogo sufoca a Amazônia no pior novembro em 22 anos; MPF aponta grilagem",
"data": "2026-12-04",
"link": "https://reporterbrasil.org.br/2026/12/fogo-amazonia-pior-novembro-grilagem/"
},
"dados": "INPE (Programa Queimadas e TerraBrasilis) e Ministério Público Federal"
},
{
"slug": "el-nino-mais-forte-desde-1950-deve-durar-ate-marco",
"ed": "clima",
"regiao": "brasil",
"data": "2026-12-03",
"destaque": 3,
"titulo": "El Niño mais forte desde 1950 deve durar até março e prolongar extremos",
"linha": "Organização Meteorológica Mundial prevê pico entre dezembro e janeiro. No Brasil, o Norte tende a ter menos chuva e o Sul, mais.",
"num": "3,6 °C",
"numTxt": "acima do normal: aquecimento previsto das águas do Pacífico no pico do El Niño",
"corpo": [
"O El Niño de 2026-2027 é o mais intenso desde o início dos registros modernos, em 1950, segundo boletim divulgado em 3 de dezembro pela Organização Meteorológica Mundial (OMM), agência da ONU. O fenômeno deve continuar ativo pelo menos até março de 2027.",
"Os modelos usados pela OMM dão probabilidade de quase 100% de o El Niño se manter até março, de 90% para o trimestre fevereiro-abril e de 80% para março-maio. O pico é esperado em dezembro ou janeiro, com as águas do Pacífico central e leste até 3,6 °C acima do normal.",
[
"h",
"O que muda no Brasil"
],
"Para a América do Sul, a tendência é de chuva abaixo da média no norte do continente, sobretudo na Amazônia, e acima da média no sudeste do continente, o que inclui o Sul do Brasil. A OMM lembra que os efeitos sobre chuva e temperatura podem continuar mesmo depois que o fenômeno enfraquecer.",
"No Ceará, novembro foi o mês mais quente dos últimos 36 anos, segundo a Fundação Cearense de Meteorologia (Funceme). O estado decretou emergência em 65 municípios, e a próxima quadra chuvosa, de fevereiro a maio, preocupa. O diretor técnico da Funceme, Francisco Vasconcelos Júnior, disse que as condições do Atlântico tropical podem suavizar parte dos efeitos do El Niño.",
[
"h",
"Ligação com o fogo na Amazônia"
],
"Seca e calor criam o ambiente ideal para o fogo se espalhar. Não por acaso, novembro de 2026 também teve o maior número de focos de queimada na Amazônia para o mês em 22 anos."
],
"entenda": [
"El Niño é o aquecimento anormal do Pacífico equatorial. Ele altera a circulação dos ventos e redistribui chuva e calor pelo planeta.",
"No Brasil, costuma trazer seca ao Norte e ao Nordeste e chuva excessiva ao Sul.",
"O efeito sobre a temperatura global aparece com atraso de cerca de três meses, por isso 2027 tende a ser ainda mais quente."
],
"numeros": [
[
"1950",
"início da série: nenhum El Niño foi tão forte"
],
[
"~100%",
"chance de durar até março"
],
[
"65",
"municípios em emergência no Ceará"
],
[
"36 anos",
"sem um novembro tão quente no Ceará"
]
],
"importa": "Agricultores, defesa civil e gestores de água precisam planejar o verão e o outono de 2027 com esse cenário: risco de seca e fogo no Norte e de temporais no Sul e no Sudeste.",
"fonte": {
"veiculo": "O Povo",
"autor": "Caynã Marques",
"titulo": "El Niño deve persistir até março de 2027 e prolongar risco de eventos extremos",
"data": "2026-12-03",
"link": "https://opovo.com.br/noticias/brasil/2026/12/03/onu-alerta-para-efeitos-prolongados-do-el-nino-ate-2027.html"
},
"dados": "Organização Meteorológica Mundial (OMM) e Funceme"
},
{
"slug": "cop31-termina-sem-consenso-sobre-texto-final",
"ed": "politica",
"regiao": "mundo",
"data": "2026-12-03",
"destaque": 4,
"titulo": "COP31 termina sem consenso sobre o texto final, mas deixa avanços",
"linha": "Conferência do clima em Antália, na Turquia, aprovou decisões sobre adaptação e transição justa. O chamado Pacto de Antália, porém, não teve acordo.",
"num": "2,6 °C",
"numTxt": "de aquecimento previsto se todas as promessas atuais forem cumpridas, segundo a ONU",
"corpo": [
"A 31ª Conferência do Clima da ONU (COP31), realizada em Antália, na Turquia, terminou sem consenso sobre o texto de cobertura proposto pela presidência, chamado de Pacto de Antália. O balanço foi feito pelo secretário-executivo da ONU Mudança do Clima, Simon Stiell, em declaração de 3 de dezembro.",
"Mesmo assim, a conferência aprovou decisões consideradas importantes: avanços na Meta Global de Adaptação, uma plataforma de apoio aos países menos desenvolvidos, a continuidade por mais três anos do programa de trabalho sobre transição justa e a operacionalização de um mecanismo de transição justa.",
[
"h",
"Por que a cooperação ainda importa"
],
"Stiell argumenta que, sem a cooperação climática da ONU, o mundo caminharia para mais de 4 °C de aquecimento. Com o cumprimento integral das promessas atuais, a projeção cai para cerca de 2,6 °C. Ainda é muito acima da meta de Paris, mas mostra que os compromissos têm efeito.",
"A declaração destaca ainda que as fontes renováveis responderam por mais de 85% da nova capacidade de geração elétrica instalada no mundo no último ano, e que mais de 90% dos novos projetos renováveis já produzem eletricidade mais barata que as alternativas fósseis.",
[
"h",
"Natureza e oceanos ficaram para trás"
],
"Segundo a newsletter Cropped, da Carbon Brief, mais de 30 países rejeitaram o texto de cobertura, que tinha 19 menções aos oceanos. Uma proposta de Fiji de decisão separada sobre oceanos não avançou, e as negociações sobre agricultura fracassaram pelo segundo ano seguido.",
[
"h",
"Próximos passos"
],
"A COP32 será realizada na Etiópia. O segundo balanço global do Acordo de Paris, que avalia o progresso coletivo dos países, deve ser concluído na COP33, em 2028."
],
"entenda": [
"COP é a Conferência das Partes da Convenção do Clima da ONU, reunida todo ano.",
"Decisão de cobertura é o texto político que resume o resultado geral da conferência.",
"Transição justa é a ideia de que a mudança para uma economia de baixo carbono deve proteger trabalhadores e comunidades."
],
"numeros": [
[
"4 °C",
"de aquecimento sem cooperação climática"
],
[
"2,6 °C",
"com as promessas atuais cumpridas"
],
[
"85%",
"da nova capacidade elétrica foi renovável"
],
[
"30+",
"países rejeitaram o texto final"
]
],
"importa": "As decisões das COPs orientam metas nacionais, financiamento e políticas que chegam aos municípios, como planos de adaptação ao calor e às enchentes.",
"fonte": {
"veiculo": "ONU Mudança do Clima (UNFCCC)",
"autor": "Simon Stiell",
"titulo": "Strengthening climate multilateralism for a new era of delivery",
"data": "2026-12-03",
"link": "https://unfccc.int/news/strengthening-climate-multilateralism-for-a-new-era-of-delivery-statement-from-un-climate-change"
},
"outras": [
{
"veiculo": "Carbon Brief (Cropped)",
"link": "https://www.carbonbrief.org/cropped-2-december-2026-cop31-takeaways-brazils-deforestation-roadmap-us-deep-sea-mining-lease"
}
],
"dados": "Declaração oficial da UNFCCC"
},
{
"slug": "tratado-global-contra-o-plastico-segue-sem-acordo",
"ed": "poluicao",
"regiao": "mundo",
"data": "2026-12-03",
"titulo": "Tratado global contra o plástico segue sem acordo e só deve ser retomado em março",
"linha": "Negociação está travada desde agosto de 2025. No Brasil, projeto de lei prevê substituir copos, canudos e talheres descartáveis.",
"corpo": [
"O tratado internacional para acabar com a poluição por plástico continua sem acordo mais de um ano depois do impasse de Genebra. A última rodada substantiva, chamada INC-5.2, terminou em 15 de agosto de 2025 sem consenso. A retomada formal está marcada para 14 a 23 de março de 2027, em Nairóbi, no Quênia.",
"Os países continuam divididos em pontos centrais: medidas sobre a produção de plástico e sobre produtos, controle de substâncias químicas, financiamento, uniformidade das regras entre os países e a forma de tomada de decisão.",
[
"h",
"O calendário até lá"
],
"Uma reunião organizacional, em fevereiro de 2026, elegeu a nova presidência do comitê, mas não retomou o texto. Os chefes de delegação se reúnem virtualmente em 9 e 10 de dezembro. Em janeiro de 2027, haverá consultas regionais em Nairóbi, de 25 a 27, seguidas de uma reunião presencial de 28 a 30.",
"A presidência do comitê atualizou em 29 de novembro um documento de apoio às negociações. Ele é apenas uma referência informal e não foi negociado nem aprovado pelos países.",
[
"h",
"E no Brasil?"
],
"Enquanto o tratado não sai, tramita no Congresso o projeto de lei 1.465/2026, que prevê a substituição progressiva de copos, canudos, pratos, talheres e bandejas de plástico descartável, além de materiais escolares de plástico, por alternativas renováveis ou reutilizáveis. Nas escolas, a troca seria de 25% em seis meses e chegaria a 100% em três anos. O projeto aguarda parecer na Comissão de Educação e ainda não cria obrigações."
],
"entenda": [
"INC é o Comitê Intergovernamental de Negociação criado pela ONU em 2022 para redigir o tratado.",
"O mandato prevê regras para todo o ciclo de vida do plástico, da produção ao descarte.",
"Sem tratado, cada país define suas próprias regras, o que dificulta combater um problema que atravessa fronteiras e oceanos."
],
"numeros": [
[
"15/08/2025",
"fim da última rodada, sem acordo"
],
[
"14 a 23/03/2027",
"próxima sessão formal"
],
[
"100%",
"meta de substituição nas escolas em 3 anos (PL 1.465/2026)"
]
],
"importa": "O plástico descartável está nos rios, no solo e nos alimentos. Enquanto não há regra global, leis locais e mudanças de hábito, como evitar descartáveis, fazem diferença.",
"fonte": {
"veiculo": "DataPolicy Notícias",
"autor": "Juca Guimarães",
"titulo": "Tratado global contra plásticos segue sem acordo e prepara retomada em 2027",
"data": "2026-12-03",
"link": "https://noticias.datapolicy.co/meio-ambiente/tratado-global-contra-plasticos-segue-sem-acordo-e-prepara-retomada-em-2027"
},
"dados": "Presidência do INC (PNUMA) e Câmara dos Deputados"
},
{
"slug": "planeta-passa-de-2-graus-pela-primeira-vez-em-um-mes",
"ed": "clima",
"regiao": "mundo",
"data": "2026-12-02",
"destaque": 2,
"titulo": "Planeta passa de 2 °C de aquecimento pela primeira vez em um mês inteiro",
"linha": "Dados preliminares do Copernicus mostram que novembro de 2026 foi o mês mais anormalmente quente desde 1940. Cientistas dizem que o resultado dificilmente vai mudar.",
"num": "2 °C",
"numTxt": "acima do nível pré-industrial: a média global de novembro de 2026",
"corpo": [
"Pela primeira vez desde o início dos registros, a temperatura média do planeta em um mês inteiro chegou a 2 °C acima do nível pré-industrial e chegou a ultrapassá-lo levemente. O dado é do serviço europeu Copernicus de mudanças climáticas e se refere a novembro de 2026.",
"Ainda se trata de um resultado preliminar e pode sofrer pequenos ajustes. Mas o climatologista Zeke Hausfather, da Berkeley Earth, considera improvável que a conclusão mude. Ele descreveu o mês como espantosamente quente.",
[
"h",
"Um recorde por larga margem"
],
"Novembro de 2026 foi o mês mais fora do normal de toda a série iniciada em 1940, cerca de 0,27 °C acima do recordista anterior, dezembro de 2023. Em 15 dias do mês a temperatura global ficou em 2 °C ou mais, incluindo 12 dias seguidos no fim do mês. A Sibéria e grande parte do Canadá ficaram bem acima da média.",
"Por trás do salto estão dois fatores somados: um El Niño muito forte, perto do recorde, e o aquecimento de longo prazo provocado pela queima de combustíveis fósseis. O primeiro mês acima de 1,5 °C foi registrado em 2015. Onze anos depois, o mundo encosta em 2 °C.",
[
"q",
"Os extremos de hoje se tornam as temperaturas abaixo da média de amanhã.",
"Kim Cobb, Instituto de Meio Ambiente e Sociedade da Universidade Brown (paráfrase)"
],
[
"h",
"Isso significa que o Acordo de Paris foi rompido?"
],
"Não exatamente. A meta do Acordo de Paris, de manter o aquecimento bem abaixo de 2 °C, se refere a médias de longo prazo, de cerca de 20 anos, e não a um mês isolado. Ainda assim, Hausfather estima que, sem cortes fortes nas emissões, o mundo deve passar de 2 °C de forma permanente por volta de meados da década de 2040."
],
"entenda": [
"Nível pré-industrial é a temperatura média do planeta antes da industrialização, usada como referência (1850 a 1900).",
"El Niño é o aquecimento anormal das águas do Pacífico, que eleva a temperatura global por alguns meses.",
"Um mês acima de 2 °C é um alerta, não a quebra formal da meta de Paris, que olha para décadas."
],
"numeros": [
[
"0,27 °C",
"acima do recorde anterior (dez./2023)"
],
[
"15 dias",
"em novembro com 2 °C ou mais"
],
[
"12 dias",
"seguidos acima de 2 °C"
],
[
"2015",
"primeiro mês acima de 1,5 °C"
]
],
"importa": "Cada fração de grau a mais aumenta a frequência de ondas de calor, secas e chuvas extremas, inclusive no interior paulista. O dado reforça a urgência de cortar emissões e de preparar as cidades para o calor.",
"fonte": {
"veiculo": "CNN, via CTV News / CP24",
"autor": "Andrew Freedman",
"titulo": "The planet just exceeded an alarming milestone for the first time, new data shows",
"data": "2026-12-02",
"link": "https://cp24.com/news/world/2026/12/02/the-planet-just-exceeded-an-alarming-milestone-for-the-first-time-new-data-shows"
},
"dados": "Copernicus Climate Change Service (dados preliminares)"
},
{
"slug": "fundo-florestas-tropicais-para-sempre-abaixo-da-meta",
"ed": "politica",
"regiao": "mundo",
"data": "2026-12-02",
"titulo": "Fundo Florestas Tropicais para Sempre ganha a Holanda, mas fica US$ 2,2 bilhões abaixo da meta",
"linha": "Mecanismo criado pelo Brasil recebeu só US$ 88 milhões em novas promessas na COP31. Entenda como ele funciona.",
"num": "US$ 2,2 bi",
"numTxt": "é quanto faltou para o fundo atingir a meta prevista para o fim de 2026",
"corpo": [
"O Fundo Florestas Tropicais para Sempre (TFFF, na sigla em inglês), idealizado pelo Brasil e lançado na COP30, em Belém, recebeu apenas US$ 88 milhões em novas promessas durante a COP31. Segundo a newsletter Cropped, da Carbon Brief, o valor deixa o fundo US$ 2,2 bilhões abaixo da meta prevista para o fim do ano.",
"Antes da conferência, a Holanda havia anunciado a intenção de investir US$ 500 milhões no mecanismo, a serem pagos ao longo de dez anos. O país se juntou a Brasil, Noruega, Luxemburgo, Indonésia, Alemanha, França, Portugal e Reino Unido, que já tinham anunciado aportes.",
[
"h",
"Como o fundo funciona"
],
"O TFFF não é uma doação comum. Investidores compram títulos do fundo e recebem juros fixos. O rendimento das aplicações paga os países que mantêm suas florestas em pé, mas só depois que imagens de satélite confirmam que o desmatamento ficou abaixo de limites definidos.",
"Pelo desenho do mecanismo, pelo menos 20% dos pagamentos a cada país devem ir para povos indígenas e comunidades tradicionais. Os idealizadores estimam que o fundo pode proteger mais de 1 bilhão de hectares de florestas em mais de 70 países.",
[
"h",
"Uma meta ambiciosa"
],
"A meta de longo prazo é captar pelo menos US$ 125 bilhões, sendo US$ 100 bilhões do setor privado e US$ 25 bilhões de governos. O ritmo lento de novas adesões preocupa, porque o modelo depende de um capital inicial público para atrair investidores.",
[
"q",
"Preservar as florestas é essencial para enfrentar a mudança do clima, que ameaça a segurança, a prosperidade e as liberdades.",
"Sjoerd Sjoerdsma, ministro holandês do Comércio Exterior e Cooperação (paráfrase)"
]
],
"entenda": [
"TFFF quer dizer Tropical Forest Forever Facility, o Fundo Florestas Tropicais para Sempre.",
"O pagamento é por resultado: só recebe quem comprova, por satélite, que manteve a floresta.",
"Promessa de aporte não é dinheiro transferido. Os valores costumam ser pagos ao longo de anos."
],
"numeros": [
[
"US$ 125 bi",
"meta total de captação"
],
[
"US$ 500 mi",
"anunciados pela Holanda, em 10 anos"
],
[
"20%",
"dos pagamentos para indígenas e comunidades"
],
[
"70+",
"países podem ser beneficiados"
]
],
"importa": "Se funcionar, o fundo cria uma renda permanente para quem conserva a floresta, algo que hoje quase não existe. O sucesso depende de novos aportes nos próximos meses.",
"fonte": {
"veiculo": "Carbon Brief (Cropped)",
"autor": "Giuliana Viglione e Daisy Dunne",
"titulo": "Cropped 2 December 2026: COP31 takeaways",
"data": "2026-12-02",
"link": "https://www.carbonbrief.org/cropped-2-december-2026-cop31-takeaways-brazils-deforestation-roadmap-us-deep-sea-mining-lease"
},
"outras": [
{
"veiculo": "Agência Brasil, Rafael Cardoso (26/10/2026)",
"link": "https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-10/holanda-anuncia-us500-milhoes-em-fundo-florestal-criado-pelo-brasil"
}
],
"dados": "Governo da Holanda e Carbon Brief"
},
{
"slug": "brasil-aprova-roteiro-para-zerar-desmatamento-ate-2030",
"ed": "politica",
"regiao": "brasil",
"data": "2026-12-02",
"titulo": "Brasil aprova roteiro para deter e reverter o desmatamento até 2030",
"linha": "Plano nacional foi aprovado em 6 de novembro. Especialistas dizem que o país está no caminho, mas que falta dinheiro para a próxima etapa.",
"corpo": [
"Em 6 de novembro de 2026, o governo federal aprovou um roteiro nacional para deter e reverter a perda e a degradação de florestas até 2030. O plano saiu poucos dias depois de a presidência da COP30 divulgar um roteiro global com o mesmo objetivo, também liderado pelo Brasil.",
"O roteiro chega em um momento favorável: os dados do INPE mostram que o desmatamento entre agosto de 2025 e julho de 2026 foi o menor desde o início do monitoramento por satélite, em 1988.",
[
"h",
"O que dizem os especialistas"
],
"Ouvida pela Carbon Brief, a diretora de ciência do Instituto de Pesquisa Ambiental da Amazônia (Ipam), Ane Alencar, avalia que ainda há um caminho a percorrer até o desmatamento zero, mas que o Brasil está nesse caminho.",
"Para Mariana Oliveira, do WRI Brasil, um ponto forte do plano é reconhecer que não existe uma solução única. Na avaliação dela, a etapa de comando e controle, com fiscalização e punição, já foi feita. O próximo passo é criar mecanismos financeiros que tornem a floresta em pé mais vantajosa que o desmatamento.",
[
"h",
"O desafio do fogo"
],
"O plano enfrenta um teste imediato. Em novembro, o sistema de monitoramento detectou mais de 21,5 mil focos de calor na Amazônia, o maior número para o mês em mais de duas décadas."
],
"entenda": [
"Deter o desmatamento significa zerar a perda líquida. Reverter significa recuperar áreas degradadas.",
"Degradação é a perda de qualidade da floresta, por fogo ou extração de madeira, sem corte raso.",
"Comando e controle é o conjunto de ações de fiscalização, multas e embargos."
],
"numeros": [
[
"06/11/2026",
"aprovação do roteiro"
],
[
"1988",
"início da série do INPE"
],
[
"21,5 mil",
"focos na Amazônia em novembro"
]
],
"importa": "Um plano com prazo e metas permite que a sociedade cobre resultados. A próxima etapa, o financiamento, decide se produtores e comunidades terão incentivo real para conservar.",
"fonte": {
"veiculo": "Carbon Brief (Cropped)",
"autor": "Giuliana Viglione e Daisy Dunne",
"titulo": "Cropped 2 December 2026: Brazil's deforestation roadmap",
"data": "2026-12-02",
"link": "https://www.carbonbrief.org/cropped-2-december-2026-cop31-takeaways-brazils-deforestation-roadmap-us-deep-sea-mining-lease"
},
"dados": "Governo federal e INPE"
},
{
"slug": "eua-arrendam-area-do-pacifico-para-mineracao-em-mar-profundo",
"ed": "oceanos",
"regiao": "mundo",
"data": "2026-12-02",
"titulo": "EUA arrendam área do Pacífico para mineração em mar profundo apesar de decisão judicial",
"linha": "Governo americano liberou 31,5 milhões de acres ao largo da Samoa Americana. Uma juíza havia considerado o leilão ilegal.",
"num": "31,5 mi",
"numTxt": "de acres do oceano Pacífico arrendados para mineração em águas profundas",
"corpo": [
"O governo dos Estados Unidos arrendou 31,5 milhões de acres do oceano Pacífico, ao largo da Samoa Americana, para uma empresa de mineração em águas profundas. A informação foi publicada pelo jornal The New York Times em 19 de novembro e repercutida pela newsletter Cropped, da Carbon Brief.",
"O arrendamento foi feito mesmo depois de uma juíza ter decidido que o leilão seria ilegal. Na semana seguinte, a mesma juíza considerou que outra venda planejada, em águas próximas a Guam e às Ilhas Marianas do Norte, também violava a lei. Segundo a revista Oceanographic, porém, a decisão não cancela o leilão.",
[
"h",
"O que é a mineração em mar profundo"
],
"A mineração em águas profundas busca nódulos e crostas ricos em metais como níquel, cobalto e manganês, usados em baterias. Eles ficam no fundo do oceano, a milhares de metros de profundidade, em ambientes ainda pouco estudados pela ciência.",
"O tema divide governos. Vários países defendem uma moratória até que se conheçam melhor os impactos sobre a vida marinha. A decisão americana de avançar por conta própria aumenta a pressão sobre as regras internacionais para o fundo do mar."
],
"entenda": [
"Um acre equivale a cerca de 0,4 hectare. A área arrendada passa de 12 milhões de hectares.",
"Nódulos polimetálicos são concreções do tamanho de uma batata, formadas ao longo de milhões de anos.",
"Moratória é a suspensão temporária de uma atividade até haver regras e conhecimento suficientes."
],
"numeros": [
[
"31,5 mi",
"acres arrendados"
],
[
"2",
"leilões considerados ilegais pela Justiça"
]
],
"importa": "O fundo do mar abriga espécies que ainda nem foram descritas. Decisões tomadas agora vão definir se esse ambiente será explorado antes de ser conhecido.",
"fonte": {
"veiculo": "Carbon Brief (Cropped)",
"autor": "Giuliana Viglione e Daisy Dunne",
"titulo": "Cropped 2 December 2026: US deep-sea mining lease",
"data": "2026-12-02",
"link": "https://www.carbonbrief.org/cropped-2-december-2026-cop31-takeaways-brazils-deforestation-roadmap-us-deep-sea-mining-lease"
},
"dados": "The New York Times e Oceanographic"
},
{
"slug": "o-que-a-ciencia-mostrou-manguezais-sargaco-areas-protegidas",
"ed": "bio",
"regiao": "mundo",
"data": "2026-12-02",
"titulo": "Manguezais, sargaço e áreas protegidas: o que a ciência mostrou nesta semana",
"linha": "Uma seleção de estudos recentes em revistas científicas sobre natureza, clima e uso da terra.",
"corpo": [
"A newsletter Cropped, da Carbon Brief, reuniu estudos publicados recentemente em revistas científicas de referência. A ANAP resume os principais achados.",
[
"h",
"Manguezais reduzem o custo do seguro"
],
"Em cidades das Filipinas, extensos ecossistemas de manguezal reduzem em até 13% o valor dos prêmios de seguro, porque protegem a costa contra tempestades e ressacas. O estudo saiu na revista Nature-Based Solutions.",
[
"h",
"Sargaço leva carbono para o fundo do mar"
],
"As algas do Grande Cinturão de Sargaço do Atlântico, ao afundar, levam quantidades significativas de carbono para o fundo do oceano. A concentração de carbono no leito marinho chega a mais de três vezes a média regional. O trabalho foi publicado na revista PNAS.",
[
"h",
"Áreas protegidas funcionam, mesmo com vazamento"
],
"Quando uma área é protegida, parte da exploração pode migrar para áreas vizinhas, o chamado efeito vazamento. Mesmo assim, segundo estudo na Environmental Research Letters, as áreas protegidas entregam saldo positivo de conservação, sobretudo ao longo de vários anos.",
[
"h",
"Gelo do Ártico e trigo na Europa"
],
"Menos gelo marinho no mar de Barents no fim do inverno aumenta de forma importante a produtividade do trigo na primavera europeia, segundo estudo na Science Advances. É um exemplo de como mudanças no Ártico afetam a produção de alimentos longe dali.",
[
"h",
"Mineração de areia e brita"
],
"Se nada mudar, a demanda da construção civil até 2050 pode afetar mais de 10 mil km² de terra com a extração de areia, cascalho e calcário, aponta estudo na Nature Ecology & Evolution."
],
"entenda": [
"Soluções baseadas na natureza usam ecossistemas, como manguezais, para resolver problemas como erosão e enchentes.",
"Revisão por pares é a avaliação de um estudo por outros cientistas antes da publicação."
],
"numeros": [
[
"13%",
"de economia no seguro com manguezais"
],
[
"3×",
"mais carbono no fundo sob o sargaço"
],
[
"10 mil km²",
"ameaçados pela mineração de areia até 2050"
]
],
"importa": "Os estudos mostram que conservar a natureza traz benefícios concretos e mensuráveis, da economia no seguro à proteção da produção de alimentos.",
"fonte": {
"veiculo": "Carbon Brief (Cropped)",
"autor": "Giuliana Viglione e Daisy Dunne",
"titulo": "Cropped 2 December 2026: New science",
"data": "2026-12-02",
"link": "https://www.carbonbrief.org/cropped-2-december-2026-cop31-takeaways-brazils-deforestation-roadmap-us-deep-sea-mining-lease"
},
"dados": "PNAS, Environmental Research Letters, Science Advances, Nature-Based Solutions e Nature Ecology & Evolution"
},
{
"slug": "oncas-pintadas-do-pantanal-sao-mais-sociaveis",
"ed": "bio",
"regiao": "brasil",
"data": "2026-12-01",
"titulo": "Onças-pintadas do Pantanal são mais sociáveis do que se imaginava",
"linha": "Estudo com 459 animais identificados por fotos registrou brincadeiras, caçadas em dupla e limpeza mútua entre adultos.",
"num": "459",
"numTxt": "onças-pintadas identificadas pelo padrão de manchas no norte do Pantanal",
"corpo": [
"A onça-pintada costuma ser descrita como um animal solitário, que só tolera outros adultos para acasalar ou criar filhotes. Um novo estudo feito no norte do Pantanal mostra outra realidade: os animais frequentemente formam duplas e interagem de forma amistosa.",
"Os pesquisadores identificaram 459 onças pelo padrão único de manchas da pelagem, a partir de fotos e vídeos feitos entre 2013 e 2025, a maioria pelo projeto Jaguar ID.",
[
"h",
"O que as imagens mostraram"
],
"Das 167 interações registradas entre pares, quase metade foi entre dois machos, 31% entre macho e fêmea e 17% entre duas fêmeas. Cerca de um quarto das interações foi agressivo. Outros 36,5% foram neutros, com os animais descansando ou caçando na mesma área, e 39% foram sociais, com brincadeiras, limpeza mútua e caça conjunta.",
"Duas irmãs de ninhadas diferentes foram vistas limpando uma à outra, e dois machos aparentados viajavam e patrulhavam juntos um território. Entre animais com parentesco conhecido, os machos tiveram mais interações positivas que as fêmeas.",
[
"h",
"Por que isso acontece ali"
],
"A autora principal, Valeria Boron, do WWF-Reino Unido, suspeita que as fêmeas sejam mais defensivas para proteger os filhotes. Os pesquisadores acreditam que a grande oferta de presas no Pantanal ajuda os machos a se tolerarem.",
"O biólogo Stijn Verschueren, da Universidade de Berna, que não participou do estudo, pondera que todas as observações foram feitas em margens de rios com densidade muito alta de onças e presas. Por isso, os resultados podem não valer para outras regiões."
],
"entenda": [
"Cada onça tem um padrão de manchas único, como uma impressão digital, o que permite identificá-las por fotos.",
"O Pantanal tem uma das maiores densidades de onças-pintadas do mundo.",
"O turismo de observação de onças gera renda e ajuda a financiar a pesquisa e a conservação na região."
],
"numeros": [
[
"167",
"interações entre pares analisadas"
],
[
"39%",
"foram sociais"
],
[
"2013-2025",
"período das imagens"
]
],
"importa": "Conhecer o comportamento da onça ajuda a planejar corredores ecológicos e áreas protegidas. O Pantanal teve queda de 48% no desmatamento em 2025, uma boa notícia para a espécie.",
"fonte": {
"veiculo": "Mongabay Brasil",
"autor": "Bobby Bascomb",
"titulo": "Onças-pintadas do Pantanal são mais sociáveis do que se imaginava, revela estudo",
"data": "2026-12-01",
"link": "https://brasil.mongabay.com/short-article/2026/12/oncas-pintadas-do-pantanal-sao-mais-sociaveis-do-que-se-imaginava-revela-estudo/"
},
"dados": "Estudo publicado na ScienceDirect, com dados do projeto Jaguar ID"
},
{
"slug": "dezembro-deve-ter-calor-acima-da-media",
"ed": "clima",
"regiao": "brasil",
"data": "2026-11-30",
"titulo": "Dezembro deve ter calor acima da média em quase todo o país",
"linha": "Previsão do Inmet indica até 2 °C a mais no Norte. No Sudeste, litoral paulista e sul de Minas devem passar de 1,5 °C acima do normal.",
"num": "+2 °C",
"numTxt": "acima da média: previsão de temperatura para toda a Região Norte em dezembro",
"corpo": [
"A previsão climática do Instituto Nacional de Meteorologia (Inmet) para dezembro de 2026 indica temperaturas acima da média em grande parte do Brasil. Na Região Norte, o calor pode ficar até 2 °C acima do normal em toda a região.",
"No Sudeste, o aumento previsto varia de 0,6 °C a 1,5 °C, e pode passar de 1,5 °C no litoral paulista e no sul de Minas Gerais. Já no oeste e no sul do Paraná e no sul do Rio Grande do Sul, a previsão é de temperaturas mais de 1 °C abaixo da média.",
[
"h",
"Chuva irregular"
],
"A chuva deve ficar acima da média no Sul e em áreas de São Paulo, Minas Gerais e Rio de Janeiro, e abaixo da média em partes do Norte e do Nordeste. O padrão é coerente com a influência do El Niño, que costuma secar o norte do país e molhar o sul.",
[
"h",
"Como se proteger do calor"
],
"Em períodos de calor intenso, a orientação geral das autoridades de saúde é beber água com frequência, evitar exposição ao sol nos horários mais quentes e dar atenção especial a crianças, idosos e pessoas com doenças crônicas."
],
"entenda": [
"Previsão climática indica tendências para o mês, não o tempo de cada dia.",
"Acima da média significa mais quente que a média histórica de dezembro naquela região."
],
"numeros": [
[
"até +2 °C",
"no Norte"
],
[
"+0,6 a +1,5 °C",
"no Sudeste"
],
[
"> +1,5 °C",
"litoral paulista e sul de MG"
]
],
"importa": "No interior paulista, onde está a ANAP, a combinação de calor e chuva irregular afeta a agricultura, o abastecimento de água e a saúde.",
"fonte": {
"veiculo": "Agência Brasil",
"autor": "",
"titulo": "Dezembro terá chuvas e calor acima da média em grande parte do país",
"data": "2026-11-30",
"link": "https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-11/dezembro-tera-chuvas-e-calor-acima-da-media-em-grande-parte-do-pais"
},
"dados": "Inmet, previsão climática de dezembro"
},
{
"slug": "cobranca-pela-agua-do-paranapanema-fica-para-2027",
"ed": "politica",
"regiao": "interior",
"data": "2026-11-20",
"titulo": "Cobrança pelo uso da água do Rio Paranapanema fica para 2027",
"linha": "Comitê da bacia adiou para abril a análise das propostas de quem paga e quanto. Setor agropecuário quer ficar de fora.",
"num": "abr/2027",
"numTxt": "nova data para análise das propostas de cobrança",
"corpo": [
"A discussão sobre a cobrança pela captação de água no Rio Paranapanema, na divisa entre São Paulo e Paraná, foi adiada para abril de 2027. As propostas em análise no Comitê da Bacia definem quem pagaria, quanto cada setor seria cobrado e como o dinheiro arrecadado seria investido na própria bacia.",
"A cobrança vale para o leito principal do rio, que é de domínio da União. Depois das câmaras técnicas, o tema ainda precisa passar pelo plenário do Comitê e pelo Conselho Nacional de Recursos Hídricos.",
[
"h",
"Divergência sobre a agropecuária"
],
"A Federação da Agricultura do Estado do Paraná (FAEP) defende que a cobrança não seja aplicada à agropecuária. A entidade argumenta que grande parte da água usada no campo vem da umidade do solo e que o produtor já enfrenta custos altos e eventos climáticos extremos.",
"A cobrança pelo uso da água está prevista na Política Nacional de Recursos Hídricos, de 1997, e já é aplicada em outras bacias do país, como a do Paraíba do Sul e a dos rios Piracicaba, Capivari e Jundiaí."
],
"entenda": [
"Comitês de bacia reúnem governo, usuários de água e sociedade civil para decidir sobre o uso dos rios.",
"A cobrança não é um imposto: o valor arrecadado deve voltar para ações na própria bacia, como saneamento e recuperação de matas ciliares.",
"Rios que passam por mais de um estado são de domínio da União e seguem regras da Agência Nacional de Águas (ANA)."
],
"numeros": [
[
"2",
"estados na bacia: SP e PR"
],
[
"abr/2027",
"retomada da análise"
],
[
"1997",
"lei que criou a cobrança"
],
[
"União",
"domínio do leito principal"
]
],
"importa": "O Paranapanema forma a divisa sul do oeste paulista e abastece cidades, usinas e lavouras. A forma como a água será cobrada vai definir quanto dinheiro haverá para cuidar do rio e quem vai pagar a conta.",
"fonte": {
"veiculo": "Sou Agro (com informações do Sistema FAEP)",
"autor": "Redação",
"titulo": "Cobrança de uso da água no Rio Paranapanema é adiado",
"data": "2026-11-20",
"link": "https://souagro.net/noticia/2026/11/cobranca-de-uso-da-agua-no-rio-paranapanema-e-adiado/"
},
"dados": "Comitê da Bacia Hidrográfica do Rio Paranapanema e Sistema FAEP"
},
{
"slug": "guterres-nao-se-pode-construir-a-paz-num-planeta-em-chamas",
"ed": "politica",
"regiao": "mundo",
"data": "2026-11-14",
"titulo": "Guterres: “não se pode construir a paz num planeta em chamas”",
"linha": "No último discurso climático como secretário-geral da ONU, ele pediu que o sucessor mantenha o clima no centro da organização.",
"corpo": [
"Em seu último pronunciamento sobre o clima como secretário-geral das Nações Unidas, durante a COP31, António Guterres pediu que seu sucessor mantenha a ação climática no centro da agenda da ONU. Guterres deixa o cargo no fim de dezembro de 2026.",
"Ele afirmou que não se pode construir a paz num planeta em chamas. Segundo Guterres, a mudança do clima alimenta revolta e deslocamentos de pessoas, apaga ganhos de desenvolvimento, aumenta o endividamento dos países e acirra a disputa por terra e água.",
[
"h",
"Informação climática em debate"
],
"Na mesma conferência, a Iniciativa Global para a Integridade da Informação sobre Mudança do Clima, copresidida por Brasil, ONU e Unesco, lançou um documento de prioridades sobre inteligência artificial e informação climática. A preocupação é com a desinformação sobre o clima nas redes."
],
"entenda": [
"O secretário-geral da ONU é escolhido pela Assembleia Geral, por indicação do Conselho de Segurança.",
"A desinformação climática atrasa decisões e enfraquece a confiança na ciência."
],
"numeros": [
[
"90+",
"líderes passaram pela cúpula da COP31"
]
],
"importa": "A fala liga clima e segurança: secas e enchentes já provocam migrações e conflitos. Informação confiável é parte da solução, e é por isso que a ANAP cita sempre a fonte primária.",
"fonte": {
"veiculo": "Outlook India",
"autor": "Outlook News Desk",
"titulo": "'You Cannot Build Peace On A Burning Planet,' Guterres Says In Final COP31 Address",
"data": "2026-11-14",
"link": "https://www.outlookindia.com/international/cop-31-guterres-warns-climate-crisis-threatens-global-peace"
},
"dados": ""
},
{
"slug": "combustiveis-fosseis-ficam-com-70-por-cento-dos-subsidios",
"ed": "politica",
"regiao": "brasil",
"data": "2026-11-05",
"titulo": "Combustíveis fósseis ainda ficam com 70% dos subsídios federais à energia",
"linha": "Estudo do Inesc mostra que, para cada R$ 1 destinado às renováveis, o país gastou R$ 2,35 com petróleo, gás e carvão em 2025.",
"num": "R$ 54,1 bi",
"numTxt": "em subsídios federais a petróleo, gás natural e carvão em 2025",
"corpo": [
"O Brasil destinou R$ 77,16 bilhões em subsídios federais ao setor de energia em 2025, segundo a 9ª edição do Monitoramento dos Subsídios Federais às Fontes de Energia, do Instituto de Estudos Socioeconômicos (Inesc). Desse total, R$ 54,12 bilhões, ou 70,14%, foram para petróleo, gás natural e carvão vegetal.",
"As fontes renováveis receberam R$ 23,04 bilhões. Na prática, para cada R$ 1 de incentivo à energia limpa, o país destinou R$ 2,35 aos combustíveis fósseis.",
[
"h",
"A tendência é de mudança lenta"
],
"Os subsídios às renováveis cresceram 20,89% em relação a 2024, enquanto os destinados aos fósseis caíram 1,27%. O total de subsídios subiu 4,44%, de R$ 73,88 bilhões para R$ 77,16 bilhões. A geração distribuída, como os painéis solares em telhados, respondeu por R$ 14,71 bilhões do apoio às renováveis.",
"Em comunicado, o Ministério da Fazenda afirmou que o estudo se refere a um período anterior às medidas adotadas em 2026."
],
"entenda": [
"Subsídio é qualquer benefício público a um setor: isenção de imposto, crédito barato ou pagamento direto.",
"Geração distribuída é a energia produzida perto de onde é consumida, como em telhados de casas e empresas.",
"Subsidiar fósseis barateia artificialmente a energia mais poluente e atrasa a transição."
],
"numeros": [
[
"R$ 77,2 bi",
"em subsídios à energia em 2025"
],
[
"70%",
"para fontes fósseis"
],
[
"R$ 2,35",
"para fósseis a cada R$ 1 para renováveis"
],
[
"+20,9%",
"nos subsídios às renováveis"
]
],
"importa": "Os subsídios saem do orçamento público. Redirecioná-los para energia limpa e eficiência pode baratear a conta de luz no longo prazo e reduzir emissões.",
"fonte": {
"veiculo": "Agência Brasil",
"autor": "Fabíola Sinimbú",
"titulo": "Renováveis ganham espaço, mas fósseis concentram 70% dos subsídios",
"data": "2026-11-05",
"link": "https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-11/renovaveis-ganham-espaco-mas-fosseis-concentram-70-dos-subsidios"
},
"dados": "Inesc, 9º Monitoramento dos Subsídios Federais às Fontes de Energia"
},
{
"slug": "piracema-2026-2027-fiscalizacao-nos-rios-da-regiao",
"ed": "bio",
"regiao": "interior",
"data": "2026-11-03",
"titulo": "Piracema começa e Polícia Ambiental reforça fiscalização nos rios da região",
"linha": "Até 28 de fevereiro de 2027, a pesca fica restrita na bacia do Rio Paraná para proteger a reprodução dos peixes. Peixarias precisam declarar o estoque.",
"num": "4 meses",
"numTxt": "de defeso da pesca na bacia do Rio Paraná",
"corpo": [
"A Polícia Militar Ambiental iniciou em 1º de novembro a Operação Piracema 2026/2027, que reforça a fiscalização da pesca nos rios do oeste paulista. O período de restrição vai até 28 de fevereiro de 2027 e segue as normas do Ibama para a bacia hidrográfica do Rio Paraná, da qual fazem parte rios da nossa região, como o Aguapeí, o Peixe e o Tietê.",
"Na região de Tupã, o trabalho fica a cargo da 4ª Companhia de Polícia Militar Ambiental, que intensifica o patrulhamento por terra e pelos rios. As equipes fazem abordagens e vistorias para encontrar equipamentos e métodos de captura proibidos, além de transporte e venda irregulares de pescado.",
[
"h",
"Comércio também é fiscalizado"
],
"A operação inclui vistorias em peixarias e outros estabelecimentos que vendem peixe. Os comerciantes tinham até dois dias úteis após o início da Piracema para declarar o estoque, e a fiscalização desses locais fica mais rigorosa depois desse prazo.",
"Antes do defeso, a corporação realizou a Operação Pré-Piracema, com orientação a pescadores e atividades de educação ambiental."
],
"entenda": [
"Piracema é a época em que muitos peixes sobem os rios para se reproduzir, geralmente com as chuvas de verão.",
"Durante o defeso, a pesca é proibida ou limitada, conforme a espécie, o local e o tipo de equipamento.",
"Quem tem peixe guardado para vender precisa declarar o estoque para comprovar que a captura foi feita antes do defeso."
],
"numeros": [
[
"1º/11/2026",
"início da operação"
],
[
"28/02/2027",
"fim do defeso"
],
[
"2 dias úteis",
"prazo para declarar estoque"
],
[
"4ª Cia.",
"de Polícia Ambiental na região"
]
],
"importa": "Respeitar a Piracema garante que os peixes consigam se reproduzir e que a pesca continue possível nos próximos anos. Os rios do oeste paulista sustentam a pesca amadora, o lazer e a renda de pescadores profissionais da região.",
"fonte": {
"veiculo": "TupãCity",
"autor": "Redação",
"titulo": "Polícia Ambiental intensifica fiscalização durante a Piracema 2026/2027 na região",
"data": "2026-11-03",
"link": "https://tupacity.com/noticia/24219/policia-ambiental-intensifica-fiscalizacao-durante-a-piracema-20262027-na-regiao"
},
"dados": "Polícia Militar Ambiental e normas do Ibama para a bacia do Rio Paraná"
},
{
"slug": "2026-deve-empatar-com-2024-como-ano-mais-quente",
"ed": "clima",
"regiao": "mundo",
"data": "2026-11-03",
"titulo": "2026 deve empatar com 2024 como o ano mais quente já registrado",
"linha": "Análise de seis bases de dados globais aponta 67% de chance de recorde. Para 2027, a probabilidade sobe para 96%.",
"num": "1,52 °C",
"numTxt": "acima do pré-industrial: estimativa central para a média de 2026",
"corpo": [
"Uma análise trimestral publicada pela Carbon Brief, assinada pelo climatologista Zeke Hausfather, estima em cerca de 67% a chance de 2026 superar 2024 e se tornar o ano mais quente da história. A estimativa central para 2026 é de 1,52 °C acima do nível pré-industrial, o mesmo valor de 2024.",
"O estudo combina seis grandes bases de temperatura global: NASA, NOAA, Met Office britânico, Berkeley Earth, Copernicus e a agência meteorológica japonesa. As chances de recorde variam de 18% a 97% conforme a base usada.",
[
"h",
"Um ano de recordes parciais"
],
"Agosto de 2026 foi o agosto mais quente já medido em todas as seis bases, cerca de 0,12 °C acima do recorde anterior. A Europa Ocidental teve o verão mais quente da sua história, e cerca de 22% da superfície da Terra registrou o trimestre julho-setembro mais quente já visto. Os Estados Unidos também tiveram o verão mais quente de sua série.",
"No Ártico, o gelo marinho chegou ao mínimo de 4,6 milhões de km² em setembro, o 10º menor da série. Na Antártida, o máximo de inverno foi o terceiro menor.",
[
"h",
"2027 pode ser ainda pior"
],
"Como a temperatura global responde ao El Niño com cerca de três meses de atraso, o maior efeito do fenômeno atual deve aparecer em 2027. A projeção é de cerca de 1,7 °C acima do pré-industrial, com 96% de chance de novo recorde.",
"Outro sinal preocupante é o desequilíbrio energético da Terra, a diferença entre a energia solar que entra e a que sai do planeta. Segundo dados da NASA, ele mais que dobrou: passou de cerca de 0,5 watt por metro quadrado na década de 2000 para cerca de 1,25 W/m² no período 2016-2026."
],
"entenda": [
"Desequilíbrio energético mede quanto calor extra o planeta está acumulando. Quanto maior, mais rápido o aquecimento.",
"Diferentes agências calculam a temperatura global com métodos um pouco distintos, por isso os resultados variam.",
"As atividades humanas respondem por praticamente todo o aquecimento de longo prazo."
],
"numeros": [
[
"67%",
"chance de 2026 bater o recorde"
],
[
"96%",
"chance de recorde em 2027"
],
[
"2,4×",
"aumento do desequilíbrio energético"
],
[
"22%",
"da Terra teve o jul.-set. mais quente"
]
],
"importa": "Anos seguidos de recorde significam mais risco de calor extremo, quebra de safra e falta de água. Para o Brasil, isso pesa diretamente na agricultura e na saúde pública.",
"fonte": {
"veiculo": "Carbon Brief",
"autor": "Zeke Hausfather",
"titulo": "State of the climate: 2026 likely to tie with 2024 as the warmest year on record",
"data": "2026-11-03",
"link": "https://www.carbonbrief.org/state-of-the-climate-2026-likely-to-tie-with-2024-as-the-warmest-year-on-record"
},
"dados": "NASA, NOAA, Met Office/UEA, Berkeley Earth, Copernicus e JMA"
},
{
"slug": "desmatamento-em-unidades-de-conservacao-cai-17-por-cento",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-10-23",
"titulo": "Desmatamento em áreas protegidas da Amazônia cai 17% e atinge o menor nível",
"linha": "Unidades de conservação federais perderam 111 km² de floresta em 2026, segundo o ICMBio. No Cerrado, a queda foi de 8%.",
"num": "−82%",
"numTxt": "no desmatamento das unidades de conservação da Amazônia desde o pico de 2021",
"corpo": [
"O desmatamento dentro das unidades de conservação (UCs) da Amazônia Legal chegou ao menor nível da série histórica, iniciada em 2008. Segundo o Instituto Chico Mendes de Conservação da Biodiversidade (ICMBio), com dados de satélite do INPE, essas áreas perderam 111 km² de floresta em 2026, 17% a menos que os 134 km² de 2025.",
"Na comparação com 2021, pico da série, quando foram derrubados 618 km², a redução chega a 82%. A Amazônia Legal tem 150 unidades de conservação, que somam 64 milhões de hectares.",
[
"h",
"Onde a pressão continua"
],
"O desmatamento remanescente está concentrado em poucas áreas: as Florestas Nacionais de Altamira e do Jamanxim, no Pará, a Área de Proteção Ambiental do Tapajós, a Reserva Extrativista Chico Mendes, no Acre, e o Parque Nacional do Juruena, entre Mato Grosso e Amazonas.",
"No Cerrado, o ritmo de queda é menor. O INPE identificou 47 km² desmatados em 29 unidades de conservação, 8% a menos que em 2025. O número corresponde a 0,9% de todo o desmatamento do bioma no ano.",
[
"q",
"As unidades de conservação são um polo de proteção da vida e do patrimônio nacional para as próximas gerações.",
"Mauro Pires, presidente do ICMBio (paráfrase)"
],
"O ICMBio atribui a queda às ações de fiscalização e proteção concentradas nas áreas mais pressionadas."
],
"entenda": [
"Unidades de conservação são áreas protegidas por lei, como parques nacionais, reservas extrativistas e florestas nacionais.",
"O ICMBio é o órgão federal que administra as unidades de conservação federais.",
"Algumas categorias, como as APAs, permitem uso humano e por isso sofrem mais pressão."
],
"numeros": [
[
"111 km²",
"perdidos em UCs da Amazônia em 2026"
],
[
"150",
"UCs na Amazônia Legal"
],
[
"64 mi ha",
"de área protegida na região"
],
[
"−8%",
"em UCs do Cerrado"
]
],
"importa": "Áreas protegidas funcionam como barreira ao avanço do desmatamento e guardam nascentes e espécies ameaçadas. O resultado mostra que fiscalização contínua dá resultado.",
"fonte": {
"veiculo": "Agência Brasil",
"autor": "Isabela Vieira",
"titulo": "Desmatamento em áreas protegidas da Amazônia e do Cerrado tem queda",
"data": "2026-10-23",
"link": "https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-10/desmatamento-em-areas-protegidas-da-amazonia-e-do-cerrado-tem-queda"
},
"dados": "ICMBio e INPE"
},
{
"slug": "estudo-na-nature-liga-emissoes-da-amazonia-a-acao-humana",
"ed": "clima",
"regiao": "brasil",
"data": "2026-10-22",
"titulo": "Estudo na Nature liga emissões de carbono da Amazônia à ação humana amplificada pela seca",
"linha": "Pesquisa liderada por Luciana Gatti, do INPE, analisou 15 anos de medições. Em anos de muito desmatamento ou fogo, a floresta emite até quatro vezes mais carbono.",
"num": "1,8 bi t",
"numTxt": "de carbono por ano emitidas pela Amazônia em anos quentes, secos e com muito fogo",
"corpo": [
"Um estudo publicado na revista científica Nature, liderado pela pesquisadora Luciana Gatti, do INPE, com outros 32 cientistas, concluiu que as emissões de carbono da Amazônia são causadas principalmente pela ação humana, e que as secas amplificam esse efeito. É o quarto artigo de Gatti na Nature.",
"A equipe analisou 15 anos de medições de gás carbônico (CO₂) e monóxido de carbono (CO) feitas com aviões sobre a floresta e dividiu os anos de 2010 a 2024 em três grupos.",
[
"h",
"Três tipos de ano"
],
"No primeiro grupo, de anos mais úmidos e com pouca atividade humana (2011 a 2014, 2017 e 2018), as emissões médias foram de 408 milhões de toneladas por ano. No segundo, de 2019 a 2022, o clima foi menos estressante, mas o desmatamento e a degradação aumentaram, e as emissões saltaram para 1,58 bilhão de toneladas por ano.",
"No terceiro grupo, de anos quentes e secos com muita atividade humana (2010, 2015, 2016, 2023 e 2024), a média chegou a 1,8 bilhão de toneladas. Os autores observam que os grupos dois e três não diferem muito entre si: num, o motor é o desmatamento; no outro, a queima de biomassa.",
[
"h",
"A floresta já está mais quente e seca"
],
"Os dados mostram que, em 46 anos, a chuva média anual na região caiu 8%, e a chuva máxima da estação seca, de agosto a novembro, caiu 20%. A temperatura média anual subiu 1,13 °C; na estação seca, o aumento foi de 1,81 °C.",
"Para os pesquisadores, a seca sozinha não explica o aumento das emissões. O que pesa é a combinação de clima mais hostil com desmatamento e fogo. Por isso, reduzir drasticamente as queimadas é essencial para evitar que a floresta chegue a um ponto de não retorno."
],
"entenda": [
"Ponto de não retorno é o limite a partir do qual partes da floresta deixariam de se regenerar e virariam vegetação mais seca e pobre.",
"A Amazônia saudável absorve carbono. Quando é desmatada e queimada, passa a emiti-lo.",
"Medições por avião permitem calcular o carbono que entra e sai de grandes áreas da floresta."
],
"numeros": [
[
"408 mi t",
"por ano em anos úmidos e com pouca ação humana"
],
[
"1,58 bi t",
"por ano com mais desmatamento"
],
[
"−20%",
"na chuva máxima da estação seca"
],
[
"+1,81 °C",
"na estação seca em 46 anos"
]
],
"importa": "O estudo mostra que o futuro da Amazônia depende de decisões humanas: combater o fogo e o desmatamento é a forma mais direta de impedir que a floresta vire fonte permanente de carbono.",
"fonte": {
"veiculo": "Agência Brasil",
"autor": "Fabíola Sinimbú",
"titulo": "Estudo aponta atividade humana nas emissões de carbono na Amazônia",
"data": "2026-10-22",
"link": "https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-10/estudo-aponta-atividade-humana-nas-emissoes-de-carbono-na-amazonia"
},
"dados": "Gatti et al., Nature (2026)"
},
{
"slug": "desmatamento-na-amazonia-e-no-cerrado-cai-ao-menor-nivel",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-10-16",
"destaque": 5,
"titulo": "Desmatamento na Amazônia e no Cerrado cai ao menor nível já medido",
"linha": "Prodes 2026 registra 3.335 km² na Amazônia, queda de 41,8%. No Cerrado, foram 5.516 km², recuo de 23,8%.",
"num": "3.335 km²",
"numTxt": "desmatados na Amazônia Legal entre agosto de 2025 e julho de 2026",
"corpo": [
"A Amazônia Legal perdeu 3.335 km² de floresta entre agosto de 2025 e julho de 2026, segundo a estimativa do Prodes divulgada pelo INPE em 16 de outubro. É a menor taxa desde o início do monitoramento por satélite, em 1988, e representa queda de 41,8% em relação aos 5.731 km² do período anterior. O menor valor até então era de 4.571 km², em 2012.",
"No Cerrado, o desmatamento somou 5.516,69 km², recuo de 23,8% e também o menor da série, que começa em 2001. O recorde anterior de baixa era de 6.319 km², em 2019.",
[
"h",
"Onde ainda se desmata"
],
"Na Amazônia, o Pará lidera com 1.130 km², seguido de Mato Grosso (849 km²) e Amazonas (525 km²). Os três tiveram quedas superiores a 45%. Roraima foi o único estado com leve alta (0,4%).",
"No Cerrado, o desmatamento está concentrado no Matopiba, região formada por Maranhão, Tocantins, Piauí e Bahia, que respondeu por 74,3% do total. O Maranhão lidera, com 1.718,59 km², seguido do Tocantins, com 1.263,06 km². Note que o Cerrado, mesmo em queda, perde hoje mais vegetação que a Amazônia.",
[
"h",
"O que explica a queda"
],
"O governo associa o resultado ao reforço da fiscalização. Entre 2023 e 2026, o Ibama aplicou R$ 11,8 bilhões em multas e embargou 18.630 km² de áreas desmatadas ilegalmente. O Fundo Amazônia soma 160 projetos e R$ 7,8 bilhões comprometidos.",
"O número divulgado é uma estimativa feita com as imagens prioritárias. A taxa consolidada sai no semestre seguinte e costuma variar pouco."
],
"entenda": [
"Prodes é o sistema oficial do INPE que mede o desmatamento anual por corte raso. O ano do Prodes vai de agosto a julho.",
"Amazônia Legal é uma região administrativa que inclui nove estados e é maior que o bioma Amazônia.",
"Matopiba é a fronteira agrícola que reúne MA, TO, PI e BA, hoje o principal foco de desmatamento do Cerrado."
],
"numeros": [
[
"−41,8%",
"desmatamento na Amazônia"
],
[
"−23,8%",
"desmatamento no Cerrado"
],
[
"74,3%",
"do desmatamento do Cerrado no Matopiba"
],
[
"R$ 11,8 bi",
"em multas do Ibama (2023-2026)"
]
],
"importa": "Menos desmatamento significa menos emissões, mais chuva regulada e mais água para o Centro-Sul, inclusive para a agricultura paulista, que depende dos rios voadores da Amazônia.",
"fonte": {
"veiculo": "INPE",
"autor": "",
"titulo": "Brasil alcança menores taxas de desmatamento da série histórica na Amazônia e no Cerrado",
"data": "2026-10-16",
"link": "https://www.gov.br/inpe/pt-br/assuntos/ultimas-noticias/brasil-alcanca-menores-taxas-de-desmatamento-da-serie-historica-na-amazonia-e-no-cerrado"
},
"dados": "INPE, Prodes Amazônia e Prodes Cerrado"
},
{
"slug": "poluicao-do-tiete-cai-e-agua-melhora-a-caminho-do-interior",
"ed": "oceanos",
"regiao": "interior",
"data": "2026-09-17",
"titulo": "Tietê chega ao interior com 29% menos poluição, aponta Cetesb",
"linha": "Carga de matéria orgânica que sai da Grande São Paulo caiu de 218 para 154 toneladas por dia em dois anos. No Médio Tietê, todos os 19 pontos monitorados melhoraram.",
"num": "−29,4%",
"numTxt": "de matéria orgânica no Tietê na saída da Grande SP, entre 2024 e 2026",
"corpo": [
"O Rio Tietê está deixando a Região Metropolitana de São Paulo menos poluído e chegando assim ao interior. Segundo levantamento da Companhia Ambiental do Estado de São Paulo (Cetesb), divulgado em 17 de setembro de 2026, a carga média de matéria orgânica levada pelo rio caiu de 218 toneladas por dia, em 2024, para 154 toneladas por dia em 2026.",
"A maior parte da queda aconteceu no último ano: de 210 toneladas diárias em 2025 para 154 em 2026, uma redução de 26,7%. O resultado ficou 19,8% abaixo da meta de 192 toneladas por dia do programa estadual IntegraTietê. A medição é feita na barragem da Pequena Central Hidrelétrica Edgard de Souza, em Santana de Parnaíba, ponto em que o rio deixa a área mais urbanizada do estado.",
[
"h",
"Melhora em todo o Médio Tietê"
],
"No trecho de cerca de 300 quilômetros entre Santana de Parnaíba e a entrada do reservatório de Barra Bonita, em Botucatu, a concentração de matéria orgânica caiu cerca de 15% entre 2024 e 2026. A redução apareceu em todos os 19 pontos monitorados. As maiores quedas foram em Botucatu (37%), em um dos pontos de Tietê (31,3%) e em Pirapora do Bom Jesus (21,9%).",
"Ao longo do rio, a Cetesb mantém 28 pontos de amostragem, das cabeceiras até a foz no Rio Paraná. Em 2026, 11 deles tiveram qualidade da água classificada como boa. O governo atribui o avanço à ampliação da coleta e do tratamento de esgoto e a obras de desassoreamento. Mesmo assim, o rio ainda recebe esgoto doméstico sem tratamento, que reduz o oxigênio disponível para a vida aquática."
],
"entenda": [
"Matéria orgânica na água vem principalmente de esgoto. Ao se decompor, consome o oxigênio de que os peixes precisam.",
"O Índice de Qualidade da Água (IQA) combina nove variáveis, como oxigênio dissolvido, turbidez, nitrogênio e fósforo. Quanto maior, melhor.",
"O Médio Tietê é o trecho entre a Grande São Paulo e os reservatórios do interior, como Barra Bonita."
],
"numeros": [
[
"154 t/dia",
"de matéria orgânica em 2026"
],
[
"−26,7%",
"em um ano"
],
[
"19 de 19",
"pontos do Médio Tietê com queda"
],
[
"11",
"pontos com água boa em 2026"
]
],
"importa": "O Tietê atravessa o estado até o Rio Paraná e abastece reservatórios, irrigação, turismo e pesca no interior. Cada tonelada de esgoto a menos na saída da capital melhora a água que chega às cidades rio abaixo.",
"fonte": {
"veiculo": "Semil / Cetesb (Governo de SP)",
"autor": "Secretaria de Meio Ambiente, Infraestrutura e Logística",
"titulo": "Rio Tietê: carga de poluição/dia na Região Metropolitana de SP cai 29,4% em dois anos, aponta Cetesb",
"data": "2026-09-17",
"link": "https://semil.sp.gov.br/2026/09/rio-tiete-carga-de-poluicao-dia-na-regiao-metropolitana-de-sp-cai-294-em-dois-anos-aponta-cetesb/"
},
"dados": "Cetesb, monitoramento da qualidade das águas do Rio Tietê"
},
{
"slug": "mapbiomas-desmatamento-no-brasil-fica-abaixo-de-1-milhao-de-hectares",
"ed": "biomas",
"regiao": "brasil",
"data": "2026-05-26",
"titulo": "Desmatamento no Brasil fica abaixo de 1 milhão de hectares em 2025",
"linha": "Relatório anual do MapBiomas mostra queda de 20,6% em todos os biomas. Cerrado concentra mais da metade da área perdida.",
"num": "984.794 ha",
"numTxt": "de vegetação nativa desmatados no Brasil em 2025",
"corpo": [
"O Brasil perdeu 984.794 hectares de vegetação nativa em 2025, segundo o Relatório Anual do Desmatamento (RAD) do MapBiomas. É a primeira vez desde o início do relatório, em 2019, que a área fica abaixo de 1 milhão de hectares, e a queda em relação a 2024 foi de 20,6%. O número de alertas validados caiu 24,2%, para 46.170.",
"Todos os seis biomas tiveram redução. O Pantanal teve a maior queda proporcional (48,4%), seguido do Pampa (33,8%), da Caatinga (25,9%), da Amazônia (23,5%), do Cerrado (16,9%) e da Mata Atlântica (4,7%).",
[
"h",
"O Cerrado continua no centro do problema"
],
"Mesmo com a redução, o Cerrado respondeu por 540.614 hectares, mais da metade de toda a área desmatada no país. Somados, Cerrado e Amazônia passam de 84% do total. Em média, o Brasil perdeu 2.698 hectares de vegetação por dia em 2025; só no Cerrado, foram 1.482 hectares diários.",
"Os estados que mais desmataram foram Maranhão (154.294 ha), Piauí (150.001 ha), Bahia (110.616 ha), Tocantins (101.233 ha) e Mato Grosso (100.511 ha). Os quatro estados do Matopiba e Mato Grosso concentraram mais de 63% da área. Entre os municípios, Canto do Buriti, no Piauí, lidera a lista, com 20.877 hectares.",
[
"h",
"Quase todo desmatamento tem indício de irregularidade"
],
"Apenas 4% dos alertas de 2025, que equivalem a 11% da área, não tinham nenhum indício de irregularidade. O relatório também mostra que cresce a resposta do poder público: a parcela da área desmatada que recebeu autorização ou ação de fiscalização passou de 5% em 2019 para 65% em 2025.",
"Em unidades de conservação, o desmatamento caiu 21,4%, para 46.257 hectares. Em terras indígenas, recuou 22%, para 12.593 hectares."
],
"entenda": [
"O MapBiomas é uma rede de universidades, ONGs e empresas de tecnologia que mapeia o uso da terra no Brasil com imagens de satélite.",
"Cada alerta de desmatamento é conferido com imagens de alta resolução antes de entrar no relatório.",
"O RAD cobre todos os biomas e todo tipo de vegetação nativa, inclusive formações que não são floresta."
],
"numeros": [
[
"−20,6%",
"área desmatada em relação a 2024"
],
[
"2.698 ha",
"desmatados por dia"
],
[
"55%",
"dos municípios com ao menos um alerta"
],
[
"4%",
"dos alertas sem indício de irregularidade"
]
],
"importa": "O relatório mostra que a pressão migrou para o Cerrado e a Caatinga, biomas que abastecem nascentes de grandes rios, inclusive do São Francisco e do Paraná. Proteger essas áreas é proteger a água.",
"fonte": {
"veiculo": "MapBiomas Alerta",
"autor": "",
"titulo": "RAD 2025: Relatório Anual do Desmatamento no Brasil (destaques)",
"data": "2026-05-26",
"link": "https://alerta.mapbiomas.org/wp-content/uploads/sites/17/2026/05/Factsheet-RAD-26052026-1.pdf"
},
"dados": "MapBiomas Alerta, RAD 2025"
}
];
var PN_BIOMAS = {"atualizado": "4 de dezembro de 2026", "anos": [2019, 2020, 2021, 2022, 2023, 2024, 2025], "total": [1220095, 1639444, 1873709, 2115078, 1839012, 1240933, 984794], "lista": [{"k": "amazonia", "nome": "Amazônia", "territorio": 49.5, "serie": [772714, 882939, 1112225, 1246786, 454251, 378254, 289478], "var": -23.5, "txt": "Maior floresta tropical do mundo, regula as chuvas de boa parte do país pelos chamados rios voadores. Em 2026, o Prodes registrou a menor taxa de desmatamento da história (3.335 km²), mas novembro teve o pior índice de queimadas em 22 anos."}, {"k": "cerrado", "nome": "Cerrado", "territorio": 23.3, "serie": [400412, 636007, 583886, 662031, 1107275, 650370, 540614], "var": -16.9, "txt": "Savana mais biodiversa do planeta e berço das nascentes de grandes bacias, como São Francisco, Paraná e Tocantins. É hoje o bioma mais desmatado do Brasil, com mais da metade da área perdida em 2025, concentrada no Matopiba."}, {"k": "caatinga", "nome": "Caatinga", "territorio": 10.1, "serie": [13632, 66623, 114953, 140100, 204469, 174119, 128947], "var": -25.9, "txt": "Único bioma exclusivamente brasileiro, adaptado ao semiárido. O desmatamento cresceu quase dez vezes entre 2019 e 2023 e começou a cair, mas continua alto, e é concentrado em Piauí, Bahia e Maranhão."}, {"k": "mata", "nome": "Mata Atlântica", "territorio": 13.0, "serie": [10916, 24030, 30055, 30331, 13261, 13553, 12912], "var": -4.7, "txt": "Bioma onde vive a maior parte da população brasileira, incluindo o oeste paulista. Restam fragmentos da cobertura original, e cada hectare perdido pesa na água e no clima das cidades."}, {"k": "pantanal", "nome": "Pantanal", "territorio": 1.8, "serie": [21795, 28580, 30162, 32722, 58235, 23756, 12260], "var": -48.4, "txt": "Maior planície alagável do mundo e refúgio de onças-pintadas, ariranhas e aves aquáticas. Teve a maior queda proporcional do desmatamento em 2025 (48,4%)."}, {"k": "pampa", "nome": "Pampa", "territorio": 2.3, "serie": [626, 1265, 2427, 3108, 1521, 880, 583], "var": -33.8, "txt": "Campos do sul do Rio Grande do Sul. É o bioma com menor área desmatada em números absolutos, mas os campos nativos sofrem com a conversão em lavouras."}], "estados": [["Maranhão", 154294], ["Piauí", 150001], ["Bahia", 110616], ["Tocantins", 101233], ["Mato Grosso", 100511], ["Pará", 93237], ["Amazonas", 67986]], "prodes": {"amz": [3335, -41.8, 5731], "cer": [5516.69, -23.8, 7235.27]}};
try{(function () {
  var MES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dl(s) { var p = s.split("-"); return +p[2] + " de " + MES[+p[1] - 1] + " de " + p[0]; }
  function ds(s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function nf(n) { return Math.round(n).toLocaleString("pt-BR"); }
  var A = PN_ARTIGOS.slice().sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : (a.destaque || 99) - (b.destaque || 99); });
  var BY = {}; A.forEach(function (a) { BY[a.slug] = a; });
  function ed(a) { return PN_EDITORIAS[a.ed] || { nome: "", cor: "#17603f" }; }
  function words(a) { var n = 0; a.corpo.forEach(function (b) { n += (typeof b === "string" ? b : b[1]).split(/\s+/).length; }); return n; }
  function mins(a) { return Math.max(2, Math.round(words(a) / 200)); }
  function link(a) { return "noticias/" + a.slug + ".html"; }
  function ph(a) { return PN_FOTOS[a.slug]; }
  function card(a, lead) {
    var E = ed(a), F = ph(a);
    var cover = F ? '<figure class="pn-ph"><img src="' + F.src + '" alt="' + e(F.leg) + '" loading="lazy"><span class="pn-tag">' + e(E.nome) + '</span></figure>' :
      '<div class="pn-cover"><div class="top"><span>' + e(E.nome) + '</span><time datetime="' + a.data + '">' + ds(a.data) + '</time></div>' + (a.num ? '<p class="num"><b>' + e(a.num) + '</b>' + e(a.numTxt) + '</p>' : '<span></span>') + '</div>';
    return '<a class="pn-card' + (lead ? " lead" : "") + (F ? " has-ph" : "") + '" href="' + link(a) + '" style="--c:' + E.cor + '">' + cover +
      '<div class="pn-card-b"><span class="pn-kick">' + e(E.nome) + ' · ' + RG(a) + '</span><h3>' + e(a.titulo) + '</h3><p>' + e(a.linha) + '</p>' +
      '<span class="m">' + ds(a.data) + ' · ' + e(a.fonte.veiculo) + ' · ' + mins(a) + ' min</span></div></a>';
  }
  function RG(a) { return a.regiao === "brasil" ? "Brasil" : a.regiao === "interior" ? "Interior de SP" : "Mundo"; }
  function li(a) { var E = ed(a), F = ph(a); return '<a class="pn-li' + (F ? ' has-th' : '') + '" href="' + link(a) + '" style="--c:' + E.cor + '">' + (F ? '<img class="pn-th" src="' + F.src + '" alt="" loading="lazy">' : '') + '<span class="k">' + e(E.nome) + ' · ' + RG(a) + '</span><h3>' + e(a.titulo) + '</h3><span class="m">' + dl(a.data) + ' · ' + e(a.fonte.veiculo) + '</span></a>'; }

  /* ----- home do site ----- */
  var chips = Object.keys(PN_EDITORIAS).map(function (k) { return '<a href="#/noticias/' + k + '" style="--c:' + PN_EDITORIAS[k].cor + '">' + e(PN_EDITORIAS[k].nome) + '</a>'; }).join("") + '<a href="#/biomas" style="--c:#0c3527">Painel dos biomas</a>';
  (document.getElementById("pn-home-chips")||{}).innerHTML = chips;
  /* Vitrine da home: manchete = matéria mais recente com foto; depois duas com foto e a coluna "Últimas". */
  var comFoto = A.filter(function (a) { return ph(a); });
  /* Destaques do portal: sempre as 5 matérias mais recentes com foto (a manchete acompanha as notícias novas). */
  var tops = comFoto.slice(0, 3), rank = comFoto.slice(3, 8);
  var man = comFoto[0] || A[0], sub = comFoto.filter(function (a) { return a !== man; }).slice(0, 2);
  var ult = A.filter(function (a) { return a !== man && sub.indexOf(a) < 0; }).slice(0, 5);
  function sm(a) { var E = ed(a), F = ph(a); return '<a class="pnh-sm" href="' + link(a) + '" style="--c:' + E.cor + '">' + (F ? '<figure class="pn-ph"><img src="' + F.src + '" alt="' + e(F.leg) + '" loading="lazy"></figure>' : '') + '<span class="pn-kick">' + e(E.nome) + ' · ' + RG(a) + '</span><h3>' + e(a.titulo) + '</h3><span class="m">' + ds(a.data) + ' · ' + e(a.fonte.veiculo) + '</span></a>'; }
  function lt(a) { var E = ed(a); return '<li><a href="' + link(a) + '" style="--c:' + E.cor + '"><time datetime="' + a.data + '">' + ds(a.data) + '</time><span class="k">' + e(E.nome) + '</span><b>' + e(a.titulo) + '</b></a></li>'; }
  var hg = document.getElementById("pn-home-grid");
  if (hg) {
    hg.innerHTML = '<div class="pnh-man">' + card(man, true) + '</div><div class="pnh-sub">' + sub.map(sm).join("") + '</div>' +
      '<aside class="pnh-ult"><h3>Últimas</h3><ol>' + ult.map(lt).join("") + '</ol><a class="pnh-all" href="#/noticias">Todas as notícias →</a></aside>';
    var up = document.getElementById("pnh-upd"); if (up && A[0]) up.textContent = "Atualizado em " + dl(A[0].data) + ".";
    var IN = A.filter(function (a) { return a.regiao === "interior" && a !== man && sub.indexOf(a) < 0; }).slice(0, 3);
    var hi = document.getElementById("pnh-int");
    if (hi && IN.length) hi.innerHTML = '<div class="pnh-int-h"><h3>Interior de SP</h3><a href="#/regiao/interior">Ver todas →</a></div><div class="pnh-int-g">' + IN.map(sm).join("") + '</div>';
  }
  /* Faixa "Últimas" logo abaixo do menu, em todas as páginas */
  try {
    var hdr = document.querySelector("header.site");
    if (hdr && !document.getElementById("pn-bar") && A.length) {
      var L5 = A.slice(0, 5), bi = 0;
      var bar = document.createElement("div"); bar.className = "pn-bar"; bar.id = "pn-bar";
      bar.innerHTML = '<div class="wrap"><a class="pn-bar-k" href="#/noticias">ANAP Notícias</a><span class="pn-bar-l" aria-live="off"></span><a class="pn-bar-all" href="#/noticias">Últimas →</a></div>';
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
      var slot = bar.querySelector(".pn-bar-l"), hold = false;
      var showB = function () { var a = L5[bi]; slot.innerHTML = '<a href="' + link(a) + '"><time datetime="' + a.data + '">' + ds(a.data) + '</time> ' + e(a.titulo) + '</a>'; };
      showB();
      bar.addEventListener("mouseenter", function () { hold = true; }); bar.addEventListener("mouseleave", function () { hold = false; });
      bar.addEventListener("focusin", function () { hold = true; }); bar.addEventListener("focusout", function () { hold = false; });
      if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) setInterval(function () { if (hold || document.hidden) return; bi = (bi + 1) % L5.length; slot.classList.remove("in"); void slot.offsetWidth; showB(); slot.classList.add("in"); }, 6000);
    }
  } catch (x) {}
  /* Bloco de notícias no fim das páginas internas */
  try {
    var pgEl = document.querySelector('.page[data-page]:not([data-page="home"])');
    if (pgEl && !window.PN_STATIC && A.length) {
      var sec = document.createElement("section"); sec.className = "pn-more"; sec.setAttribute("aria-label", "ANAP Notícias");
      sec.innerHTML = '<div class="wrap"><div class="pnh-int-h"><h3><a href="#/noticias">ANAP <em>Notícias</em></a></h3><a href="#/noticias">Todas as notícias →</a></div><div class="pnh-int-g">' + comFoto.slice(0, 3).map(sm).join("") + '</div></div>';
      pgEl.appendChild(sec);
    }
  } catch (x) {}

  /* ----- portal ----- */
  var main = document.getElementById("inicio"), portal = document.getElementById("portal"), view = document.getElementById("pn-view");
  var navIn = portal.querySelector(".pn-nav-in");
  var navW = navIn; navIn = document.createElement("div"); navIn.className = "pn-nav-sc"; navW.appendChild(navIn); navW.classList.add("has-bio");
  var NAV = [["", "Destaques"]].concat(Object.keys(PN_EDITORIAS).map(function (k) { return [k, PN_EDITORIAS[k].nome]; }));
  navIn.innerHTML = NAV.map(function (n) { return '<a href="#/noticias' + (n[0] ? "/" + n[0] : "") + '" data-r="noticias' + (n[0] ? "/" + n[0] : "") + '"' + (n[0] ? ' style="--c:' + PN_EDITORIAS[n[0]].cor + '"' : "") + '>' + e(n[1]) + '</a>'; }).join("") +
    '<span class="sep" aria-hidden="true"></span><a href="#/regiao/interior" data-r="regiao/interior">Interior de SP</a><a href="#/regiao/brasil" data-r="regiao/brasil">Brasil</a><a href="#/regiao/mundo" data-r="regiao/mundo">Mundo</a>';
  (function () { var nb = document.createElement("a"); nb.href = "#/biomas"; nb.className = "pn-nav-bio"; nb.dataset.r = "biomas"; nb.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="8" width="3" height="7" rx="1" fill="#1e7b45"/><rect x="5" y="4" width="3" height="11" rx="1" fill="#a0620f"/><rect x="9" y="6" width="3" height="9" rx="1" fill="#b4472b"/><rect x="13" y="2" width="2.5" height="13" rx="1" fill="#2a63b8"/></svg><span class="lg">Painel dos biomas</span><span class="sh">Biomas</span>'; navW.appendChild(nb); })();

  function side() {
    var nums = A.filter(function (a) { return a.num; }).slice(0, 4);
    return '<aside class="pn-side"><div><h2>Destaques da redação</h2><ol class="pn-rank">' + rank.map(function (a) { return '<li><a href="' + link(a) + '">' + e(a.titulo) + '</a></li>'; }).join("") + '</ol></div>' +
      '<div class="pn-nums">' + nums.map(function (a) { return '<a href="' + link(a) + '" style="--c:' + ed(a).cor + '"><b>' + e(a.num) + '</b>' + e(a.numTxt) + '</a>'; }).join("") + '</div>' +
      '<p class="pn-method"><b>Como fazemos.</b> As matérias são escritas pela equipe da ANAP com base em veículos jornalísticos, instituições científicas e órgãos oficiais. Cada texto informa a fonte primária, com data e link para o original. Os direitos das matérias e imagens originais pertencem aos veículos citados.</p></aside>';
  }
  function vHome() {
    var lead = tops[0], second = tops.slice(1, 3), resto = A.filter(function (a) { return a !== lead && second.indexOf(a) < 0; }), lst = resto.slice(0, 3);
    var h = '<h1 class="sr-only">ANAP Notícias</h1><div class="pn-top"><div class="col">' + card(lead, true) + '<div class="pn-list pn-mais"><h2>Mais notícias</h2>' + lst.map(li).join("") + '</div></div><div class="col">' + second.map(function (a) { return card(a); }).join("") + '</div>' + side() + '</div>';
    h += '<section class="pn-sec"><div class="pn-sec-h"><h2>Últimas notícias</h2></div><div class="pn-grid">' + resto.slice(3, 9).map(function (a) { return card(a); }).join("") + '</div></section>';
    h += '<a class="pn-strip" href="#/biomas"><span class="pn-strip-t"><b>Painel dos biomas</b>Números, gráficos e a situação de cada bioma brasileiro</span><span class="pn-strip-n"><b>3.335 km²</b>desmatados na Amazônia (Prodes 2026)</span><span class="pn-strip-n"><b>5.517 km²</b>desmatados no Cerrado</span><span class="pn-strip-n"><b>−48,4%</b>no Pantanal em 2025</span><span class="pn-strip-go" aria-hidden="true">→</span></a>';
    var IN = A.filter(function (a) { return a.regiao === "interior"; });
    if (IN.length) h += '<section class="pn-sec pn-int" style="--c:#17603f"><div class="pn-sec-h"><h2>Interior de SP</h2><a href="#/regiao/interior">Ver todas (' + IN.length + ') →</a></div><div class="pn-grid">' + IN.slice(0, 3).map(function (a) { return card(a); }).join("") + '</div></section>';
    Object.keys(PN_EDITORIAS).forEach(function (k) {
      var L = A.filter(function (a) { return a.ed === k; }); if (!L.length) return;
      var E = PN_EDITORIAS[k];
      h += '<section class="pn-sec" style="--c:' + E.cor + '"><div class="pn-sec-h"><h2>' + e(E.nome) + '</h2><a href="#/noticias/' + k + '">Ver todas (' + L.length + ') →</a></div><div class="pn-grid">' + L.slice(0, 3).map(function (a) { return card(a); }).join("") + '</div></section>';
    });
    return h;
  }
  function vList(title, eyebrow, desc, list, cor) {
    return '<header class="pn-edhead" style="--c:' + (cor || "var(--green)") + '"><span class="eyebrow">' + e(eyebrow) + '</span><h1>' + e(title) + '</h1>' + (desc ? '<p>' + e(desc) + '</p>' : '') + '</header>' +
      (list.length ? '<div class="pn-grid">' + list.map(function (a, i) { return card(a); }).join("") + '</div>' : '<p class="pn-empty">Nenhuma matéria encontrada.</p>');
  }
  function vArt(a) {
    var E = ed(a), i = A.indexOf(a), prev = A[i + 1], next = A[i - 1];
    var body = a.corpo.map(function (b) {
      if (typeof b === "string") return "<p>" + e(b) + "</p>";
      if (b[0] === "h") return "<h2>" + e(b[1]) + "</h2>";
      if (b[0] === "q") return "<blockquote><p>" + e(b[1]) + "</p><cite>" + e(b[2]) + "</cite></blockquote>";
      return "";
    }).join("");
    var url = new URL("noticias/" + a.slug + ".html", document.baseURI).href;
    var rel = A.filter(function (x) { return x !== a && x.ed === a.ed; }).concat(A.filter(function (x) { return x !== a && x.ed !== a.ed && x.regiao === a.regiao; })).slice(0, 3);
    var f = a.fonte;
    var h = '<p class="pn-crumb"><a href="#/noticias">ANAP Notícias</a> › <a href="#/noticias/' + a.ed + '">' + e(E.nome) + '</a></p>' +
      '<div class="pn-art" style="--c:' + E.cor + '"><article><header class="pn-art-h"><a class="k" href="#/noticias/' + a.ed + '">' + e(E.nome) + ' · ' + RG(a) + '</a><h1>' + e(a.titulo) + '</h1><p class="linha">' + e(a.linha) + '</p>' +
      '<div class="pn-by"><span>Por <b>Redação ANAP</b>, com informações de <b>' + e(f.veiculo) + '</b></span><span>' + dl(a.data) + '</span><span>' + mins(a) + ' min de leitura</span>' +
      '<span class="pn-share"><button type="button" data-copy="' + e(url) + '">Copiar link</button><a href="https://wa.me/?text=' + encodeURIComponent(a.titulo + " " + url) + '" target="_blank" rel="noopener">WhatsApp</a></span></div></header>' +
      (ph(a) ? '<figure class="pn-art-ph"><img src="' + ph(a).src + '" alt="' + e(ph(a).leg) + '"><figcaption>' + e(ph(a).leg) + ' <span>Foto: ' + e(ph(a).cred) + '</span></figcaption></figure>' : '') + (a.num ? '<div class="pn-art-num" style="--c:' + E.cor + '"><b>' + e(a.num) + '</b><span>' + e(a.numTxt) + '</span></div>' : '<div style="height:1.5rem"></div>') +
      '<div class="pn-body">' + body + '</div>' +
      (a.importa ? '<section class="pn-box imp"><h2>Por que isso importa</h2><p>' + e(a.importa) + '</p></section>' : '') +
      '<section class="pn-src"><h2>Fonte primária</h2><p class="tt">' + e(f.titulo) + '</p><p><b>' + e(f.veiculo) + '</b>' + (f.autor ? ' · ' + e(f.autor) : '') + ' · ' + dl(f.data) + '</p>' + (a.dados ? '<p>Dados: ' + e(a.dados) + '</p>' : '') +
      ((a.outras || []).length ? '<p>Também consultado: ' + a.outras.map(function (o) { return '<a href="' + e(o.link) + '" target="_blank" rel="noopener">' + e(o.veiculo) + '</a>'; }).join(", ") + '</p>' : '') +
      '<a class="btn ghost" href="' + e(f.link) + '" target="_blank" rel="noopener">Ler a matéria original ↗</a></section>' +
      '<p class="pn-note">Texto da Redação ANAP, escrito a partir da fonte primária indicada acima. Os direitos da matéria e das imagens originais pertencem ao veículo citado.</p>' +
      '<nav class="pn-pn" aria-label="Outras matérias">' + (prev ? '<a href="' + link(prev) + '"><span>← Anterior</span>' + e(prev.titulo) + '</a>' : '<span></span>') + (next ? '<a class="nx" href="' + link(next) + '"><span>Próxima →</span>' + e(next.titulo) + '</a>' : '') + '</nav></article>' +
      '<aside class="pn-aside">' +
      ((a.numeros || []).length ? '<div class="pn-side"><h2>Em números</h2><div class="pn-fig">' + a.numeros.map(function (n) { return '<div><b>' + e(n[0]) + '</b>' + e(n[1]) + '</div>'; }).join("") + '</div></div>' : '') +
      ((a.entenda || []).length ? '<section class="pn-box" style="margin:0"><h2>Entenda</h2><ul>' + a.entenda.map(function (x) { return '<li>' + e(x) + '</li>'; }).join("") + '</ul></section>' : '') +
      (a.ed === "biomas" ? '<a class="pn-strip" href="#/biomas" style="margin:0;grid-template-columns:1fr auto"><span class="pn-strip-t"><b>Painel dos biomas</b>Veja os números de cada bioma</span><span class="pn-strip-go" aria-hidden="true" style="display:block">→</span></a>' : '') +
      '</aside></div>' +
      '<section class="pn-sec"><div class="pn-sec-h"><h2>Leia também</h2></div><div class="pn-grid">' + rel.map(function (x) { return card(x); }).join("") + '</div></section>';
    return h;
  }

  /* ----- painel dos biomas ----- */
  var B = PN_BIOMAS;
  var BC = { amazonia: "#1e7b45", cerrado: "#a0620f", caatinga: "#b4472b", mata: "#0f7c7a", pantanal: "#2a63b8", pampa: "#627f17" };
  B.lista.forEach(function (b) { b.cor = b.cor || BC[b.k] || "#1d5a42"; });
  var bioSel = 0, yrSel = B.anos.length - 1, brOff = {};
  function cols(vals, labels, opt) {
    opt = opt || {}; var W = window.innerWidth < 600 ? 360 : 640, H = (opt.h || 260) * (W < 640 ? 0.8 : 1), pl = 8, pb = 26, pt = 26, max = Math.max.apply(null, vals) * 1.08, n = vals.length, gap = 2, bw = (W - pl * 2) / n;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e(opt.label || "") + '">';
    [0.5, 1].forEach(function (g) { var y = pt + (H - pt - pb) * (1 - g / 1.08); s += '<line class="grid" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; });
    var hi = vals.indexOf(Math.max.apply(null, vals));
    vals.forEach(function (v, i) {
      var h = (H - pt - pb) * v / max, x = pl + i * bw + gap, y = H - pb - h, w = Math.max(4, bw - gap * 2 - (opt.thin ? bw * 0.3 : bw * 0.18)); x += (bw - gap * 2 - w) / 2;
      var r = Math.min(4, w / 2);
      s += '<path class="bar' + (opt.sel != null && opt.sel !== i ? " dim" : "") + (opt.sel === i ? " on" : "") + '" style="animation-delay:' + (i * 45) + 'ms"' + (opt.yr ? ' data-yr="' + i + '" role="button" aria-label="' + e(labels[i] + ": " + nf(v) + " ha") + '"' : '') + ' tabindex="0" data-tip="<b>' + e(opt.fmt ? opt.fmt(v) : nf(v) + " ha") + '</b>' + e(labels[i]) + '" d="M' + x + ',' + (H - pb) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (H - pb) + 'Z"/>';
      s += '<text x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + e(labels[i]) + '</text>';
      if (i === 0 || i === n - 1 || i === hi || opt.sel === i) s += '<text class="v" x="' + (x + w / 2) + '" y="' + (y - 7) + '" text-anchor="middle">' + e(opt.short ? opt.short(v) : nf(v)) + '</text>';
    });
    return s + '<line class="grid" x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '"/></svg>';
  }
  function kha(v) { return v >= 1e6 ? (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " mi" : v >= 1e3 ? Math.round(v / 1e3).toLocaleString("pt-BR") + " mil" : nf(v); }
  function hbars(rows, fmt) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    return '<div class="bm-hbars">' + rows.map(function (r) {
      var w = r[1] / max * 100; var inside = w > 55;
      return '<div class="bm-hb"' + (r[3] ? ' style="--bc:' + r[3] + '"' : '') + (r[4] != null ? ' data-bio="' + r[4] + '" data-go="1" role="button"' : '') + ' tabindex="0" data-tip="<b>' + e(nf(r[1])) + ' ha</b>' + e(r[0]) + (r[2] != null ? " · " + e(fp(r[2])) + " vs 2024" : "") + (r[4] != null ? "<br>Clique para explorar" : "") + '"><span>' + e(r[0]) + '</span><span class="tr"><span class="fl" style="width:' + w + '%;animation-delay:' + (rows.indexOf(r) * 60) + 'ms"></span><span class="lb" style="' + (inside ? "left:.6rem;color:#fff" : "left:calc(" + w + "% + .5rem)") + '">' + e(nf(r[1])) + (r[2] != null ? '<i' + (inside ? ' style="color:rgb(255 255 255/.85)"' : '') + '>' + e(fp(r[2])) + '</i>' : '') + '</span></span></div>';
    }).join("") + '</div>';
  }
  function stack() {
    var W = window.innerWidth < 600 ? 360 : 640, H = 260 * (W < 640 ? 0.8 : 1), pl = 8, pb = 26, pt = 26, n = B.anos.length, bw = (W - pl * 2) / n;
    var on = B.lista.filter(function (b) { return !brOff[b.k]; });
    var tots = B.anos.map(function (y, k) { return on.reduce(function (t, b) { return t + b.serie[k]; }, 0); });
    var max = Math.max.apply(null, tots.concat([1])) * 1.08, hi = tots.indexOf(Math.max.apply(null, tots));
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Desmatamento total no Brasil de 2019 a 2025, por bioma">';
    [0.5, 1].forEach(function (g) { var y = pt + (H - pt - pb) * (1 - g / 1.08); s += '<line class="grid" x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '"/>'; });
    B.anos.forEach(function (yr, k) {
      var w = bw * 0.7, x = pl + k * bw + (bw - w) / 2, y0 = H - pb;
      s += '<g class="stk" style="animation-delay:' + (k * 45) + 'ms">';
      on.forEach(function (b) { var h = (H - pt - pb) * b.serie[k] / max; if (h <= 0) return; s += '<rect class="seg" tabindex="0" x="' + x + '" y="' + (y0 - h) + '" width="' + w + '" height="' + Math.max(h, 0.5) + '" fill="' + b.cor + '" data-bio="' + B.lista.indexOf(b) + '" data-go="1" data-tip="<b>' + e(nf(b.serie[k])) + ' ha</b>' + e(b.nome) + ' em ' + yr + ' · ' + e(Math.round(b.serie[k] / tots[k] * 100)) + '% do total<br>Clique para explorar"/>'; y0 -= h; });
      s += '</g><text x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + yr + '</text>';
      if (k === 0 || k === n - 1 || k === hi) s += '<text class="v" x="' + (x + w / 2) + '" y="' + (y0 - 7) + '" text-anchor="middle">' + e(kha(tots[k])) + '</text>';
    });
    s += '<line class="grid" x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '"/></svg>';
    var lg = '<div class="bm-legend" aria-label="Mostrar ou esconder biomas">' + B.lista.map(function (b) { return '<button type="button" data-tg="' + b.k + '" aria-pressed="' + !brOff[b.k] + '" style="--bc:' + b.cor + '"><i></i>' + e(b.nome) + '</button>'; }).join("") + '</div>';
    return lg + s + '<p class="pn-note" style="margin:.4rem 0 0">Toque nos nomes acima para mostrar ou esconder cada bioma.</p>';
  }
  function fp(v) { return (v > 0 ? "+" : "−") + Math.abs(v).toLocaleString("pt-BR") + "%"; }
  function table(head, rows) { return '<details class="bm-table"><summary>Ver dados em tabela</summary><table><thead><tr>' + head.map(function (h) { return "<th>" + e(h) + "</th>"; }).join("") + '</tr></thead><tbody>' + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + e(c) + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></details>'; }
  function bioPanel(i) {
    var b = B.lista[i], tot = b.serie.reduce(function (t, v) { return t + v; }, 0), k = yrSel, yr = B.anos[k], v = b.serie[k];
    var dv = k > 0 && b.serie[k - 1] ? (v / b.serie[k - 1] - 1) * 100 : null, pico = b.serie.indexOf(Math.max.apply(null, b.serie));
    var pct = v / B.total[k] * 100;
    var share = '<div class="bm-share"><div class="lbl">Participação de cada bioma no território brasileiro (IBGE). Clique para trocar.</div><div class="row">' + B.lista.slice().sort(function (x, y) { return y.territorio - x.territorio; }).map(function (x) { var j = B.lista.indexOf(x); return '<span role="button" tabindex="0" data-bio="' + j + '" class="' + (j === i ? "on" : "") + '" style="flex:' + x.territorio + ';--bc:' + x.cor + '" data-tip="<b>' + e(x.nome) + '</b>' + e(x.territorio.toLocaleString("pt-BR")) + '% do território">' + (x.territorio > 9 ? e(x.nome) + " " + x.territorio.toLocaleString("pt-BR") + "%" : "") + '</span>'; }).join("") + '</div></div>';
    return '<div class="bm-bio"><div><span class="bm-tag">Bioma ' + (i + 1) + ' de ' + B.lista.length + '</span><h3>' + e(b.nome) + '</h3><p>' + e(b.txt) + '</p><div class="bm-facts">' +
      '<div><b>' + nf(v) + ' ha</b>desmatados em ' + yr + '</div>' +
      '<div><b' + (dv != null ? ' class="' + (dv > 0 ? "up" : "down") + '"' : '') + '>' + (dv != null ? (dv > 0 ? "▲ " : "▼ ") + fp(Math.round(dv * 10) / 10) : "—") + '</b>' + (dv != null ? "em relação a " + B.anos[k - 1] : "início da série") + '</div>' +
      '<div><b>' + pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + '%</b>do desmatamento do Brasil em ' + yr + '</div>' +
      '<div><b>' + b.territorio.toLocaleString("pt-BR") + '%</b>do território nacional</div></div>' +
      '<div class="bm-meter" aria-hidden="true"><span style="width:' + Math.max(1, pct) + '%"></span></div>' +
      '<p class="bm-mini">De 2019 a 2025: <b>' + nf(tot) + ' ha</b> desmatados. Pico em <b>' + B.anos[pico] + '</b>.</p></div>' +
      '<div class="bm-cols"><p class="sub" style="margin:0 0 .5rem">Área desmatada por ano no bioma (hectares). <b>Toque numa barra</b> para ver o ano.</p>' + cols(b.serie, B.anos.map(String), { label: "Desmatamento anual no bioma " + b.nome + ", 2019 a 2025", short: kha, h: 230, sel: k, yr: true }) +
      '<div class="bm-years" role="group" aria-label="Escolher ano">' + B.anos.map(function (y, j) { return '<button type="button" data-yr="' + j + '" aria-pressed="' + (j === k) + '">' + y + '</button>'; }).join("") + '</div><figure class="bm-ill"><img src="img/biomas/' + b.k + '.w800.jpg" srcset="img/biomas/' + b.k + '.w800.jpg 800w, img/biomas/' + b.k + '.jpg 1600w" sizes="(max-width:900px) 100vw, 560px" width="1600" height="900" alt="Foto: paisagem do bioma ' + e(b.nome) + '"><figcaption>Foto: banco de imagens do Canva</figcaption></figure></div></div>' + share +
      table(["Ano", "Área desmatada (ha)"], B.anos.map(function (y, j) { return [String(y), nf(b.serie[j])]; }));
  }
  function vBiomas() {
    var h = '<p class="pn-crumb"><a href="#/noticias">ANAP Notícias</a> › Painel dos biomas</p><header class="pn-edhead" style="--c:#0c3527"><span class="eyebrow">Dados ambientais</span><h1>Painel dos biomas brasileiros</h1><p>Como está o desmatamento na Amazônia, no Cerrado, na Caatinga, na Mata Atlântica, no Pantanal e no Pampa, segundo o MapBiomas e o INPE. Passe o mouse ou toque nos gráficos para ver os valores.</p></header>';
    h += '<div class="bm-kpis"><div class="bm-kpi" style="--bc:#1d5a42"><b>984.794 ha</b><span>de vegetação nativa desmatados no Brasil em 2025 · <i>−20,6%</i></span><small>MapBiomas, RAD 2025</small></div><div class="bm-kpi" style="--bc:#b4472b"><b>2.698 ha</b><span>perdidos por dia em 2025, o equivalente a 112 ha por hora</span><small>MapBiomas, RAD 2025</small></div><div class="bm-kpi" style="--bc:' + BC.amazonia + '"><b>3.335 km²</b><span>desmatados na Amazônia Legal (ago./2025 a jul./2026) · <i>−41,8%</i></span><small>INPE, Prodes 2026</small></div><div class="bm-kpi" style="--bc:' + BC.cerrado + '"><b>5.517 km²</b><span>desmatados no Cerrado no mesmo período · <i>−23,8%</i></span><small>INPE, Prodes 2026</small></div></div>';
    h += '<section class="bm-card bm-explore" id="bm-explore"><h2>Explore cada bioma</h2><p class="sub">Escolha um bioma para ver a evolução do desmatamento de 2019 a 2025. Use as setas do teclado para passar de um bioma a outro.</p><div class="bm-tabs" role="tablist" aria-label="Biomas">' + B.lista.map(function (b, i) { return '<button type="button" role="tab" data-bio="' + i + '" aria-selected="' + (i === bioSel) + '" tabindex="' + (i === bioSel ? 0 : -1) + '" style="--bc:' + b.cor + '"><i></i>' + e(b.nome) + '</button>'; }).join("") + '</div><div id="bm-bio" style="--bc:' + B.lista[bioSel].cor + '">' + bioPanel(bioSel) + '</div></section>';
    h += '<div class="bm-2"><section class="bm-card bm-cols"><h2>Desmatamento no Brasil</h2><p class="sub">Área total desmatada por ano, somando os biomas (hectares)</p><div id="bm-br">' + stack() + '</div>' +
      table(["Ano", "Área desmatada (ha)"], B.anos.map(function (y, k) { return [String(y), nf(B.total[k])]; })) + '</section>';
    var rows = B.lista.map(function (b, j) { return [b.nome, b.serie[6], b.var, b.cor, j]; }).sort(function (x, y) { return y[1] - x[1]; });
    h += '<section class="bm-card"><h2>Por bioma em 2025</h2><p class="sub">Área desmatada (ha) e variação em relação a 2024. Clique num bioma para explorá-lo.</p>' + hbars(rows) + table(["Bioma", "2025 (ha)", "Variação"], rows.map(function (r) { return [r[0], nf(r[1]), fp(r[2])]; })) + '</section></div>';
    h += '<div class="bm-2" style="margin-top:1.5rem"><section class="bm-card"><h2>Estados que mais desmataram</h2><p class="sub">Área desmatada em 2025 (ha). Os quatro estados do Matopiba e Mato Grosso somam mais de 63% do total.</p>' + hbars(B.estados) + table(["Estado", "2025 (ha)"], B.estados.map(function (r) { return [r[0], nf(r[1])]; })) + '</section>';
    h += '<section class="bm-card"><h2>O que os dados mostram</h2><ul class="pn-box" style="margin:0;border:0;padding:0 0 0 1.1rem;background:none;display:grid;gap:.6rem;line-height:1.55;list-style:disc"><li>Todos os seis biomas tiveram queda no desmatamento em 2025. É a primeira vez, desde 2019, que o total fica abaixo de 1 milhão de hectares.</li><li>O <b>Cerrado</b> concentra mais da metade da área perdida. Cerrado e Amazônia somam mais de 84%.</li><li>Só 4% dos alertas de 2025 (11% da área) não tinham indício de irregularidade.</li><li>O desmatamento em unidades de conservação caiu 21,4% e, em terras indígenas, 22%.</li><li>A parcela da área desmatada que recebeu autorização ou ação de fiscalização subiu de 5% em 2019 para 65% em 2025.</li></ul><p class="pn-note" style="margin-top:1rem">MapBiomas e INPE usam métodos diferentes. O MapBiomas soma todos os tipos de vegetação nativa no ano civil; o Prodes mede o corte raso de agosto a julho.</p></section></div>';
    h += '<section class="pn-sec"><div class="pn-sec-h"><h2>Explore os mapas oficiais</h2></div><div class="bm-links"><a href="https://plataforma.brasil.mapbiomas.org/" target="_blank" rel="noopener"><b>MapBiomas ↗</b><span>Mapa interativo da cobertura e uso da terra no Brasil, de 1985 até hoje.</span></a><a href="https://alerta.mapbiomas.org/" target="_blank" rel="noopener"><b>MapBiomas Alerta ↗</b><span>Cada alerta de desmatamento validado, com imagens de antes e depois.</span></a><a href="https://terrabrasilis.dpi.inpe.br/" target="_blank" rel="noopener"><b>TerraBrasilis (INPE) ↗</b><span>Painéis oficiais do Prodes e do Deter, com mapas por estado e município.</span></a></div>' +
      '<p class="pn-note">Fontes: MapBiomas Alerta, <a href="https://alerta.mapbiomas.org/wp-content/uploads/sites/17/2026/05/Factsheet-RAD-26052026-1.pdf" target="_blank" rel="noopener">Relatório Anual do Desmatamento 2025</a> (maio de 2026); INPE, <a href="https://www.gov.br/inpe/pt-br/assuntos/ultimas-noticias/brasil-alcanca-menores-taxas-de-desmatamento-da-serie-historica-na-amazonia-e-no-cerrado" target="_blank" rel="noopener">Prodes 2026</a> (outubro de 2026); IBGE, áreas dos biomas. Painel atualizado em ' + e(B.atualizado) + '.</p></section>';
    h += '<section class="pn-sec"><div class="pn-sec-h" style="--c:#17603f"><h2>Notícias sobre os biomas</h2><a href="#/noticias/biomas">Ver todas →</a></div><div class="pn-grid">' + A.filter(function (a) { return a.ed === "biomas"; }).slice(0, 3).map(function (a) { return card(a); }).join("") + '</div></section>';
    return h;
  }

  /* ----- destaque do painel na home ----- */
  (function () {
    var g = document.getElementById("bmh-grid"); if (!g) return;
    g.innerHTML = B.lista.map(function (b) {
      var mx = Math.max.apply(null, b.serie), pts = b.serie.map(function (v, k) { return (k * 100 / (b.serie.length - 1)).toFixed(1) + "," + (34 - v / mx * 30).toFixed(1); }).join(" ");
      return '<a class="bmh-c" href="#/biomas/' + b.k + '" style="--bc:' + b.cor + '"><img class="bmh-ill" src="img/biomas/' + b.k + '.w800.jpg" width="800" height="450" alt="" loading="lazy"><span class="bmh-n">' + e(b.nome) + '</span><b>' + nf(b.serie[b.serie.length - 1]) + ' ha</b><span class="bmh-l">desmatados em 2025</span><span class="bmh-v">' + (b.var > 0 ? "▲ " : "▼ ") + e(fp(b.var)) + ' vs 2024</span>' +
        '<svg viewBox="0 -2 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="0,36 ' + pts + ' 100,36" class="ar"/><polyline points="' + pts + '" class="ln"/></svg><span class="bmh-t">' + e(b.territorio.toLocaleString("pt-BR")) + '% do território · série 2019–2025</span><span class="bmh-go">Explorar →</span></a>';
    }).join("");
  })();

  /* ----- roteador ----- */
  function setNav(r) { var nb = portal.querySelector(".pn-nav-bio"); if (nb) { if (r === "biomas") nb.setAttribute("aria-current", "page"); else nb.removeAttribute("aria-current"); } document.querySelectorAll("nav.main .nav-bio").forEach(function (x) { if (r === "biomas") x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); }); navIn.querySelectorAll("a").forEach(function (x) { if (x.dataset.r === r) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); }); var on = navIn.querySelector('[aria-current="page"]'); if (on && on.scrollIntoView) { var L = on.offsetLeft - navIn.clientWidth / 2 + on.clientWidth / 2; navIn.scrollLeft = L; } }
  var TITLE = document.title;
  function render(r) {
    var parts = r.split("/"), h = "", nav = r, tt = "ANAP Notícias";
    if (parts[0] === "noticia" && BY[parts[1]] && window.PN_STATIC !== parts[1]) { location.replace("noticias/" + parts[1] + ".html"); return; }
    if (parts[0] === "noticia" && BY[parts[1]]) { var a = BY[parts[1]]; h = vArt(a); nav = "noticias/" + a.ed; tt = a.titulo + " · ANAP Notícias"; }
    else if (parts[0] === "noticias" && parts[1] && PN_EDITORIAS[parts[1]]) { var E = PN_EDITORIAS[parts[1]]; h = vList(E.nome, "Editoria", E.desc, A.filter(function (a) { return a.ed === parts[1]; }), E.cor); tt = E.nome + " · ANAP Notícias"; }
    else if (parts[0] === "regiao" && parts[1] === "interior") { h = vList("Interior de SP", "Região", "Meio ambiente no interior paulista: oeste, Alta Paulista, Pontal do Paranapanema e as bacias do Tietê, Aguapeí, Peixe e Paranapanema.", A.filter(function (a) { return a.regiao === "interior"; }), "#17603f"); }
    else if (parts[0] === "regiao" && (parts[1] === "brasil" || parts[1] === "mundo")) { var br = parts[1] === "brasil"; h = vList(br ? "Brasil" : "Mundo", "Região", br ? "O que está acontecendo no meio ambiente no Brasil." : "Clima, natureza e política ambiental no mundo.", A.filter(function (a) { return a.regiao === parts[1]; })); }
    else if (parts[0] === "busca") { var q = decodeURIComponent(parts.slice(1).join("/")); var qq = q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); h = vList("Resultados para “" + q + "”", "Busca", "", A.filter(function (a) { return JSON.stringify([a.titulo, a.linha, a.corpo, a.fonte.veiculo]).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").indexOf(qq) >= 0; })); nav = ""; }
    else if (parts[0] === "biomas") { if (parts[1]) B.lista.forEach(function (b, j) { if (b.k === parts[1]) bioSel = j; }); h = vBiomas(); tt = "Painel dos biomas · ANAP Notícias"; }
    else { h = vHome(); nav = "noticias"; }
    if (view) view.innerHTML = h; setNav(nav); document.title = tt;
  }
  function route() {
    var hs = location.hash || (window.PN_STATIC ? "#/noticia/" + window.PN_STATIC : "");
    if (hs.indexOf("#/") === 0) {
      main.hidden = true; portal.hidden = false; render(hs.slice(2)); window.scrollTo(0, 0);
      try { view.focus({ preventScroll: true }); } catch (x) {}
    } else if (!portal.hidden) {
      portal.hidden = true; main.hidden = false; document.title = TITLE;
      var el = hs && document.getElementById(hs.slice(1)); setTimeout(function () { if (el) el.scrollIntoView(); else window.scrollTo(0, 0); }, 0);
    }
  }
  window.addEventListener("hashchange", route); route();
  (document.getElementById("pn-search")||document.createElement("i")).addEventListener("submit", function (ev) { ev.preventDefault(); var q = document.getElementById("pn-q").value.trim(); if (q) location.hash = "#/busca/" + encodeURIComponent(q); });

  /* interações: copiar link, abas dos biomas, tooltip */
  var tip = document.getElementById("pn-tip");
  function showTip(el, x, y) { tip.innerHTML = el.getAttribute("data-tip"); tip.hidden = false; var r = tip.getBoundingClientRect(); var L = Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2)); tip.style.left = L + "px"; tip.style.top = Math.max(8, y - r.height - 12) + "px"; }
  view.addEventListener("mousemove", function (ev) { var el = ev.target.closest("[data-tip]"); if (el) showTip(el, ev.clientX, ev.clientY); else tip.hidden = true; });
  view.addEventListener("mouseleave", function () { tip.hidden = true; });
  view.addEventListener("focusin", function (ev) { var el = ev.target.closest("[data-tip]"); if (el) { var r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } });
  view.addEventListener("focusout", function () { tip.hidden = true; });
  function pickBio(i, go) {
    bioSel = i; var p = document.getElementById("bm-bio"); if (!p) return;
    p.style.setProperty("--bc", B.lista[i].cor); p.innerHTML = bioPanel(i);
    view.querySelectorAll(".bm-tabs [data-bio]").forEach(function (b) { var on = +b.dataset.bio === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    if (go) { var ex = document.getElementById("bm-explore"); if (ex) ex.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  function pickYr(k) { yrSel = k; pickBio(bioSel); var f = view.querySelector('#bm-bio .bm-years [data-yr="' + k + '"]'); if (f) f.focus({ preventScroll: true }); }
  view.addEventListener("click", function (ev) {
    var c = ev.target.closest("[data-copy]");
    if (c) { var u = c.getAttribute("data-copy"); var done = function () { c.textContent = "Link copiado"; setTimeout(function () { c.textContent = "Copiar link"; }, 2000); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, done); else done(); return; }
    var t = ev.target.closest("[data-tg]"); if (t) { var k = t.dataset.tg, vis = B.lista.filter(function (b) { return !brOff[b.k]; }).length; if (!brOff[k] && vis === 1) return; brOff[k] = !brOff[k]; tip.hidden = true; document.getElementById("bm-br").innerHTML = stack(); var nb = view.querySelector('[data-tg="' + k + '"]'); if (nb) nb.focus({ preventScroll: true }); return; }
    var y = ev.target.closest("[data-yr]"); if (y) { tip.hidden = true; pickYr(+y.dataset.yr); return; }
    var b = ev.target.closest("[data-bio]"); if (b) { tip.hidden = true; pickBio(+b.dataset.bio, !!b.dataset.go); }
  });
  view.addEventListener("keydown", function (ev) {
    var tb = ev.target.closest(".bm-tabs [data-bio]");
    if (tb && (ev.key === "ArrowRight" || ev.key === "ArrowLeft" || ev.key === "Home" || ev.key === "End")) {
      ev.preventDefault(); var n = B.lista.length, i = +tb.dataset.bio;
      i = ev.key === "Home" ? 0 : ev.key === "End" ? n - 1 : (i + (ev.key === "ArrowRight" ? 1 : n - 1)) % n;
      pickBio(i); var nt = view.querySelector('.bm-tabs [data-bio="' + i + '"]'); if (nt) nt.focus(); return;
    }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.closest("[data-yr],[data-bio],[data-tg]") && ev.target.tagName !== "BUTTON") {
      ev.preventDefault(); ev.target.closest("[data-yr],[data-bio],[data-tg]").click();
    }
  });
})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}
