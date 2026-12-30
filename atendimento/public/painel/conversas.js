/* Conversas ao vivo do atendimento do site, no painel ANAP.
   A equipe vê as conversas da janelinha do site, o que a IA respondeu, e pode assumir e responder ali mesmo.
   Todo texto vindo de visitantes entra por textContent (nunca innerHTML). */
(function () {
  "use strict";
  var A = function () { return window.ANAP; };
  function h() { return A().h.apply(null, arguments); }
  function api(m, u, c) { return A().api(m, u, c); }
  function aviso(t, mau) { return A().aviso(t, mau); }
  function ocupado(b, f) { return A().ocupado(b, f); }

  var STATUS = { ia: ["Atendimento automático", "st-ia"], equipe: ["Com a equipe", "st-eq"], encerrada: ["Encerrada", "st-fim"] };
  var timer = null, filtro = "ativas", aberta = null, ultimo = 0;

  function hora(s) {
    if (!s) return "";
    var d = new Date(String(s).replace(" ", "T") + "Z");
    var hoje = new Date().toDateString() === d.toDateString();
    return (hoje ? "" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " ") + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  function parar() { if (timer) clearInterval(timer); timer = null; }

  function tela(id) {
    parar();
    aberta = id ? Number(id) : null; ultimo = 0;
    var listaEl = h("div", { classe: "cv-lista" });
    var chatEl = h("div", { classe: "cv-chat" });
    var filtros = h("div", { classe: "filtros" },
      [["ativas", "Ativas agora"], ["todas", "Todas"]].map(function (f) {
        return h("a", { href: "#/conversas", classe: filtro === f[0] ? "ativo" : "", texto: f[1], onclick: function (e) { e.preventDefault(); filtro = f[0]; tela(aberta); } });
      }));
    A().render("#/conversas", [
      h("h1", { texto: "Conversas ao vivo" }),
      h("p", { classe: "ajuda", texto: "Conversas da janelinha de atendimento do site. A IA responde só com o que está no site; quando você responde, a conversa passa para a equipe e a IA para de responder." }),
      filtros,
      h("div", { classe: "cv" }, listaEl, chatEl),
    ]);
    carregarLista(listaEl);
    if (aberta) abrirChat(chatEl); else chatEl.appendChild(h("div", { classe: "cv-vazio", texto: "Escolha uma conversa na lista." }));
    timer = setInterval(function () {
      if (!document.body.contains(listaEl)) return parar();
      if (document.hidden) return;
      carregarLista(listaEl);
      if (aberta) atualizarChat(chatEl);
    }, 5000);
  }

  function carregarLista(el) {
    return api("GET", "/conversas?filtro=" + filtro).then(function (r) {
      if (!r.itens.length) { el.replaceChildren(h("div", { classe: "cv-vazio", texto: filtro === "ativas" ? "Nenhuma conversa ativa nas últimas 24 horas." : "Nenhuma conversa ainda." })); return; }
      el.replaceChildren.apply(el, r.itens.map(function (c) {
        var st = STATUS[c.status] || STATUS.ia;
        return h("a", { href: "#/conversas/" + c.id, classe: "cv-item" + (c.id === aberta ? " ativo" : "") + (c.nao_lidas && c.id !== aberta ? " novo" : "") },
          h("div", { classe: "cv-l1" }, h("strong", { texto: c.nome || "Visitante" }), h("span", { classe: "cv-h", texto: hora(c.atualizado_em) })),
          h("div", { classe: "cv-l2", texto: c.ultima }),
          h("div", { classe: "cv-l3" }, h("span", { classe: "cv-st " + st[1], texto: c.status === "equipe" && c.atendente ? "Com " + String(c.atendente).split(" ")[0] : st[0] }),
            c.assunto ? h("span", { classe: "cv-as", texto: c.assunto }) : null,
            c.nao_lidas && c.id !== aberta ? h("span", { classe: "badge", texto: c.nao_lidas }) : null));
      }));
    }).catch(function () {});
  }

  var conv = null;
  function abrirChat(el) {
    api("GET", "/conversas/" + aberta).then(function (r) {
      conv = r.conversa;
      var msgs = h("div", { classe: "cv-msgs" });
      var info = h("div", { classe: "cv-info" });
      var campo = h("textarea", { placeholder: "Escreva a resposta para o visitante", rows: "2", maxlength: "2000" });
      var enviar = h("button", { classe: "btn", type: "submit", texto: "Enviar" });
      var form = h("form", { classe: "cv-resp", onsubmit: function (e) {
        e.preventDefault();
        var t = campo.value.trim(); if (!t) return;
        ocupado(enviar, function () { return api("POST", "/conversas/" + aberta + "/mensagem", { texto: t }).then(function () { campo.value = ""; return atualizarChat(el); }).catch(function (x) { aviso(x.message, true); }); });
      } }, campo, enviar);
      campo.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
      el.replaceChildren(info, msgs, form);
      ultimo = 0;
      desenharInfo(info, el);
      anexarMsgs(msgs, r.mensagens);
      campo.focus();
    }).catch(function (x) { el.replaceChildren(h("div", { classe: "cv-vazio", texto: x.message })); });
  }

  function desenharInfo(info, el) {
    var st = STATUS[conv.status] || STATUS.ia;
    var acoes = [];
    if (conv.status !== "equipe") acoes.push(h("button", { classe: "btn sec peq", type: "button", texto: "Assumir conversa", onclick: function (e) { acao(e.target, "assumir", el); } }));
    if (conv.status === "equipe") acoes.push(h("button", { classe: "btn sec peq", type: "button", texto: "Devolver para a IA", onclick: function (e) { acao(e.target, "devolver", el); } }));
    if (conv.status !== "encerrada") acoes.push(h("button", { classe: "btn sec peq", type: "button", texto: "Encerrar", onclick: function (e) { acao(e.target, "encerrar", el); } }));
    info.replaceChildren(
      h("div", null, h("strong", { texto: conv.nome || "Visitante" }), " ", h("span", { classe: "cv-st " + st[1], texto: conv.status === "equipe" && conv.atendente ? "Com " + String(conv.atendente).split(" ")[0] : st[0] }),
        h("div", { classe: "ajuda", texto: "Começou " + hora(conv.criado_em) + (conv.pagina ? " · página " + conv.pagina : "") + (conv.assunto ? " · " + conv.assunto : "") })),
      h("div", { classe: "cv-acoes" }, acoes));
  }

  function acao(btn, qual, el) {
    ocupado(btn, function () { return api("POST", "/conversas/" + aberta + "/" + qual).then(function () { return atualizarChat(el, true); }).catch(function (x) { aviso(x.message, true); }); });
  }

  function anexarMsgs(box, lista) {
    var perto = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    lista.forEach(function (m) {
      ultimo = Math.max(ultimo, m.id);
      if (m.de === "sistema") { box.appendChild(h("div", { classe: "cv-sis", texto: m.texto })); return; }
      var quem = m.de === "visitante" ? (conv.nome || "Visitante") : m.de === "ia" ? "Atendimento automático (IA)" : (m.autor || "Equipe") + " (equipe)";
      box.appendChild(h("div", { classe: "cv-m cv-" + m.de },
        h("div", { classe: "cv-q" }, h("span", { texto: quem }), h("span", { texto: hora(m.criado_em) })),
        h("div", { classe: "cv-t", texto: m.texto })));
    });
    if (perto || lista.length) box.scrollTop = box.scrollHeight;
  }

  function atualizarChat(el, info) {
    return api("GET", "/conversas/" + aberta + "?depois=" + ultimo).then(function (r) {
      var mudou = !conv || r.conversa.status !== conv.status || r.conversa.atendente_id !== conv.atendente_id;
      conv = r.conversa;
      var box = el.querySelector(".cv-msgs");
      if (box) anexarMsgs(box, r.mensagens);
      if (info || mudou) { var inf = el.querySelector(".cv-info"); if (inf) desenharInfo(inf, el); }
    }).catch(function () {});
  }

  window.addEventListener("hashchange", function () { if (!/^#\/conversas/.test(location.hash)) parar(); });
  window.ANAPCONV = { tela: tela };
})();
