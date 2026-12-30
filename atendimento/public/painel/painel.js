/* Painel de atendimento ANAP. Todo texto vindo de visitantes entra por textContent (nunca innerHTML). */
(function () {
  "use strict";
  var app = document.getElementById("app");
  var EU = null, RESUMO = null, USUARIOS = [], SETORES = [];
  var NOMES = { nova: "Nova", aguardando: "Para responder", respondida_ia: "Respondida pela IA", respondida: "Respondida", arquivada: "Arquivada" };
  var FILTROS = [["responder", "Para responder"], ["meus_setores", "Meus setores"], ["minhas", "Comigo"], ["respondida_ia", "Respondidas pela IA"], ["respondida", "Respondidas"], ["arquivada", "Arquivadas"], ["todas", "Todas"]];

  // ---------- utilidades ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "texto") el.textContent = v;
      else if (k === "classe") el.className = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (var i = 2; i < arguments.length; i++) anexar(el, arguments[i]);
    return el;
  }
  function anexar(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { anexar(el, x); });
    else el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function api(metodo, url, corpo) {
    return fetch("/api" + url, {
      method: metodo, credentials: "same-origin",
      headers: corpo ? { "Content-Type": "application/json" } : {},
      body: corpo ? JSON.stringify(corpo) : undefined,
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && url !== "/login") { EU = null; telaLogin(); throw new Error(d.erro || "Sessão encerrada"); }
        if (!r.ok) throw new Error(d.erro || "Erro " + r.status);
        return d;
      });
    });
  }
  var tAviso;
  function aviso(msg, mau) {
    var a = document.getElementById("aviso");
    a.textContent = msg; a.className = "on" + (mau ? " mau" : "");
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.className = ""; }, 4000);
  }
  function quando(s) {
    if (!s) return "";
    var d = new Date(s.replace(" ", "T") + "Z"), agora = new Date();
    var mesmoDia = d.toDateString() === agora.toDateString();
    return mesmoDia ? "hoje, " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
      : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  function etq(status) { return h("span", { classe: "etq s-" + status, texto: NOMES[status] || status }); }
  function ocupado(btn, fn) {
    btn.disabled = true;
    return fn().finally(function () { btn.disabled = false; });
  }
  function soDigitos(t) { return String(t || "").replace(/\D/g, ""); }
  function usd(v) { return "US$ " + Number(v || 0).toFixed(2).replace(".", ","); }

  // ---------- login ----------
  function telaLogin() {
    var erro = h("div", { classe: "erro" });
    var email = h("input", { type: "email", id: "le", autocomplete: "username", required: true });
    var senha = h("input", { type: "password", id: "ls", autocomplete: "current-password", required: true });
    var btn = h("button", { classe: "btn", type: "submit", texto: "Entrar" });
    var f = h("form", { onsubmit: function (e) {
      e.preventDefault(); erro.textContent = "";
      ocupado(btn, function () {
        return api("POST", "/login", { email: email.value, senha: senha.value }).then(iniciar).catch(function (x) { erro.textContent = x.message; });
      });
    } },
      h("div", { classe: "marca" }, h("img", { src: "logo-anap.jpg", alt: "" }), h("strong", { texto: "Painel ANAP" })),
      h("h1", { texto: "Painel administrativo" }),
      h("p", { texto: "Atendimento, financeiro e contabilidade da ANAP" }),
      h("label", { for: "le", texto: "E-mail" }), email,
      h("label", { for: "ls", texto: "Senha" }), senha, verSenha([senha]),
      h("div", { style: "margin-top:18px" }, btn), erro);
    app.replaceChildren(h("div", { classe: "login" }, f));
    email.focus();
  }
  // Caixinha "Mostrar senha", para conferir o que foi digitado.
  function verSenha(campos) {
    var c = h("input", { type: "checkbox", onchange: function () { campos.forEach(function (x) { x.type = c.checked ? "text" : "password"; }); } });
    return h("label", { classe: "ver-senha" }, c, h("span", { texto: " Mostrar senha" }));
  }
  // Primeiro acesso (ou senha redefinida): a pessoa cria a própria senha antes de usar o painel.
  function telaCriarSenha() {
    var erro = h("div", { classe: "erro" });
    var s1 = h("input", { type: "password", id: "n1", autocomplete: "new-password", required: true, minlength: 12 });
    var s2 = h("input", { type: "password", id: "n2", autocomplete: "new-password", required: true, minlength: 12 });
    var btn = h("button", { classe: "btn", type: "submit", texto: "Salvar minha senha" });
    var f = h("form", { onsubmit: function (e) {
      e.preventDefault(); erro.textContent = "";
      if (s1.value !== s2.value) { erro.textContent = "As duas senhas não são iguais. Digite de novo."; return; }
      ocupado(btn, function () {
        return api("PATCH", "/eu/senha", { nova: s1.value }).then(function () { EU.trocar_senha = 0; aviso("Senha criada. A partir de agora, entre com ela."); return iniciar(); }).catch(function (x) { erro.textContent = x.message; });
      });
    } },
      h("div", { classe: "marca" }, h("img", { src: "logo-anap.jpg", alt: "" }), h("strong", { texto: "Painel ANAP" })),
      h("h1", { texto: "Crie a sua senha" }),
      h("p", { texto: "Este é o seu primeiro acesso. Escolha uma senha só sua, com pelo menos 12 caracteres. Ela substitui a senha inicial." }),
      h("label", { for: "n1", texto: "Nova senha" }), s1,
      h("label", { for: "n2", texto: "Repita a nova senha" }), s2, verSenha([s1, s2]),
      h("div", { style: "margin-top:18px" }, btn), erro);
    app.replaceChildren(h("div", { classe: "login" }, f));
    s1.focus();
  }

  // ---------- estrutura ----------
  // Áreas do painel administrativo. Para criar uma área nova, acrescente um bloco aqui (e as telas dela).
  function areas() {
    var n = RESUMO ? RESUMO.paraResponder : 0;
    if (EU.papel === "contabilidade") return [{ nome: "Contabilidade", icone: "📒", itens: [["#/contabilidade", "Meses e documentos"]] }];
    var lista = [
      { nome: null, itens: [["#/", "Visão geral", "⌂"]] },
      { nome: "Atendimento", icone: "✉", itens: [["#/atendimento", "Resumo"], ["#/conversas", "Conversas ao vivo", null, RESUMO && RESUMO.conversas ? RESUMO.conversas.naoLidas : 0], ["#/mensagens", "Mensagens", null, n], ["#/conhecimento", "Base de conhecimento"], ["#/config", "Equipe, setores e IA"]] },
    ];
    if (EU.papel === "admin") {
      lista.push({ nome: "Financeiro", icone: "R$", itens: [["#/financeiro", "Despesas e entradas"], ["#/financeiro/extratos", "Extratos bancários"], ["#/financeiro/recibos", "Recibos"], ["#/financeiro/envio", "Enviar à contabilidade"], ["#/financeiro/config", "Configurações"]] });
      lista.push({ nome: "Contabilidade", icone: "📒", itens: [["#/contabilidade", "Área do escritório"]] });
    }
    return lista;
  }
  function linkAtivo(todos) {
    var hs = location.hash || "#/", melhor = "";
    if (/^#\/m\//.test(hs)) hs = "#/mensagens";
    todos.forEach(function (l) {
      var ok = l === "#/" ? (hs === "#/" || hs === "#" || hs === "") : (hs === l || hs.indexOf(l + "/") === 0);
      if (ok && l.length > melhor.length) melhor = l;
    });
    return melhor;
  }
  function moldura(ativo, conteudo) {
    var n = RESUMO ? RESUMO.paraResponder : 0;
    document.title = (n && EU.papel !== "contabilidade" ? "(" + n + ") " : "") + "Painel ANAP";
    var ar = areas(), todos = [];
    ar.forEach(function (a) { a.itens.forEach(function (i) { todos.push(i[0]); }); });
    var at = linkAtivo(todos);
    var menu = h("nav", { classe: "menu-lateral", "aria-label": "Menu do painel" }, ar.map(function (a) {
      var aberta = a.itens.some(function (i) { return i[0] === at; });
      return h("div", { classe: "grupo" + (aberta ? " aberto" : "") },
        a.nome ? h("div", { classe: "grupo-t" }, h("span", { classe: "ic", texto: a.icone || "•" }), a.nome) : null,
        a.itens.map(function (i) {
          return h("a", { href: i[0], classe: (i[0] === at ? "ativo" : "") + (a.nome ? "" : " topo-l"), "aria-current": i[0] === at ? "page" : null },
            i[2] ? h("span", { classe: "ic", texto: i[2] }) : null, h("span", { texto: i[1] }), i[3] ? h("span", { classe: "badge", "data-badge": "mensagens", texto: i[3] }) : null);
        }));
    }));
    var corpo = document.body;
    var btnMenu = h("button", { classe: "abrir-menu", type: "button", "aria-label": "Abrir menu", texto: "☰", onclick: function () { corpo.classList.toggle("menu-aberto"); } });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) corpo.classList.remove("menu-aberto"); });
    return [
      h("header", { classe: "topo" },
        btnMenu,
        h("a", { classe: "marca", href: EU.papel === "contabilidade" ? "#/contabilidade" : "#/" }, h("img", { src: "logo-anap.jpg", alt: "" }), h("span", null, h("strong", { texto: "Painel ANAP" }), h("small", { texto: EU.papel === "contabilidade" ? "Área da contabilidade" : "Administração da associação" }))),
        h("div", { classe: "quem" }, h("span", { classe: "quem-n", texto: EU.nome }), h("button", { type: "button", texto: "Sair", onclick: function () { api("POST", "/logout").finally(telaLogin); } }))),
      h("div", { classe: "casca" }, menu, h("main", null, conteudo)),
    ];
  }
  function render(ativo, conteudo) { app.replaceChildren.apply(app, moldura(ativo, conteudo)); }

  var ASSUNTOS = [];
  function carregarSetores() { return api("GET", "/setores").then(function (r) { SETORES = r.itens; ASSUNTOS = r.assuntos; }); }
  function atualizarResumo() { return api("GET", "/resumo").then(function (r) { RESUMO = r; return r; }); }

  // ---------- visão geral do painel (todas as áreas) ----------
  function telaGeral() {
    var adm = EU.papel === "admin";
    Promise.all([atualizarResumo(), adm ? api("GET", "/financeiro/resumo").catch(function () { return null; }) : null]).then(function (r) {
      var at = r[0], fin = r[1];
      var hora = new Date().getHours(), saud = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
      var cards = [
        cardArea("✉", "Atendimento", at.paraResponder ? at.paraResponder + (at.paraResponder === 1 ? " mensagem esperando resposta" : " mensagens esperando resposta") : "Nenhuma mensagem esperando resposta",
          [["não lidas", at.naoLidas], ["respondidas pela IA", at.porStatus.respondida_ia], ["respondidas pela equipe", at.porStatus.respondida]],
          [["#/mensagens", "Abrir mensagens"], ["#/atendimento", "Resumo do atendimento"]], at.paraResponder ? "aviso" : "ok"),
      ];
      if (fin) {
        var fr = window.ANAPFIN.util;
        cards.push(cardArea("R$", "Financeiro", "Despesas pagas em " + fr.nomeMes(fin.mes) + ": " + fr.brl(fin.despesasMes),
          [["a pagar", fr.brl(fin.aPagar)], ["vencidas", fr.brl(fin.vencidas)], ["sem nota no mês", fin.semNota]],
          [["#/financeiro", "Lançar despesa"], ["#/financeiro/recibos", "Gerar recibo"]], fin.vencidas > 0 ? "aviso" : "ok"));
        var ant = fin.anterior;
        cards.push(cardArea("📒", "Contabilidade", ant.enviado_em ? fr.nomeMes(ant.mes) + " enviado ao escritório" + (ant.conferido_em ? " e conferido" : "") : "Envio de " + fr.nomeMes(ant.mes) + " até o dia " + fin.diaEnvio,
          [["extratos de " + fr.nomeMes(ant.mes).split(" ")[0], ant.extratos + " de " + fin.contas], ["lançamentos", ant.lancamentos], ["observação do escritório", ant.obs ? "sim" : "não"]],
          [["#/financeiro/envio/" + ant.mes, ant.enviado_em ? "Ver envio" : "Preparar envio"], ["#/contabilidade", "Área do escritório"]], ant.enviado_em ? "ok" : "aviso"));
      }
      render("inicio", [
        h("h2", { texto: saud + ", " + EU.nome.split(" ")[0] }),
        h("p", { classe: "ajuda", style: "margin-top:-10px;margin-bottom:18px", texto: "Resumo de todas as áreas do painel da ANAP." }),
        h("div", { classe: "areas" }, cards),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }
  function cardArea(ic, nome, destaque, numeros, links, estado) {
    return h("section", { classe: "card area " + (estado || "") },
      h("div", { classe: "area-cab" }, h("span", { classe: "area-ic", texto: ic }), h("h3", { texto: nome })),
      h("p", { classe: "area-dest", texto: destaque }),
      h("dl", { classe: "area-num" }, numeros.map(function (x) { return h("div", null, h("dt", { texto: x[0] }), h("dd", { texto: String(x[1]) })); })),
      h("div", { classe: "linha" }, links.map(function (l, i) { return h("a", { classe: "btn" + (i ? " sec" : ""), href: l[0], texto: l[1] }); })));
  }

  // ---------- início do atendimento ----------
  function telaInicio() {
    atualizarResumo().then(function (r) {
      var avisos = [];
      if (!r.email.configurado) avisos.push(h("div", { classe: "alerta", texto: "O envio de e-mails ainda não foi configurado no servidor. As mensagens chegam ao painel, mas as respostas e confirmações não saem por e-mail." }));
      if (!r.ia.configurada) avisos.push(h("div", { classe: "alerta", texto: "A IA ainda não está ligada: falta colocar a chave da API do Claude no servidor. Até lá, todas as mensagens vêm direto para a equipe." }));
      else if (!r.ia.ativa) avisos.push(h("div", { classe: "alerta", texto: "A IA está desligada nas Configurações. Todas as mensagens vêm direto para a equipe." }));
      var pct = r.ia.limite > 0 ? Math.min(100, (r.ia.gastoMes / r.ia.limite) * 100) : 0;
      var dias = [], mapa = {};
      (r.ultimosDias || []).forEach(function (d) { mapa[String(d.dia).slice(0, 10)] = Number(d.n); });
      for (var i = 13; i >= 0; i--) { var d = new Date(Date.now() - i * 864e5); var k = d.toISOString().slice(0, 10); dias.push([k, mapa[k] || 0]); }
      var max = Math.max.apply(null, dias.map(function (x) { return x[1]; }).concat([1]));
      render("inicio", [
        h("h2", { texto: "Atendimento" }),
        avisos,
        h("div", { classe: "card destaque" },
          h("div", { classe: "num", texto: r.paraResponder }),
          h("p", { texto: r.paraResponder === 1 ? "mensagem esperando resposta da equipe" : r.paraResponder ? "mensagens esperando resposta da equipe" : "Nenhuma mensagem esperando resposta. Tudo em dia!" }),
          h("a", { classe: "btn", href: "#/mensagens", texto: "Abrir mensagens" })),
        h("div", { classe: "grade g4", style: "margin-top:16px" },
          kpi(r.naoLidas, "não lidas"),
          kpi(r.porStatus.respondida_ia, "respondidas pela IA (conferir)", "#/mensagens/respondida_ia"),
          kpi(r.porStatus.respondida, "respondidas pela equipe", "#/mensagens/respondida"),
          kpi(r.porStatus.arquivada, "arquivadas", "#/mensagens/arquivada")),
        h("div", { classe: "card", style: "margin-top:16px" },
          h("h3", { texto: "Para responder, por setor" }),
          h("div", { classe: "setores-res" }, (r.porSetor || []).map(function (x) {
            return h("a", { href: "#/mensagens/responder/" + x.id, classe: "setor-res" + (x.n ? " tem" : "") }, h("strong", { texto: x.n }), h("span", { texto: x.nome }));
          }))),
        h("div", { classe: "grade g2", style: "margin-top:16px" },
          h("div", { classe: "card" },
            h("h3", { texto: "Mensagens nos últimos 14 dias" }),
            h("div", { classe: "colunas" }, dias.map(function (x) {
              return h("div", { style: "height:" + Math.round((x[1] / max) * 100) + "%", "data-r": x[0].split("-").reverse().slice(0, 2).join("/") + ": " + x[1], title: x[0] + ": " + x[1] });
            }))),
          h("div", { classe: "card" },
            h("h3", { texto: "Uso da IA neste mês" }),
            h("div", { classe: "linha" }, h("strong", { texto: usd(r.ia.gastoMes) }), h("span", { classe: "ajuda", texto: "de " + usd(r.ia.limite) + " de limite · " + r.ia.chamadasMes + " análises" })),
            h("div", { classe: "barra" + (pct >= 100 ? " cheia" : "") }, h("span", { style: "width:" + pct + "%" })),
            h("p", { classe: "ajuda", texto: pct >= 100 ? "Limite atingido: a IA parou até o mês que vem e as mensagens vão direto para a equipe." : "Ao chegar no limite, a IA para sozinha e as mensagens seguem para a equipe. Nada é cobrado além disso." }),
            h("p", { classe: "ajuda", texto: r.ia.respondeSozinha ? "A IA responde sozinha quando a resposta está no site ou na base de conhecimento." : "A IA só sugere respostas: a equipe revisa e envia." }))),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }
  function kpi(n, rot, link) {
    var c = h("div", { classe: "card kpi" }, h("div", { classe: "num", texto: n || 0 }), h("div", { classe: "rot", texto: rot }));
    return link ? h("a", { href: link, style: "text-decoration:none;color:inherit" }, c) : c;
  }

  // ---------- mensagens ----------
  var estado = { filtro: "responder", busca: "", setor: "" };
  function telaMensagens(filtro, id, setor) {
    if (filtro) { estado.filtro = filtro; estado.setor = setor || ""; }
    var lista = h("div", { classe: "lista" }, h("div", { classe: "vazio", texto: "Carregando…" }));
    var busca = h("input", { type: "search", placeholder: "Buscar por nome, e-mail, protocolo ou texto", value: estado.busca, "aria-label": "Buscar" });
    var selSetor = h("select", { "aria-label": "Setor", style: "max-width:150px", onchange: function () { estado.setor = selSetor.value; carregarLista(); } },
      h("option", { value: "", texto: "Todos os setores" }),
      SETORES.filter(function (x) { return x.ativo; }).map(function (x) { return h("option", { value: x.id, selected: String(x.id) === String(estado.setor), texto: x.nome }); }));
    var tBusca;
    busca.addEventListener("input", function () { clearTimeout(tBusca); tBusca = setTimeout(function () { estado.busca = busca.value; carregarLista(); }, 350); });
    var detalhe = h("div", { classe: "card detalhe" }, h("div", { classe: "vazio", texto: "Escolha uma mensagem na lista para ler e responder." }));
    var caixa = h("div", { classe: "caixa" + (id ? " com-detalhe" : "") },
      h("div", { classe: "col-lista" },
        h("div", { classe: "filtros" }, FILTROS.map(function (f) { return h("a", { href: "#/mensagens/" + f[0], classe: estado.filtro === f[0] ? "ativo" : "", texto: f[1] }); })),
        h("div", { classe: "linha", style: "margin-bottom:10px;flex-wrap:nowrap" }, busca, selSetor),
        lista),
      detalhe);
    render("mensagens", caixa);

    function carregarLista() {
      api("GET", "/mensagens?filtro=" + encodeURIComponent(estado.filtro) + "&busca=" + encodeURIComponent(estado.busca) + (estado.setor ? "&setor=" + estado.setor : "")).then(function (r) {
        if (!r.itens.length) { lista.replaceChildren(h("div", { classe: "vazio", texto: estado.filtro === "responder" && !estado.busca ? "Nenhuma mensagem esperando resposta." : "Nada encontrado." })); return; }
        lista.replaceChildren.apply(lista, r.itens.map(function (m) {
          return h("a", { href: "#/m/" + m.id, classe: "item" + (m.lida ? "" : " nl") + (String(m.id) === String(id) ? " sel" : "") },
            h("div", { classe: "topo-i" }, h("span", { classe: "nome", texto: m.nome }), h("span", { classe: "data", texto: quando(m.criado_em) })),
            h("div", { classe: "linha", style: "gap:6px;margin:2px 0" }, etq(m.status), h("span", { classe: "ass", texto: m.setor || m.assunto }), m.responsavel ? h("span", { classe: "ajuda", style: "margin:0", texto: "· " + m.responsavel }) : null),
            h("div", { classe: "tr", texto: m.ia_resumo || m.trecho }));
        }));
      }).catch(function (e) { aviso(e.message, true); });
    }
    carregarLista();
    if (id) abrirDetalhe(id, detalhe, carregarLista);
  }

  function abrirDetalhe(id, caixa, recarregarLista) {
    caixa.replaceChildren(h("div", { classe: "vazio", texto: "Carregando…" }));
    api("GET", "/mensagens/" + id).then(function (d) {
      var m = d.mensagem;
      var tel = soDigitos(m.telefone);
      var sel = h("select", { "aria-label": "Situação", onchange: function () { mudar({ status: sel.value }); } },
        Object.keys(NOMES).map(function (s) { return h("option", { value: s, selected: s === m.status, texto: NOMES[s] }); }));
      var selSt = h("select", { "aria-label": "Setor", onchange: function () {
        var nome = selSt.options[selSt.selectedIndex].textContent;
        if (confirm("Encaminhar para " + nome + "? O setor recebe um aviso por e-mail.")) mudar({ setor_id: selSt.value }); else selSt.value = m.setor_id || "";
      } },
        m.setor_id ? null : h("option", { value: "", texto: "Sem setor" }),
        SETORES.filter(function (x) { return x.ativo || x.id === m.setor_id; }).map(function (x) { return h("option", { value: x.id, selected: x.id === m.setor_id, texto: x.nome }); }));
      var resp = h("select", { "aria-label": "Responsável", onchange: function () { mudar({ responsavel_id: resp.value || null }); } },
        h("option", { value: "", texto: "Ninguém" }),
        USUARIOS.filter(function (u) { return u.ativo; }).map(function (u) { return h("option", { value: u.id, selected: String(u.id) === String(m.responsavel_id), texto: u.nome }); }));
      function mudar(corpo) {
        api("PATCH", "/mensagens/" + m.id, corpo).then(function () { aviso("Atualizado."); atualizarResumo(); recarregarLista(); abrirDetalhe(id, caixa, recarregarLista); }).catch(function (e) { aviso(e.message, true); });
      }

      // compositor: resposta (e-mail) ou anotação interna
      var modo = "resposta";
      var jaRespondida = m.status === "respondida" || m.status === "respondida_ia";
      var area = h("textarea", { "aria-label": "Texto" });
      area.value = !jaRespondida && m.ia_sugestao ? m.ia_sugestao : "";
      var dica = h("p", { classe: "ajuda" });
      var btnEnviar = h("button", { classe: "btn", type: "button" });
      var btnSugerir = h("button", { classe: "btn sec", type: "button", texto: "Pedir sugestão à IA", onclick: function () {
        ocupado(btnSugerir, function () {
          return api("POST", "/mensagens/" + m.id + "/sugerir").then(function (r) {
            area.value = r.sugestao; aviso(r.situacao === "responder" ? "Sugestão pronta. Revise e envie." : "Rascunho pronto. Complete os trechos [COMPLETAR].");
          }).catch(function (e) { aviso(e.message, true); });
        });
      } });
      var b1 = h("button", { type: "button", classe: "ativo", texto: "Responder por e-mail" });
      var b2 = h("button", { type: "button", texto: "Anotação interna" });
      function trocar(novo) {
        modo = novo; b1.className = modo === "resposta" ? "ativo" : ""; b2.className = modo === "nota" ? "ativo" : "";
        btnEnviar.textContent = modo === "resposta" ? "Enviar resposta para " + m.email : "Salvar anotação";
        dica.textContent = modo === "resposta"
          ? "A assinatura da ANAP e o número do protocolo entram no final do e-mail automaticamente."
          : "A anotação fica só no painel, para a equipe. A pessoa não vê.";
        btnSugerir.style.display = modo === "resposta" ? "" : "none";
      }
      b1.addEventListener("click", function () { trocar("resposta"); });
      b2.addEventListener("click", function () { trocar("nota"); });
      btnEnviar.addEventListener("click", function () {
        var t = area.value.trim();
        if (!t) { aviso("Escreva o texto primeiro.", true); return; }
        if (modo === "resposta" && !confirm("Enviar esta resposta por e-mail para " + m.email + "?")) return;
        ocupado(btnEnviar, function () {
          return api("POST", "/mensagens/" + m.id + (modo === "resposta" ? "/responder" : "/nota"), { texto: t }).then(function () {
            aviso(modo === "resposta" ? "Resposta enviada." : "Anotação salva."); atualizarResumo(); recarregarLista(); abrirDetalhe(id, caixa, recarregarLista);
          }).catch(function (e) { aviso(e.message, true); });
        });
      });
      trocar("resposta");

      var ia = null;
      if (m.ia_situacao) {
        ia = h("div", { classe: "ia" },
          h("b", { texto: m.ia_situacao === "responder" ? "IA: a resposta está no site." : m.ia_situacao === "spam" ? "IA: parece spam." : "IA: precisa da equipe." }),
          m.ia_resumo ? h("div", { texto: "O que a pessoa quer: " + m.ia_resumo }) : null,
          m.ia_motivo ? h("div", { texto: "Falta na base de conhecimento: " + m.ia_motivo + " " }, h("a", { href: "#/conhecimento", texto: "Alimentar a base" })) : null);
      }

      caixa.replaceChildren();
      anexar(caixa, [
        h("div", { classe: "cab" },
          h("div", null,
            h("a", { href: "#/mensagens", classe: "ajuda", texto: "← Voltar para a lista", style: "display:inline-block;margin-bottom:6px" }),
            h("h3", { texto: m.nome }),
            h("div", { classe: "meta" },
              h("a", { href: "mailto:" + m.email, texto: m.email }),
              tel ? h("a", { href: "https://wa.me/" + (tel.length <= 11 ? "55" + tel : tel), target: "_blank", rel: "noopener", texto: "WhatsApp " + m.telefone }) : null),
            h("div", { classe: "meta", texto: "Protocolo " + m.protocolo + " · recebida " + quando(m.criado_em) + (m.pagina ? " · enviada da página " + m.pagina : "") })),
          h("div", { classe: "direita" }, etq(m.status))),
        h("div", { classe: "lado" },
          h("div", null, h("label", { texto: "Setor" }), selSt),
          h("div", null, h("label", { texto: "Situação" }), sel),
          h("div", null, h("label", { texto: "Responsável" }), resp)),
        h("h3", { texto: "Assunto: " + m.assunto }),
        h("p", { classe: "msg", texto: m.mensagem }),
        ia,
        d.eventos.length ? h("h3", { texto: "Histórico" }) : null,
        h("ul", { classe: "tempo" }, d.eventos.map(function (e) {
          var quem = e.autor === "ia" ? "Resposta da IA" : e.autor === "automatico" ? "E-mail automático" : e.autor === "sistema" ? "Registro" : (e.tipo === "nota" ? "Anotação de " : "Resposta de ") + (e.usuario || "equipe");
          return h("li", { classe: e.tipo },
            h("div", { classe: "q", texto: quem + " · " + quando(e.criado_em) + (e.tipo === "resposta" ? (e.email_enviado ? " · e-mail enviado" : "") : "") }),
            h("div", { classe: "t", texto: e.texto }),
            e.tipo === "resposta" && !e.email_enviado ? h("div", { classe: "falha", texto: "O e-mail não saiu" + (e.email_erro ? ": " + e.email_erro : "") }) : null);
        })),
        h("div", { classe: "abas" }, b1, b2),
        h("div", { classe: "compor" }, area, dica, h("div", { classe: "linha", style: "margin-top:10px" }, btnEnviar, btnSugerir,
          m.status !== "arquivada" ? h("button", { classe: "btn sec direita", type: "button", texto: "Arquivar", onclick: function () { mudar({ status: "arquivada" }); } }) : null)),
        d.anteriores.length ? h("div", { style: "margin-top:18px" }, h("h3", { texto: "Outras mensagens desta pessoa" }),
          d.anteriores.map(function (a) { return h("div", null, h("a", { href: "#/m/" + a.id, texto: a.protocolo + " · " + a.assunto }), " ", etq(a.status), h("span", { classe: "ajuda", texto: " " + quando(a.criado_em) })); })) : null,
        EU.papel === "admin" ? h("div", { style: "margin-top:24px;border-top:1px solid var(--borda);padding-top:12px" },
          h("button", { classe: "btn perigo peq", type: "button", texto: "Excluir esta mensagem e os dados da pessoa", onclick: function () {
            if (!confirm("Excluir de vez a mensagem de " + m.nome + "? Isso não pode ser desfeito.")) return;
            api("DELETE", "/mensagens/" + m.id).then(function () { aviso("Mensagem excluída."); location.hash = "#/mensagens"; atualizarResumo(); }).catch(function (e) { aviso(e.message, true); });
          } }),
          h("p", { classe: "ajuda", texto: "Use quando a pessoa pedir a exclusão dos dados (LGPD)." })) : null

      ]);
      atualizarResumo();
    }).catch(function (e) { caixa.replaceChildren(h("div", { classe: "vazio", texto: e.message })); });
  }

  // ---------- base de conhecimento ----------
  function telaConhecimento() {
    api("GET", "/conhecimento").then(function (d) {
      var titulo = h("input", { type: "text", id: "kt", placeholder: "Ex.: Como enviar um artigo para a Revista?" });
      var conteudo = h("textarea", { id: "kc", placeholder: "A resposta completa, com links, prazos e e-mails, do jeito que a IA deve informar." });
      var editando = null;
      var btnSalvar = h("button", { classe: "btn", type: "button", texto: "Adicionar à base" });
      var btnCancelar = h("button", { classe: "btn sec", type: "button", texto: "Cancelar", style: "display:none" });
      function limpar() { editando = null; titulo.value = ""; conteudo.value = ""; btnSalvar.textContent = "Adicionar à base"; btnCancelar.style.display = "none"; }
      btnCancelar.addEventListener("click", limpar);
      btnSalvar.addEventListener("click", function () {
        ocupado(btnSalvar, function () {
          return api(editando ? "PUT" : "POST", "/conhecimento" + (editando ? "/" + editando.id : ""), { titulo: titulo.value, conteudo: conteudo.value, ativo: editando ? !!editando.ativo : true })
            .then(function () { aviso("Base de conhecimento atualizada."); telaConhecimento(); }).catch(function (e) { aviso(e.message, true); });
        });
      });
      var form = h("div", { classe: "card", id: "form-kb" },
        h("h3", { texto: "Ensinar a IA" }),
        h("p", { classe: "ajuda", texto: "Escreva aqui o que o site ainda não diz e que as pessoas costumam perguntar. A IA passa a usar este texto nas próximas mensagens." }),
        h("label", { for: "kt", texto: "Pergunta ou tema" }), titulo,
        h("label", { for: "kc", texto: "Resposta" }), conteudo,
        h("div", { classe: "linha", style: "margin-top:12px" }, btnSalvar, btnCancelar));

      var itens = d.itens.length ? d.itens.map(function (k) {
        return h("div", { classe: "kb" + (k.ativo ? "" : " off") },
          h("div", { classe: "linha" }, h("span", { classe: "t", texto: k.titulo }),
            h("span", { classe: "direita linha" },
              h("button", { classe: "btn sec peq", type: "button", texto: "Editar", onclick: function () {
                editando = k; titulo.value = k.titulo; conteudo.value = k.conteudo; btnSalvar.textContent = "Salvar alterações"; btnCancelar.style.display = ""; form.scrollIntoView({ behavior: "smooth" });
              } }),
              h("button", { classe: "btn sec peq", type: "button", texto: k.ativo ? "Pausar" : "Reativar", onclick: function () {
                api("PUT", "/conhecimento/" + k.id, { titulo: k.titulo, conteudo: k.conteudo, ativo: !k.ativo }).then(telaConhecimento).catch(function (e) { aviso(e.message, true); });
              } }),
              h("button", { classe: "btn perigo peq", type: "button", texto: "Excluir", onclick: function () {
                if (confirm("Excluir \"" + k.titulo + "\" da base?")) api("DELETE", "/conhecimento/" + k.id).then(telaConhecimento).catch(function (e) { aviso(e.message, true); });
              } }))),
          h("div", { classe: "c", texto: k.conteudo }),
          h("div", { classe: "ajuda", texto: "Atualizado " + quando(k.atualizado_em) + (k.autor ? " por " + k.autor : "") + (k.ativo ? "" : " · pausado (a IA não usa)") }));
      }) : [h("p", { classe: "ajuda", texto: "Ainda não há textos da equipe. A IA usa só o conteúdo do site." })];

      var lacunas = d.lacunas.length ? h("table", null,
        h("thead", null, h("tr", null, h("th", { texto: "Pergunta" }), h("th", { texto: "O que faltou" }), h("th", { texto: "" }))),
        h("tbody", null, d.lacunas.map(function (l) {
          return h("tr", null,
            h("td", null, h("a", { href: "#/m/" + l.id, texto: l.ia_resumo || l.assunto })),
            h("td", { texto: l.ia_motivo }),
            h("td", null, h("button", { classe: "btn sec peq", type: "button", texto: "Responder na base", onclick: function () {
              limpar(); titulo.value = l.ia_resumo || l.assunto; conteudo.focus(); form.scrollIntoView({ behavior: "smooth" });
            } })));
        }))) : h("p", { classe: "ajuda", texto: "Nenhuma pergunta sem resposta por enquanto." });

      render("conhecimento", [
        h("h2", { texto: "Base de conhecimento da IA" }),
        h("p", { classe: "ajuda", style: "margin:-8px 0 16px", texto: "A IA só responde sozinha com o que está aqui: o conteúdo do site e os textos que a equipe escreve. O que não estiver aqui vai para a equipe." }),
        h("div", { classe: "grade g2" },
          h("div", null, form, h("div", { classe: "card", style: "margin-top:16px" },
            h("h3", { texto: "Perguntas que a IA não soube responder" }),
            h("p", { classe: "ajuda", style: "margin:-4px 0 10px", texto: "Use esta lista para saber o que acrescentar à base." }),
            lacunas)),
          h("div", null,
            h("h3", { texto: "Textos da equipe (" + d.itens.length + ")" }), itens,
            h("div", { classe: "card", style: "margin-top:16px" },
              h("h3", { texto: "Conteúdo do site" }),
              h("p", { classe: "ajuda", texto: d.site.tamanho ? "Lido das páginas do site em " + (d.site.gerado ? d.site.gerado.split("-").reverse().join("/") : "?") + " (" + d.site.palavras.toLocaleString("pt-BR") + " palavras). Quando o site mudar, esse texto é atualizado no servidor." : "O texto do site ainda não foi gerado no servidor." }),
              d.site.tamanho ? h("details", { classe: "site" }, h("summary", { texto: "Ver o texto que a IA lê" }), h("pre", { texto: d.site.texto })) : null))),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }

  // ---------- configurações ----------
  function telaConfig() {
    Promise.all([api("GET", "/config"), api("GET", "/usuarios"), atualizarResumo(), carregarSetores()]).then(function (res) {
      var c = res[0]; USUARIOS = res[1].itens; var r = res[2];
      var admin = EU.papel === "admin";
      var iaAtiva = h("input", { type: "checkbox", checked: c.ia_ativa === "1", disabled: !admin });
      var iaSozinha = h("input", { type: "checkbox", checked: c.ia_responde_sozinha === "1", disabled: !admin });
      var iaChat = h("input", { type: "checkbox", checked: c.assistente_ativo === "1", disabled: !admin });
      var limite = h("input", { type: "number", id: "cl", min: "0", step: "1", value: c.limite_mensal_usd, disabled: !admin });
      var avisos = h("input", { type: "text", id: "ca", value: c.email_avisos, placeholder: "outro@exemplo.org", disabled: !admin });
      var assin = h("textarea", { id: "cs", style: "min-height:240px", disabled: !admin }); assin.value = c.assinatura;
      var encam = h("textarea", { id: "ce", style: "min-height:120px", disabled: !admin }); encam.value = c.texto_encaminhamento || "";
      var btnCfg = h("button", { classe: "btn", type: "button", texto: "Salvar configurações", onclick: function () {
        ocupado(btnCfg, function () {
          return api("PUT", "/config", { ia_ativa: iaAtiva.checked, ia_responde_sozinha: iaSozinha.checked, assistente_ativo: iaChat.checked, limite_mensal_usd: limite.value, email_avisos: avisos.value, assinatura: assin.value, texto_encaminhamento: encam.value })
            .then(function () { aviso("Configurações salvas."); }).catch(function (e) { aviso(e.message, true); });
        });
      } });

      var meusAvisos = h("input", { type: "checkbox", checked: !!EU.recebe_avisos, onchange: function () {
        api("PATCH", "/eu/avisos", { recebe_avisos: meusAvisos.checked }).then(function () { EU.recebe_avisos = meusAvisos.checked ? 1 : 0; aviso("Preferência salva."); }).catch(function (e) { aviso(e.message, true); });
      } });
      var sa = h("input", { type: "password", id: "sa", autocomplete: "current-password" });
      var sn = h("input", { type: "password", id: "sn", autocomplete: "new-password" });
      var btnSenha = h("button", { classe: "btn sec", type: "button", texto: "Trocar senha", onclick: function () {
        ocupado(btnSenha, function () { return api("PATCH", "/eu/senha", { atual: sa.value, nova: sn.value }).then(function () { sa.value = sn.value = ""; aviso("Senha trocada."); }).catch(function (e) { aviso(e.message, true); }); });
      } });

      var equipe = null;
      if (admin) {
        var nn = h("input", { type: "text", id: "nn" }), ne = h("input", { type: "email", id: "ne" }), ns = h("input", { type: "text", id: "ns", autocomplete: "off" });
        var nsets = SETORES.filter(function (x) { return x.ativo; }).map(function (x) { return h("label", { classe: "chk" }, h("input", { type: "checkbox", value: x.id }), x.nome); });
        var np = h("select", { id: "np" }, h("option", { value: "atendente", texto: "Atendente" }), h("option", { value: "admin", texto: "Administrador" }));
        var btnNovo = h("button", { classe: "btn sec", type: "button", texto: "Cadastrar pessoa", onclick: function () {
          ocupado(btnNovo, function () { return api("POST", "/usuarios", { nome: nn.value, email: ne.value, senha: ns.value, papel: np.value, setores: nsets.map(function (l) { var i = l.querySelector("input"); return i.checked ? Number(i.value) : 0; }).filter(Boolean) }).then(function () { aviso("Pessoa cadastrada. Passe a senha inicial a ela por um canal seguro."); telaConfig(); }).catch(function (e) { aviso(e.message, true); }); });
        } });
        equipe = h("div", { classe: "card" },
          h("h3", { texto: "Equipe com acesso ao painel" }),
          h("table", null, h("tbody", null, USUARIOS.map(function (u) {
            var nomesSet = SETORES.filter(function (x) { return (u.setores || []).indexOf(x.id) >= 0; }).map(function (x) { return x.nome; }).join(", ");
            return h("tr", null, h("td", null, h("strong", { texto: u.nome }), h("div", { classe: "ajuda", texto: u.email }), h("div", { classe: "ajuda", texto: nomesSet ? "Setores: " + nomesSet : "Sem setor" })),
              h("td", { texto: (u.papel === "admin" ? "Administrador" : "Atendente") + (u.ativo ? "" : " · sem acesso") }),
              h("td", { style: "text-align:right" },
                u.id !== EU.id ? h("button", { classe: "btn sec peq", type: "button", texto: u.ativo ? "Tirar acesso" : "Devolver acesso", onclick: function () {
                  api("PATCH", "/usuarios/" + u.id, { ativo: !u.ativo }).then(telaConfig).catch(function (e) { aviso(e.message, true); });
                } }) : null, " ",
                h("button", { classe: "btn sec peq", type: "button", texto: "Setores", onclick: function (e) { editarSetoresUsuario(u, e.currentTarget); } }), " ",
                h("button", { classe: "btn sec peq", type: "button", texto: "Nova senha", onclick: function () {
                  var s = prompt("Nova senha para " + u.nome + " (mínimo 12 caracteres):");
                  if (s) api("PATCH", "/usuarios/" + u.id, { senha: s }).then(function () { aviso("Senha alterada."); }).catch(function (e) { aviso(e.message, true); });
                } })));
          }))),
          h("h3", { style: "margin-top:18px", texto: "Cadastrar alguém" }),
          h("label", { for: "nn", texto: "Nome" }), nn, h("label", { for: "ne", texto: "E-mail" }), ne,
          h("label", { for: "ns", texto: "Senha inicial (mínimo 12 caracteres)" }), ns, h("label", { for: "np", texto: "Papel" }), np,
          h("label", { texto: "Setores que esta pessoa atende (recebe os avisos deles)" }), nsets,
          h("div", { style: "margin-top:12px" }, btnNovo));
      }

      var soPadrao = h("input", { type: "checkbox", checked: c.so_padrao === "1", disabled: !admin, onchange: function () {
        api("PUT", "/config", { so_padrao: soPadrao.checked }).then(function () { aviso(soPadrao.checked ? "Pronto: todas as mensagens vão para o setor padrão." : "Pronto: cada mensagem vai para o setor do assunto."); }).catch(function (e) { aviso(e.message, true); soPadrao.checked = !soPadrao.checked; });
      } });
      var cardSetores = h("div", { classe: "card", style: "margin-top:16px" },
        h("h3", { texto: "Setores da ANAP" }),
        h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Cada mensagem vai para um setor, pelo assunto escolhido no site ou pela leitura da IA. O setor recebe o aviso por e-mail (nos e-mails abaixo e nas pessoas ligadas a ele). Sem ninguém no setor, o aviso vai para o setor padrão. O setor padrão não precisa de e-mail: tudo dele aparece aqui no painel." }),
        h("label", { classe: "chk", style: "margin:4px 0 12px" }, soPadrao, "Por enquanto, mandar todas as mensagens para o setor padrão (" + ((SETORES.filter(function (x) { return x.padrao; })[0] || {}).nome || "Administração geral") + ")"),
        SETORES.map(function (x) { return formSetor(x, admin); }),
        admin ? h("details", { style: "margin-top:12px" }, h("summary", { texto: "Criar outro setor" }), formSetor(null, true)) : null);

      render("config", [
        h("h2", { texto: "Configurações" }),
        h("div", { classe: "grade g2" },
          h("div", { classe: "card" },
            h("h3", { texto: "IA do Claude" }),
            h("div", { classe: "alerta" + (r.ia.configurada ? " ok" : ""), texto: r.ia.configurada ? "Chave da API instalada no servidor (modelo " + r.ia.modelo + ")." : "Falta instalar a chave da API no servidor." }),
            h("label", { classe: "chk" }, iaAtiva, "Usar a IA para ler as mensagens novas"),
            h("label", { classe: "chk" }, iaSozinha, "Deixar a IA responder sozinha quando a resposta estiver no site ou na base (senão, ela só sugere e a equipe envia)"),
            h("label", { classe: "chk" }, iaChat, "Mostrar a janelinha do assistente nas páginas do site (conversa na hora, só com o que está no site; o resto vira mensagem para a equipe)"),
            h("label", { for: "cl", texto: "Limite de gasto por mês (US$)" }), limite,
            h("p", { classe: "ajuda", texto: "Gasto neste mês: " + usd(r.ia.gastoMes) + ". Ao chegar no limite, a IA para até o mês seguinte. Deixe abaixo dos créditos mensais da conta para nunca passar deles." }),
            h("h3", { style: "margin-top:18px", texto: "E-mails" }),
            h("div", { classe: "alerta" + (r.email.configurado ? " ok" : ""), texto: r.email.configurado ? "Envio de e-mails configurado." : "Envio de e-mails ainda não configurado no servidor." }),
            h("label", { for: "ca", texto: "Outros e-mails que recebem aviso de mensagem nova (separe por vírgula)" }), avisos,
            h("label", { for: "ce", texto: "Confirmação automática quando a mensagem vai para um setor" }), encam,
            h("p", { classe: "ajuda", texto: "{nome} vira o primeiro nome da pessoa e {setor} o nome do setor. A assinatura e o protocolo entram no final." }),
            h("label", { for: "cs", texto: "Assinatura dos e-mails" }), assin,
            admin ? h("div", { style: "margin-top:14px" }, btnCfg) : h("p", { classe: "ajuda", texto: "Só administradores mudam estas configurações." }),
            admin ? h("p", { style: "margin-top:16px" }, h("a", { href: "/api/exportar.csv", texto: "Baixar todas as mensagens (planilha CSV)" })) : null),
          h("div", { classe: "grade" },
            h("div", { classe: "card" },
              h("h3", { texto: "Minha conta" }),
              h("p", { classe: "ajuda", style: "margin-top:-6px", texto: EU.nome + " · " + EU.email }),
              h("label", { classe: "chk" }, meusAvisos, "Receber e-mail quando chegar mensagem para a equipe"),
              h("label", { for: "sa", texto: "Senha atual" }), sa, h("label", { for: "sn", texto: "Nova senha (mínimo 12 caracteres)" }), sn,
              h("div", { style: "margin-top:12px" }, btnSenha)),
            equipe)),
        cardSetores,
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }

  function formSetor(x, admin) {
    var nome = h("input", { type: "text", value: x ? x.nome : "", disabled: !admin, "aria-label": "Nome do setor" });
    var desc = h("textarea", { style: "min-height:70px", disabled: !admin, "aria-label": "O que o setor atende" }); desc.value = x ? x.descricao : "";
    var emails = h("input", { type: "text", value: x ? x.emails : "", disabled: !admin, placeholder: "responsavel@exemplo.org", "aria-label": "E-mails do setor" });
    var atuais = x ? x.assuntos.split(",") : [];
    var assuntos = ASSUNTOS.map(function (a) { return h("label", { classe: "chk", style: "display:inline-flex;margin:0 14px 4px 0" }, h("input", { type: "checkbox", value: a, checked: atuais.indexOf(a) >= 0, disabled: !admin }), a); });
    var ativo = h("input", { type: "checkbox", checked: x ? !!x.ativo : true, disabled: !admin || !!(x && x.padrao) });
    var btn = h("button", { classe: "btn sec peq", type: "button", texto: x ? "Salvar setor" : "Criar setor", onclick: function () {
      ocupado(btn, function () {
        return api(x ? "PUT" : "POST", "/setores" + (x ? "/" + x.id : ""), {
          nome: nome.value, descricao: desc.value, emails: emails.value, ativo: ativo.checked,
          assuntos: assuntos.map(function (l) { var i = l.querySelector("input"); return i.checked ? i.value : ""; }).filter(Boolean),
        }).then(function () { aviso("Setor salvo."); telaConfig(); }).catch(function (e) { aviso(e.message, true); });
      });
    } });
    var btnExcluir = x && !x.padrao ? h("button", { classe: "btn sec peq", type: "button", style: "color:#b42318", texto: "Excluir setor", onclick: function () {
      if (!confirm("Excluir o setor " + x.nome + "? As mensagens dele passam para o setor padrão. Isso não pode ser desfeito.")) return;
      ocupado(btnExcluir, function () { return api("DELETE", "/setores/" + x.id).then(function () { aviso("Setor excluído."); telaConfig(); }).catch(function (e) { aviso(e.message, true); }); });
    } }) : null;
    var corpo = [
      h("label", { texto: "Nome" }), nome,
      h("label", { texto: "O que este setor atende (a IA usa isto para encaminhar)" }), desc,
      h("label", { texto: "E-mails que recebem os avisos (separe por vírgula)" }), emails,
      h("label", { texto: "Assuntos do formulário que vêm direto para cá" }), h("div", null, assuntos),
      h("label", { classe: "chk" }, ativo, x && x.padrao ? "Ativo (o setor padrão fica sempre ativo)" : "Ativo"),
      admin ? h("div", { style: "margin-top:8px" }, btn, x && !x.padrao ? [" ", btnExcluir] : null) : null];
    if (!x) return h("div", { classe: "kb" }, corpo);
    var qtd = listaEm(x.emails).length;
    return h("details", { classe: "kb" + (x.ativo ? "" : " off") },
      h("summary", { classe: "linha" }, h("span", { classe: "t", texto: x.nome }), x.padrao ? h("span", { classe: "etq s-nova", texto: "padrão" }) : null,
        h("span", { classe: "ajuda direita", style: "margin:0", texto: (x.ativo ? "" : "desligado · ") + (qtd ? qtd + " e-mail(s) de aviso" : "sem e-mail de aviso próprio") })),
      corpo);
  }
  function listaEm(t) { return String(t || "").split(/[,;\s]+/).filter(function (e) { return /@/.test(e); }); }

  function editarSetoresUsuario(u, btn) {
    var tr = btn.closest("tr"), prox = tr.nextElementSibling;
    if (prox && prox.classList.contains("ed-set")) { prox.remove(); return; }
    var caixas = SETORES.filter(function (x) { return x.ativo; }).map(function (x) {
      return h("label", { classe: "chk" }, h("input", { type: "checkbox", value: x.id, checked: (u.setores || []).indexOf(x.id) >= 0 }), x.nome);
    });
    var salvar = h("button", { classe: "btn peq", type: "button", texto: "Salvar setores", onclick: function () {
      var ids = caixas.map(function (l) { var i = l.querySelector("input"); return i.checked ? Number(i.value) : 0; }).filter(Boolean);
      api("PATCH", "/usuarios/" + u.id, { setores: ids }).then(function () { aviso("Setores atualizados."); telaConfig(); }).catch(function (e) { aviso(e.message, true); });
    } });
    tr.after(h("tr", { classe: "ed-set" }, h("td", { colspan: "3" }, h("div", { classe: "ajuda", texto: "Setores que " + u.nome + " atende:" }), caixas, salvar)));
  }

  // ---------- rotas ----------
  window.ANAP = { h: h, api: api, aviso: aviso, render: render, ocupado: ocupado, quando: quando, eu: function () { return EU; } };
  function rota() {
    if (!EU) return;
    var p = location.hash.replace(/^#\/?/, "").split("/");
    if (EU.papel === "contabilidade") { if (p[0] !== "contabilidade") history.replaceState(null, "", "#/contabilidade"); return window.ANAPFIN.contabilidade(p[0] === "contabilidade" ? p.slice(1) : []); }
    if (p[0] === "financeiro" && EU.papel === "admin") return window.ANAPFIN.financeiro(p.slice(1));
    if (p[0] === "contabilidade" && EU.papel === "admin") return window.ANAPFIN.contabilidade(p.slice(1));
    if (p[0] === "conversas" && window.ANAPCONV) return window.ANAPCONV.tela(p[1]);
    if (p[0] === "mensagens") telaMensagens(p[1] || "responder", null, p[2] || "");
    else if (p[0] === "m" && p[1]) telaMensagens(null, p[1]);
    else if (p[0] === "conhecimento") telaConhecimento();
    else if (p[0] === "config") telaConfig();
    else if (p[0] === "atendimento") telaInicio();
    else telaGeral();
  }
  window.addEventListener("hashchange", rota);

  function iniciar() {
    return api("GET", "/eu").then(function (u) {
      EU = u;
      if (u.trocar_senha) { telaCriarSenha(); return "parar"; }
      if (u.papel === "contabilidade") return null;
      return Promise.all([api("GET", "/usuarios").then(function (r) { USUARIOS = r.itens; }), carregarSetores(), atualizarResumo()]);
    }).then(function (x) { if (x !== "parar") rota(); });
  }
  // Atualiza o contador a cada minuto, sem recarregar a tela.
  setInterval(function () {
    if (!EU || document.hidden || EU.papel === "contabilidade") return;
    atualizarResumo().then(function (r) {
      var n = r.paraResponder;
      document.title = (n ? "(" + n + ") " : "") + "Painel ANAP";
      var b = document.querySelector('.menu-lateral a[href="#/mensagens"]');
      if (b) { var s = b.querySelector(".badge"); if (n) { if (!s) { s = h("span", { classe: "badge" }); b.appendChild(s); } s.textContent = n; } else if (s) s.remove(); }
    }).catch(function () {});
  }, 60000);

  fetch("/api/eu", { credentials: "same-origin" }).then(function (r) { if (r.ok) iniciar(); else telaLogin(); }).catch(telaLogin);
})();
