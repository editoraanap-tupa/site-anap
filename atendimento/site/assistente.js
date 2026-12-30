/* Atendimento ANAP: janelinha de conversa no canto das páginas do site.
   Responde na hora só com o que está no site (IA do painel de atendimento); quando a resposta
   precisa da equipe, oferece enviar a pergunta como mensagem, que entra no painel.
   Uso: <script src="/js/assistente.js?v=..." data-api="https://atendimento.amigosdanatureza.org" defer></script>
   A janelinha só aparece quando o servidor diz que o atendimento está ativo. */
(function () {
  "use strict";
  var eu = document.currentScript;
  var API = ((eu && eu.getAttribute("data-api")) || "https://atendimento.amigosdanatureza.org").replace(/\/$/, "");
  var LOGO = (eu && eu.getAttribute("data-logo")) || "/img/anap/logo-anap.jpg";
  var CHAVE = "anap-atendimento";
  var MAX_LEN = 600;
  var estado = carregar();
  var assuntoSugerido = "Outro assunto";

  function carregar() {
    try { var e = JSON.parse(sessionStorage.getItem(CHAVE) || "null"); if (e && Array.isArray(e.h)) return e; } catch (x) {}
    return { nome: "", h: [], token: "", ultimo: 0, modo: "ia" };
  }
  function guardar() { try { estado.h = estado.h.slice(-20); sessionStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (x) {} }
  function agora() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }

  function el(tag, cls, texto) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (texto != null) x.textContent = texto;
    return x;
  }
  // Texto com links clicáveis (só https), sem interpretar HTML.
  function comLinks(alvo, texto) {
    String(texto).split(/(https:\/\/[^\s<>"')\]]+)/g).forEach(function (p, i) {
      if (i % 2) {
        var limpo = p.replace(/[.,;:!?]+$/, ""), resto = p.slice(limpo.length);
        var a = el("a", null, limpo); a.href = limpo; a.target = "_blank"; a.rel = "noopener";
        alvo.appendChild(a);
        if (resto) alvo.appendChild(document.createTextNode(resto));
      } else if (p) alvo.appendChild(document.createTextNode(p));
    });
  }
  function json(url, corpo) {
    return fetch(API + url, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) } : {})
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); });
  }

  var AZUL = "#0d2b3e", VERDE = "#17603f";
  var CSS = "" +
    ".aa-p *{box-sizing:border-box}" +
    ".aa-bt{position:fixed;right:max(1rem,calc(env(safe-area-inset-right,0px) + 1rem));bottom:calc(max(1rem,calc(env(safe-area-inset-bottom,0px) + 1rem)) + 60px);z-index:50;height:50px;padding:0 1.5rem;border:0;border-radius:25px;background:" + AZUL + ";color:#fff;font-family:inherit;font-size:1rem;font-weight:700;letter-spacing:.01em;box-shadow:0 12px 28px -10px rgb(0 0 0/.55);cursor:pointer}" +
    ".aa-bt:hover{background:#123a52}" +
    ".aa-bt:focus-visible,.aa-p button:focus-visible,.aa-p a:focus-visible,.aa-p textarea:focus-visible,.aa-p input:focus-visible{outline:3px solid #f5b521;outline-offset:2px}" +
    ".aa-p{padding:0;margin:0;position:fixed;right:max(1rem,calc(env(safe-area-inset-right,0px) + 1rem));bottom:max(1rem,calc(env(safe-area-inset-bottom,0px) + 1rem));z-index:51;width:min(400px,calc(100vw - 2rem));height:min(640px,calc(100vh - 2rem));display:flex;flex-direction:column;background:#eef1f0;color:#14232b;border-radius:16px;box-shadow:0 24px 60px -18px rgb(0 0 0/.55);overflow:hidden;font-family:inherit;font-size:.95rem;line-height:1.5}" +
    ".aa-p[hidden]{display:none}" +
    ".aa-cab{display:flex;align-items:center;gap:.75rem;padding:.9rem 1rem;background:" + AZUL + ";color:#fff}" +
    ".aa-logo{width:46px;height:46px;border-radius:10px;background:#fff;padding:3px;flex:none;object-fit:contain}" +
    ".aa-tit{line-height:1.25}.aa-tit strong{display:block;font-size:1.02rem}" +
    ".aa-on{display:flex;align-items:center;gap:.35rem;font-size:.82rem;opacity:.9;margin-top:.15rem}.aa-on::before{content:'';width:8px;height:8px;border-radius:50%;background:#3ccf7a}" +
    ".aa-acoes{margin-left:auto;display:flex;gap:.45rem}" +
    ".aa-acoes button{width:36px;height:36px;border-radius:50%;border:1px solid rgb(255 255 255/.35);background:transparent;color:#fff;font-size:1.25rem;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}" +
    ".aa-acoes button:hover{background:rgb(255 255 255/.12)}" +
    ".aa-msgs{flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:.65rem}" +
    ".aa-m{max-width:86%;padding:.65rem .85rem .4rem;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;box-shadow:0 1px 2px rgb(0 0 0/.06)}" +
    ".aa-m time{display:block;text-align:right;font-size:.7rem;opacity:.6;margin-top:.2rem}" +
    ".aa-anap{align-self:flex-start;background:#fff;border-top-left-radius:4px}" +
    ".aa-eq{border-left:3px solid #f5b521}.aa-autor{display:block;font-size:.75rem;font-weight:700;color:#8a6a00;margin-bottom:.15rem}" +
    ".aa-sis{align-self:center;max-width:90%;text-align:center;font-size:.78rem;color:#4a5a63;background:#e2e8e5;border-radius:10px;padding:.3rem .7rem}" +
    ".aa-vis{align-self:flex-end;background:" + VERDE + ";color:#fff;border-top-right-radius:4px}" +
    ".aa-m a{color:" + VERDE + ";font-weight:600;text-decoration:underline}.aa-vis a{color:#fff}" +
    ".aa-sug{display:flex;flex-wrap:wrap;gap:.4rem}" +
    ".aa-sug button,.aa-enc{border:1px solid " + VERDE + ";background:#fff;color:" + VERDE + ";border-radius:16px;padding:.35rem .75rem;font:inherit;font-size:.85rem;cursor:pointer}" +
    ".aa-sug button:hover,.aa-enc:hover{background:#e8f1ec}.aa-enc{align-self:flex-start;font-weight:600}" +
    ".aa-dig{align-self:flex-start;background:#fff;border-radius:14px;padding:.55rem .8rem;color:#5a6a72;font-size:.85rem}" +
    ".aa-form{display:flex;align-items:center;gap:.5rem;padding:.75rem;background:#eef1f0}" +
    ".aa-p .aa-form textarea{flex:1;width:auto;min-height:0;height:48px;max-height:120px;resize:none;padding:.75rem 1.1rem;border:1px solid #d3dbd7;border-radius:24px;background:#fff;color:#14232b;font:inherit;font-size:.95rem;line-height:1.4}" +
    ".aa-form button{flex:none;width:46px;height:46px;border-radius:50%;cursor:pointer;display:grid;place-items:center;padding:0}" +
    ".aa-mic{border:1px solid #d3dbd7;background:#fff;color:#14232b}.aa-mic.aa-ouvindo{background:#fdecea;border-color:#e2583a;color:#b3261e}" +
    ".aa-env{border:0;background:" + AZUL + ";color:#fff}.aa-env:disabled{opacity:.5;cursor:default}" +
    ".aa-form svg{width:20px;height:20px}" +
    ".aa-dados{align-self:stretch;background:#fff;border-radius:14px;padding:.85rem;display:flex;flex-direction:column;gap:.45rem}" +
    ".aa-dados label{font-size:.82rem;font-weight:600}" +
    ".aa-p .aa-dados input[type=text],.aa-p .aa-dados input[type=email]{width:100%;padding:.5rem .65rem;border:1px solid #c5d0cb;border-radius:8px;background:#fff;color:#14232b;font:inherit;min-height:0}" +
    ".aa-p .aa-dados .aa-ck input{width:auto;margin-top:.2rem}" +
    ".aa-dados .aa-ck{display:flex;gap:.4rem;align-items:flex-start;font-weight:400;font-size:.78rem;color:#4a5a63}" +
    ".aa-dados button{align-self:flex-start;border:0;border-radius:20px;background:" + VERDE + ";color:#fff;padding:.55rem 1rem;font:inherit;font-weight:600;cursor:pointer}" +
    ".aa-erro{color:#b3261e;font-size:.82rem}" +
    "@media (max-width:520px){.aa-p{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}}" +
    "@media print{.aa-bt,.aa-p{display:none!important}}";

  var ICONE_ENVIAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>';
  var ICONE_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/></svg>';
  var SUGESTOES = ["Como baixar os e-books grátis?", "Como publicar nas revistas da ANAP?", "Quais são os próximos eventos?", "Como fazer os cursos da EDAN?"];
  var SAUDACAO = "Olá! Aqui é o atendimento da ANAP, a Associação Amigos da Natureza da Alta Paulista. Para começar, qual é o seu nome?";

  var bt, painel, lista, campo, enviar, mic, ocupado = false;

  function montar() {
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    bt = el("button", "aa-bt", "Atendimento"); bt.type = "button"; bt.setAttribute("aria-label", "Abrir o atendimento da ANAP");
    painel = el("div", "aa-p"); painel.hidden = true; painel.setAttribute("role", "dialog"); painel.setAttribute("aria-label", "Atendimento ANAP");
    var cab = el("div", "aa-cab");
    var logo = el("img", "aa-logo"); logo.src = LOGO; logo.alt = "ANAP"; logo.width = 46; logo.height = 46;
    logo.addEventListener("error", function () { logo.remove(); });
    var tit = el("div", "aa-tit"); tit.appendChild(el("strong", null, "Atendimento ANAP")); tit.appendChild(el("span", "aa-on", "online"));
    var acoes = el("div", "aa-acoes");
    var nova = el("button", null, "+"); nova.type = "button"; nova.title = "Nova conversa"; nova.setAttribute("aria-label", "Nova conversa");
    var x = el("button", null, "×"); x.type = "button"; x.title = "Fechar"; x.setAttribute("aria-label", "Fechar");
    acoes.appendChild(nova); acoes.appendChild(x);
    cab.appendChild(logo); cab.appendChild(tit); cab.appendChild(acoes);
    lista = el("div", "aa-msgs"); lista.setAttribute("aria-live", "polite");
    var f = el("form", "aa-form");
    campo = el("textarea"); campo.rows = 1; campo.maxLength = MAX_LEN; campo.placeholder = "Mensagem"; campo.setAttribute("aria-label", "Sua mensagem");
    mic = el("button", "aa-mic"); mic.type = "button"; mic.setAttribute("aria-label", "Falar a mensagem"); mic.title = "Falar a mensagem"; mic.innerHTML = ICONE_MIC;
    enviar = el("button", "aa-env"); enviar.type = "submit"; enviar.setAttribute("aria-label", "Enviar"); enviar.innerHTML = ICONE_ENVIAR;
    f.appendChild(campo); f.appendChild(mic); f.appendChild(enviar);
    painel.appendChild(cab); painel.appendChild(lista); painel.appendChild(f);
    document.body.appendChild(bt); document.body.appendChild(painel);

    bt.addEventListener("click", abrir);
    x.addEventListener("click", fechar);
    nova.addEventListener("click", function () { estado = { nome: "", h: [], token: "", ultimo: 0, modo: "ia" }; guardar(); desenhar(); campo.focus(); });
    painel.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
    campo.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit")); } });
    campo.addEventListener("input", ajustar);
    f.addEventListener("submit", function (e) { e.preventDefault(); receber(campo.value); });
    prepararMicrofone();
    desenhar();
  }

  function ajustar() { campo.style.height = "48px"; campo.style.height = Math.min(120, campo.scrollHeight) + "px"; }
  function abrir() { painel.hidden = false; bt.hidden = true; campo.focus(); rolar(); consultar(); }
  function fechar() { painel.hidden = true; bt.hidden = false; bt.focus(); }

  // Enquanto a janelinha está aberta, pergunta ao servidor se a equipe escreveu (a cada 5 s).
  var consultando = false;
  function consultar() {
    if (!estado.token || consultando || ocupado) return;
    consultando = true;
    fetch(API + "/api/publico/conversa?token=" + encodeURIComponent(estado.token) + "&depois=" + (estado.ultimo || 0))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && !ocupado) { var n = juntar(j.mensagens, false); if (j.modo) estado.modo = j.modo; if (n) { guardar(); desenhar(); } } })
      .catch(function () {})
      .then(function () { consultando = false; });
  }
  setInterval(function () { if (painel && !painel.hidden && !document.hidden) consultar(); }, 5000);

  // Acrescenta as mensagens vindas do servidor (as do visitante já estão na tela).
  function juntar(lista, encaminhar) {
    var n = 0;
    (lista || []).forEach(function (m) {
      if (m.id <= (estado.ultimo || 0)) return;
      estado.ultimo = m.id;
      if (m.de === "visitante") return;
      n++;
      estado.h.push({ de: m.de === "ia" ? "anap" : m.de, texto: m.texto, autor: m.autor, hora: horaDe(m.criado_em) });
    });
    if (encaminhar && n) estado.h[estado.h.length - 1].encaminhar = true;
    return n;
  }
  function horaDe(s) {
    if (!s) return agora();
    var d = new Date(String(s).replace(" ", "T") + (/Z$|[+-]\d\d:?\d\d$/.test(s) ? "" : "Z"));
    return isNaN(d) ? agora() : ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function rolar() { lista.scrollTop = lista.scrollHeight; }

  // Microfone: usa o reconhecimento de voz do próprio navegador (Chrome, Edge, Safari). Sem suporte, o botão some.
  function prepararMicrofone() {
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { mic.remove(); return; }
    var rec = null;
    mic.addEventListener("click", function () {
      if (rec) { rec.stop(); return; }
      rec = new R(); rec.lang = "pt-BR"; rec.interimResults = true; rec.continuous = false;
      var base = campo.value ? campo.value.replace(/\s*$/, " ") : "";
      rec.onresult = function (ev) {
        var t = ""; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
        campo.value = (base + t).slice(0, MAX_LEN); ajustar();
      };
      rec.onend = function () { rec = null; mic.classList.remove("aa-ouvindo"); mic.setAttribute("aria-label", "Falar a mensagem"); campo.focus(); };
      rec.onerror = rec.onend;
      mic.classList.add("aa-ouvindo"); mic.setAttribute("aria-label", "Parar de ouvir");
      try { rec.start(); } catch (e) { rec.onend(); }
    });
  }

  function bolha(de, texto, hora, autor) {
    if (de === "sistema") { lista.appendChild(el("div", "aa-sis", texto)); return; }
    var b = el("div", "aa-m " + (de === "visitante" ? "aa-vis" : "aa-anap" + (de === "equipe" ? " aa-eq" : "")));
    if (de === "equipe") b.appendChild(el("span", "aa-autor", (autor || "Equipe") + " · equipe ANAP"));
    comLinks(b, texto);
    b.appendChild(el("time", null, hora || ""));
    lista.appendChild(b);
  }

  function desenhar() {
    lista.textContent = "";
    bolha("anap", SAUDACAO, estado.h.length ? estado.h[0].hora : agora());
    estado.h.forEach(function (h) { bolha(h.de, h.texto, h.hora, h.autor); });
    if (estado.nome && estado.nome !== "-" && estado.h.length <= 2) {
      var s = el("div", "aa-sug");
      SUGESTOES.forEach(function (t) { var b = el("button", null, t); b.type = "button"; b.addEventListener("click", function () { receber(t); }); s.appendChild(b); });
      lista.appendChild(s);
    }
    var ult = estado.h[estado.h.length - 1];
    if (ult && ult.encaminhar && estado.modo !== "equipe") botaoEncaminhar();
    rolar();
  }

  // Tira "meu nome é", "sou o", etc. e fica com até três palavras.
  function extrairNome(t) {
    t = t.replace(/^(oi|olá|ola|bom dia|boa tarde|boa noite)[,!.\s]*/i, "")
      .replace(/^(meu nome é|meu nome e|me chamo|eu sou|sou a|sou o|sou|aqui é|aqui e)\s+/i, "")
      .replace(/[^\p{L}\s'-]/gu, " ").trim().split(/\s+/).slice(0, 3).join(" ");
    return t.replace(/(^|\s)(\p{Ll})/gu, function (m, a, c) { return a + c.toUpperCase(); }).slice(0, 60);
  }
  function pareceNome(texto) {
    return texto.length <= 60 && !/[?]/.test(texto) && texto.split(/\s+/).length <= 6;
  }

  function receber(texto) {
    texto = String(texto || "").trim().slice(0, MAX_LEN);
    if (!texto || ocupado) return;
    campo.value = ""; ajustar();
    estado.h.push({ de: "visitante", texto: texto, hora: agora() });
    if (!estado.nome) {
      var nome = pareceNome(texto) ? extrairNome(texto) : "";
      if (nome.length >= 2) {
        estado.nome = nome;
        estado.h.push({ de: "anap", texto: "Prazer, " + nome.split(" ")[0] + "! Como posso ajudar? Posso informar sobre livros e e-books, revistas científicas, eventos, cursos e projetos da ANAP.", hora: agora() });
        guardar(); desenhar(); return;
      }
      estado.nome = "-"; // a pessoa já foi direto à pergunta
    }
    guardar(); desenhar();
    perguntar(texto);
  }

  function perguntar(texto) {
    ocupado = true; enviar.disabled = true;
    var dig = el("div", "aa-dig", estado.modo === "equipe" ? "enviando…" : "digitando…"); lista.appendChild(dig); rolar();
    json("/api/publico/conversa", { token: estado.token || "", texto: texto, nome: estado.nome && estado.nome !== "-" ? estado.nome : "", pagina: location.pathname, depois: estado.ultimo || 0 })
      .then(function (j) {
        if (!j._ok) { estado.h.push({ de: "anap", texto: j.erro || "Não consegui responder agora.", encaminhar: true, hora: agora() }); return; }
        estado.token = j.token; estado.modo = j.modo || "ia";
        if (j.assunto) assuntoSugerido = j.assunto;
        juntar(j.mensagens, !!j.encaminhar);
      })
      .catch(function () {
        estado.h.push({ de: "anap", texto: "Não consegui me conectar agora. Você pode deixar sua mensagem para a equipe da ANAP.", encaminhar: true, hora: agora() });
      })
      .then(function () { ocupado = false; enviar.disabled = false; guardar(); desenhar(); campo.focus(); });
  }

  function botaoEncaminhar() {
    var b = el("button", "aa-enc", "Enviar minha dúvida para a equipe"); b.type = "button";
    b.addEventListener("click", function () { b.remove(); formularioDados(); });
    lista.appendChild(b);
  }

  function formularioDados() {
    var f = el("form", "aa-dados");
    f.appendChild(el("div", null, "A equipe da ANAP responde por e-mail. Vamos enviar a sua pergunta e esta conversa."));
    var ln = el("label", null, "Seu nome"); var n = el("input"); n.type = "text"; n.required = true; n.maxLength = 150; n.autocomplete = "name"; n.id = "aa-n"; ln.htmlFor = "aa-n";
    if (estado.nome && estado.nome !== "-") n.value = estado.nome;
    var le = el("label", null, "Seu e-mail"); var e = el("input"); e.type = "email"; e.required = true; e.maxLength = 190; e.autocomplete = "email"; e.id = "aa-e"; le.htmlFor = "aa-e";
    var lc = el("label", "aa-ck"); var c = el("input"); c.type = "checkbox"; c.required = true;
    lc.appendChild(c); lc.appendChild(document.createTextNode(" Concordo que a ANAP use meu nome e e-mail só para responder a esta mensagem."));
    var hp = el("input"); hp.type = "text"; hp.name = "site"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px";
    var ok = el("button", null, "Enviar para a equipe"); ok.type = "submit";
    var er = el("div", "aa-erro");
    [ln, n, le, e, lc, hp, ok, er].forEach(function (x) { f.appendChild(x); });
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); er.textContent = "";
      if (!f.reportValidity()) return;
      var perguntas = estado.h.filter(function (h) { return h.de === "visitante"; });
      var conversa = estado.h.map(function (h) { return (h.de === "anap" ? "Atendimento: " : "Visitante: ") + h.texto; }).join("\n\n");
      var texto = (perguntas.length ? perguntas[perguntas.length - 1].texto : "") + "\n\n— Conversa no atendimento do site —\n\n" + conversa;
      ok.disabled = true; ok.textContent = "Enviando…";
      json("/api/publico/mensagem", { nome: n.value, email: e.value, assunto: assuntoSugerido, mensagem: texto.slice(0, 5000), consentimento: c.checked, site: hp.value, pagina: location.pathname + " (atendimento)" })
        .then(function (j) {
          if (!j._ok) throw new Error(j.erro || "Não foi possível enviar agora.");
          estado.h.push({ de: "anap", texto: "Pronto! Sua mensagem foi encaminhada à equipe da ANAP (protocolo " + j.protocolo + "). A resposta chega no e-mail " + e.value + ". Confira também a caixa de spam.", hora: agora() });
          guardar(); desenhar();
        })
        .catch(function (x) { er.textContent = (x && x.message && x.message !== "Failed to fetch" ? x.message : "Não foi possível enviar agora.") + " Se preferir, escreva para editoraanap@gmail.com."; ok.disabled = false; ok.textContent = "Enviar para a equipe"; });
    });
    lista.appendChild(f); rolar(); (n.value ? e : n).focus();
  }

  function iniciar() {
    json("/api/publico/assistente").then(function (j) { if (j._ok && j.ativo) montar(); }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
