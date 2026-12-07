/* Camada interativa: explorador de projetos, submenu das páginas, revelação ao rolar */
(function () {
  var hdr = document.querySelector("header.site");
  function setHdr() { if (hdr) document.documentElement.style.setProperty("--hdr", hdr.offsetHeight + "px"); }
  setHdr(); window.addEventListener("resize", setHdr);
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Explorador de projetos ---------- */
  try {
    var grid = document.querySelector(".pj-grid");
    if (grid) {
      var items = [].slice.call(grid.querySelectorAll("a.pj")).map(function (a) {
        var img = a.querySelector("img");
        return {
          href: a.getAttribute("href"), ext: a.getAttribute("target") === "_blank",
          tag: (a.querySelector(".pj-tag") || {}).textContent || "",
          title: (a.querySelector("h3") || {}).textContent || "",
          text: (a.querySelector("p") || {}).textContent || "",
          cta: (a.querySelector(".pj-url") || {}).textContent || "Saiba mais",
          src: img ? img.getAttribute("src") : "", alt: img ? img.getAttribute("alt") : ""
        };
      });
      if (items.length > 1) {
        var wrap = document.createElement("div"); wrap.className = "pjx";
        var list = document.createElement("div"); list.className = "pjx-list"; list.setAttribute("role", "tablist"); list.setAttribute("aria-label", "Projetos da ANAP");
        var stage = document.createElement("a"); stage.className = "pjx-stage"; stage.id = "pjx-stage"; stage.setAttribute("role", "tabpanel");
        var imgs = items.map(function (it, i) { var im = new Image(); im.alt = it.alt; im.loading = i ? "lazy" : "eager"; im.decoding = "async"; im.src = it.src; stage.appendChild(im); return im; });
        var cap = document.createElement("div"); cap.className = "pjx-cap"; stage.appendChild(cap);
        var tabs = items.map(function (it, i) {
          var b = document.createElement("button"); b.type = "button"; b.className = "pjx-tab"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "pjx-stage");
          b.innerHTML = "<small></small><b></b><span class=\"pjx-bar\"></span>";
          b.querySelector("small").textContent = it.tag; b.querySelector("b").textContent = it.title;
          b.addEventListener("click", function () { show(i, true); });
          b.addEventListener("mouseenter", function () { if (window.matchMedia("(hover:hover)").matches) show(i, true); });
          list.appendChild(b); return b;
        });
        var cur = -1, timer = null, T = 7000;
        wrap.style.setProperty("--pjx-t", T / 1000 + "s");
        function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
        function show(i, user) {
          if (i === cur) return; cur = i; var it = items[i];
          tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); t.tabIndex = k === i ? 0 : -1; });
          imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); if (k === i) im.loading = "eager"; });
          stage.href = it.href; if (it.ext) { stage.target = "_blank"; stage.rel = "noopener"; } else { stage.removeAttribute("target"); stage.removeAttribute("rel"); }
          cap.innerHTML = "<small>" + esc(it.tag) + "</small><h3>" + esc(it.title) + "</h3><p>" + esc(it.text) + "</p><span class=\"pjx-go\">" + esc(it.cta.replace(/\s*→\s*$/, "")) + " →</span>";
          if (user) restart();
        }
        function restart() { clearInterval(timer); if (reduce) return; timer = setInterval(function () { if (!wrap.classList.contains("paused")) show((cur + 1) % items.length); }, T); }
        list.addEventListener("keydown", function (e) {
          var k = e.key, n = items.length, j = null;
          if (k === "ArrowDown" || k === "ArrowRight") j = (cur + 1) % n; else if (k === "ArrowUp" || k === "ArrowLeft") j = (cur - 1 + n) % n; else if (k === "Home") j = 0; else if (k === "End") j = n - 1;
          if (j !== null) { e.preventDefault(); show(j, true); tabs[j].focus(); }
        });
        wrap.addEventListener("mouseenter", function () { wrap.classList.add("paused"); });
        wrap.addEventListener("mouseleave", function () { wrap.classList.remove("paused"); });
        wrap.addEventListener("focusin", function () { wrap.classList.add("paused"); });
        wrap.addEventListener("focusout", function () { wrap.classList.remove("paused"); });
        wrap.appendChild(list); wrap.appendChild(stage);
        grid.replaceWith(wrap);
        show(0); restart();
      }
    }
  } catch (e) { console.warn("ANAP pjx:", e && e.message); }

  /* ---------- Submenu da página ---------- */
  try {
    var page = document.querySelector(".page:not([data-page=home])");
    if (page) {
      var secs = [].slice.call(page.querySelectorAll(":scope > section[id], :scope > div > section[id]")).filter(function (s) { return s.offsetParent !== null || s.getClientRects().length; });
      var entries = secs.map(function (s) {
        var h = s.querySelector("h2"), eb = s.querySelector(".eyebrow");
        var label = (eb && eb.textContent.trim()) || (h && h.textContent.trim()) || "";
        label = label.replace(/\s+/g, " ").split(" · ")[0];
        if (label.length > 28 && h) label = h.textContent.trim();
        if (label.length > 30) label = label.slice(0, 28).replace(/\s+\S*$/, "") + "…";
        return { s: s, label: label };
      }).filter(function (x) { return x.label; });
      if (entries.length > 1) {
        var nav = document.createElement("nav"); nav.className = "subnav"; nav.setAttribute("aria-label", "Nesta página");
        var w = document.createElement("div"); w.className = "wrap"; nav.appendChild(w);
        var links = entries.map(function (x, i) {
          var a = document.createElement("a"); a.href = "#" + x.s.id; a.innerHTML = "<i>" + String(i + 1).padStart(2, "0") + "</i>"; a.appendChild(document.createTextNode(x.label));
          w.appendChild(a); return a;
        });
        var hero = page.querySelector(".page-hero");
        if (hero) hero.after(nav); else page.prepend(nav);
        var active = null;
        function mark(i) {
          if (active === i) return; active = i;
          links.forEach(function (a, k) { a.classList.toggle("on", k === i); if (k === i) { a.setAttribute("aria-current", "true"); var r = a.offsetLeft - w.clientWidth / 2 + a.clientWidth / 2; w.scrollTo({ left: r, behavior: reduce ? "auto" : "smooth" }); } else a.removeAttribute("aria-current"); });
        }
        function spy() {
          var y = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76) + nav.offsetHeight + 40, idx = 0;
          entries.forEach(function (x, i) { if (x.s.getBoundingClientRect().top - y <= 0) idx = i; });
          mark(idx);
        }
        var tick = false;
        window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; spy(); }); } }, { passive: true });
        spy();
      }
    }
  } catch (e) { console.warn("ANAP subnav:", e && e.message); }

  /* ---------- Revelar blocos ao rolar ---------- */
  try {
    if (!reduce && "IntersectionObserver" in window) {
      var targets = document.querySelectorAll(".page > section .sec-head, .pjx, .pn-home .wrap > *, .atl2 .wrap > *, .hagenda-grid > *, .page:not([data-page=home]) > section > .wrap > *:not(.subnav)");
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      [].forEach.call(targets, function (t) {
        if (t.getBoundingClientRect().top < window.innerHeight) return;
        t.classList.add("rv"); io.observe(t);
      });
    }
  } catch (e) { console.warn("ANAP rv:", e && e.message); }
})();
