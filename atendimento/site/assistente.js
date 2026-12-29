/* Assistente do site ANAP: janelinha de conversa no canto da página.
   Responde na hora só com o que está no site (IA do painel de atendimento); quando a resposta
   precisa da equipe, oferece enviar a pergunta como mensagem, que entra no painel.
   Uso: <script src="js/assistente.js?v=..." data-api="https://atendimento.amigosdanatureza.org" defer></script>
   A janelinha só aparece quando o servidor diz que o assistente está ativo. */
(function () {
  "use strict";
  var eu = document.currentScript;
  var API = ((eu && eu.getAttribute("data-api")) || "https://atendimento.amigosdanatureza.org").replace(/\/$/, "");
  var CHAVE = "anap-assistente";
  var MAX_LEN = 600;
  var historico = [];
  var assuntoSugerido = "Outro assunto";
  try { historico = JSON.parse(sessionStorage.getItem(CHAVE) || "[]") || []; } catch (e) { historico = []; }

  function el(tag, cls, texto) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (texto != null) x.textContent = texto;
    return x;
  }
  // Texto com links clicáveis (só https), sem interpretar HTML.
  function comLinks(alvo, texto) {
    var partes = String(texto).split(/(https:\/\/[^\s<>"')\]]+)/g);
    partes.forEach(function (p, i) {
      if (i % 2) {
        var limpo = p.replace(/[.,;:!?]+$/, ""), resto = p.slice(limpo.length);
        var a = el("a", null, limpo); a.href = limpo; a.target = "_blank"; a.rel = "noopener";
        alvo.appendChild(a);
        if (resto) alvo.appendChild(document.createTextNode(resto));
      } else if (p) alvo.appendChild(document.createTextNode(p));
    });
  }
  function guardar() { try { sessionStorage.setItem(CHAVE, JSON.stringify(historico.slice(-16))); } catch (e) {} }

  function json(url, corpo) {
    return fetch(API + url, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) } : {})
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); });
  }

  var CSS = "" +
    ".aa-bt{position:fixed;right:max(1rem,calc(env(safe-area-inset-right,0px) + 1rem));bottom:calc(max(1rem,calc(env(safe-area-inset-bottom,0px) + 1rem)) + 60px);z-index:50;display:flex;align-items:center;gap:.5rem;height:52px;padding:0 1.1rem 0 .9rem;border:0;border-radius:26px;background:#17603f;color:#fff;font:600 .95rem/1 inherit;font-family:inherit;box-shadow:0 12px 28px -12px rgb(0 0 0/.55);cursor:pointer}" +
    ".aa-bt:hover{background:#124d33}.aa-bt svg{width:22px;height:22px;flex:none}" +
    ".aa-bt:focus-visible,.aa-p button:focus-visible,.aa-p a:focus-visible,.aa-p textarea:focus-visible,.aa-p input:focus-visible{outline:3px solid #f5b521;outline-offset:2px}" +
    ".aa-p *{box-sizing:border-box}.aa-p{padding:0;margin:0;position:fixed;right:max(1rem,calc(env(safe-area-inset-right,0px) + 1rem));bottom:max(1rem,calc(env(safe-area-inset-bottom,0px) + 1rem));z-index:51;width:min(380px,calc(100vw - 2rem));height:min(580px,calc(100vh - 2rem));display:flex;flex-direction:column;background:#fff;color:#14232b;border-radius:14px;box-shadow:0 24px 60px -20px rgb(0 0 0/.55);overflow:hidden;font-family:inherit;font-size:.95rem;line-height:1.45}" +
    ".aa-p[hidden]{display:none}" +
    ".aa-cab{display:flex;align-items:center;gap:.6rem;padding:.85rem 1rem;background:#0d2b3e;color:#fff}" +
    ".aa-cab strong{display:block;font-size:1rem}.aa-cab small{display:block;opacity:.8;font-size:.78rem}" +
    ".aa-cab .aa-av{width:34px;height:34px;border-radius:50%;background:#f5b521;color:#0d2b3e;display:grid;place-items:center;font-weight:700;flex:none}" +
    ".aa-x{margin-left:auto;background:none;border:0;color:#fff;font-size:1.5rem;line-height:1;cursor:pointer;padding:.2rem .4rem}" +
    ".aa-msgs{flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:.6rem;background:#f4f6f5}" +
    ".aa-m{max-width:88%;padding:.6rem .8rem;border-radius:12px;white-space:pre-wrap;word-wrap:break-word}" +
    ".aa-anap{align-self:flex-start;background:#fff;border:1px solid #dfe5e2;border-bottom-left-radius:4px}" +
    ".aa-vis{align-self:flex-end;background:#17603f;color:#fff;border-bottom-right-radius:4px}" +
    ".aa-m a{color:#17603f;font-weight:600;text-decoration:underline}.aa-vis a{color:#fff}" +
    ".aa-sug{display:flex;flex-wrap:wrap;gap:.4rem}" +
    ".aa-sug button,.aa-enc{border:1px solid #17603f;background:#fff;color:#17603f;border-radius:16px;padding:.35rem .7rem;font:inherit;font-size:.85rem;cursor:pointer}" +
    ".aa-sug button:hover,.aa-enc:hover{background:#e8f1ec}" +
    ".aa-enc{align-self:flex-start;font-weight:600}" +
    ".aa-dig{align-self:flex-start;color:#5a6a72;font-size:.85rem;font-style:italic}" +
    ".aa-form{display:flex;gap:.5rem;padding:.7rem;border-top:1px solid #dfe5e2;background:#fff}" +
    ".aa-p .aa-form textarea{flex:1;width:auto;min-height:0;background:#fff;color:#14232b;resize:none;height:44px;max-height:120px;padding:.6rem .7rem;border:1px solid #c5d0cb;border-radius:10px;font:inherit;font-size:.95rem}" +
    ".aa-form button{flex:none;width:44px;height:44px;border:0;border-radius:10px;background:#17603f;color:#fff;cursor:pointer;display:grid;place-items:center}" +
    ".aa-form button:disabled{opacity:.5;cursor:default}.aa-form svg{width:20px;height:20px}" +
    ".aa-aviso{padding:0 .9rem .6rem;background:#fff;color:#5a6a72;font-size:.72rem}" +
    ".aa-dados{align-self:stretch;background:#fff;border:1px solid #dfe5e2;border-radius:12px;padding:.8rem;display:flex;flex-direction:column;gap:.45rem}" +
    ".aa-dados label{font-size:.82rem;font-weight:600}.aa-dados input[type=text],.aa-dados input[type=email]{padding:.5rem .6rem;border:1px solid #c5d0cb;border-radius:8px;font:inherit}" +
    ".aa-p .aa-dados .aa-ck input{width:auto;margin-top:.15rem}" +
    ".aa-dados .aa-ck{display:flex;gap:.4rem;align-items:flex-start;font-weight:400;font-size:.78rem}" +
    ".aa-dados button{align-self:flex-start;border:0;border-radius:8px;background:#17603f;color:#fff;padding:.55rem .9rem;font:inherit;font-weight:600;cursor:pointer}" +
    ".aa-erro{color:#b3261e;font-size:.82rem}" +
    "@media (max-width:520px){.aa-p{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}.aa-bt span{display:none}.aa-bt{padding:0;width:52px;justify-content:center}}" +
    "@media print{.aa-bt,.aa-p{display:none!important}}";

  var ICONE_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  var ICONE_ENVIAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';
  var SUGESTOES = ["Como baixar os e-books grátis?", "Como publicar nas revistas da ANAP?", "Quais são os próximos eventos?", "Como fazer os cursos da EDAN?"];
  var BOAS_VINDAS = "Olá! Sou o assistente virtual da ANAP. Posso ajudar com informações do site: livros e e-books, revistas científicas, eventos, cursos e projetos. Se a sua dúvida precisar da equipe, eu encaminho.";

  var bt, painel, lista, campo, enviar, aberto = false, ocupado = false;

  function montar(assuntos) {
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    bt = el("button", "aa-bt"); bt.type = "button"; bt.setAttribute("aria-label", "Abrir o assistente da ANAP");
    bt.innerHTML = ICONE_CHAT; bt.appendChild(el("span", null, "Tire sua dúvida"));
    painel = el("div", "aa-p"); painel.hidden = true; painel.setAttribute("role", "dialog"); painel.setAttribute("aria-label", "Assistente da ANAP");
    var cab = el("div", "aa-cab");
    var av = el("span", "aa-av", "A");
    var tit = el("div"); tit.appendChild(el("strong", null, "Assistente ANAP")); tit.appendChild(el("small", null, "Respostas automáticas com base no site"));
    var x = el("button", "aa-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar");
    cab.appendChild(av); cab.appendChild(tit); cab.appendChild(x);
    lista = el("div", "aa-msgs"); lista.setAttribute("aria-live", "polite");
    var f = el("form", "aa-form");
    campo = el("textarea"); campo.rows = 1; campo.maxLength = MAX_LEN; campo.placeholder = "Escreva sua pergunta"; campo.setAttribute("aria-label", "Sua pergunta");
    enviar = el("button"); enviar.type = "submit"; enviar.setAttribute("aria-label", "Enviar"); enviar.innerHTML = ICONE_ENVIAR;
    f.appendChild(campo); f.appendChild(enviar);
    var aviso = el("div", "aa-aviso", "Não escreva dados pessoais aqui. Para falar com a equipe, use o botão de encaminhar.");
    painel.appendChild(cab); painel.appendChild(lista); painel.appendChild(f); painel.appendChild(aviso);
    document.body.appendChild(bt); document.body.appendChild(painel);

    bt.addEventListener("click", abrir);
    x.addEventListener("click", fechar);
    painel.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
    campo.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit")); } });
    campo.addEventListener("input", function () { campo.style.height = "44px"; campo.style.height = Math.min(120, campo.scrollHeight) + "px"; });
    f.addEventListener("submit", function (e) { e.preventDefault(); perguntar(campo.value); });
    desenhar();
  }

  function abrir() { aberto = true; painel.hidden = false; bt.hidden = true; campo.focus(); rolar(); }
  function fechar() { aberto = false; painel.hidden = true; bt.hidden = false; bt.focus(); }
  function rolar() { lista.scrollTop = lista.scrollHeight; }

  function bolha(de, texto) {
    var b = el("div", "aa-m " + (de === "anap" ? "aa-anap" : "aa-vis"));
    comLinks(b, texto);
    lista.appendChild(b);
    return b;
  }

  function desenhar() {
    lista.textContent = "";
    bolha("anap", BOAS_VINDAS);
    if (!historico.length) {
      var s = el("div", "aa-sug");
      SUGESTOES.forEach(function (t) { var b = el("button", null, t); b.type = "button"; b.addEventListener("click", function () { perguntar(t); }); s.appendChild(b); });
      lista.appendChild(s);
    }
    historico.forEach(function (h) { bolha(h.de, h.texto); });
    var ult = historico[historico.length - 1];
    if (ult && ult.encaminhar) botaoEncaminhar();
    rolar();
  }

  function perguntar(texto) {
    texto = String(texto || "").trim().slice(0, MAX_LEN);
    if (!texto || ocupado) return;
    ocupado = true; enviar.disabled = true; campo.value = ""; campo.style.height = "44px";
    historico.push({ de: "visitante", texto: texto }); guardar(); desenhar();
    var dig = el("div", "aa-dig", "Procurando no site…"); lista.appendChild(dig); rolar();
    json("/api/publico/assistente", { historico: historico.map(function (h) { return { de: h.de, texto: h.texto }; }) })
      .then(function (j) {
        var resp = j._ok ? j.resposta : (j.erro || "Não consegui responder agora.");
        if (j.assunto) assuntoSugerido = j.assunto;
        historico.push({ de: "anap", texto: resp, encaminhar: !!j.encaminhar || !j._ok });
      })
      .catch(function () {
        historico.push({ de: "anap", texto: "Não consegui me conectar agora. Você pode deixar sua mensagem para a equipe.", encaminhar: true });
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
    var ln = el("label", null, "Seu nome"); var n = el("input"); n.type = "text"; n.required = true; n.maxLength = 150; n.autocomplete = "name";
    var le = el("label", null, "Seu e-mail"); var e = el("input"); e.type = "email"; e.required = true; e.maxLength = 190; e.autocomplete = "email";
    var lc = el("label", "aa-ck"); var c = el("input"); c.type = "checkbox"; c.required = true;
    lc.appendChild(c); lc.appendChild(document.createTextNode(" Concordo que a ANAP use meu nome e e-mail só para responder a esta mensagem."));
    var hp = el("input"); hp.type = "text"; hp.name = "site"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px";
    var ok = el("button", null, "Enviar para a equipe"); ok.type = "submit";
    var er = el("div", "aa-erro");
    [ln, n, le, e, lc, hp, ok, er].forEach(function (x) { f.appendChild(x); });
    n.id = "aa-n"; ln.htmlFor = "aa-n"; e.id = "aa-e"; le.htmlFor = "aa-e";
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); er.textContent = "";
      if (!f.reportValidity()) return;
      var perguntas = historico.filter(function (h) { return h.de === "visitante"; });
      var conversa = historico.map(function (h) { return (h.de === "anap" ? "Assistente: " : "Visitante: ") + h.texto; }).join("\n\n");
      var texto = (perguntas.length ? perguntas[perguntas.length - 1].texto : "") + "\n\n— Conversa com o assistente do site —\n\n" + conversa;
      ok.disabled = true; ok.textContent = "Enviando…";
      json("/api/publico/mensagem", { nome: n.value, email: e.value, assunto: assuntoSugerido, mensagem: texto.slice(0, 5000), consentimento: c.checked, site: hp.value, pagina: location.pathname + " (assistente)" })
        .then(function (j) {
          if (!j._ok) throw new Error(j.erro || "Não foi possível enviar agora.");
          f.remove();
          historico.push({ de: "anap", texto: "Pronto! Sua mensagem foi encaminhada à equipe da ANAP (protocolo " + j.protocolo + "). A resposta chega no e-mail " + e.value + ". Confira também a caixa de spam." });
          guardar(); desenhar();
        })
        .catch(function (x) { er.textContent = (x && x.message && x.message !== "Failed to fetch" ? x.message : "Não foi possível enviar agora.") + " Se preferir, escreva para editoraanap@gmail.com."; ok.disabled = false; ok.textContent = "Enviar para a equipe"; });
    });
    lista.appendChild(f); rolar(); n.focus();
  }

  function iniciar() {
    json("/api/publico/assistente").then(function (j) { if (j._ok && j.ativo) montar(j.assuntos || []); }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
