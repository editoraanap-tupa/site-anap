/* Financeiro e Contabilidade do painel ANAP. Todo texto digitado entra por textContent (nunca innerHTML). */
(function () {
  "use strict";
  var A = function () { return window.ANAP; };
  function h() { return A().h.apply(null, arguments); }
  function api(m, u, c) { return A().api(m, u, c); }
  function aviso(t, mau) { return A().aviso(t, mau); }
  function ocupado(b, f) { return A().ocupado(b, f); }

  var OP = null; // opções (documentos, formas, categorias, contas, cartões, config)
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  // ---------- utilidades ----------
  function brl(v) { return "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function lerValor(t) {
    var s = String(t || "").replace(/[^\d,.-]/g, "");
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    var n = Number(s); return isNaN(n) ? 0 : n;
  }
  function valorCampo(v) { return v ? Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ""; }
  function dataBR(d) { return d ? String(d).slice(0, 10).split("-").reverse().join("/") : ""; }
  function hoje() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function mesAtual() { return hoje().slice(0, 7); }
  function mesAnterior() { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function nomeMes(m) { return MESES[Number(m.slice(5, 7)) - 1] + " de " + m.slice(0, 4); }
  function tamanho(b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  function campo(rot, el, ajuda) { return h("div", { classe: "campo" }, h("label", { texto: rot }), el, ajuda ? h("div", { classe: "ajuda", texto: ajuda }) : null); }
  function sel(opcoes, atual, attrs) {
    var s = h("select", attrs || null);
    opcoes.forEach(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; s.appendChild(h("option", { value: v, selected: String(v) === String(atual), texto: t })); });
    return s;
  }
  function kpi(rot, val, sub, cls) { return h("div", { classe: "card fkpi" + (cls ? " " + cls : "") }, h("div", { classe: "rot", texto: rot }), h("div", { classe: "val", texto: val }), sub ? h("div", { classe: "sub", texto: sub }) : null); }
  function enviarArquivo(url, arquivo) {
    if (arquivo.size > 10 * 1048576) return Promise.reject(new Error(arquivo.name + ": maior que 10 MB."));
    return fetch("/api" + url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": arquivo.type || "application/octet-stream", "X-Nome": encodeURIComponent(arquivo.name) }, body: arquivo })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(arquivo.name + ": " + (d.erro || "erro " + r.status)); return d; }); });
  }
  function enviarVarios(urlFn, arquivos) {
    var lista = Array.prototype.slice.call(arquivos || []), feitos = 0, erros = [];
    return lista.reduce(function (p, f) { return p.then(function () { return enviarArquivo(urlFn(f), f).then(function () { feitos++; }, function (e) { erros.push(e.message); }); }); }, Promise.resolve())
      .then(function () { if (erros.length) aviso(erros.join(" · "), true); return feitos; });
  }
  function carregarOpcoes(forcar) { if (OP && !forcar) return Promise.resolve(OP); return api("GET", "/financeiro/opcoes").then(function (o) { OP = o; return o; }); }
  var ACEITA = "application/pdf,image/jpeg,image/png";

  // ---------- moldura do Financeiro (cada item do submenu é uma tela) ----------
  var ABAS = [["", "Despesas e entradas"], ["extratos", "Extratos bancários"], ["recibos", "Recibos"], ["envio", "Enviar à contabilidade"], ["config", "Configurações"]];
  function telaFin(aba, titulo, sub, extra, corpo) {
    A().render("financeiro", [
      h("div", { classe: "migalha" }, h("span", { texto: "Financeiro" }), " › ", h("span", { texto: (ABAS.filter(function (a) { return a[0] === aba; })[0] || ["", titulo])[1] })),
      h("div", { classe: "fcab" }, h("div", null, h("h2", { texto: titulo }), sub ? h("p", { classe: "ajuda", style: "margin-top:-10px", texto: sub }) : null), extra || null),
      corpo,
    ]);
    document.title = titulo + " · Financeiro ANAP";
  }
  function seletorMes(mes, base) {
    var i = h("input", { type: "month", value: mes, "aria-label": "Mês" });
    var b = h("button", { classe: "btn sec", type: "button", texto: "Ver", onclick: function () { if (i.value) location.hash = base + i.value; } });
    i.addEventListener("change", function () { if (i.value) location.hash = base + i.value; });
    return h("div", { classe: "linha" }, i, b);
  }

  // ---------- Despesas e entradas ----------
  function telaLancamentos(mes, editarId) {
    mes = /^\d{4}-\d{2}$/.test(mes || "") ? mes : mesAtual();
    Promise.all([carregarOpcoes(), api("GET", "/financeiro/periodo/" + mes), editarId ? api("GET", "/financeiro/lancamentos/" + editarId) : null]).then(function (r) {
      var o = r[0], d = r[1], ed = r[2];
      var aPagarMes = d.aPagar.filter(function (x) { return x.data.slice(0, 7) === mes; });
      var vencidas = d.aPagar.filter(function (x) { return x.vencida; });
      var semNota = d.itens.filter(function (x) { return x.tipo === "saida" && !x.n_arquivos; });
      var form = formLancamento(o, ed, mes);
      telaFin("", "Despesas", "Tudo o que a ANAP gasta. O que está pago entra na planilha do mês da contabilidade.", seletorMes(mes, "#/financeiro/"), [
        d.situacao && d.situacao.enviado_em ? h("div", { classe: "alerta ok", texto: "Este mês já foi enviado à contabilidade em " + A().quando(d.situacao.enviado_em) + ". Se corrigir algo, envie de novo em \"Enviar à contabilidade\"." }) : null,
        h("div", { classe: "grade g4" },
          kpi("Pagas em " + MESES[Number(mes.slice(5)) - 1], brl(d.totalDespesas), "entram na planilha do mês"),
          kpi("A pagar", brl(aPagarMes.reduce(function (s, x) { return s + x.valor; }, 0)), "ainda não entram na planilha"),
          kpi("Vencidas", brl(vencidas.reduce(function (s, x) { return s + x.valor; }, 0)), vencidas.length ? vencidas.length + " conta(s) passaram da data" : "nenhuma passou da data", vencidas.length ? "mau" : ""),
          kpi("Saldo do caixa", brl(d.saldoFinal), "no fim do mês (anterior: " + brl(d.saldoAnterior) + ")")),
        form,
        semNota.length ? h("div", { classe: "alerta", texto: semNota.length + " despesa(s) deste mês ainda sem nota ou comprovante anexado." }) : null,
        d.aPagar.length ? h("div", { classe: "card", style: "margin-top:16px" },
          h("h3", { texto: "A pagar" }),
          tabela(["Vencimento", "Despesa", "Pagamento", "Nota", "Valor", ""], d.aPagar.map(function (l) {
            return h("tr", { classe: l.vencida ? "vencida" : "" },
              h("td", { texto: dataBR(l.data) + (l.vencida ? " · vencida" : "") }), celDesc(l), h("td", { texto: l.pagamento }), celNota(l, mes), h("td", { classe: "num", texto: brl(l.valor) }),
              h("td", { classe: "acoes" },
                h("button", { classe: "btn peq", type: "button", texto: "Marcar como pago", onclick: function () { marcarPago(l, mes); } }),
                h("a", { classe: "btn sec peq", href: "#/financeiro/" + mes + "/editar/" + l.id, texto: "Corrigir" })));
          }))) : null,
        h("div", { classe: "card", style: "margin-top:16px" },
          h("div", { classe: "linha" }, h("h3", { texto: "Pagas e entradas em " + nomeMes(mes) }),
            h("a", { classe: "btn sec peq direita", href: "/api/financeiro/periodo/" + mes + "/planilha.xlsx", texto: "Baixar planilha do mês" })),
          d.itens.length ? tabela(["Data", "Lançamento", "Pagamento", "Nota", "Valor", "Caixa", ""], d.itens.map(function (l) {
            return h("tr", { classe: l.tipo === "entrada" ? "entrada" : "" },
              h("td", { texto: dataBR(l.data) }), celDesc(l), h("td", { texto: l.pagamento }), celNota(l, mes),
              h("td", { classe: "num", texto: (l.tipo === "entrada" ? "+ " : "") + brl(l.valor) }), h("td", { classe: "num cinza", texto: brl(l.saldo) }),
              h("td", { classe: "acoes" },
                h("a", { classe: "btn sec peq", href: "#/financeiro/" + mes + "/editar/" + l.id, texto: "Corrigir" }),
                h("button", { classe: "btn perigo peq", type: "button", texto: "Excluir", onclick: function () {
                  if (!confirm("Excluir \"" + l.descricao + "\" (" + brl(l.valor) + ") e as notas anexadas?")) return;
                  api("DELETE", "/financeiro/lancamentos/" + l.id).then(function () { aviso("Lançamento excluído."); telaLancamentos(mes); }).catch(function (e) { aviso(e.message, true); });
                } })));
          })) : h("div", { classe: "vazio", texto: "Nenhum lançamento pago neste mês." })),
      ]);
      if (ed) form.scrollIntoView({ behavior: "smooth", block: "start" });
    }).catch(function (e) { aviso(e.message, true); });
  }
  function tabela(cab, linhas) {
    return h("div", { classe: "rolar" }, h("table", { classe: "ftab" }, h("thead", null, h("tr", null, cab.map(function (c) { return h("th", { texto: c }); }))), h("tbody", null, linhas)));
  }
  function celDesc(l) {
    var sub = [l.categoria, l.documento].filter(Boolean).join(" · ");
    return h("td", null, h("strong", { texto: l.descricao }), sub ? h("div", { classe: "ajuda", style: "margin:0", texto: sub }) : null,
      l.observacao ? h("div", { classe: "ajuda", style: "margin:0", texto: l.observacao }) : null,
      l.alterado_apos_envio ? h("span", { classe: "etq s-aguardando", texto: "alterado depois do envio" }) : null);
  }
  function celNota(l, mes) {
    var inp = h("input", { type: "file", multiple: true, accept: ACEITA, classe: "sr-only" });
    inp.addEventListener("change", function () {
      enviarVarios(function () { return "/financeiro/lancamentos/" + l.id + "/arquivos"; }, inp.files).then(function (n) { if (n) aviso(n + " arquivo(s) anexado(s)."); telaLancamentos(mes); });
    });
    var lbl = h("label", { classe: "lnk-anexar" }, inp, l.n_arquivos ? "+ anexar" : "Anexar nota");
    if (!l.n_arquivos) return h("td", null, l.tipo === "saida" ? h("span", { classe: "sem-nota", texto: "sem nota · " }) : null, lbl);
    return h("td", null, h("a", { href: "#/financeiro/" + mes + "/editar/" + l.id, texto: l.n_arquivos + " arquivo(s)" }), " · ", lbl);
  }
  function marcarPago(l, mes) {
    api("GET", "/financeiro/lancamentos/" + l.id).then(function (x) {
      var dt = prompt("Data do pagamento (dd/mm/aaaa):", dataBR(hoje()));
      if (!dt) return;
      var p = dt.trim().split("/"); if (p.length !== 3) return aviso("Use dd/mm/aaaa.", true);
      x.data = p[2] + "-" + p[1].padStart(2, "0") + "-" + p[0].padStart(2, "0"); x.situacao = "pago";
      return api("PUT", "/financeiro/lancamentos/" + l.id, x).then(function () { aviso("Marcado como pago."); telaLancamentos(mes); });
    }).catch(function (e) { aviso(e.message, true); });
  }

  function formLancamento(o, ed, mes) {
    var tipo = ed ? ed.tipo : "saida";
    var bS = h("button", { type: "button", texto: "Despesa" }), bE = h("button", { type: "button", texto: "Entrada no caixa (saque, recebimento)" });
    var desc = h("input", { type: "text", list: "fin-forn", maxlength: 400, placeholder: "Ex.: Escritório de contabilidade, internet, papelaria", value: ed ? ed.descricao : "" });
    var dl = h("datalist", { id: "fin-forn" }, (o.fornecedores || []).map(function (f) { return h("option", { value: f.descricao }); }));
    var cat = h("input", { type: "text", list: "fin-cat", maxlength: 80, value: ed ? ed.categoria : "", placeholder: "Escolha ou escreva" });
    var dlc = h("datalist", { id: "fin-cat" }, o.categorias.map(function (c) { return h("option", { value: c }); }));
    var valor = h("input", { type: "text", inputmode: "decimal", placeholder: "0,00", value: ed ? valorCampo(ed.valor) : "" });
    var situacao = sel([["pago", "Já paguei"], ["a_pagar", "A pagar"]], ed ? ed.situacao : "pago");
    var data = h("input", { type: "date", value: ed ? String(ed.data).slice(0, 10) : (mes === mesAtual() ? hoje() : mes + "-01") });
    var docTipo = sel([["", "Sem documento"]].concat(o.documentos.map(function (x) { return [x, x]; })), ed ? ed.documento_tipo : "Nota fiscal");
    var docNum = h("input", { type: "text", maxlength: 60, placeholder: "Nº da nota, do cupom, da fatura…", value: ed ? ed.documento_numero : "" });
    var forma = h("select");
    var cartao = sel(o.cartoes.length ? o.cartoes : ["Cartão"], "");
    var venc = h("input", { type: "text", maxlength: 10, placeholder: "dd/mm" });
    var detalhe = h("input", { type: "text", maxlength: 150 });
    var dividido = h("input", { type: "checkbox", checked: !!(ed && ed.pagamento_total) });
    var total = h("input", { type: "text", inputmode: "decimal", placeholder: "Valor total do PIX/cheque", value: ed && ed.pagamento_total ? valorCampo(ed.pagamento_total) : "" });
    var obs = h("input", { type: "text", maxlength: 1000, value: ed ? ed.observacao : "", placeholder: "Opcional" });
    var arq = h("input", { type: "file", multiple: true, accept: ACEITA });
    if (ed && ed.forma === "cartao" && ed.forma_detalhe) {
      var m = ed.forma_detalhe.match(/^(.*?)\s*-\s*Venc\s*-\s*(\S+)/i);
      if (m) { cartao.value = m[1]; venc.value = m[2]; if (cartao.value !== m[1]) { cartao.appendChild(h("option", { value: m[1], texto: m[1] })); cartao.value = m[1]; } }
    } else if (ed) detalhe.value = ed.forma_detalhe || "";

    var cxCartao = h("div", { classe: "campo" }, h("label", { texto: "Cartão e vencimento da fatura" }), h("div", { classe: "linha", style: "flex-wrap:nowrap" }, cartao, venc));
    var cxDet = campo("Detalhe", detalhe);
    var cxDiv = h("div", { classe: "campo" }, h("label", { classe: "chk", style: "margin-top:30px" }, dividido, "Um só pagamento para várias notas"), total);
    var cxDoc = [campo("Documento", docTipo), campo("Número do documento", docNum)];
    var cxSit = campo("Situação", situacao);
    function montarFormas() {
      var f = tipo === "entrada" ? o.formasEntrada : o.formasSaida, atual = ed && ed.tipo === tipo ? ed.forma : "";
      forma.replaceChildren.apply(forma, Object.keys(f).map(function (k) { return h("option", { value: k, selected: k === atual, texto: f[k] }); }));
    }
    function ajustar() {
      bS.className = tipo === "saida" ? "ativo" : ""; bE.className = tipo === "entrada" ? "ativo" : "";
      var fm = forma.value;
      cxCartao.style.display = fm === "cartao" ? "" : "none";
      cxDet.style.display = ["cheque", "transferencia", "recebimento", "outra"].indexOf(fm) >= 0 ? "" : "none";
      detalhe.placeholder = fm === "cheque" ? "Nº do cheque" : fm === "recebimento" ? "De quem / recibo nº" : "Detalhe";
      cxDet.querySelector("label").textContent = fm === "cheque" ? "Nº do cheque" : "Detalhe";
      cxDiv.style.display = ["pix", "cheque", "boleto", "transferencia"].indexOf(fm) >= 0 && tipo === "saida" ? "" : "none";
      total.style.display = dividido.checked ? "" : "none";
      cxDoc.forEach(function (c) { c.style.display = tipo === "saida" ? "" : "none"; });
      cxSit.style.display = tipo === "saida" ? "" : "none";
      desc.placeholder = tipo === "entrada" ? "Ex.: Saque para o caixa, Doação de…" : "Ex.: Escritório de contabilidade, internet, papelaria";
    }
    bS.addEventListener("click", function () { tipo = "saida"; montarFormas(); ajustar(); });
    bE.addEventListener("click", function () { tipo = "entrada"; montarFormas(); if (!desc.value) desc.value = ""; ajustar(); });
    forma.addEventListener("change", ajustar); dividido.addEventListener("change", ajustar);
    // Fornecedor já usado: sugere categoria, documento e forma da última vez.
    desc.addEventListener("change", function () {
      var f = (o.fornecedores || []).filter(function (x) { return x.descricao === desc.value; })[0];
      if (!f || ed) return;
      if (!cat.value && f.categoria) cat.value = f.categoria;
      if (f.documento_tipo) docTipo.value = f.documento_tipo;
      if (f.forma && o.formasSaida[f.forma]) { forma.value = f.forma; ajustar(); }
    });
    montarFormas(); ajustar();

    var btn = h("button", { classe: "btn", type: "submit", texto: ed ? "Salvar correção" : tipo === "entrada" ? "Lançar" : "Lançar despesa" });
    var f = h("form", { classe: "card flanc", onsubmit: function (e) {
      e.preventDefault();
      var fm = forma.value, det = fm === "cartao" ? (cartao.value + (venc.value ? " - Venc - " + venc.value : "")) : (cxDet.style.display === "none" ? "" : detalhe.value);
      var corpo = {
        tipo: tipo, descricao: desc.value, categoria: cat.value, valor: lerValor(valor.value), situacao: tipo === "saida" ? situacao.value : "pago", data: data.value,
        documento_tipo: tipo === "saida" ? docTipo.value : "", documento_numero: tipo === "saida" ? docNum.value : "", forma: fm, forma_detalhe: det,
        pagamento_total: dividido.checked && cxDiv.style.display !== "none" ? lerValor(total.value) : "", observacao: obs.value,
      };
      ocupado(btn, function () {
        return api(ed ? "PUT" : "POST", "/financeiro/lancamentos" + (ed ? "/" + ed.id : ""), corpo).then(function (r) {
          var id = ed ? ed.id : r.id;
          return enviarVarios(function () { return "/financeiro/lancamentos/" + id + "/arquivos"; }, arq.files).then(function () {
            aviso(ed ? "Correção salva." : "Lançado.");
            OP = null;
            var m = corpo.data.slice(0, 7);
            if (location.hash === "#/financeiro/" + m) telaLancamentos(m); else location.hash = "#/financeiro/" + m;
          });
        }).catch(function (x) { aviso(x.message, true); });
      });
    } },
      h("div", { classe: "linha" }, h("h3", { style: "margin:0", texto: ed ? "Corrigir lançamento" : "Lançar" }), h("div", { classe: "abas tipo" }, bS, bE),
        ed ? h("a", { classe: "direita", href: "#/financeiro/" + mes, texto: "Cancelar correção" }) : null),
      h("div", { classe: "fgrade" },
        h("div", { classe: "campo dupla" }, h("label", { texto: "O que foi / de quem comprou" }), desc, dl),
        campo("Valor", valor), cxSit,
        campo("Data do pagamento ou vencimento", data), campo("Categoria", h("div", null, cat, dlc)),
        cxDoc[0], cxDoc[1],
        campo("Forma de pagamento", forma), cxCartao, cxDet, cxDiv,
        h("div", { classe: "campo dupla" }, h("label", { texto: "Observação" }), obs),
        campo("Nota, cupom ou comprovante (PDF ou foto, até 10 MB cada)", arq, ed && ed.arquivos.length ? null : "Pode escolher vários arquivos.")),
      ed && ed.arquivos.length ? h("div", { classe: "anexos" }, h("strong", { texto: "Anexados: " }), ed.arquivos.map(function (a) {
        return h("span", { classe: "anexo" }, h("a", { href: "/api/financeiro/arquivos/" + a.id, target: "_blank", rel: "noopener", texto: a.nome }), " (" + tamanho(a.tamanho) + ") ",
          h("button", { type: "button", classe: "x", title: "Excluir arquivo", "aria-label": "Excluir " + a.nome, texto: "×", onclick: function () {
            if (confirm("Excluir o arquivo " + a.nome + "?")) api("DELETE", "/financeiro/arquivos/" + a.id).then(function () { telaLancamentos(mes, ed.id); }).catch(function (e) { aviso(e.message, true); });
          } }));
      })) : null,
      h("div", { style: "margin-top:14px" }, btn));
    return f;
  }

  // ---------- Extratos ----------
  function telaExtratos(mes) {
    mes = /^\d{4}-\d{2}$/.test(mes || "") ? mes : mesAnterior();
    Promise.all([carregarOpcoes(), api("GET", "/financeiro/periodo/" + mes)]).then(function (r) {
      var o = r[0], d = r[1];
      var contas = o.contas.slice();
      d.extratos.forEach(function (x) { if (contas.indexOf(x.conta) < 0) contas.push(x.conta); });
      telaFin("extratos", "Extratos bancários", "Suba o extrato de cada conta do mês. Eles vão no malote para a contabilidade.", seletorMes(mes, "#/financeiro/extratos/"),
        h("div", { classe: "grade g3" }, contas.map(function (c) {
          var dela = d.extratos.filter(function (x) { return x.conta === c; });
          var inp = h("input", { type: "file", multiple: true, accept: ACEITA, classe: "sr-only" });
          inp.addEventListener("change", function () {
            enviarVarios(function () { return "/financeiro/extratos?mes=" + mes + "&conta=" + encodeURIComponent(c); }, inp.files).then(function (n) { if (n) aviso("Extrato guardado."); telaExtratos(mes); });
          });
          return h("div", { classe: "card extrato" + (dela.length ? " ok" : "") },
            h("h3", { texto: c }),
            h("div", { classe: "ajuda", style: "margin:-4px 0 10px", texto: dela.length ? "Extrato de " + nomeMes(mes) + " guardado" : "Falta o extrato de " + nomeMes(mes) }),
            dela.map(function (x) {
              return h("div", { classe: "anexo-l" }, h("a", { href: "/api/financeiro/arquivos/" + x.id, target: "_blank", rel: "noopener", texto: x.nome }), h("span", { classe: "ajuda", style: "margin:0", texto: tamanho(x.tamanho) }),
                h("button", { type: "button", classe: "x", "aria-label": "Excluir " + x.nome, texto: "×", onclick: function () {
                  if (confirm("Excluir o extrato " + x.nome + "?")) api("DELETE", "/financeiro/arquivos/" + x.id).then(function () { telaExtratos(mes); }).catch(function (e) { aviso(e.message, true); });
                } }));
            }),
            h("label", { classe: "btn sec peq", style: "margin-top:10px" }, inp, dela.length ? "Subir outro arquivo" : "Subir extrato (PDF)"));
        })));
    }).catch(function (e) { aviso(e.message, true); });
  }

  // ---------- Recibos ----------
  function telaRecibos(ano) {
    ano = /^\d{4}$/.test(ano || "") ? ano : String(new Date().getFullYear());
    Promise.all([api("GET", "/financeiro/recibos?periodo=" + ano), api("GET", "/financeiro/recibos-config?ano=" + ano)]).then(function (r) {
      var lista = r[0].itens, c = r[1];
      var nome = h("input", { type: "text", maxlength: 200, placeholder: "Nome completo ou razão social" });
      var doc = h("input", { type: "text", maxlength: 30, inputmode: "numeric", placeholder: "CPF ou CNPJ" });
      var end = h("input", { type: "text", maxlength: 300, placeholder: "Rua, número, bairro, cidade-UF, CEP" });
      var email = h("input", { type: "email", maxlength: 190, placeholder: "Para mandar o recibo" });
      var valor = h("input", { type: "text", inputmode: "decimal", placeholder: "0,00" });
      var ref = h("textarea", { maxlength: 600, style: "min-height:70px", placeholder: "Ex.: inscrição no V Congresso Latino-americano de Desenvolvimento Sustentável" });
      var forma = h("input", { type: "text", maxlength: 80, list: "rec-forma", placeholder: "Opcional: PIX, dinheiro, transferência…" });
      var dlf = h("datalist", { id: "rec-forma" }, ["PIX", "Dinheiro", "Transferência bancária", "Depósito bancário", "Boleto"].map(function (x) { return h("option", { value: x }); }));
      var data = h("input", { type: "date", value: hoje() });
      var mandar = h("input", { type: "checkbox", checked: true });
      var prox = h("strong", { texto: ano + "-" + String(c.proximo).padStart(3, "0") });
      data.addEventListener("change", function () {
        var a = data.value.slice(0, 4);
        if (a && a !== ano) api("GET", "/financeiro/recibos-config?ano=" + a).then(function (x) { prox.textContent = a + "-" + String(x.proximo).padStart(3, "0"); });
        else prox.textContent = ano + "-" + String(c.proximo).padStart(3, "0");
      });
      var btn = h("button", { classe: "btn", type: "submit", texto: "Gerar recibo" });
      var f = h("form", { classe: "card", onsubmit: function (e) {
        e.preventDefault();
        if (mandar.checked && !email.value) return aviso("Informe o e-mail ou desmarque o envio por e-mail.", true);
        ocupado(btn, function () {
          return api("POST", "/financeiro/recibos", { nome: nome.value, documento: doc.value, endereco: end.value, email: email.value, valor: lerValor(valor.value), referente: ref.value, forma: forma.value, data: data.value, enviar: mandar.checked })
            .then(function (x) {
              if (x.envio && !x.envio.ok) aviso("Recibo " + x.numero + " gerado, mas o e-mail não saiu: " + x.envio.erro, true);
              else aviso("Recibo " + x.numero + " gerado" + (x.envio ? " e enviado para " + email.value : "") + ".");
              window.open("/api/financeiro/recibos/" + x.id + "/pdf", "_blank", "noopener");
              telaRecibos(data.value.slice(0, 4));
            }).catch(function (x) { aviso(x.message, true); });
        });
      } },
        h("div", { classe: "linha" }, h("h3", { style: "margin:0", texto: "Novo recibo" }), h("span", { classe: "direita ajuda", style: "margin:0" }, "Próximo número: ", prox)),
        h("div", { classe: "fgrade" },
          h("div", { classe: "campo dupla" }, h("label", { texto: "Recebemos de" }), nome),
          campo("CPF ou CNPJ", doc), campo("Valor", valor),
          h("div", { classe: "campo dupla" }, h("label", { texto: "Endereço" }), end),
          campo("E-mail", email), campo("Data", data),
          h("div", { classe: "campo inteira" }, h("label", { texto: "Referente a" }), ref),
          h("div", { classe: "campo dupla" }, h("label", { texto: "Forma de pagamento" }), forma, dlf)),
        h("label", { classe: "chk", style: "margin-top:12px" }, mandar, "Mandar o recibo em PDF para o e-mail acima"),
        h("div", { style: "margin-top:12px" }, btn));

      var anos = []; for (var a = new Date().getFullYear() + 1; a >= 2026; a--) anos.push(String(a));
      var selAno = sel(anos, ano, { "aria-label": "Ano", onchange: function () { location.hash = "#/financeiro/recibos/" + selAno.value; } });
      telaFin("recibos", "Recibos", "Recibos numerados da ANAP (ano + sequência), com logo e dados da associação.", selAno, [
        f,
        h("div", { classe: "card", style: "margin-top:16px" },
          h("h3", { texto: "Recibos de " + ano }),
          lista.length ? tabela(["Número", "Data", "Recebido de", "Referente a", "Valor", "E-mail", ""], lista.slice().reverse().map(function (x) {
            return h("tr", { classe: x.cancelado ? "cancelado" : "" },
              h("td", null, h("strong", { texto: x.numero }), x.cancelado ? h("div", { classe: "etq s-arquivada", texto: "cancelado" }) : null),
              h("td", { texto: dataBR(x.data) }), h("td", { texto: x.nome }), h("td", { texto: x.referente }), h("td", { classe: "num", texto: brl(x.valor) }),
              h("td", { classe: "ajuda" }, x.enviado_em ? "enviado " + A().quando(x.enviado_em) : x.envio_erro ? h("span", { classe: "sem-nota", texto: "não saiu: " + x.envio_erro }) : x.email ? "não enviado" : "sem e-mail"),
              h("td", { classe: "acoes" },
                h("a", { classe: "btn sec peq", href: "/api/financeiro/recibos/" + x.id + "/pdf", target: "_blank", rel: "noopener", texto: "Ver PDF" }),
                x.cancelado ? null : h("button", { classe: "btn sec peq", type: "button", texto: x.enviado_em ? "Reenviar" : "Enviar", onclick: function (ev) {
                  var em = prompt("Mandar o recibo " + x.numero + " para:", x.email || "");
                  if (!em) return;
                  ocupado(ev.target, function () { return api("POST", "/financeiro/recibos/" + x.id + "/enviar", { email: em }).then(function () { aviso("Recibo enviado."); telaRecibos(ano); }).catch(function (e) { aviso(e.message, true); }); });
                } }),
                x.cancelado ? null : h("button", { classe: "btn perigo peq", type: "button", texto: "Cancelar", onclick: function () {
                  var mot = prompt("Cancelar o recibo " + x.numero + "? O número fica reservado e o PDF sai marcado como CANCELADO.\n\nMotivo:");
                  if (mot === null) return;
                  api("POST", "/financeiro/recibos/" + x.id + "/cancelar", { motivo: mot }).then(function () { aviso("Recibo cancelado."); telaRecibos(ano); }).catch(function (e) { aviso(e.message, true); });
                } })));
          })) : h("div", { classe: "vazio", texto: "Nenhum recibo em " + ano + ". O primeiro será o " + ano + "-001." })),
        cardAssinatura(),
        formEmitente(c),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }
  function formEmitente(c) {
    var campos = [["rec_emitente", "Nome da associação"], ["rec_cnpj", "CNPJ"], ["rec_endereco", "Endereço"], ["rec_contato", "Telefone, e-mail e site"], ["rec_cidade", "Cidade (para a data)"], ["rec_assinante", "Quem assina (opcional)"], ["rec_cargo", "Cargo de quem assina (opcional)"]];
    var els = {};
    var btn = h("button", { classe: "btn sec peq", type: "button", texto: "Salvar dados do recibo", onclick: function () {
      var b = {}; Object.keys(els).forEach(function (k) { b[k] = els[k].value; });
      ocupado(btn, function () { return api("PUT", "/financeiro/recibos-config", b).then(function () { aviso("Dados do recibo salvos."); }).catch(function (e) { aviso(e.message, true); }); });
    } });
    return h("details", { classe: "card", style: "margin-top:16px" }, h("summary", null, h("strong", { texto: "Dados da ANAP que saem no recibo" })),
      h("div", { classe: "fgrade" }, campos.map(function (x) { els[x[0]] = h("input", { type: "text", value: c[x[0]] || "", maxlength: 300 }); return h("div", { classe: "campo dupla" }, h("label", { texto: x[1] }), els[x[0]]); })),
      h("div", { style: "margin-top:12px" }, btn));
  }

  // Assinatura do recibo: a imagem é limpa no navegador (fundo branco vira transparente e as bordas são cortadas).
  function cardAssinatura() {
    var prev = h("div", { classe: "ass-prev" }, h("span", { classe: "ajuda", texto: "Carregando…" }));
    var inp = h("input", { type: "file", accept: "image/png,image/jpeg", classe: "sr-only" });
    function mostrar() {
      fetch("/api/financeiro/recibos-assinatura?t=" + Date.now(), { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) { prev.replaceChildren(h("span", { classe: "ajuda", texto: "Nenhuma assinatura ainda. O recibo sai só com a linha para assinar à mão." })); return; }
        return r.blob().then(function (b) {
          return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.readAsDataURL(b); });
        }).then(function (url) {
          if (!url) return;
          prev.replaceChildren(h("img", { src: url, alt: "Assinatura" }),
            h("button", { classe: "btn perigo peq", type: "button", texto: "Tirar assinatura", onclick: function () {
              if (confirm("Tirar a assinatura dos próximos recibos?")) api("DELETE", "/financeiro/recibos-assinatura").then(mostrar).catch(function (e) { aviso(e.message, true); });
            } }));
        });
      });
    }
    inp.addEventListener("change", function () {
      var f = inp.files[0]; if (!f) return;
      var img = new Image();
      img.onload = function () {
        var esc = Math.min(1, 1200 / img.width), w = Math.round(img.width * esc), hh = Math.round(img.height * esc);
        var cv = document.createElement("canvas"); cv.width = w; cv.height = hh;
        var cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, w, hh);
        var d = cx.getImageData(0, 0, w, hh), px = d.data, x0 = w, y0 = hh, x1 = -1, y1 = -1;
        for (var y = 0; y < hh; y++) for (var x = 0; x < w; x++) {
          var i = (y * w + x) * 4, lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          if (lum > 190) px[i + 3] = 0;
          else { px[i + 3] = Math.min(255, Math.round((190 - lum) * 2.2) + 60); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
        if (x1 < 0) return aviso("Não encontrei a assinatura na imagem.", true);
        cx.putImageData(d, 0, 0);
        var m = 6, cw = Math.min(w, x1 - x0 + 2 * m), ch = Math.min(hh, y1 - y0 + 2 * m);
        var out = document.createElement("canvas"); out.width = cw; out.height = ch;
        out.getContext("2d").drawImage(cv, Math.max(0, x0 - m), Math.max(0, y0 - m), cw, ch, 0, 0, cw, ch);
        out.toBlob(function (b) {
          fetch("/api/financeiro/recibos-assinatura", { method: "PUT", credentials: "same-origin", headers: { "Content-Type": "image/png" }, body: b })
            .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.erro || "Erro"); }); })
            .then(function () { aviso("Assinatura guardada. Os próximos recibos já saem assinados."); mostrar(); })
            .catch(function (e) { aviso(e.message, true); });
        }, "image/png");
      };
      img.onerror = function () { aviso("Não consegui abrir a imagem. Use PNG ou JPG.", true); };
      // A política de segurança do painel só aceita imagens data:, então lemos o arquivo assim.
      var fr = new FileReader(); fr.onload = function () { img.src = fr.result; }; fr.readAsDataURL(f);
    });
    mostrar();
    return h("div", { classe: "card", style: "margin-top:16px" },
      h("h3", { texto: "Assinatura do recibo" }),
      h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Foto ou digitalização da assinatura em papel branco. Ela fica guardada só no painel e sai acima da linha, com o nome e o cargo de quem assina (em \"Dados da ANAP que saem no recibo\")." }),
      prev, h("label", { classe: "btn sec peq", style: "margin-top:10px" }, inp, "Escolher imagem da assinatura"));
  }

  // ---------- Enviar à contabilidade ----------
  function telaEnvio(mes) {
    mes = /^\d{4}-\d{2}$/.test(mes || "") ? mes : mesAnterior();
    Promise.all([carregarOpcoes(true), api("GET", "/financeiro/periodo/" + mes), api("GET", "/financeiro/meses")]).then(function (r) {
      var o = r[0], d = r[1], meses = r[2].itens, cfg = o.config;
      var st = d.situacao || {};
      var semNota = d.itens.filter(function (x) { return x.tipo === "saida" && !x.n_arquivos; });
      var faltam = o.contas.filter(function (c) { return !d.extratos.some(function (x) { return x.conta === c; }); });
      var alterados = d.itens.filter(function (x) { return x.alterado_apos_envio; });
      var btnEnv = h("button", { classe: "btn", type: "button", texto: st.enviado_em ? "Enviar de novo" : "Enviar à contabilidade agora", disabled: !o.emailConfigurado || !d.itens.length, onclick: function () {
        var av = [];
        if (semNota.length) av.push(semNota.length + " despesa(s) sem nota");
        if (faltam.length) av.push("faltam extratos: " + faltam.join(", "));
        if (!confirm("Enviar a planilha e o malote de " + nomeMes(mes) + " para " + cfg.fin_email_contab + "?" + (av.length ? "\n\nAtenção: " + av.join("; ") + "." : ""))) return;
        ocupado(btnEnv, function () { return api("POST", "/financeiro/enviar/" + mes).then(function () { aviso("Enviado à contabilidade."); telaEnvio(mes); }).catch(function (e) { aviso(e.message, true); }); });
      } });
      var item = function (ok, t) { return h("li", { classe: ok ? "ok" : "falta", texto: t }); };
      telaFin("envio", "Enviar à contabilidade", "Todo dia " + cfg.fin_dia_envio + " fecha o mês anterior: planilha, notas, extratos e recibos vão para " + (cfg.fin_nome_contab || "a contabilidade") + ".", seletorMes(mes, "#/financeiro/envio/"), [
        !o.emailConfigurado ? h("div", { classe: "alerta", texto: "O envio de e-mails ainda não está configurado no servidor (falta a senha de app do Gmail). Dá para baixar a planilha e o malote e mandar à mão." }) : null,
        h("div", { classe: "grade g2" },
          h("div", { classe: "card" },
            h("h3", { texto: "Malote de " + nomeMes(mes) }),
            h("ul", { classe: "conferir" },
              item(d.itens.length, d.itens.length + " lançamento(s) pagos · despesas " + brl(d.totalDespesas)),
              item(!semNota.length, semNota.length ? semNota.length + " despesa(s) sem nota ou comprovante" : "Todas as despesas com nota ou comprovante (" + d.arquivos.length + " arquivo(s))"),
              item(!faltam.length, faltam.length ? "Faltam extratos: " + faltam.join(", ") : "Extratos das " + o.contas.length + " contas guardados"),
              item(true, d.recibos.length + " recibo(s) emitido(s) pela ANAP"),
              item(true, "Saldo do caixa: " + brl(d.saldoAnterior) + " → " + brl(d.saldoFinal)),
              alterados.length ? item(false, alterados.length + " lançamento(s) alterado(s) depois do último envio") : null),
            semNota.length ? h("details", null, h("summary", { texto: "Ver despesas sem nota" }), h("ul", null, semNota.map(function (l) { return h("li", null, h("a", { href: "#/financeiro/" + mes + "/editar/" + l.id, texto: dataBR(l.data) + " – " + l.descricao + " – " + brl(l.valor) })); }))) : null,
            h("div", { classe: "linha", style: "margin-top:14px" },
              h("a", { classe: "btn sec", href: "/api/financeiro/periodo/" + mes + "/planilha.xlsx", texto: "Baixar planilha" }),
              h("a", { classe: "btn sec", href: "/api/financeiro/periodo/" + mes + "/malote.zip", texto: "Baixar malote (ZIP)" }), btnEnv),
            h("p", { classe: "ajuda", texto: st.enviado_em ? "Enviado em " + A().quando(st.enviado_em) + " para " + (st.enviado_para || "") + "." : st.envio_erro ? "Última tentativa falhou: " + st.envio_erro : "Ainda não enviado." }),
            st.conferido_em ? h("div", { classe: "alerta ok", texto: "Conferido pela contabilidade (" + (st.conferido_por || "") + ") em " + A().quando(st.conferido_em) + "." }) : null,
            st.obs_contab ? h("div", { classe: "alerta", texto: "Observação da contabilidade: " + st.obs_contab }) : null),
          h("div", { classe: "card" },
            h("h3", { texto: "Meses" }),
            meses.length ? tabela(["Mês", "Lançamentos", "Despesas", "Extratos", "Situação"], meses.map(function (m) {
              return h("tr", { classe: m.mes === mes ? "sel" : "" }, h("td", null, h("a", { href: "#/financeiro/envio/" + m.mes, texto: m.nome })), h("td", { classe: "num", texto: m.lancamentos }),
                h("td", { classe: "num", texto: brl(m.despesas) }), h("td", { classe: "num", texto: m.extratos }),
                h("td", null, m.conferido_em ? h("span", { classe: "etq s-respondida", texto: "conferido" }) : m.enviado_em ? h("span", { classe: "etq s-respondida_ia", texto: "enviado" }) : h("span", { classe: "etq s-aguardando", texto: "a enviar" })));
            })) : h("div", { classe: "vazio", texto: "Nenhum mês com lançamentos ainda." }),
            h("p", { style: "margin-top:12px" }, h("a", { href: "/api/financeiro/periodo/" + mes.slice(0, 4) + "/planilha.xlsx", texto: "Baixar a planilha do ano de " + mes.slice(0, 4) + " inteiro" })))),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }

  // ---------- Configurações ----------
  function telaConfig() {
    var ano = String(new Date().getFullYear());
    Promise.all([carregarOpcoes(true), api("GET", "/financeiro/acessos"), api("GET", "/financeiro/saldo/" + ano), api("GET", "/financeiro/auditoria")]).then(function (r) {
      var o = r[0], acessos = r[1].itens, saldo = r[2], c = o.config, aud = r[3];
      var els = {};
      function inp(k, attrs) { els[k] = h("input", Object.assign({ type: "text", value: c[k] || "" }, attrs || {})); return els[k]; }
      var auto = h("input", { type: "checkbox", checked: c.fin_envio_auto === "1" });
      var contas = h("textarea", { style: "min-height:80px" }); contas.value = c.fin_contas || "";
      var cartoes = h("textarea", { style: "min-height:60px" }); cartoes.value = c.fin_cartoes || "";
      var cats = h("textarea", { style: "min-height:160px" }); cats.value = c.fin_categorias || "";
      var btn = h("button", { classe: "btn", type: "button", texto: "Salvar", onclick: function () {
        var b = { fin_envio_auto: auto.checked, fin_contas: contas.value, fin_cartoes: cartoes.value, fin_categorias: cats.value };
        Object.keys(els).forEach(function (k) { b[k] = els[k].value; });
        ocupado(btn, function () { return api("PUT", "/financeiro/config", b).then(function () { aviso("Configurações salvas."); OP = null; telaConfig(); }).catch(function (e) { aviso(e.message, true); }); });
      } });

      // acesso da contabilidade
      var anome = h("input", { type: "text", value: acessos.length ? "" : (c.fin_nome_contab || "").split(" ")[0], placeholder: "Nome" });
      var aemail = h("input", { type: "email", value: acessos.length ? "" : c.fin_email_contab || "", placeholder: "E-mail" });
      var senhaBox = h("div");
      function mostrarSenha(email, senha) {
        senhaBox.replaceChildren(h("div", { classe: "alerta ok" }, "Acesso pronto. Passe para o escritório: endereço ", h("strong", { texto: location.origin + "/painel/" }), ", e-mail ", h("strong", { texto: email }), " e senha provisória ", h("strong", { classe: "senha", texto: senha }), ". No primeiro acesso a pessoa cria a própria senha. Esta senha não aparece de novo."));
      }
      var bAc = h("button", { classe: "btn sec", type: "button", texto: "Criar acesso", onclick: function () {
        ocupado(bAc, function () { return api("POST", "/financeiro/acessos", { nome: anome.value, email: aemail.value }).then(function (x) { var em = aemail.value; telaConfigDepois(function () { mostrarSenha(em, x.senha); }); }).catch(function (e) { aviso(e.message, true); }); });
      } });
      var importar = cardImportar();
      var bSaldo, vSaldo = h("input", { type: "text", inputmode: "decimal", value: saldo.informado === "" ? "" : valorCampo(saldo.informado), placeholder: valorCampo(saldo.calculado) || "0,00" });
      bSaldo = h("button", { classe: "btn sec peq", type: "button", texto: "Salvar saldo", onclick: function () {
        ocupado(bSaldo, function () { return api("PUT", "/financeiro/saldo/" + ano, { valor: vSaldo.value === "" ? "" : lerValor(vSaldo.value) }).then(function () { aviso("Saldo salvo."); }).catch(function (e) { aviso(e.message, true); }); });
      } });

      telaFin("config", "Configurações do financeiro", null, null, [
        h("div", { classe: "card" },
          h("h3", { texto: "Escritório de contabilidade" }),
          h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Ligado o envio automático, todo dia " + c.fin_dia_envio + " o painel manda ao escritório a planilha e o malote do mês anterior. Desligado, você recebe um lembrete e envia com um clique." }),
          h("div", { classe: "fgrade" },
            campo("Nome do escritório", inp("fin_nome_contab")), campo("CNPJ", inp("fin_cnpj_contab")), campo("Razão social", inp("fin_razao_contab")), campo("Endereço", inp("fin_end_contab")),
            campo("Telefone", inp("fin_tel_contab")), campo("E-mail do escritório", inp("fin_email_contab", { type: "email" })), campo("Mandar cópia para mim em", inp("fin_copia")),
            campo("Enviar usando este endereço", h("input", { type: "text", value: c.remetente || "editoraanap@gmail.com (falta configurar)", disabled: true })),
            campo("Dia do envio", inp("fin_dia_envio", { type: "number", min: 1, max: 28 }))),
          h("label", { classe: "chk", style: "margin-top:12px" }, auto, "Mandar sozinho todo dia " + c.fin_dia_envio),
          h("div", { style: "margin-top:12px" }, btn)),
        h("div", { classe: "card", style: "margin-top:16px" },
          h("h3", { texto: "Acesso do escritório à área da contabilidade" }),
          h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Quem está aqui entra com e-mail e senha próprios e só consulta e baixa planilhas, notas, extratos e recibos. Não altera nada e não vê o atendimento nem as configurações." }),
          acessos.length ? tabela(["Pessoa", "Situação", ""], acessos.map(function (u) {
            return h("tr", null, h("td", null, h("strong", { texto: u.nome }), h("div", { classe: "ajuda", style: "margin:0", texto: u.email })),
              h("td", { texto: !u.ativo ? "Desligado" : u.trocar_senha ? "Ainda não entrou" : "Ativo" }),
              h("td", { classe: "acoes" },
                h("button", { classe: "btn sec peq", type: "button", texto: "Nova senha provisória", onclick: function () {
                  if (!confirm("Gerar nova senha provisória para " + u.email + "? A senha atual deixa de valer.")) return;
                  api("PATCH", "/financeiro/acessos/" + u.id, { novaSenha: true }).then(function (x) { mostrarSenha(u.email, x.senha); }).catch(function (e) { aviso(e.message, true); });
                } }),
                h("button", { classe: "btn " + (u.ativo ? "perigo" : "sec") + " peq", type: "button", texto: u.ativo ? "Desligar acesso" : "Religar", onclick: function () {
                  api("PATCH", "/financeiro/acessos/" + u.id, { ativo: !u.ativo }).then(telaConfig).catch(function (e) { aviso(e.message, true); });
                } })));
          })) : null,
          senhaBox,
          h("div", { classe: "fgrade" }, campo("Nome da pessoa", anome), campo("E-mail da pessoa", aemail)),
          h("div", { style: "margin-top:12px" }, bAc)),
        h("div", { classe: "grade g2", style: "margin-top:16px" },
          h("div", { classe: "card" },
            h("h3", { texto: "Contas, cartões e categorias" }),
            campo("Contas bancárias (uma por linha; cada uma pede o extrato do mês)", contas),
            campo("Cartões de crédito (um por linha)", cartoes),
            campo("Categorias de despesa (uma por linha)", cats),
            h("div", { style: "margin-top:12px" }, h("button", { classe: "btn sec", type: "button", texto: "Salvar", onclick: function (ev) { btn.click(); } }))),
          h("div", { classe: "grade" },
            h("div", { classe: "card" },
              h("h3", { texto: "Sobra do caixa de " + (Number(ano) - 1) }),
              h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Saldo do caixa no começo de " + ano + ". Em branco, o painel calcula pelo ano anterior (" + brl(saldo.calculado) + ")." }),
              h("div", { classe: "linha" }, vSaldo, bSaldo)),
            importar)),
        h("details", { classe: "card", style: "margin-top:16px" },
          h("summary", null, h("strong", { texto: "Registro de acessos aos documentos (últimos 200)" })),
          h("p", { classe: "ajuda", texto: aud.cifra ? "Notas e extratos guardados cifrados no servidor." : "Atenção: a chave de cifragem (FIN_CHAVE) ainda não está no servidor." }),
          aud.itens.length ? tabela(["Quando", "Quem", "O quê", "Detalhe"], aud.itens.map(function (x) {
            return h("tr", null, h("td", { texto: A().quando(x.criado_em) }), h("td", { texto: x.usuario }), h("td", { texto: x.acao }), h("td", { texto: x.alvo }));
          })) : h("div", { classe: "vazio", texto: "Nada registrado ainda." })),
      ]);
    }).catch(function (e) { aviso(e.message, true); });
  }
  function telaConfigDepois(fn) { telaConfig(); setTimeout(fn, 600); }

  function cardImportar() {
    var inp = h("input", { type: "file", accept: ".xlsx" });
    var saida = h("div");
    var btn = h("button", { classe: "btn sec", type: "button", texto: "Ver prévia", onclick: function () {
      var f = inp.files[0]; if (!f) return aviso("Escolha a planilha (.xlsx).", true);
      ocupado(btn, function () {
        return enviarArquivo("/financeiro/importar", f).then(function (p) {
          var ok = h("button", { classe: "btn", type: "button", texto: "Importar " + p.total + " lançamento(s)", onclick: function () {
            if (p.jaTem && !confirm("Já existem " + p.jaTem + " lançamento(s) de " + p.ano + " no painel. Importar mesmo assim pode duplicar. Continuar?")) return;
            ocupado(ok, function () { return enviarArquivo("/financeiro/importar?confirmar=1", f).then(function (x) { aviso(x.importados + " lançamento(s) importado(s)."); location.hash = "#/financeiro/" + p.exemplos[0].data.slice(0, 7); }).catch(function (e) { aviso(e.message, true); }); });
          } });
          saida.replaceChildren(
            h("div", { classe: "alerta" + (p.jaTem ? "" : " ok"), texto: p.total + " lançamento(s) de " + p.ano + " · despesas " + brl(p.despesas) + " · sobra do caixa do ano anterior " + (p.saldoInicial == null ? "não encontrada" : brl(p.saldoInicial)) + (p.jaTem ? " · ATENÇÃO: já há " + p.jaTem + " lançamento(s) deste ano no painel." : "") }),
            tabela(["Data", "Documento", "Descrição", "Forma", "Valor"], p.exemplos.map(function (x) {
              return h("tr", null, h("td", { texto: dataBR(x.data) }), h("td", { texto: [x.documento_tipo, x.documento_numero].join(" ") }), h("td", { texto: x.descricao }), h("td", { texto: x.forma + (x.forma_detalhe ? " (" + x.forma_detalhe + ")" : "") }), h("td", { classe: "num", texto: (x.tipo === "entrada" ? "+ " : "") + brl(x.valor) }));
            })),
            p.avisos.length ? h("details", null, h("summary", { texto: p.avisos.length + " aviso(s) da leitura" }), h("ul", { classe: "ajuda" }, p.avisos.map(function (a) { return h("li", { texto: a }); }))) : null,
            h("div", { style: "margin-top:10px" }, ok));
        }).catch(function (e) { aviso(e.message, true); });
      });
    } });
    return h("div", { classe: "card" },
      h("h3", { texto: "Importar a planilha de movimentação de caixa" }),
      h("p", { classe: "ajuda", style: "margin-top:-6px", texto: "Traz os lançamentos da planilha que a ANAP já usa (Data, Documento, Descrição, Pagamento, Entrada, Saída). Primeiro mostra uma prévia." }),
      inp, h("div", { style: "margin-top:10px" }, btn), saida);
  }

  // ---------- Contabilidade (consulta e download) ----------
  function telaContabilidade(mes) {
    var eu = A().eu(), base = "/contabilidade";
    api("GET", base + "/meses").then(function (m) {
      var meses = m.itens;
      if (!/^\d{4}-\d{2}$/.test(mes || "")) mes = (meses.filter(function (x) { return x.enviado_em; })[0] || meses[0] || { mes: mesAnterior() }).mes;
      return Promise.all([api("GET", base + "/periodo/" + mes), api("GET", base + "/recibos?periodo=" + mes)]).then(function (r) {
        var d = r[0], recibos = r[1].itens, st = d.situacao || {};
        var arqPor = {}; d.arquivos.forEach(function (a) { (arqPor[a.lancamento_id] = arqPor[a.lancamento_id] || []).push(a); });
        var obs = h("textarea", { style: "min-height:80px", maxlength: 4000, placeholder: "Ex.: falta a nota do dia 12; confirmar o valor do cheque" }); obs.value = st.obs_contab || "";
        var bObs = h("button", { classe: "btn sec peq", type: "button", texto: "Salvar observação", onclick: function () {
          ocupado(bObs, function () { return api("PUT", base + "/meses/" + mes, { obs: obs.value }).then(function () { aviso("Observação salva."); }).catch(function (e) { aviso(e.message, true); }); });
        } });
        var bConf = h("button", { classe: "btn" + (st.conferido_em ? " sec" : ""), type: "button", texto: st.conferido_em ? "Desmarcar conferido" : "Marcar mês como conferido", onclick: function () {
          ocupado(bConf, function () { return api("PUT", base + "/meses/" + mes, { conferido: !st.conferido_em }).then(function () { telaContabilidade(mes); }).catch(function (e) { aviso(e.message, true); }); });
        } });
        A().render("contabilidade", [
          eu.papel === "admin" ? h("div", { classe: "alerta", texto: "Você está vendo a área como o escritório de contabilidade vê. " }, h("a", { href: "#/financeiro", texto: "Voltar ao Financeiro" })) : null,
          h("div", { classe: "fcab" }, h("div", null, h("h2", { texto: "Contabilidade da ANAP" }), h("p", { classe: "ajuda", style: "margin-top:-10px", texto: "Movimentação de caixa, notas, extratos e recibos de cada mês, para consulta e download." })),
            seletorMes(mes, "#/contabilidade/")),
          h("div", { classe: "contab" },
            h("div", { classe: "card col-meses" }, h("h3", { texto: "Meses" }), meses.length ? h("ul", { classe: "meses" }, meses.map(function (x) {
              return h("li", { classe: x.mes === mes ? "sel" : "" }, h("a", { href: "#/contabilidade/" + x.mes }, h("span", { texto: x.nome }),
                x.conferido_em ? h("span", { classe: "etq s-respondida", texto: "conferido" }) : x.enviado_em ? h("span", { classe: "etq s-respondida_ia", texto: "enviado" }) : h("span", { classe: "etq s-arquivada", texto: "em aberto" })));
            })) : h("div", { classe: "vazio", texto: "Nada lançado ainda." })),
            h("div", null,
              h("div", { classe: "grade g4" },
                kpi("Despesas pagas", brl(d.totalDespesas), d.itens.length + " lançamento(s)"),
                kpi("Saldo do caixa", brl(d.saldoFinal), "anterior: " + brl(d.saldoAnterior)),
                kpi("Notas e comprovantes", String(d.arquivos.length), d.itens.filter(function (x) { return x.tipo === "saida" && !x.n_arquivos; }).length + " despesa(s) sem nota"),
                kpi("Extratos", String(d.extratos.length), recibos.length + " recibo(s) emitido(s)")),
              h("div", { classe: "card", style: "margin-top:16px" },
                h("div", { classe: "linha" }, h("h3", { style: "margin:0", texto: nomeMes(mes) }),
                  h("span", { classe: "ajuda", style: "margin:0", texto: st.enviado_em ? "enviado em " + A().quando(st.enviado_em) : "ainda não enviado pela ANAP" }),
                  h("a", { classe: "btn sec peq direita", href: "/api" + base + "/periodo/" + mes + "/planilha.xlsx", texto: "Baixar planilha" }),
                  h("a", { classe: "btn peq", href: "/api" + base + "/periodo/" + mes + "/malote.zip", texto: "Baixar malote (ZIP)" })),
                d.itens.length ? tabela(["Data", "Documento", "Descrição", "Pagamento", "Entrada", "Saída", "Saldo", "Nota"], d.itens.map(function (l) {
                  return h("tr", null, h("td", { texto: dataBR(l.data) }), h("td", { texto: l.documento }), h("td", null, l.descricao, l.categoria ? h("div", { classe: "ajuda", style: "margin:0", texto: l.categoria }) : null),
                    h("td", { texto: l.pagamento }), h("td", { classe: "num", texto: l.entrada ? brl(l.entrada) : "" }), h("td", { classe: "num", texto: l.saida ? brl(l.saida) : "" }), h("td", { classe: "num cinza", texto: brl(l.saldo) }),
                    h("td", null, (arqPor[l.id] || []).map(function (a, i) { return h("a", { href: "/api" + base + "/arquivos/" + a.id, target: "_blank", rel: "noopener", texto: (i ? " · " : "") + "ver" + ((arqPor[l.id].length > 1) ? " " + (i + 1) : "") }); }),
                      !(arqPor[l.id] || []).length && l.tipo === "saida" ? h("span", { classe: "sem-nota", texto: "sem nota" }) : null));
                })) : h("div", { classe: "vazio", texto: "Nenhum lançamento neste mês." })),
              h("div", { classe: "grade g2", style: "margin-top:16px" },
                h("div", { classe: "card" }, h("h3", { texto: "Extratos bancários" }),
                  d.extratos.length ? h("ul", { classe: "lista-arq" }, d.extratos.map(function (x) { return h("li", null, h("a", { href: "/api" + base + "/arquivos/" + x.id, target: "_blank", rel: "noopener", texto: x.conta }), h("span", { classe: "ajuda", style: "margin:0", texto: " " + x.nome })); })) : h("div", { classe: "vazio", texto: "Nenhum extrato deste mês." }),
                  h("h3", { style: "margin-top:16px", texto: "Recibos emitidos pela ANAP" }),
                  recibos.length ? h("ul", { classe: "lista-arq" }, recibos.map(function (x) { return h("li", null, h("a", { href: "/api" + base + "/recibos/" + x.id + "/pdf", target: "_blank", rel: "noopener", texto: "Nº " + x.numero }), " " + x.nome + " – " + brl(x.valor) + (x.cancelado ? " (cancelado)" : "")); })) : h("div", { classe: "ajuda", texto: "Nenhum recibo neste mês." })),
                h("div", { classe: "card" }, h("h3", { texto: "Conferência" }),
                  st.conferido_em ? h("div", { classe: "alerta ok", texto: "Conferido por " + (st.conferido_por || "") + " em " + A().quando(st.conferido_em) + "." }) : null,
                  bConf,
                  h("label", { texto: "Observação para a ANAP" }), obs, h("div", { style: "margin-top:8px" }, bObs)))))]);
        document.title = "Contabilidade · ANAP";
      });
    }).catch(function (e) { aviso(e.message, true); });
  }

  window.ANAPFIN = {
    util: { brl: brl, nomeMes: nomeMes },
    financeiro: function (p) {
      if (p[0] === "extratos") return telaExtratos(p[1]);
      if (p[0] === "recibos") return telaRecibos(p[1]);
      if (p[0] === "envio") return telaEnvio(p[1]);
      if (p[0] === "config") return telaConfig();
      return telaLancamentos(p[0], p[1] === "editar" ? p[2] : null);
    },
    contabilidade: function (p) { telaContabilidade(p[0]); },
  };
})();
