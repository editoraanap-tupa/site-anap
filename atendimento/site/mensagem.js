/* Caixa de mensagens do site ANAP: envia o formulário #anap-msg para o servidor de atendimento.
   O endereço do servidor fica no atributo data-api do formulário. */
(function () {
  "use strict";
  var f = document.getElementById("anap-msg");
  if (!f) return;
  var API = (f.getAttribute("data-api") || "").replace(/\/$/, "");
  var status = f.querySelector(".am-status");
  var btn = f.querySelector('button[type="submit"]');
  var pronto = document.getElementById("anap-msg-ok");

  function erro(msg) { status.textContent = msg; status.className = "am-status am-erro"; }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = ""; status.className = "am-status";
    if (!f.reportValidity()) return;
    var d = {
      nome: f.nome.value, email: f.email.value, telefone: f.telefone.value,
      assunto: f.assunto.value, mensagem: f.mensagem.value, site: f.site.value,
      consentimento: f.consentimento.checked, pagina: location.pathname,
    };
    btn.disabled = true; btn.textContent = "Enviando…";
    fetch(API + "/api/publico/mensagem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.erro || "Não foi possível enviar agora."); return j; }); })
      .then(function (j) {
        f.hidden = true;
        pronto.querySelector(".am-prot").textContent = j.protocolo;
        pronto.querySelector(".am-email").textContent = d.email;
        pronto.hidden = false;
        pronto.focus();
      })
      .catch(function (x) {
        erro((x && x.message && x.message !== "Failed to fetch" ? x.message : "Não foi possível enviar agora.") + " Se preferir, escreva para editoraanap@gmail.com.");
      })
      .finally(function () { btn.disabled = false; btn.textContent = "Enviar mensagem"; });
  });

  var outra = document.getElementById("anap-msg-outra");
  if (outra) outra.addEventListener("click", function () { f.reset(); f.hidden = false; pronto.hidden = true; f.nome.focus(); });
})();
