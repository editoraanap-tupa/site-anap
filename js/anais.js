/* Página de anais: busca, filtro e "Como citar" (ABNT) */
(function () {
  var list = document.getElementById("an-list"); if (!list) return;
  var items = [].slice.call(list.querySelectorAll(".an-it"));
  var q = document.getElementById("an-q"), cnt = document.getElementById("an-count"), empty = document.getElementById("an-empty");
  var chips = document.querySelector(".an-chips"), tipo = "";
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  items.forEach(function (li) {
    var h = li.querySelector("h3"), a = li.querySelector(".an-au");
    li._h = h.textContent; li._a = a.textContent; li._n = norm(li._h + " " + li._a);
  });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mark(txt, terms) {
    if (!terms.length) return esc(txt);
    var n = norm(txt), out = "", i = 0, hits = [];
    terms.forEach(function (t) { var p = 0; while ((p = n.indexOf(t, p)) > -1) { hits.push([p, p + t.length]); p += t.length; } });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    hits.forEach(function (r) { if (r[0] < i) return; out += esc(txt.slice(i, r[0])) + "<mark>" + esc(txt.slice(r[0], r[1])) + "</mark>"; i = r[1]; });
    return out + esc(txt.slice(i));
  }
  function render() {
    var terms = norm(q.value.trim()).split(/\s+/).filter(Boolean), n = 0;
    items.forEach(function (li) {
      var ok = (!tipo || li.dataset.t === tipo) && terms.every(function (t) { return li._n.indexOf(t) > -1; });
      li.hidden = !ok; if (ok) n++;
      li.querySelector("h3").innerHTML = mark(li._h, terms);
      li.querySelector(".an-au").innerHTML = mark(li._a, terms);
    });
    cnt.textContent = n === items.length ? n + " trabalhos" : n + " de " + items.length + " trabalhos";
    empty.hidden = n > 0;
  }
  q.addEventListener("input", render);
  chips.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return;
    tipo = b.dataset.t;
    chips.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    render();
  });
  render();

  /* ABNT: SOBRENOME, Prenomes */
  var SUF = /^(j[uú]nior|junior|filho|neto|sobrinho|segundo)$/i;
  function autor(n) {
    var p = n.replace("†", "").trim().split(/\s+/), last = p.pop();
    if (p.length && SUF.test(last)) last = p.pop() + " " + last;
    return last.toUpperCase() + (p.length ? ", " + p.join(" ") : "");
  }
  var R = window.ANAIS_REF || {}, dlg = document.getElementById("an-dlg"), ref = document.getElementById("an-ref");
  function hoje() { var m = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."], d = new Date(); return d.getDate() + " " + m[d.getMonth()] + " " + d.getFullYear(); }
  list.addEventListener("click", function (ev) {
    var b = ev.target.closest(".an-cite"); if (!b) return;
    var li = b.closest(".an-it");
    var au = li._a.split(";").map(function (s) { return autor(s); }).join("; ");
    ref.innerHTML = esc(au + ". " + li._h + ". In: " + R.evento + ". ") + "<b>Anais</b> [...]" +
      esc(". Tupã: ANAP, " + R.ano + ". p. " + li.dataset.ini + "-" + li.dataset.fim + ". ISBN " + R.isbn + ". Disponível em: " + R.url + ". Acesso em: " + hoje() + ".");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });
  document.getElementById("an-close").addEventListener("click", function () { dlg.close ? dlg.close() : dlg.removeAttribute("open"); });
  dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
  var cp = document.getElementById("an-copy");
  cp.addEventListener("click", function () {
    var t = ref.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { cp.textContent = "Copiado!"; }, function () {
      var r = document.createRange(); r.selectNodeContents(ref); var s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); cp.textContent = "Copiado!";
    });
    setTimeout(function () { cp.textContent = "Copiar referência"; }, 2000);
  });
})();
