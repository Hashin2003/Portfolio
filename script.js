(function () {
  "use strict";

  /* ── HELPERS ──────────────────────────────────────────────── */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const page         = document.body.dataset.page || "";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer  = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP      = typeof window.gsap !== "undefined";
  const motionOK     = hasGSAP && !reduceMotion;

  function store(kind) {
    return {
      get(k)    { try { return window[kind].getItem(k); } catch (e) { return null; } },
      set(k, v) { try { window[kind].setItem(k, v); } catch (e) { /* storage blocked */ } }
    };
  }
  const local   = store("localStorage");
  const session = store("sessionStorage");

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const svg = (inner, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;

  const ICON = {
    arrow:    '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL:   '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    arrowUR:  '<path d="M7 17L17 7M8 7h9v9"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',
    sun:      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon:     '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    burger:   '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close:    '<path d="M6 6l12 12M18 6L6 18"/>',
    external: '<path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/>',
    github:   '<path d="M12 2a10 10 0 00-3.16 19.5c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.45 9.45 0 015 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0012 2z"/>',
    linkedin: '<path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/>',
    image:    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    video:    '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    play:     '<path d="M8 5v14l11-7z"/>',
    doc:      '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
    check:    '<path d="M20 6L9 17l-5-5"/>'
  };

  /* ── THEME ────────────────────────────────────────────────── */
  // Dark is the default; the inline <head> script applies it before first paint.
  function initTheme() {
    document.documentElement.setAttribute("data-theme", local.get("theme") || "dark");
  }
  function toggleTheme() {
    const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    local.set("theme", next);
  }
  initTheme();

  /* ── LAYOUT: shared header, footer, background, cursor ────── */
  const NAV = [
    { href: "index.html",    label: "Home",     pages: ["home"] },
    { href: "about.html",    label: "About",    pages: ["about"] },
    { href: "projects.html", label: "Projects", pages: ["projects", "project"] },
    { href: "contact.html",  label: "Contact",  pages: ["contact"] }
  ];
  const LINKEDIN = "https://www.linkedin.com/in/hashin-gayasha-maharambage-350191285";
  const GITHUB   = "https://github.com/Hashin2003";
  const EMAIL    = "hashingayasha.tc@gmail.com";

  function renderLayout() {
    document.body.insertAdjacentHTML("afterbegin", `
      <a class="skip-link" href="#main">Skip to content</a>
      <div class="bg-fx" aria-hidden="true"><span class="aurora aurora-1"></span><span class="aurora aurora-2"></span><span class="aurora aurora-3"></span></div>
      <div class="page-wipe" aria-hidden="true"><span class="mono">loading_</span></div>
      <div class="cursor-dot" aria-hidden="true"></div>
      <div class="cursor-ring" aria-hidden="true"><span>View</span></div>`);

    const header = $("#site-header");
    if (header) header.outerHTML = `
      <header class="navbar" id="navbar">
        <div class="nav-inner">
          <a class="nav-brand" href="index.html" aria-label="Hashin Maharambage — home">
            <span class="nav-brand-mark"><span>HM</span></span>
            <span class="nav-brand-name">Hashin Maharambage</span>
          </a>
          <nav class="nav-links" id="navLinks" aria-label="Primary">
            ${NAV.map((n, i) => {
              const cur = n.pages.includes(page);
              return `<a class="nav-link${cur ? " is-current" : ""}" href="${n.href}"${cur ? ' aria-current="page"' : ""}><span class="nav-num">0${i + 1}</span>${n.label}</a>`;
            }).join("")}
          </nav>
          <div class="nav-actions">
            <a class="btn btn-secondary btn-sm nav-cv" href="resume.pdf" download data-magnetic>${svg(ICON.download)}CV</a>
            <button class="icon-btn theme-toggle" id="themeToggle" type="button" aria-label="Toggle light / dark theme">
              ${svg(ICON.sun, "ico ico-sun")}${svg(ICON.moon, "ico ico-moon")}
            </button>
            <button class="icon-btn nav-toggle" id="navToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="navLinks">
              ${svg(ICON.burger, "ico icon-burger")}${svg(ICON.close, "ico icon-close")}
            </button>
          </div>
        </div>
        <div class="nav-progress"></div>
      </header>
      <div class="nav-backdrop" id="navBackdrop"></div>`;

    const footer = $("#site-footer");
    if (footer) footer.outerHTML = `
      <footer class="site-footer">
        <div class="footer-big" aria-hidden="true">MAHARAMBAGE</div>
        <div class="footer-inner">
          <div class="footer-col">
            <h4>Hashin Gayasha Maharambage</h4>
            <p>Mechatronics Engineering undergraduate at Curtin Colombo — robotics, embedded systems and industrial automation.</p>
          </div>
          <div class="footer-col">
            <h4>Pages</h4>
            <ul>${NAV.map(n => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
          </div>
          <div class="footer-col">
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
          <span class="build-log">$ status — <span class="build-log-accent">open_to_work</span> · rev. 2026.10</span>
          <span>© 2026 Hashin Gayasha Maharambage</span>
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
    const navLinks    = $("#navLinks");
    const navToggle   = $("#navToggle");
    const navBackdrop = $("#navBackdrop");
    const navbar      = $("#navbar");
    if (!navbar) return;

    function openNav() {
      navLinks.classList.add("open");
      navBackdrop.classList.add("active");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Close menu");
      navbar.classList.add("nav-open");
      lockScroll(true);
      if (motionOK) gsap.from($$(".nav-link", navLinks), { y: 30, autoAlpha: 0, stagger: .06, duration: .6, ease: "power3.out" });
    }
    function closeNav() {
      if (!navLinks.classList.contains("open")) return;
      navLinks.classList.remove("open");
      navBackdrop.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
      navbar.classList.remove("nav-open");
      lockScroll(false);
    }
    navToggle.addEventListener("click", () => navLinks.classList.contains("open") ? closeNav() : openNav());
    navBackdrop.addEventListener("click", closeNav);
    window.addEventListener("resize", () => { if (window.innerWidth > 768) closeNav(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeNav(); });
    $("#themeToggle").addEventListener("click", toggleTheme);

    const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ── PROJECT DATA HELPERS ─────────────────────────────────── */
  const DATA = typeof PROJECTS !== "undefined" ? PROJECTS : {};
  const ENTRIES = Object.keys(DATA)
    .map(id => Object.assign({ id }, DATA[id]))
    .sort((a, b) => (a.order || 99) - (b.order || 99));
  const CAT_LABEL = { work: "Work-Related", university: "University", personal: "Personal" };
  const pad2 = n => String(n).padStart(2, "0");

  function coverOf(p) {
    const m = p.media || {};
    return p.cover || (m.images && m.images[0] && m.images[0].src) || (m.video && m.video.poster) || null;
  }

  function cardHtml(p) {
    const cover = coverOf(p);
    const idx = ENTRIES.indexOf(p) + 1;
    const media = cover
      ? `<img src="${cover}" alt="" loading="lazy" decoding="async">`
      : `<div class="card-media-pattern">${svg(p.icon || ICON.image)}</div>`;
    return `
      <a class="project-card" href="project.html?id=${encodeURIComponent(p.id)}" data-category="${p.category}" data-cursor="view">
        <div class="card-media"><span class="card-index">${pad2(idx)}</span>${media}</div>
        <div class="card-body">
          <div class="card-meta">
            <span class="tag-cat" data-cat="${p.category}">${CAT_LABEL[p.category] || ""}</span>
            <span class="card-year">${esc(p.year)}</span>
          </div>
          <h3 class="card-title">${esc(p.title)}</h3>
          <p class="card-desc">${esc(p.summary || "")}</p>
          <div class="tech-row">${(p.tech || []).slice(0, 4).map(t => `<span class="tech-chip">${esc(t)}</span>`).join("")}</div>
          <span class="card-cta">View case study ${svg(ICON.arrow)}</span>
        </div>
      </a>`;
  }

  /* Card hover: cursor-following glow (always) + 3D tilt (fine pointer, motion OK) */
  function bindCardFx(cards) {
    cards.forEach(card => {
      const tilt = motionOK && finePointer && card.classList.contains("project-card");
      const rx = tilt ? gsap.quickTo(card, "rotationX", { duration: .6, ease: "power3" }) : null;
      const ry = tilt ? gsap.quickTo(card, "rotationY", { duration: .6, ease: "power3" }) : null;
      if (tilt) gsap.set(card, { transformPerspective: 1000 });
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100) + "%");
        card.style.setProperty("--my", (y * 100) + "%");
        if (tilt) { rx((.5 - y) * 8); ry((x - .5) * 10); }
      });
      card.addEventListener("pointerleave", () => { if (tilt) { rx(0); ry(0); } });
    });
  }

  /* ── HOME: featured track + marquee ───────────────────────── */
  function renderHome() {
    const track = $("#featuredTrack");
    if (track) {
      const featured = ENTRIES.filter(p => p.featured);
      track.innerHTML = featured.map(cardHtml).join("") + `
        <a class="featured-end" href="projects.html" data-cursor="view" data-cursor-label="All">
          <span class="featured-end-num grad-text">${ENTRIES.length}</span>
          <span class="featured-end-label">See all projects ${svg(ICON.arrow)}</span>
        </a>`;
    }
    $$(".marquee-track").forEach(t => {
      Array.from(t.children).forEach(c => {
        const k = c.cloneNode(true);
        k.setAttribute("aria-hidden", "true");
        t.appendChild(k);
      });
      t.parentElement.classList.add("is-ready");
    });
    $$("[data-project-count]").forEach(el => { el.textContent = ENTRIES.length; });
  }

  /* ── PROJECTS PAGE: grid + Flip filtering ─────────────────── */
  function renderProjectsPage() {
    const grid = $("#projectsGrid");
    if (!grid) return;
    grid.innerHTML = ENTRIES.map(cardHtml).join("");
    $$("[data-project-count]").forEach(el => { el.textContent = ENTRIES.length; });

    const bar  = $(".filter-bar");
    const btns = $$(".filter-btn", bar);
    btns.forEach(b => {
      const cat = b.dataset.filter;
      const n = cat === "all" ? ENTRIES.length : ENTRIES.filter(p => p.category === cat).length;
      const c = $(".count", b);
      if (c) c.textContent = n;
    });

    const pill = document.createElement("span");
    pill.className = "filter-pill";
    bar.prepend(pill);
    function movePill(btn, instant) {
      const props = { x: btn.offsetLeft - 5, width: btn.offsetWidth };
      if (hasGSAP) gsap.to(pill, Object.assign({ duration: instant || reduceMotion ? 0 : .55, ease: "power3.inOut" }, props));
      else { pill.style.transform = `translateX(${props.x}px)`; pill.style.width = props.width + "px"; }
    }

    function apply(cat, animate) {
      const cards = $$(".project-card", grid);
      btns.forEach(b => {
        const on = b.dataset.filter === cat;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
        if (on) movePill(b, !animate);
      });
      const state = animate && motionOK && window.Flip ? Flip.getState(cards) : null;
      cards.forEach(c => c.classList.toggle("is-hidden", !(cat === "all" || c.dataset.category === cat)));
      if (state) {
        Flip.from(state, {
          duration: .65, ease: "power3.inOut", scale: true, absolute: true,
          onEnter: els => gsap.fromTo(els, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .5, delay: .15 }),
          onLeave: els => gsap.to(els, { opacity: 0, scale: .9, duration: .35 }),
          onComplete: () => window.ScrollTrigger && ScrollTrigger.refresh()
        });
      }
      const url = new URL(location.href);
      if (cat === "all") url.searchParams.delete("filter"); else url.searchParams.set("filter", cat);
      history.replaceState(null, "", url);
    }
    btns.forEach(b => b.addEventListener("click", () => apply(b.dataset.filter, true)));
    window.addEventListener("resize", () => { const a = $(".filter-btn.active", bar); if (a) movePill(a, true); });

    const initial = new URLSearchParams(location.search).get("filter");
    apply(btns.some(b => b.dataset.filter === initial) ? initial : "all", false);
    if (document.fonts) document.fonts.ready.then(() => { const a = $(".filter-btn.active", bar); if (a) movePill(a, true); });
  }

  /* ── PROJECT DETAIL PAGE ──────────────────────────────────── */
  function buildVideoEmbed(video) {
    const label = esc(video.title || "Demo video");
    if (video.src) {
      return `<div class="video-embed">
          <video controls preload="metadata" playsinline${video.poster ? ` poster="${video.poster}"` : ""}>
            <source src="${video.src}" type="video/mp4">
          </video>
        </div>`;
    }
    const href = video.youtubeId ? `https://youtu.be/${video.youtubeId}` : video.url;
    if (video.poster) {
      return `<div class="video-embed">
          <a class="video-play-trigger" href="${href}" target="_blank" rel="noopener" aria-label="Watch ${label}" data-cursor="view" data-cursor-label="Play">
            <img src="${video.poster}" alt="${label} preview" loading="lazy">
            <span class="video-play-badge">${svg(ICON.play)}</span>
          </a>
        </div>`;
    }
    return `<div class="video-embed">
        <a class="video-link-card" href="${href}" target="_blank" rel="noopener" data-cursor="view" data-cursor-label="Play">
          <span class="video-play-badge">${svg(ICON.play)}</span>
          <span>Watch ${label}</span>
        </a>
      </div>`;
  }

  function buildMediaHtml(media) {
    if (!media) return "";
    let html = "";
    if (media.images && media.images.length) {
      html += `<section class="media-block">
          <div class="media-head" data-reveal>${svg(ICON.image)}<h3>Gallery</h3><span class="count">${pad2(media.images.length)} images</span></div>
          <div class="gallery">${media.images.map((img, i) => `
            <button class="gallery-item" type="button" data-lightbox="${i}" data-reveal data-cursor="view" data-cursor-label="Zoom">
              <figure>
                <img src="${img.src}" alt="${esc(img.alt)}" loading="lazy" decoding="async">
                <figcaption>${esc(img.caption)}</figcaption>
              </figure>
            </button>`).join("")}</div>
        </section>`;
    }
    if (media.video) {
      html += `<section class="media-block" data-reveal>
          <div class="media-head">${svg(ICON.video)}<h3>Demo Video</h3></div>
          ${buildVideoEmbed(media.video)}
        </section>`;
    }
    if (media.pdf) {
      const t = esc(media.pdf.title || "Report");
      html += `<section class="media-block" data-reveal>
          <div class="media-head">${svg(ICON.doc)}<h3>${t}</h3></div>
          <div class="pdf-embed"><iframe src="${media.pdf.src}#toolbar=0" title="${t}" loading="lazy"></iframe></div>
        </section>`;
    }
    return html;
  }

  function repoHtml(repo) {
    if (!repo) return "";
    const linkBtn = l => `<a class="repo-link" href="${l.url}" target="_blank" rel="noopener">
        ${svg(/github\.com/i.test(l.url) ? ICON.github : /linkedin\.com/i.test(l.url) ? ICON.linkedin : ICON.external)}${esc(l.label)}
      </a>`;
    if (repo.links && repo.links.length) return `<div class="repo-links">${repo.links.map(linkBtn).join("")}</div>`;
    if (repo.url) return `<div class="repo-links">${linkBtn(repo)}</div>`;
    return `<p class="meta-value-sub">${esc(repo.label)}</p>`;
  }

  function renderNotFound(host) {
    document.title = "Signal lost — Hashin Maharambage";
    host.innerHTML = `
      <section class="not-found">
        <div class="nf-code" data-scramble>404</div>
        <h1 class="nf-title">Signal lost.</h1>
        <p class="nf-sub">That project doesn't exist — or it moved. Try the project index.</p>
        <a class="btn btn-primary" href="projects.html" data-magnetic>All projects ${svg(ICON.arrow, "ico ico-arrow")}</a>
      </section>`;
  }

  function renderProjectDetail() {
    const host = $("#projectDetail");
    if (!host) return;
    let id = new URLSearchParams(location.search).get("id") || "";
    id = id.replace(/^modal-/, "");
    const p = ENTRIES.find(e => e.id === id);
    if (!p) return renderNotFound(host);

    document.title = `${p.title} — Hashin Maharambage`;
    const desc = $('meta[name="description"]');
    if (desc && p.summary) desc.setAttribute("content", p.summary);

    const i     = ENTRIES.indexOf(p);
    const prev  = ENTRIES[(i - 1 + ENTRIES.length) % ENTRIES.length];
    const next  = ENTRIES[(i + 1) % ENTRIES.length];
    const cover = coverOf(p);
    const tech  = (p.tech || []).map(t => `<span class="tech-chip">${esc(t)}</span>`).join("");

    host.innerHTML = `
      <section class="detail-hero container">
        <a class="back-link" href="projects.html">${svg(ICON.arrowL)}All projects</a>
        <div class="detail-meta-row" data-reveal>
          <span class="tag-cat" data-cat="${p.category}">${CAT_LABEL[p.category] || ""}</span>
          <span class="card-year">${esc(p.year)}</span>
          <span class="card-year">— ${pad2(i + 1)} / ${pad2(ENTRIES.length)}</span>
        </div>
        <h1 class="detail-title" data-split="lines">${esc(p.title)}</h1>
        <p class="detail-type" data-reveal>${esc(p.type)}</p>
      </section>
      <div class="container">
        ${cover
          ? `<div class="detail-cover" data-reveal><img src="${cover}" alt="" data-parallax></div>`
          : `<div class="detail-cover detail-cover-pattern card-media-pattern" data-reveal>${svg(p.icon || ICON.image)}</div>`}
        <div class="detail-layout">
          <article class="detail-body" data-reveal>${p.body}</article>
          <aside class="detail-aside" data-reveal>
            <div class="meta-card">
              <h4>Project Profile</h4>
              <div class="meta-row"><div class="meta-label">Project Type</div><div class="meta-value">${esc(p.type)}</div></div>
              <div class="meta-row"><div class="meta-label">Year</div><div class="meta-value">${esc(p.year)}</div></div>
              <div class="meta-row"><div class="meta-label">Tech Stack</div><div class="tech-row">${tech}</div></div>
              <div class="meta-row"><div class="meta-label">Repository</div>${repoHtml(p.repo)}</div>
            </div>
          </aside>
        </div>
        ${buildMediaHtml(p.media)}
        <nav class="pager" aria-label="More projects">
          <a class="pager-link prev" href="project.html?id=${encodeURIComponent(prev.id)}" data-reveal>
            <span class="pager-dir">${svg(ICON.arrowL)}Previous</span>
            <span class="pager-title">${esc(prev.title)}</span>
          </a>
          <a class="pager-link next" href="project.html?id=${encodeURIComponent(next.id)}" data-reveal>
            <span class="pager-dir">Next${svg(ICON.arrow)}</span>
            <span class="pager-title">${esc(next.title)}</span>
          </a>
        </nav>
      </div>`;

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
      img.src = it.src; img.alt = it.alt;
      cap.innerHTML = `<span class="mono">${pad2(idx + 1)} / ${pad2(images.length)}</span>${esc(it.caption)}`;
      if (motionOK) gsap.fromTo(img, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .45, ease: "power3.out" });
    }
    function open(n) { opener = document.activeElement; show(n); lb.classList.add("open"); lockScroll(true); $(".lb-close", lb).focus(); }
    function close() { lb.classList.remove("open"); lockScroll(false); if (opener) opener.focus(); }
    $$("[data-lightbox]").forEach(b => b.addEventListener("click", () => open(+b.dataset.lightbox)));
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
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

  /* ── CONTACT PAGE ─────────────────────────────────────────── */
  function initContact() {
    const btn = $("[data-copy]");
    if (!btn) return;
    const toast = $(".toast");
    let timer;
    btn.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();
      const done = () => {
        toast.classList.add("show");
        clearTimeout(timer);
        timer = setTimeout(() => toast.classList.remove("show"), 2200);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.copy).then(done, () => {});
    });
    bindCardFx($$(".contact-card"));
  }

  /* ── STATS COUNT-UP ───────────────────────────────────────── */
  function initStats() {
    const statNums = $$(".stat-num");
    if (!statNums.length) return;
    statNums.forEach(el => {
      const small = el.querySelector("small");
      el.dataset.target = el.textContent.replace(/[^0-9.]/g, "");
      el.dataset.suffix = small ? small.outerHTML : "";
    });
    function run() {
      statNums.forEach(el => {
        const target  = parseFloat(el.dataset.target);
        const isFloat = target % 1 !== 0;
        const start = performance.now(), dur = 1600;
        (function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          const val = target * (1 - Math.pow(1 - p, 3));
          el.innerHTML = (isFloat ? val.toFixed(2) : Math.round(val)) + el.dataset.suffix;
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    }
    if (reduceMotion) return;
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) { run(); io.disconnect(); }
    }, { threshold: .4 });
    io.observe($(".stats-strip"));
  }

  /* ── HERO ROLE CYCLER ─────────────────────────────────────── */
  function initRoles() {
    const el = $("[data-roles]");
    if (!el) return;
    const roles = el.dataset.roles.split("|");
    let i = 0;
    if (reduceMotion) return;
    setInterval(() => {
      i = (i + 1) % roles.length;
      if (hasGSAP && window.ScrambleTextPlugin) {
        gsap.to(el, { duration: 1.1, scrambleText: { text: roles[i], chars: "01<>/_#*", speed: .5 } });
      } else el.textContent = roles[i];
    }, 2800);
  }

  /* ── SPLASH (home, once per session) ──────────────────────── */
  function initSplash() {
    const splash = $("#splashScreen");
    if (!splash || document.documentElement.classList.contains("seen-splash")) return 0;
    session.set("splash", "1");
    const count = $(".splash-count", splash);
    if (count) {
      const t0 = performance.now();
      (function tick(now) {
        const p = Math.min((now - t0) / 2200, 1);
        count.textContent = pad2(Math.round(p * 100)) + "%";
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    setTimeout(() => {
      splash.classList.add("splash-out");
      splash.addEventListener("animationend", () => { splash.style.display = "none"; }, { once: true });
    }, 2400);
    return 2.5;
  }

  /* ── GLOBE CANVAS (home hero) ─────────────────────────────── */
  function initGlobe(startDelay) {
    const canvas = $("#globeCanvas");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    let W, H, running = false, visible = true;
    let mouseX = .5, mouseY = .5, rotY = 0, rotX = .28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      const h = canvas.parentElement;
      W = h.offsetWidth; H = h.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function rX(p, a) { return { x: p.x, y: p.y * Math.cos(a) - p.z * Math.sin(a), z: p.y * Math.sin(a) + p.z * Math.cos(a) }; }
    function rY(p, a) { return { x: p.x * Math.cos(a) + p.z * Math.sin(a), y: p.y, z: -p.x * Math.sin(a) + p.z * Math.cos(a) }; }
    function proj(p, cx, cy, R) { const f = 2.2, s = f / (f + p.z / R); return { x: cx + p.x * s, y: cy + p.y * s, z: p.z }; }
    function sph(lat, lon, R) { const φ = lat * Math.PI / 180, λ = lon * Math.PI / 180; return { x: R * Math.cos(φ) * Math.sin(λ), y: -R * Math.sin(φ), z: R * Math.cos(φ) * Math.cos(λ) }; }
    const light = () => document.documentElement.getAttribute("data-theme") === "light";
    const LATS = [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75];
    const LONS = Array.from({ length: 24 }, (_, i) => i * 15);
    const SEG = 64;
    function line(pts, base, w, rgb, R) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], al = Math.max(0, (a.rz + R) / (R * 2)) * base;
        if (al < .02) continue;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = w; ctx.stroke();
      }
    }
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      rotX += ((.2 + (mouseY - .5) * .5) - rotX) * .04;
      rotY += .0025 + (mouseX - .5) * .002;
      const mobile = W < 900;
      const cx = mobile ? W * .5 : W * .72, cy = mobile ? H * .3 : H * .5, R = Math.min(W, H) * (mobile ? .4 : .44);
      const lt = light(), teal = lt ? "19,140,153" : "95,212,224", slate = "129,159,167", amber = lt ? "168,121,31" : "226,193,115";
      const la = lt ? .35 : .4;
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.3);
      grd.addColorStop(0, `rgba(${teal},${lt ? .05 : .07})`); grd.addColorStop(1, `rgba(${teal},0)`);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
      LATS.forEach(lat => {
        const pts = [];
        for (let i = 0; i <= SEG; i++) { let p = sph(lat, (i / SEG) * 360 - 180, R); p = rX(p, rotX); p = rY(p, rotY); pts.push(Object.assign(proj(p, cx, cy, R), { rz: p.z })); }
        line(pts, lat === 0 ? la * 1.6 : la, lat === 0 ? 1.2 : .55, lat === 0 ? amber : slate, R);
      });
      LONS.forEach(lon => {
        const pts = [];
        for (let i = 0; i <= SEG; i++) { let p = sph(-90 + (i / SEG) * 180, lon, R); p = rX(p, rotX); p = rY(p, rotY); pts.push(Object.assign(proj(p, cx, cy, R), { rz: p.z })); }
        line(pts, la * .85, .5, lon % 90 === 0 ? teal : slate, R);
      });
      [-60, -30, 0, 30, 60].forEach(lat => {
        for (let lon = 0; lon < 360; lon += 30) {
          let p = sph(lat, lon, R); p = rX(p, rotX); p = rY(p, rotY);
          if (p.z < 0) continue;
          const pr = proj(p, cx, cy, R), al = (p.z + R) / (R * 2) * .9;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${teal},${al})`; ctx.fill();
        }
      });
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${teal},${lt ? .1 : .14})`; ctx.lineWidth = 1; ctx.stroke();
      requestAnimationFrame(draw);
    }
    function setRunning(on) {
      on = on && visible && !document.hidden;
      if (on && !running) { running = true; requestAnimationFrame(draw); }
      else if (!on) running = false;
    }
    const hero = canvas.parentElement;
    hero.addEventListener("mousemove", e => { const r = hero.getBoundingClientRect(); mouseX = (e.clientX - r.left) / r.width; mouseY = (e.clientY - r.top) / r.height; });
    hero.addEventListener("mouseleave", () => { mouseX = .5; mouseY = .5; });
    window.addEventListener("resize", resize);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; setRunning(true); }).observe(hero);
    document.addEventListener("visibilitychange", () => setRunning(true));
    setTimeout(() => {
      resize(); setRunning(true);
      if (hasGSAP) gsap.from(canvas, { opacity: 0, duration: 2, ease: "power2.out" });
    }, startDelay * 1000);
  }

  /* ── MOTION (GSAP) ────────────────────────────────────────── */
  function initLenis() {
    if (reduceMotion || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    if (hasGSAP && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    }
    // In-page anchors go through Lenis
    document.addEventListener("click", e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -70 });
    });
  }

  /* Page transitions: native cross-document view transitions where supported
     (see @view-transition in styles.css); a GSAP wipe everywhere else. */
  function initPageTransitions() {
    const wipe = $(".page-wipe");
    if (!wipe || !motionOK || "onpagereveal" in window) return;
    if (session.get("wipe")) {
      session.set("wipe", "");
      gsap.set(wipe, { scaleY: 1, transformOrigin: "top" });
      gsap.to(wipe, { scaleY: 0, duration: .7, ease: "power3.inOut", delay: .05 });
    }
    window.addEventListener("pageshow", e => { if (e.persisted) gsap.set(wipe, { scaleY: 0 }); });
    document.addEventListener("click", e => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      session.set("wipe", "1");
      gsap.to(wipe, { scaleY: 1, transformOrigin: "bottom", duration: .55, ease: "power3.inOut", onComplete: () => { location.href = url.href; } });
    });
  }

  function initCursor() {
    if (!finePointer || !motionOK) return;
    const dot = $(".cursor-dot"), ring = $(".cursor-ring"), label = $("span", ring);
    const xD = gsap.quickTo(dot, "x", { duration: .08 }), yD = gsap.quickTo(dot, "y", { duration: .08 });
    const xR = gsap.quickTo(ring, "x", { duration: .45, ease: "power3" }), yR = gsap.quickTo(ring, "y", { duration: .45, ease: "power3" });
    let shown = false;
    window.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      if (!shown) { document.documentElement.classList.add("has-cursor"); shown = true; gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); }
      xD(e.clientX); yD(e.clientY); xR(e.clientX); yR(e.clientY);
    });
    document.addEventListener("pointerover", e => {
      const t = e.target.closest("a, button, [data-cursor]");
      const view = !!t && t.dataset.cursor === "view";
      ring.classList.toggle("is-view", view);
      ring.classList.toggle("is-hover", !!t && !view);
      if (view) label.textContent = t.dataset.cursorLabel || "View";
    });
    document.addEventListener("pointerdown", () => ring.classList.add("is-down"));
    document.addEventListener("pointerup", () => ring.classList.remove("is-down"));
    document.documentElement.addEventListener("mouseleave", () => { document.documentElement.classList.remove("has-cursor"); shown = false; });
  }

  function initMagnetic() {
    if (!finePointer || !motionOK) return;
    $$("[data-magnetic]").forEach(el => {
      const xTo = gsap.quickTo(el, "x", { duration: .8, ease: "elastic.out(1, .4)" });
      const yTo = gsap.quickTo(el, "y", { duration: .8, ease: "elastic.out(1, .4)" });
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * .3);
        yTo((e.clientY - (r.top + r.height / 2)) * .4);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  function heroIntro(delay) {
    const first = $("[data-hero-chars]");
    const split = first && window.SplitText ? SplitText.create(first, { type: "words,chars", charsClass: "char" }) : null;
    gsap.set(".hero-name", { autoAlpha: 1 });
    const tl = gsap.timeline({ delay });
    if (split) tl.from(split.chars, { yPercent: 115, duration: 1, ease: "expo.out", stagger: .035 });
    tl.from(".hero-name-accent", { yPercent: 115, duration: 1.1, ease: "expo.out" }, split ? "-=.8" : 0)
      .from([".status-pill", ".hero-role", ".hero-bio", ".hero-cta-row > *", ".hero-links-row"], { y: 26, autoAlpha: 0, stagger: .08, duration: .8, ease: "power3.out" }, "-=.7")
      .from(".hero-portrait-wrap", { scale: .8, autoAlpha: 0, duration: 1.4, ease: "expo.out" }, .15)
      .from(".scroll-cue", { autoAlpha: 0, duration: .6 }, "-=.3");
  }

  function initScrollMotion(introDelay) {
    const navbar = $("#navbar");
    $$(".timeline-item").forEach(it => it.classList.add("is-active")); // static default
    if (!motionOK || !window.ScrollTrigger) return;

    const mm = gsap.matchMedia();

    // Nav: progress bar + hide on scroll down
    gsap.to(".nav-progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: self => navbar && navbar.classList.toggle("nav-hidden",
        self.direction === 1 && self.scroll() > 320 && !navbar.classList.contains("nav-open"))
    });

    // Generic reveals
    const reveals = $$("[data-reveal]");
    gsap.set(reveals, { autoAlpha: 0, y: 48 });
    const revealIO = new IntersectionObserver(entries => {
      const batch = entries.filter(e => e.isIntersecting).map(e => e.target);
      if (!batch.length) return;
      batch.forEach(el => revealIO.unobserve(el));
      gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: .09, overwrite: true });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(el => revealIO.observe(el));

    // Split-text headings
    if (window.SplitText) {
      const runSplits = () => $$("[data-split]").forEach(el => {
        const chars = el.dataset.split === "chars";
        SplitText.create(el, {
          type: chars ? "words,chars" : "lines",
          mask: chars ? "words" : "lines",
          autoSplit: !chars,
          onSplit(self) {
            return gsap.from(chars ? self.chars : self.lines, {
              yPercent: 110, duration: chars ? .9 : 1.1, ease: "expo.out",
              stagger: chars ? .025 : .1, delay: parseFloat(el.dataset.splitDelay || 0),
              scrollTrigger: { trigger: el, start: "top 88%", once: true }
            });
          }
        });
      });
      document.fonts ? document.fonts.ready.then(runSplits) : runSplits();
    }

    // Eyebrow / label scramble
    if (window.ScrambleTextPlugin) {
      const scrambleIO = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        scrambleIO.unobserve(e.target);
        gsap.to(e.target, { duration: 1.2, scrambleText: { text: e.target.dataset.text, chars: "01<>/_#", revealDelay: .25, speed: .6 } });
      }));
      $$("[data-scramble]").forEach(el => { el.dataset.text = el.textContent; scrambleIO.observe(el); });
    }

    // Stats circuit trace
    const trace = $("#tracePath");
    if (trace && window.DrawSVGPlugin) {
      gsap.from(trace, { drawSVG: 0, duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: ".stats-strip", start: "top 88%" } });
      gsap.from(".trace-line circle", { scale: 0, transformOrigin: "center", stagger: .2, duration: .5, ease: "back.out(3)", delay: 1, scrollTrigger: { trigger: ".stats-strip", start: "top 88%" } });
    }

    // Timeline progress + active nodes
    $$(".timeline").forEach(tl => {
      const items = $$(".timeline-item", tl);
      items.forEach(it => it.classList.remove("is-active"));
      gsap.fromTo($(".timeline-progress", tl), { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: tl, start: "top 65%", end: "bottom 65%", scrub: .5 }
      });
      items.forEach(it => ScrollTrigger.create({
        trigger: it, start: "top 65%",
        onEnter: () => it.classList.add("is-active"),
        onLeaveBack: () => it.classList.remove("is-active")
      }));
    });

    // Detail cover parallax
    $$("[data-parallax]").forEach(img => {
      gsap.fromTo(img, { yPercent: -10 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Home hero intro + scroll parallax
    if (page === "home") {
      gsap.set(".hero-name", { autoAlpha: 0 });
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => heroIntro(introDelay));

      gsap.to(".hero-copy", { yPercent: -12, autoAlpha: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-portrait-wrap", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });


      // Featured: pinned horizontal scroll on desktop
      mm.add("(min-width: 901px)", () => {
        const track = $("#featuredTrack"), section = $(".featured-section");
        if (!track || !section) return;
        const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        gsap.to(track, {
          x: () => -dist(), ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
        });
        gsap.to(".featured-progress span", {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + dist(), scrub: true, invalidateOnRefresh: true }
        });
      });
    }

    // Page heroes on inner pages animate in immediately
    if (page !== "home") {
      gsap.from(".page-hero .eyebrow, .detail-hero .back-link", { y: 20, autoAlpha: 0, duration: .8, ease: "power3.out", delay: .1 });
    }

    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ── PORTRAIT 3D (experimental) ───────────────────────────── */
  // The hero photo rebuilt as a Three.js point cloud. Toggle with ?portrait=3d|flat
  // or the 2D/3D chip; flat <img> is the fallback everywhere 3D isn't suitable.
  function webglOK() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
    catch (e) { return false; }
  }

  function initPortrait3D(startDelay) {
    const wrap = $(".hero-portrait-wrap");
    const host = $("#portrait3d");
    const toggle = $(".portrait-toggle");
    if (!wrap || !host || !toggle) return;

    const capable = !reduceMotion && webglOK() && window.innerWidth >= 700 && (navigator.hardwareConcurrency || 4) > 2;
    if (!capable) return;

    const param = new URLSearchParams(location.search).get("portrait");
    if (param === "3d" || param === "flat") local.set("portraitMode", param);
    let mode = local.get("portraitMode") || "3d";
    let viewer = null, loading = null;
    toggle.hidden = false;
    const btns = $$("button", toggle);

    function setPressed() { btns.forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false")); }
    async function setMode(m) {
      mode = m; local.set("portraitMode", m); setPressed();
      if (m === "3d") {
        if (!viewer) {
          loading = loading || createPortraitViewer(host).catch(err => { console.warn("3D portrait unavailable:", err); return null; });
          viewer = await loading;
          if (!viewer) { toggle.hidden = true; wrap.classList.remove("is-3d"); return; }
        }
        if (mode !== "3d") return;
        wrap.classList.add("is-3d");
        viewer.start();
      } else {
        wrap.classList.remove("is-3d");
        if (viewer) viewer.stop();
      }
    }
    btns.forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
    setPressed();
    setTimeout(() => setMode(mode), Math.max(0, startDelay * 1000 - 200));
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
    const cols = 170, rows = Math.round(cols * (crop.h / crop.w));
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

        // Silhouette prior (head + torso ellipses) — the photo has a bright, grey backdrop
        const head  = 1 - smooth(.8, 1.15, Math.hypot((u - .473) / .15, (v - .15) / .14));
        const torso = 1 - smooth(.85, 1.1, Math.hypot((u - .5) / .45, (v - .64) / .5));
        const prior = Math.max(head, torso);
        // Colour evidence: dark suit, skin tones, saturated tie
        const dark = smooth(.42, .2, lum);
        const skin = (r > g && g > b && r - b > .12 && lum > .22 && lum < .85) ? 1 : 0;
        const colour = Math.max(dark, skin, smooth(.2, .45, sat));
        const subject = Math.min(1, prior * (.6 + .4 * colour) + (1 - prior) * colour * .3);

        const fade = 1 - smooth(.82, 1, v); // dissolve the cropped bottom edge
        if (Math.random() > (.1 + .9 * subject) * fade) continue; // thin out the background

        const dome = Math.sqrt(Math.max(0, 1 - Math.pow((u - .5) / .5, 2)));
        const z = subject * (.3 + .25 * dome + head * .18 + (lum - .5) * .05) - (1 - subject) * .55;
        pos.push((u - .5) * W, (.5 - v) * H, z);

        const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rad = 2.5 + Math.random() * 2.5;
        start.push(rad * Math.sin(ph) * Math.cos(th), rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph));

        const tint = .2 + (1 - subject) * .45; // background drifts towards brand teal
        col.push(r + (.37 - r) * tint, g + (.83 - g) * tint, b + (.88 - b) * tint);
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
      uTeal: { value: new THREE.Color(0x5FD4E0) }, uAmber: { value: new THREE.Color(0xE2C173) }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: `
        uniform float uProgress, uTime, uHover, uSize, uPR;
        uniform vec3 uMouse;
        attribute vec3 aStart; attribute vec3 aColor; attribute float aScore; attribute float aRnd;
        varying vec3 vColor; varying float vAlpha; varying float vScan; varying float vScore;
        void main() {
          float t = clamp((uProgress - aRnd * .45) / .55, 0., 1.);
          t = 1. - pow(1. - t, 3.);
          vec3 p = mix(aStart, position, t);
          p.z += sin(uTime * 1.3 + position.y * 4. + aRnd * 6.28) * .014 * t;
          p.xy += vec2(sin(uTime * .7 + aRnd * 20.), cos(uTime * .9 + aRnd * 12.)) * .004;
          vec2 d = p.xy - uMouse.xy;
          float f = (1. - smoothstep(0., .38, length(d))) * uHover;
          p.xy += normalize(d + 1e-4) * f * .14;
          p.z  += f * .3;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uSize * uPR * (5. / -mv.z) * (.7 + aScore * .5);
          float scanY = mix(-1.8, 1.8, fract(uTime * .16));
          vScan = 1. - smoothstep(0., .045, abs(position.y - scanY));
          vColor = aColor; vScore = aScore;
          vAlpha = mix(.55, .22 + .78 * aScore, t);
        }`,
      fragmentShader: `
        uniform vec3 uTeal, uAmber;
        varying vec3 vColor; varying float vAlpha; varying float vScan; varying float vScore;
        void main() {
          float r = length(gl_PointCoord - .5);
          if (r > .5) discard;
          float a = smoothstep(.5, .12, r);
          vec3 c = vColor + uTeal * vScan * .9;
          c = mix(c, uAmber, (1. - vScore) * .18 * vScan + (1. - vScore) * .08);
          gl_FragColor = vec4(c, a * vAlpha);
        }`
    });

    const points = new THREE.Points(geo, mat);
    const group = new THREE.Group();
    group.add(points);
    const scene = new THREE.Scene();
    scene.add(group);
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
    camera.position.set(0, 0, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(uniforms.uPR.value);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    function resize() {
      const w = host.clientWidth || 400, h = host.clientHeight || 400;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = 2.6 * (h / 520);
    }
    resize();
    new ResizeObserver(resize).observe(host);

    // Pointer: whole hero rotates the cloud, hovering the canvas repels points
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

    // Render loop — paused while off-screen, hidden, or in flat mode
    let running = false, wanted = false, onScreen = true, last = performance.now(), assembled = false;
    const clock = { t: 0 };
    function frame(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, .05); last = now;
      clock.t += dt;
      uniforms.uTime.value = clock.t;
      uniforms.uHover.value += ((hovering ? 1 : 0) - uniforms.uHover.value) * .08;
      group.rotation.y += (tRotY + Math.sin(clock.t * .35) * .06 - group.rotation.y) * .06;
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

    const hud = $(".portrait-hud b");
    if (hud) hud.textContent = (pos.length / 3).toLocaleString();

    return {
      start() {
        wanted = true; update();
        if (!assembled) {
          assembled = true;
          if (hasGSAP) gsap.to(uniforms.uProgress, { value: 1, duration: 3, ease: "power2.out" });
          else uniforms.uProgress.value = 1;
        }
      },
      stop() { wanted = false; update(); }
    };
  }

  /* ── BOOT ─────────────────────────────────────────────────── */
  if (hasGSAP) {
    ["ScrollTrigger", "SplitText", "ScrambleTextPlugin", "Flip", "DrawSVGPlugin"].forEach(n => {
      if (window[n]) gsap.registerPlugin(window[n]);
    });
  }

  renderLayout();
  initNav();
  renderHome();
  renderProjectsPage();
  renderProjectDetail();
  initContact();
  bindCardFx($$(".project-card"));

  const introDelay = page === "home" ? (initSplash() || .2) : 0;
  initLenis();
  initPageTransitions();
  initCursor();
  initMagnetic();
  initScrollMotion(introDelay);
  initStats();
  initRoles();
  initGlobe(introDelay);
  initPortrait3D(introDelay);
})();
