(function () {
  "use strict";
  var f = document.getElementById("f"), r = document.getElementById("r");
  var q = new URLSearchParams(location.search);
  if (q.get("numero")) document.getElementById("n").value = q.get("numero");
  if (q.get("codigo")) document.getElementById("c").value = q.get("codigo");
  function caixa(cls, linhas) {
    var d = document.createElement("div"); d.className = cls;
    linhas.forEach(function (t, i) { var p = document.createElement(i ? "div" : "strong"); p.textContent = t; d.appendChild(p); });
    r.replaceChildren(d);
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = document.getElementById("n").value.trim(), c = document.getElementById("c").value.trim().toUpperCase();
    fetch("/api/publico/recibo?numero=" + encodeURIComponent(n) + "&codigo=" + encodeURIComponent(c)).then(function (x) { return x.json(); }).then(function (d) {
      if (d.erro) return caixa("mau", [d.erro]);
      if (!d.encontrado) return caixa("mau", ["Recibo não encontrado.", "Este número e código não foram emitidos pela ANAP. Confira o que digitou ou fale com a ANAP: (14) 99808-5947."]);
      var v = "R$ " + d.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
      if (d.cancelado) return caixa("mau", ["Recibo nº " + d.numero + " CANCELADO.", "Este recibo foi emitido, mas cancelado pela ANAP. Ele não vale."]);
      caixa("ok", ["Recibo verdadeiro, emitido pela ANAP.", "Número " + d.numero + " · " + d.data.split("-").reverse().join("/"), "Valor: " + v, "Pagador: " + d.pagador]);
    }).catch(function () { caixa("mau", ["Não foi possível consultar agora. Tente de novo."]); });
  });
})();
