/* Acervo de anais dos eventos: busca, ano, série e "ver todos" */
(function () {
  var list = document.getElementById("aa-list"); if (!list) return;
  var items = [].slice.call(list.children), q = document.getElementById("aa-q"), ano = document.getElementById("aa-ano"),
      cnt = document.getElementById("aa-count"), empty = document.getElementById("aa-empty"), more = document.getElementById("aa-more"),
      serie = "", todos = false, LIM = 9;
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  items.forEach(function (li) { li._n = norm(li.textContent); });
  function render() {
    var t = norm(q.value.trim()).split(/\s+/).filter(Boolean), a = ano.value, n = 0, filtro = !!(t.length || a || serie);
    items.forEach(function (li) {
      var ok = (!serie || li.dataset.s === serie) && (!a || li.dataset.a === a) && t.every(function (w) { return li._n.indexOf(w) > -1; });
      if (ok) n++;
      li.hidden = !ok || (!filtro && !todos && n > LIM);
    });
    cnt.textContent = n === 1 ? "1 evento encontrado" : n + " eventos " + (filtro ? "encontrados" : "com anais publicados");
    empty.hidden = n > 0;
    more.parentNode.hidden = filtro || n <= LIM;
    more.textContent = todos ? "Mostrar menos" : "Ver todos os " + n + " eventos";
    more.setAttribute("aria-expanded", todos);
  }
  q.addEventListener("input", render); ano.addEventListener("change", render);
  more.addEventListener("click", function () { todos = !todos; render(); if (!todos) list.scrollIntoView({ block: "start" }); });
  document.querySelector(".aa-chips").addEventListener("click", function (e) {
    var b = e.target.closest(".aa-chip"); if (!b) return;
    [].forEach.call(this.children, function (c) { c.classList.toggle("on", c === b); });
    serie = b.dataset.s; render();
  });
  render();
})();
