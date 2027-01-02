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
        var icoKey = function (it) {
          var h = (it.href || "") + " " + it.title;
          return /editoraanap/.test(h) ? "editora" : /estante/.test(h) ? "estante" : /publicacoes|Peri[oó]dicos/.test(h) ? "periodicos" : /educaanap/.test(h) ? "educa" : /edan/.test(h) ? "edan" : /evento/i.test(h) ? "eventos" : /instituto/.test(h) ? "instituto" : "";
        };
        var wrap = document.createElement("div"); wrap.className = "pjx";
        var list = document.createElement("div"); list.className = "pjx-list"; list.setAttribute("role", "tablist"); list.setAttribute("aria-label", "Projetos da ANAP");
        var stage = document.createElement("a"); stage.className = "pjx-stage"; stage.id = "pjx-stage";
        var imgs = items.map(function (it, i) { var im = new Image(); im.alt = it.alt; im.loading = i ? "lazy" : "eager"; im.decoding = "async"; im.src = it.src; stage.appendChild(im); return im; });
        var cap = document.createElement("div"); cap.className = "pjx-cap"; stage.appendChild(cap);
        var tabs = items.map(function (it, i) {
          var b = document.createElement("button"); b.type = "button"; b.className = "pjx-tab"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "pjx-stage");
          b.innerHTML = "<small></small><b></b><span class=\"pjx-bar\"></span>";
          var ik = icoKey(it);
          if (ik && window.ANAP_ICONES && ANAP_ICONES[ik]) {
            var ic = document.createElement("span"); ic.className = "pjx-ico"; ic.innerHTML = ANAP_ICONES[ik]; b.prepend(ic); b.classList.add("has-ico");
            b.addEventListener("mouseenter", function () { ic.classList.add("ico-play"); });
            b.addEventListener("mouseleave", function () { if (b.getAttribute("aria-selected") !== "true") ic.classList.remove("ico-play"); });
          }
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
          tabs.forEach(function (t, k) { var ic = t.querySelector(".pjx-ico"); if (ic) ic.classList.toggle("ico-play", k === i); });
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
        var label = s.getAttribute("data-tab") || (eb && eb.textContent.trim()) || (h && h.textContent.trim()) || "";
        if (s.getAttribute("data-tab")) return { s: s, label: label };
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
        var anchor = document.createElement("div"); anchor.className = "subnav-pos"; nav.before(anchor);
        /* Cada item do submenu é uma "tela": só a seção escolhida aparece (pedido da pessoa: sem página corrida). */
        var groups = entries.map(function (x) {
          var els = [x.s], n = x.s.nextElementSibling;
          while (n && !entries.some(function (y) { return y.s === n || n.contains(y.s); }) && !n.classList.contains("pnx") && !n.classList.contains("page-hero") && n !== nav) { els.push(n); n = n.nextElementSibling; }
          return els;
        });
        for (var pv = entries[0].s.previousElementSibling; pv; pv = pv.previousElementSibling) {
          if (pv === nav || pv.classList.contains("page-hero") || pv.classList.contains("pnx")) break;
          groups[0].unshift(pv);
        }
        groups.forEach(function (els, i) {
          var tn = document.createElement("div"); tn.className = "tabnav";
          var ww = document.createElement("div"); ww.className = "wrap"; tn.appendChild(ww);
          if (i > 0) { var pa = document.createElement("a"); pa.className = "tn-prev"; pa.href = "#" + entries[i - 1].s.id; pa.innerHTML = "<small>Anterior</small>"; pa.appendChild(document.createTextNode("← " + entries[i - 1].label)); ww.appendChild(pa); }
          if (i < groups.length - 1) { var na = document.createElement("a"); na.className = "tn-next"; na.href = "#" + entries[i + 1].s.id; na.innerHTML = "<small>Próxima</small>"; na.appendChild(document.createTextNode(entries[i + 1].label + " →")); ww.appendChild(na); }
          els[els.length - 1].after(tn); els.push(tn);
        });
        page.classList.add("has-tabs");
        var active = null;
        function mark(i) {
          links.forEach(function (a, k) { a.classList.toggle("on", k === i); if (k === i) { a.setAttribute("aria-current", "page"); var r = a.offsetLeft - w.clientWidth / 2 + a.clientWidth / 2; w.scrollTo({ left: r, behavior: reduce ? "auto" : "smooth" }); } else a.removeAttribute("aria-current"); });
        }
        function groupOf(id) {
          var el = id && document.getElementById(id); if (!el) return -1;
          for (var i = 0; i < groups.length; i++) for (var j = 0; j < groups[i].length; j++) if (groups[i][j] === el || groups[i][j].contains(el)) return i;
          return -1;
        }
        function toTop() {
          var hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr")) || 76;
          var y = anchor.getBoundingClientRect().top + window.pageYOffset - hdr; /* o submenu é fixo (sticky): mede pela marca logo antes dele */
          window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
        }
        function showTab(i) {
          if (i === active) return false;
          active = i;
          groups.forEach(function (els, k) { els.forEach(function (el) { el.classList.toggle("tab-off", k !== i); }); });
          mark(i);
          window.dispatchEvent(new Event("resize"));
          return true;
        }
        function fromHash(scroll) {
          var h = decodeURIComponent(location.hash.slice(1));
          if (h.charAt(0) === "/") return;
          var g = groupOf(h);
          if (g < 0) { if (active === null) showTab(0); return; }
          showTab(g);
          if (scroll) {
            var isSec = entries[g].s.id === h;
            /* depois do rolamento padrão das outras rotinas */
            requestAnimationFrame(function () { requestAnimationFrame(function () {
              if (isSec) toTop(); else { var el = document.getElementById(h); if (el) el.scrollIntoView(); }
            }); });
          }
        }
        links.forEach(function (a, i) {
          a.addEventListener("click", function (e) {
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;
            e.preventDefault();
            var id = entries[i].s.id;
            if (location.hash.slice(1) !== id) history.pushState(null, "", "#" + id);
            showTab(i); toTop();
          });
        });
        document.addEventListener("click", function (e) {
          var a = e.target.closest && e.target.closest('.tabnav a');
          if (!a) return;
          e.preventDefault();
          var id = a.getAttribute("href").slice(1);
          history.pushState(null, "", "#" + id);
          showTab(groupOf(id)); toTop();
        });
        window.addEventListener("hashchange", function () { fromHash(true); });
        window.addEventListener("popstate", function () { fromHash(true); });
        fromHash(!!location.hash);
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

/* Logo animado no cabeçalho: uma vez por visita (sessionStorage), respeita "reduzir movimento" */
(function () {
  try {
    var img = document.querySelector("header.site .brand img.logo-em");
    if (!img || !window.Promise) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { if (sessionStorage.getItem("anapLogoAnim")) return; } catch (e) { return; }
    var base = img.getAttribute("src").replace(/emblema-anap\.webp.*$/, "anim/");
    var nomes = ["fundo", "globo", "folha"];
    var imgs = nomes.map(function (n) { var i = new Image(); i.alt = ""; i.className = "la-" + n; i.src = base + n + ".webp"; return i; });
    Promise.all(imgs.map(function (i) { return i.decode ? i.decode() : new Promise(function (ok, no) { i.onload = ok; i.onerror = no; }); }))
      .then(function () {
        if (!img.parentNode) return;
        var s = document.createElement("span");
        s.className = img.className + " logo-anim";
        s.setAttribute("aria-hidden", "true");
        imgs.forEach(function (i) { s.appendChild(i); });
        img.parentNode.replaceChild(s, img);
        s.parentNode.classList.add("la-on");
        try { sessionStorage.setItem("anapLogoAnim", "1"); } catch (e) {}
      }).catch(function () {});
  } catch (e) { console.warn("ANAP logo:", e && e.message); }
})();

/* Interações 2027-01: barra de leitura, números que contam, linha do tempo viva, cartões que seguem o mouse */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* Barra de leitura */
  try {
    var bar = document.createElement("div"); bar.className = "read-bar"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    var tick = false;
    var upd = function () { tick = false; var h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty("--rp", h > 0 ? Math.min(1, scrollY / h) : 0); };
    addEventListener("scroll", function () { if (!tick) { tick = true; raf(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  } catch (e) {}

  /* Números que contam até o valor quando aparecem */
  try {
    if (!reduce && "IntersectionObserver" in window) {
      var sel = ".ev26-nums b, .slide-facts b, .ia-nums b, .ph-facts b, .atl2-card li b, .atl-stats b, .ia-v-nums b, .bmh-kpis b, .educa-feats b, .num-count";
      var re = /^([−\-+]?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(.*)$/;
      var fmt = function (v, dec) {
        var s = v.toFixed(dec).split("."), i = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        return dec ? i + "," + s[1] : i;
      };
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting) return; io.unobserve(en.target);
          var el = en.target, d = el._cnt, t0 = null, dur = 1400;
          var step = function (t) {
            if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            el.firstChild.nodeValue = d.sign + fmt(d.val * e, d.dec) + d.rest;
            if (k < 1) raf(step); else el.firstChild.nodeValue = d.orig;
          };
          raf(step);
        });
      }, { threshold: 0.6 });
      [].forEach.call(document.querySelectorAll(sel), function (el) {
        var n = el.firstChild; if (!n || n.nodeType !== 3 || el.childNodes.length > 1 && el.children.length) return;
        var txt = n.nodeValue.trim(), m = txt.match(re); if (!m) return;
        if (/\d/.test(m[4])) return; /* "30h a 180h", "6,1 de 8": fica como está */
        var val = parseFloat(m[2].replace(/\./g, "") + (m[3] ? "." + m[3].slice(1) : ""));
        if (!(val > 0) || (/^(19|20)\d\d$/.test(m[2]) && !m[3] && !m[4].trim())) return; /* anos não contam */
        el._cnt = { orig: n.nodeValue, sign: m[1], val: val, dec: m[3] ? m[3].length - 1 : 0, rest: m[4] };
        el.classList.add("cnt");
        var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && r.height) return; /* já visível ao abrir: não pisca */
        n.nodeValue = m[1] + fmt(0, el._cnt.dec) + m[4];
        io.observe(el);
      });
    }
  } catch (e) { console.warn("ANAP cnt:", e && e.message); }

  /* Linha do tempo que se desenha conforme a pessoa desce */
  try {
    var tl = document.querySelector("ol.tl, ul.tl");
    if (tl && !reduce) {
      tl.classList.add("tl-live");
      var lis = [].slice.call(tl.children), pend = false;
      var draw = function () {
        pend = false; var r = tl.getBoundingClientRect(); if (!r.height) return;
        var mid = innerHeight * 0.6, p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
        tl.style.setProperty("--tl-p", p.toFixed(4));
        lis.forEach(function (li) { li.classList.toggle("tl-on", li.getBoundingClientRect().top + 14 < mid); });
      };
      addEventListener("scroll", function () { if (!pend) { pend = true; raf(draw); } }, { passive: true });
      addEventListener("resize", draw); addEventListener("hashchange", function () { setTimeout(draw, 60); });
      draw();
    }
  } catch (e) { console.warn("ANAP tl:", e && e.message); }

  /* Cartões: luz que segue o mouse e leve inclinação (só com mouse) */
  try {
    if (!reduce && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      [].forEach.call(document.querySelectorAll(".ev26-card, .atl2-card, a.pj, .pjx-stage, .ed-card, .ia-card, .pub-card, .book-card"), function (c) {
        c.classList.add("fx-card");
        c.addEventListener("pointermove", function (e) {
          var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          c.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
          c.style.setProperty("--ry", ((x - .5) * 5).toFixed(2) + "deg"); c.style.setProperty("--rx", ((.5 - y) * 4).toFixed(2) + "deg");
          c.classList.add("fx-on");
        });
        c.addEventListener("pointerleave", function () { c.classList.remove("fx-on"); c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
      });
    }
  } catch (e) {}
})();
