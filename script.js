(function () {
  "use strict";

  /* ── HELPERS ──────────────────────────────────────────────── */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root         = document.documentElement;
  const page         = document.body.dataset.page || "";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function store(kind) {
    return {
      get(k)    { try { return window[kind].getItem(k); } catch (e) { return null; } },
      set(k, v) { try { window[kind].setItem(k, v); } catch (e) { /* storage blocked */ } }
    };
  }
  const local = store("localStorage");

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const svg = (inner, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  const pad2 = n => String(n).padStart(2, "0");

  const ICON = {
    arrow:    '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL:   '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',
    sun:      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon:     '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    mail:     '<path d="M3 8l9 6 9-6M3 6h18v12H3z"/>',
    close:    '<path d="M6 6l12 12M18 6L6 18"/>',
    image:    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    play:     '<path d="M8 5v14l11-7z"/>'
  };

  /* ── THEME (light "paper" by default; choice remembered) ──── */
  const THEME_KEY = "nb-theme";
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#141413" : "#F4F1EA");
  }
  setTheme(local.get(THEME_KEY) === "dark" ? "dark" : "light");
  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    local.set(THEME_KEY, next);
  }

  /* ── LAYOUT: shared header, menu sheet, footer ────────────── */
  const NAV = [
    { href: "index.html",    label: "Home",     pages: ["home"] },
    { href: "projects.html", label: "Projects", pages: ["projects", "project"] },
    { href: "about.html",    label: "About",    pages: ["about"] },
    { href: "contact.html",  label: "Contact",  pages: ["contact"] }
  ];
  const LINKEDIN = "https://www.linkedin.com/in/hashin-gayasha-maharambage-350191285";
  const GITHUB   = "https://github.com/Hashin2003";
  const EMAIL    = "hashingayasha.tc@gmail.com";
  const current  = n => n.pages.includes(page) ? ' aria-current="page"' : "";

  function renderLayout() {
    document.body.insertAdjacentHTML("afterbegin", `<a class="skip-link" href="#main">Skip to content</a>`);

    const header = $("#site-header");
    if (header) header.outerHTML = `
      <header class="site-header" id="siteHeader">
        <div class="wrap header-inner">
          <a class="brand" href="index.html" aria-label="Hashin Maharambage, home">
            <span class="brand-mark" aria-hidden="true"></span>Hashin Maharambage
          </a>
          <nav class="nav" aria-label="Primary">
            ${NAV.map(n => `<a class="nav-link" href="${n.href}"${current(n)}>${n.label}</a>`).join("")}
          </nav>
          <div class="header-actions">
            <a class="btn btn-ghost btn-sm" href="resume.pdf" download>${svg(ICON.download)}CV</a>
            <button class="icon-btn theme-btn" id="themeBtn" type="button" aria-label="Switch light or dark theme">
              ${svg(ICON.sun, "ico ico-sun")}${svg(ICON.moon, "ico ico-moon")}
            </button>
            <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="navSheet">Menu</button>
          </div>
        </div>
      </header>
      <div class="nav-sheet" id="navSheet" aria-label="Menu">
        <nav aria-label="Mobile">
          ${NAV.map((n, i) => `<a class="sheet-link" href="${n.href}"${current(n)}>${n.label}<span class="fig">0${i + 1}</span></a>`).join("")}
        </nav>
        <div class="sheet-foot">
          <a class="btn" href="mailto:${EMAIL}">${svg(ICON.mail)}Email</a>
          <a class="btn btn-ghost" href="resume.pdf" download>${svg(ICON.download)}CV</a>
        </div>
      </div>`;

    const footer = $("#site-footer");
    if (footer) footer.outerHTML = `
      <footer class="site-footer">
        <div class="wrap">
          <div class="footer-grid">
            <div>
              <p class="footer-name">Hashin Gayasha Maharambage</p>
              <p>Mechatronics engineering undergraduate at Curtin Colombo, working on robotics, embedded systems and industrial automation.</p>
            </div>
            <div>
              <h4>Pages</h4>
              <ul>${NAV.map(n => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
            </div>
            <div>
              <h4>Elsewhere</h4>
              <ul>
                <li><a href="mailto:${EMAIL}">Email</a></li>
                <li><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a></li>
                <li><a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a></li>
                <li><a href="resume.pdf" download>Résumé (PDF)</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-meta">
            <span>Mount Lavinia, Sri Lanka</span>
            <span>© 2026 Hashin Gayasha Maharambage</span>
          </div>
        </div>
      </footer>`;
  }

  /* ── NAV ──────────────────────────────────────────────────── */
  let lenis = null;
  function lockScroll(on) {
    document.body.classList.toggle("no-scroll", on);
    if (lenis) on ? lenis.stop() : lenis.start();
  }

  function initNav() {
    const header = $("#siteHeader"), sheet = $("#navSheet"), btn = $("#menuBtn");
    if (!header) return;
    $("#themeBtn").addEventListener("click", toggleTheme);

    const isOpen = () => sheet.classList.contains("open");
    function setOpen(on) {
      if (on === isOpen()) return;
      sheet.classList.toggle("open", on);
      header.classList.toggle("menu-open", on);
      header.classList.remove("tucked");
      btn.setAttribute("aria-expanded", String(on));
      btn.textContent = on ? "Close" : "Menu";
      lockScroll(on);
    }
    btn.addEventListener("click", () => setOpen(!isOpen()));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) { setOpen(false); btn.focus(); } });
    window.addEventListener("resize", () => { if (window.innerWidth > 860) setOpen(false); });

    // Border once scrolled; tuck the header away while scrolling down, bring it back on scroll up
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle("scrolled", y > 8);
      if (!isOpen()) header.classList.toggle("tucked", y > lastY && y > 360);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", () => header.classList.remove("tucked"));
    onScroll();
  }

  /* ── PROJECT DATA ─────────────────────────────────────────── */
  const DATA = typeof PROJECTS !== "undefined" ? PROJECTS : {};
  const ENTRIES = Object.keys(DATA)
    .map(id => Object.assign({ id }, DATA[id]))
    .sort((a, b) => (a.order || 99) - (b.order || 99));
  const CAT_LABEL = { work: "Work-related", university: "University", personal: "Personal" };
  const href = p => `project.html?id=${encodeURIComponent(p.id)}`;
  const figNo = p => pad2(ENTRIES.indexOf(p) + 1);

  function coverOf(p) {
    const m = p.media || {};
    return p.cover || (m.images && m.images[0] && m.images[0].src) || (m.video && m.video.poster) || null;
  }
  function mediaFrame(p, eager) {
    const cover = coverOf(p);
    return `<div class="media-frame">${cover
      ? `<img src="${cover}" alt="" ${eager ? "" : 'loading="lazy" '}decoding="async">`
      : `<div class="media-pattern">${svg(p.icon || ICON.image)}</div>`}</div>`;
  }
  const techList = (p, n) => `<ul class="tech">${(p.tech || []).slice(0, n || 99).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const metaLine = p => `<div class="work-meta"><span class="cat">${CAT_LABEL[p.category] || ""}</span><span>${esc(p.year || "")}</span></div>`;

  function workRowHtml(p) {
    return `
      <a class="work-row" href="${href(p)}" data-reveal>
        <div class="work-media">
          ${mediaFrame(p)}
          <div class="media-caption"><span class="fig">Fig. ${figNo(p)}</span><span>${esc(p.type || "")}</span></div>
        </div>
        <div class="work-text">
          ${metaLine(p)}
          <h3 class="work-title">${esc(p.title)}</h3>
          <p>${esc(p.summary || "")}</p>
          ${techList(p, 5)}
          <span class="link">Read the case study${svg(ICON.arrow)}</span>
        </div>
      </a>`;
  }

  function cardHtml(p) {
    return `
      <a class="p-card" href="${href(p)}" data-category="${p.category}" data-reveal>
        ${mediaFrame(p)}
        ${metaLine(p)}
        <h2 class="p-card-title">${esc(p.title)}</h2>
        <p>${esc(p.summary || "")}</p>
        ${techList(p, 4)}
      </a>`;
  }

  function fillCounts() { $$("[data-project-count]").forEach(el => { el.textContent = ENTRIES.length; }); }

  /* ── HOME ─────────────────────────────────────────────────── */
  function renderHome() {
    const list = $("#workList");
    if (!list) return;
    list.innerHTML = ENTRIES.filter(p => p.featured).map(workRowHtml).join("");
    fillCounts();
  }

  /* ── PROJECTS PAGE: grid + filters ────────────────────────── */
  function renderProjectsPage() {
    const grid = $("#projectGrid");
    if (!grid) return;
    grid.innerHTML = ENTRIES.map(cardHtml).join("");
    fillCounts();

    const btns = $$(".filter");
    btns.forEach(b => {
      const cat = b.dataset.filter;
      $(".count", b).textContent = cat === "all" ? ENTRIES.length : ENTRIES.filter(p => p.category === cat).length;
    });

    function apply(cat, animate) {
      btns.forEach(b => {
        const on = b.dataset.filter === cat;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      const swap = () => $$(".p-card", grid).forEach(c => {
        c.classList.toggle("is-hidden", !(cat === "all" || c.dataset.category === cat));
        c.classList.add("is-in");
      });
      if (animate && !reduceMotion) {
        grid.classList.add("is-switching");
        setTimeout(() => { swap(); grid.classList.remove("is-switching"); }, 200);
      } else swap();
      const url = new URL(location.href);
      if (cat === "all") url.searchParams.delete("filter"); else url.searchParams.set("filter", cat);
      history.replaceState(null, "", url);
    }
    btns.forEach(b => b.addEventListener("click", () => apply(b.dataset.filter, true)));
    const initial = new URLSearchParams(location.search).get("filter");
    if (btns.some(b => b.dataset.filter === initial)) apply(initial, false);
  }

  /* ── PROJECT DETAIL PAGE ──────────────────────────────────── */
  function buildVideoEmbed(video) {
    const label = esc(video.title || "demo video");
    if (video.src) {
      return `<div class="video-embed">
          <video controls preload="metadata" playsinline${video.poster ? ` poster="${video.poster}"` : ""}>
            <source src="${video.src}" type="video/mp4">
          </video>
        </div>`;
    }
    const url = video.youtubeId ? `https://youtu.be/${video.youtubeId}` : video.url;
    if (video.poster) {
      return `<div class="video-embed">
          <a class="video-play-trigger" href="${url}" target="_blank" rel="noopener" aria-label="Watch ${label} (opens in a new tab)">
            <img src="${video.poster}" alt="" loading="lazy">
            <span class="video-play-badge">${svg(ICON.play)}</span>
          </a>
        </div>`;
    }
    return `<div class="video-embed">
        <a class="video-link-card" href="${url}" target="_blank" rel="noopener">
          <span class="video-play-badge">${svg(ICON.play)}</span>
          <span>Watch ${label}</span>
        </a>
      </div>`;
  }

  function buildMediaHtml(media) {
    if (!media) return "";
    let html = "";
    if (media.images && media.images.length) {
      html += `<section class="media-block" aria-label="Gallery">
          <h3 data-reveal>Gallery <span class="fig">${pad2(media.images.length)} images</span></h3>
          <div class="gallery">${media.images.map((img, i) => `
            <button class="gallery-item" type="button" data-lightbox="${i}" data-reveal aria-label="Enlarge: ${esc(img.caption || img.alt)}">
              <div class="media-frame"><img src="${img.src}" alt="${esc(img.alt)}" loading="lazy" decoding="async"></div>
              <span class="media-caption"><span class="fig">${pad2(i + 1)}</span>${esc(img.caption)}</span>
            </button>`).join("")}</div>
        </section>`;
    }
    if (media.video) {
      html += `<section class="media-block" aria-label="Video" data-reveal>
          <h3>Demo video</h3>
          ${buildVideoEmbed(media.video)}
        </section>`;
    }
    if (media.pdf) {
      const t = esc(media.pdf.title || "Report");
      html += `<section class="media-block" aria-label="${t}" data-reveal>
          <h3>${t}</h3>
          <div class="pdf-embed"><iframe src="${media.pdf.src}#toolbar=0" title="${t}" loading="lazy"></iframe></div>
          <p class="pdf-open"><a class="link" href="${media.pdf.src}" target="_blank" rel="noopener">Open the PDF in a new tab${svg(ICON.arrow)}</a></p>
        </section>`;
    }
    return html;
  }

  function repoHtml(repo) {
    if (!repo) return "—";
    const linkA = l => `<a class="link" href="${l.url}" target="_blank" rel="noopener">${esc(l.label)}${svg(ICON.arrow)}</a>`;
    if (repo.links && repo.links.length) return `<div class="repo-links">${repo.links.map(linkA).join("")}</div>`;
    if (repo.url) return `<div class="repo-links">${linkA(repo)}</div>`;
    return esc(repo.label || "—");
  }

  function renderNotFound(host) {
    document.title = "Project not found — Hashin Maharambage";
    host.innerHTML = `
      <section class="not-found wrap">
        <span class="fig">404</span>
        <h1 class="page-title">Project not <em>found.</em></h1>
        <p>This link doesn't match any project. It may have been renamed. The full list is one click away.</p>
        <a class="btn" href="projects.html">All projects ${svg(ICON.arrow, "ico ico-arrow")}</a>
      </section>`;
  }

  function renderProjectDetail() {
    const host = $("#projectDetail");
    if (!host) return;
    const id = (new URLSearchParams(location.search).get("id") || "").replace(/^modal-/, "");
    const p = ENTRIES.find(e => e.id === id);
    if (!p) return renderNotFound(host);

    document.title = `${p.title} — Hashin Maharambage`;
    const desc = $('meta[name="description"]');
    if (desc && p.summary) desc.setAttribute("content", p.summary);

    const i    = ENTRIES.indexOf(p);
    const prev = ENTRIES[(i - 1 + ENTRIES.length) % ENTRIES.length];
    const next = ENTRIES[(i + 1) % ENTRIES.length];

    host.innerHTML = `
      <article>
        <header class="detail-head wrap">
          <a class="back" href="projects.html">${svg(ICON.arrowL)}All projects</a>
          <div data-reveal>${metaLine(p).replace("</div>", `<span class="fig">Fig. ${figNo(p)} / ${pad2(ENTRIES.length)}</span></div>`)}</div>
          <h1 class="detail-title" data-reveal>${esc(p.title)}</h1>
          ${p.summary ? `<p class="detail-lede" data-reveal>${esc(p.summary)}</p>` : ""}
          <dl class="spec" data-reveal>
            <div><dt>Type</dt><dd>${esc(p.type || "—")}</dd></div>
            <div><dt>Year</dt><dd>${esc(p.year || "—")}</dd></div>
            <div><dt>Tools</dt><dd>${techList(p)}</dd></div>
            <div><dt>Links</dt><dd>${repoHtml(p.repo)}</dd></div>
          </dl>
        </header>
        <div class="wrap">
          ${coverOf(p) ? `<div class="cover" data-reveal>${mediaFrame(p, true)}</div>` : `<div class="cover" data-reveal>${mediaFrame(p)}</div>`}
          <div class="detail-body" data-reveal>${p.body || ""}</div>
          ${buildMediaHtml(p.media)}
          <nav class="pager" aria-label="More projects">
            <a href="${href(prev)}">
              <span class="label">${svg(ICON.arrowL)}Previous</span>
              <span class="pager-title">${esc(prev.title)}</span>
            </a>
            <a href="${href(next)}">
              <span class="label">Next${svg(ICON.arrow)}</span>
              <span class="pager-title">${esc(next.title)}</span>
            </a>
          </nav>
        </div>
      </article>`;

    if (p.media && p.media.images && p.media.images.length) initLightbox(p.media.images);
  }

  /* Lightbox for the detail-page gallery */
  function initLightbox(images) {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
        <button class="lb-btn lb-close" type="button" aria-label="Close">${svg(ICON.close)}</button>
        <button class="lb-btn lb-prev" type="button" aria-label="Previous image">${svg(ICON.arrowL)}</button>
        <figure><img alt=""><figcaption></figcaption></figure>
        <button class="lb-btn lb-next" type="button" aria-label="Next image">${svg(ICON.arrow)}</button>
      </div>`);
    const lb = $(".lightbox"), img = $("img", lb), cap = $("figcaption", lb);
    let idx = 0, opener = null;
    function show(n) {
      idx = (n + images.length) % images.length;
      const it = images[idx];
      img.style.opacity = 0;
      img.onload = () => { img.style.opacity = 1; };
      img.src = it.src; img.alt = it.alt;
      if (img.complete) img.style.opacity = 1;
      cap.innerHTML = `<span class="fig">${pad2(idx + 1)} / ${pad2(images.length)}</span>${esc(it.caption)}`;
    }
    function open(n) { opener = document.activeElement; show(n); lb.classList.add("open"); lockScroll(true); $(".lb-close", lb).focus(); }
    function close() { lb.classList.remove("open"); lockScroll(false); if (opener) opener.focus(); }
    $$("[data-lightbox]").forEach(b => b.addEventListener("click", () => open(+b.dataset.lightbox)));
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", e => { if (e.target === lb) close(); });

    // Swipe left / right on touch screens
    let x0 = null;
    lb.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") {
        const f = $$("button", lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ── CONTACT: copy email ──────────────────────────────────── */
  function initContact() {
    const btn = $("[data-copy]");
    if (!btn) return;
    const toast = $(".toast");
    let timer;
    btn.addEventListener("click", () => {
      const done = () => {
        toast.classList.add("show");
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove("show"), 2200);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.copy).then(done, () => {});
    });
  }

  /* ── MOTION ───────────────────────────────────────────────── */
  function initLenis() {
    if (reduceMotion || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ lerp: .12, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
    });
  }

  // Fade-up reveals; items entering together get a short stagger
  function initReveals() {
    const els = $$("[data-reveal]");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        e.target.style.setProperty("--d", Math.min(i * .06, .3) + "s");
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(el => io.observe(el));
  }

  // Count-up for the home facts row
  function initCounts() {
    const nums = $$("[data-count]");
    if (!nums.length || reduceMotion) return;
    nums.forEach(el => {
      const small = el.querySelector("small");
      el.dataset.target = el.textContent.replace(/[^0-9.]/g, "");
      el.dataset.suffix = small ? small.outerHTML : "";
    });
    const run = el => {
      const target = parseFloat(el.dataset.target), dp = (el.dataset.target.split(".")[1] || "").length;
      const t0 = performance.now(), dur = 1400;
      (function tick(now) {
        const k = Math.min((now - t0) / dur, 1), v = target * (1 - Math.pow(1 - k, 3));
        el.innerHTML = v.toFixed(dp) + el.dataset.suffix;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    };
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }), { threshold: .6 });
    nums.forEach(el => io.observe(el));
  }

  /* ── PORTRAIT 3D (opt-in) ─────────────────────────────────── */
  // The hero photo rebuilt as a Three.js point cloud. Off by default; the
  // "3D view" chip (or ?portrait=3d) turns it on and the choice is remembered.
  function webglOK() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
    catch (e) { return false; }
  }

  function initPortrait3D() {
    const wrap = $(".portrait"), host = $("#portrait3d"), btn = $(".view-toggle");
    if (!wrap || !host || !btn) return;
    if (reduceMotion || !webglOK() || (navigator.hardwareConcurrency || 4) <= 2) return;

    const param = new URLSearchParams(location.search).get("portrait");
    if (param === "3d" || param === "flat") local.set("portraitMode", param);
    let on = local.get("portraitMode") === "3d";
    let viewer = null, loading = null;
    btn.hidden = false;

    async function apply() {
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent = on ? "Photo view" : "3D view";
      if (on) {
        if (!viewer) {
          btn.disabled = true;
          loading = loading || createPortraitViewer(host).catch(err => { console.warn("3D portrait unavailable:", err); return null; });
          viewer = await loading;
          btn.disabled = false;
          if (!viewer) { btn.hidden = true; return; }
        }
        if (!on) return;
        wrap.classList.add("is-3d");
        viewer.start();
      } else {
        wrap.classList.remove("is-3d");
        if (viewer) viewer.stop();
      }
    }
    btn.addEventListener("click", () => { on = !on; local.set("portraitMode", on ? "3d" : "flat"); apply(); });
    if (on) apply();
  }

  async function createPortraitViewer(host) {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im); im.onerror = rej;
      im.src = "563A6831.JPG";
    });

    // Crop to the subject and sample a grid of pixels
    const crop = { x: .17, y: .10, w: .66, h: .90 };
    const cols = window.innerWidth < 700 ? 120 : 170, rows = Math.round(cols * (crop.h / crop.w));
    const cv = document.createElement("canvas");
    cv.width = cols; cv.height = rows;
    const cx = cv.getContext("2d", { willReadFrequently: true });
    cx.drawImage(img, crop.x * img.width, crop.y * img.height, crop.w * img.width, crop.h * img.height, 0, 0, cols, rows);
    const px = cx.getImageData(0, 0, cols, rows).data;

    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const W = 2, H = 2 * rows / cols;
    const pos = [], start = [], col = [], score = [], rnd = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const k = (y * cols + x) * 4;
        const r = px[k] / 255, g = px[k + 1] / 255, b = px[k + 2] / 255;
        const lum = .299 * r + .587 * g + .114 * b;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = (mx - mn) / (mx + 1e-5);
        const u = x / (cols - 1), v = y / (rows - 1);

        // Silhouette prior (head + torso ellipses); the photo has a bright, grey backdrop
        const head  = 1 - smooth(.8, 1.15, Math.hypot((u - .473) / .15, (v - .15) / .14));
        const torso = 1 - smooth(.85, 1.1, Math.hypot((u - .5) / .45, (v - .64) / .5));
        const prior = Math.max(head, torso);
        // Colour evidence: dark suit, skin tones, saturated tie
        const dark = smooth(.42, .2, lum);
        const skin = (r > g && g > b && r - b > .12 && lum > .22 && lum < .85) ? 1 : 0;
        const colour = Math.max(dark, skin, smooth(.2, .45, sat));
        const subject = Math.min(1, prior * (.6 + .4 * colour) + (1 - prior) * colour * .3);

        const fade = 1 - smooth(.82, 1, v); // dissolve the cropped bottom edge
        if (Math.random() > (.06 + .94 * subject) * fade) continue; // thin out the background

        const dome = Math.sqrt(Math.max(0, 1 - Math.pow((u - .5) / .5, 2)));
        const z = subject * (.3 + .25 * dome + head * .18 + (lum - .5) * .05) - (1 - subject) * .55;
        pos.push((u - .5) * W, (.5 - v) * H, z);

        const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rad = 2.5 + Math.random() * 2.5;
        start.push(rad * Math.sin(ph) * Math.cos(th), rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph));

        const tint = .15 + (1 - subject) * .5; // background drifts towards the warm rule colour
        col.push(r + (.76 - r) * tint, g + (.73 - g) * tint, b + (.66 - b) * tint);
        score.push(subject);
        rnd.push(Math.random());
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aStart",   new THREE.Float32BufferAttribute(start, 3));
    geo.setAttribute("aColor",   new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute("aScore",   new THREE.Float32BufferAttribute(score, 1));
    geo.setAttribute("aRnd",     new THREE.Float32BufferAttribute(rnd, 1));

    const uniforms = {
      uProgress: { value: 0 }, uTime: { value: 0 }, uHover: { value: 0 },
      uMouse: { value: new THREE.Vector3(9, 9, 0) },
      uSize: { value: 2.6 }, uPR: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uAccent: { value: new THREE.Color(0xD9481A) }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: `
        uniform float uProgress, uTime, uHover, uSize, uPR;
        uniform vec3 uMouse;
        attribute vec3 aStart; attribute vec3 aColor; attribute float aScore; attribute float aRnd;
        varying vec3 vColor; varying float vAlpha; varying float vScan;
        void main() {
          float t = clamp((uProgress - aRnd * .45) / .55, 0., 1.);
          t = 1. - pow(1. - t, 3.);
          vec3 p = mix(aStart, position, t);
          p.z += sin(uTime * 1.3 + position.y * 4. + aRnd * 6.28) * .014 * t;
          vec2 d = p.xy - uMouse.xy;
          float f = (1. - smoothstep(0., .38, length(d))) * uHover;
          p.xy += normalize(d + 1e-4) * f * .14;
          p.z  += f * .3;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPR * (5. / -mv.z) * (.7 + aScore * .5);
          float scanY = mix(-1.8, 1.8, fract(uTime * .14));
          vScan = 1. - smoothstep(0., .04, abs(position.y - scanY));
          vColor = aColor;
          vAlpha = mix(.5, .3 + .7 * aScore, t);
        }`,
      fragmentShader: `
        uniform vec3 uAccent;
        varying vec3 vColor; varying float vAlpha; varying float vScan;
        void main() {
          float r = length(gl_PointCoord - .5);
          if (r > .5) discard;
          float a = smoothstep(.5, .12, r);
          gl_FragColor = vec4(mix(vColor, uAccent, vScan * .85), a * vAlpha);
        }`
    });

    const group = new THREE.Group();
    group.add(new THREE.Points(geo, mat));
    const scene = new THREE.Scene();
    scene.add(group);
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
    camera.position.set(0, 0, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(uniforms.uPR.value);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    function resize() {
      const w = host.clientWidth || 400, h = host.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = 2.6 * (h / 520);
    }
    resize();
    new ResizeObserver(resize).observe(host);

    // Pointer: the hero rotates the cloud, hovering the canvas pushes points away
    const hero = host.closest(".hero") || document.body;
    const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), inv = new THREE.Matrix4();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
    let tRotX = 0, tRotY = 0, hovering = false;
    hero.addEventListener("pointermove", e => {
      const hr = hero.getBoundingClientRect();
      tRotY = ((e.clientX - hr.left) / hr.width - .5) * .7;
      tRotX = ((e.clientY - hr.top) / hr.height - .5) * .4;
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      hovering = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
      if (hovering) {
        ray.setFromCamera(ndc, camera);
        inv.copy(group.matrixWorld).invert();
        ray.ray.applyMatrix4(inv);
        if (ray.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.copy(hit);
      }
    });
    hero.addEventListener("pointerleave", () => { tRotX = 0; tRotY = 0; hovering = false; });

    // Render loop, paused while off-screen, hidden, or in photo mode
    let running = false, wanted = false, onScreen = true, last = performance.now(), t = 0, assembleT = -1;
    function frame(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      t += dt;
      if (assembleT >= 0 && uniforms.uProgress.value < 1) {
        assembleT += dt;
        const k = Math.min(assembleT / 2.6, 1);
        uniforms.uProgress.value = 1 - Math.pow(1 - k, 2);
      }
      uniforms.uTime.value = t;
      uniforms.uHover.value += ((hovering ? 1 : 0) - uniforms.uHover.value) * .08;
      group.rotation.y += (tRotY + Math.sin(t * .35) * .06 - group.rotation.y) * .06;
      group.rotation.x += (tRotX - group.rotation.x) * .06;
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    function update() {
      const go = wanted && onScreen && !document.hidden;
      if (go && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!go) running = false;
    }
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; update(); }).observe(host);
    document.addEventListener("visibilitychange", update);

    return {
      start() { wanted = true; if (assembleT < 0) assembleT = 0; update(); },
      stop()  { wanted = false; update(); }
    };
  }

  /* ── BOOT ─────────────────────────────────────────────────── */
  root.classList.add("ready"); // tells the <head> fallback that reveals are handled here
  renderLayout();
  initNav();
  renderHome();
  renderProjectsPage();
  renderProjectDetail();
  initContact();
  initReveals();
  // Lenis is loaded after this file so a slow CDN never holds the page back
  document.addEventListener("DOMContentLoaded", initLenis);
  initCounts();
  initPortrait3D();
})();
