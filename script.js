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
    play:     '<path d="M8 5v14l11-7z"/>',
    power:    '<path d="M12 3v8M6.3 6.6a8 8 0 1 0 11.4 0"/>',
    slash:    '<path d="M4 4l16 16"/>',
    menu:     '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };

  /* ── THEME (light "paper" by default; choice remembered) ──── */
  const THEME_KEY = "nb-theme";
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#141413" : "#F4F1EA");
  }
  setTheme(local.get(THEME_KEY) === "dark" ? "dark" : "light");
  /* ── INTRO SWITCH (home-page "hold to power on" intro) ─────── */
  const INTRO_KEY = "hm-intro";
  const introOn = () => local.get(INTRO_KEY) !== "off";
  function syncIntroBtn(btn) {
    const on = introOn();
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Intro screen on. Turn it off" : "Intro screen off. Turn it on");
    btn.title = on ? "Intro: on" : "Intro: off";
  }
  function toggleIntro(btn) {
    const next = introOn() ? "off" : "on";
    local.set(INTRO_KEY, next);
    // Turning it on shows the intro again on the next visit to the home page
    if (next === "on") { try { sessionStorage.removeItem("hm-intro-seen"); } catch (e) { /* storage blocked */ } }
    syncIntroBtn(btn);
  }

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    local.set(THEME_KEY, next);
  }

  /* ── LAYOUT: shared header, menu sheet, footer ────────────── */
  const NAV = [
    { href: "index.html",    label: "Home",     pages: ["home"] },
    { href: "projects.html", label: "Projects", pages: ["projects", "project"] },
    { href: "photography.html", label: "Photography", pages: ["photography"] },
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
            <button class="icon-btn intro-btn" id="introBtn" type="button" aria-pressed="true">
              ${svg(ICON.power, "ico ico-power")}${svg(ICON.slash, "ico ico-slash")}
            </button>
            <button class="icon-btn theme-btn" id="themeBtn" type="button" aria-label="Switch light or dark theme">
              ${svg(ICON.sun, "ico ico-sun")}${svg(ICON.moon, "ico ico-moon")}
            </button>
            <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="navSheet">${svg(ICON.menu, "ico ico-menu")}${svg(ICON.close, "ico ico-close")}<span class="menu-label">Menu</span></button>
          </div>
        </div>
        <div class="progress" aria-hidden="true"><span></span></div>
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
                <li><a href="https://lightlinelk.vercel.app/" target="_blank" rel="noopener">LightLineLK (photography)</a></li>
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
    const introBtn = $("#introBtn");
    syncIntroBtn(introBtn);
    introBtn.addEventListener("click", () => toggleIntro(introBtn));

    const isOpen = () => sheet.classList.contains("open");
    function setOpen(on) {
      if (on === isOpen()) return;
      sheet.classList.toggle("open", on);
      header.classList.toggle("menu-open", on);
      header.classList.remove("tucked");
      btn.setAttribute("aria-expanded", String(on));
      $(".menu-label", btn).textContent = on ? "Close" : "Menu";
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
      const max = document.documentElement.scrollHeight - window.innerHeight;
      header.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1).toFixed(4) : "0");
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

  // Up to three of the project's own pictures, cover first, used as the folder's "sheets"
  function sheetsOf(p) {
    const m = p.media || {}, out = [], cover = coverOf(p);
    if (cover) out.push(cover);
    (m.images || []).forEach(img => { if (out.length < 3 && !out.includes(img.src)) out.push(img.src); });
    return out;
  }

  // A project drawn as a folder: pictures fanned out behind a tabbed front panel
  function folderHtml(p, headingTag) {
    const h = headingTag || "h3";
    const pics = sheetsOf(p);
    const sheets = pics.length
      ? pics.map((src, i) => `<div class="sheet s${i + 1}"><img src="${src}" alt="" loading="lazy" decoding="async"></div>`).join("")
      : `<div class="sheet s1"><div class="media-pattern">${svg(p.icon || ICON.image)}</div></div><div class="sheet s2 blank"></div><div class="sheet s3 blank"></div>`;
    return `
      <a class="folder${p.lead ? " is-lead" : ""}" href="${href(p)}" data-category="${p.category}" data-reveal>
        <div class="folder-back" aria-hidden="true"><span class="folder-tab fig">${figNo(p)}</span></div>
        <div class="folder-sheets" aria-hidden="true">${sheets}</div>
        <div class="folder-front">
          ${metaLine(p)}
          <${h} class="folder-title">${esc(p.title)}</${h}>
          <p>${esc(p.summary || "")}</p>
          ${techList(p, 4)}
          <span class="folder-open">Open folder${svg(ICON.arrow)}</span>
        </div>
      </a>`;
  }

  function fillCounts() { $$("[data-project-count]").forEach(el => { el.textContent = ENTRIES.length; }); }

  /* ── HOME ─────────────────────────────────────────────────── */
  function renderHome() {
    const list = $("#workList");
    if (!list) return;
    list.innerHTML = ENTRIES.filter(p => p.featured).map(p => folderHtml(p, "h3")).join("");
    fillCounts();
  }

  /* ── HOME: "What I work on" numbered list ─────────────────── */
  const DISCIPLINES = [
    { name: "Industrial automation", glyph: "PLC",
      text: "Ladder logic, HMIs and SCADA for machines on a factory floor, from automating a folding machine at Ansell Lanka to a Factory I/O sorting line.",
      tools: ["Omron CP1E", "Siemens S7-400", "CODESYS", "Kinco HMI", "WinCC", "Factory I/O", "Modbus TCP"],
      projects: ["bpe", "sorting-system", "scada", "elevator"] },
    { name: "Robotics", glyph: "ROS",
      text: "Mapping, navigation and arm control in ROS 2, plus cobot programming on real industrial hardware.",
      tools: ["ROS 2", "Nav2", "Karto SLAM", "Gazebo", "DOBOT CR12A", "Inverse kinematics"],
      projects: ["karto-slam", "robot-manipulation", "dobot", "robocar"] },
    { name: "Embedded & FPGA", glyph: "VHDL",
      text: "State machines in VHDL on an Altera DE1, firmware for Arduino and ESP32 boards, and IoT devices built during an R&D internship.",
      tools: ["VHDL", "Altera DE1", "Arduino", "ESP32", "C / C++", "BLE"],
      projects: ["adaptrehab", "crazy-machine", "linefollow", "aqm", "obstacle"] },
    { name: "Mechanical design", glyph: "CAD",
      text: "SolidWorks models, reverse-engineered industrial parts, 3D-printed mechanisms and pneumatic actuator selection.",
      tools: ["SolidWorks", "AutoCAD", "3D printing", "Pneumatics", "Mechanical calculations"],
      projects: ["reverse", "crazy-machine", "bpe"] },
    { name: "Software", glyph: "</>",
      text: "Python and C++ for tools, GUIs and algorithms, and Flutter for a BLE self-payment app.",
      tools: ["Python", "C++", "C", "MATLAB / Simulink", "Flutter", "Git"],
      projects: ["adaptrehab", "avms", "ble", "linefollow"] }
  ];

  function disciplineBody(d) {
    const related = d.projects.map(id => ENTRIES.find(e => e.id === id)).filter(Boolean);
    return `
      <p>${esc(d.text)}</p>
      <ul class="tech">${d.tools.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="disc-related-label label">Related projects</p>
      <ul class="disc-related">${related.map(p => `<li><a class="link" href="${href(p)}">${esc(p.title)}${svg(ICON.arrow)}</a></li>`).join("")}</ul>`;
  }

  function initDisciplines() {
    const host = $("#disciplines");
    if (!host) return;
    host.innerHTML = `
      <ol class="disc-list">${DISCIPLINES.map((d, i) => `
        <li class="disc-item">
          <button class="disc-row" type="button" id="disc-btn-${i}" aria-expanded="false" aria-controls="disc-panel-${i}">
            <span class="disc-num fig">${pad2(i + 1)}</span>
            <span class="disc-name">${esc(d.name)}</span>
            <span class="disc-glyph" aria-hidden="true">${esc(d.glyph)}</span>
          </button>
          <div class="disc-panel" id="disc-panel-${i}" role="region" aria-labelledby="disc-btn-${i}">
            <div class="disc-panel-inner">${disciplineBody(d)}</div>
          </div>
        </li>`).join("")}
      </ol>
      <div class="disc-stage" aria-live="polite">
        <div class="disc-art media-pattern"><span class="disc-art-glyph"></span><span class="disc-art-count fig"></span></div>
        <div class="disc-stage-body"></div>
      </div>`;

    const rows = $$(".disc-row", host), items = $$(".disc-item", host);
    const stageBody = $(".disc-stage-body", host), glyph = $(".disc-art-glyph", host), count = $(".disc-art-count", host);
    const desktop = window.matchMedia("(min-width: 861px)");
    let active = -1;

    function setActive(i) {
      active = i;
      items.forEach((it, n) => it.classList.toggle("active", n === i));
      rows.forEach((r, n) => r.setAttribute("aria-expanded", String(n === i)));
      if (i < 0) return;
      const d = DISCIPLINES[i];
      glyph.textContent = d.glyph;
      count.textContent = `${pad2(i + 1)} / ${pad2(DISCIPLINES.length)}`;
      stageBody.innerHTML = `<h3 class="disc-stage-title">${esc(d.name)}</h3>${disciplineBody(d)}`;
    }

    rows.forEach((r, i) => {
      r.addEventListener("click", () => setActive(desktop.matches || active !== i ? i : -1));
      r.addEventListener("mouseenter", () => { if (desktop.matches) setActive(i); });
      r.addEventListener("focus", () => { if (desktop.matches) setActive(i); });
    });
    desktop.addEventListener("change", () => { if (desktop.matches && active < 0) setActive(0); });
    setActive(desktop.matches ? 0 : -1);
  }

  /* ── HOME: tilted skills marquee ──────────────────────────── */
  function initMarquee() {
    $$(".marquee-track").forEach(track => {
      const group = $(".marquee-group", track);
      if (!group) return;
      const clone = group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  /* ── HOME: paragraph whose words light up as it scrolls by ── */
  function initScrollLit() {
    const els = $$("[data-lit]");
    if (!els.length || reduceMotion) return;
    els.forEach(el => {
      const wrapWords = node => {
        Array.from(node.childNodes).forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
              else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) wrapWords(n);
        });
      };
      wrapWords(el);
      el.classList.add("lit");
      const words = $$(".w", el);
      let ticking = false, lastN = -1;
      const update = () => {
        ticking = false;
        const r = el.getBoundingClientRect(), vh = window.innerHeight;
        // 0 when the paragraph's top reaches 85% of the screen, 1 when its bottom reaches 45%
        const k = Math.min(Math.max((vh * .85 - r.top) / (vh * .4 + r.height), 0), 1);
        const n = Math.round(k * words.length);
        if (n === lastN) return;
        lastN = n;
        words.forEach((w, i) => w.classList.toggle("on", i < n));
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      new IntersectionObserver(es => {
        if (es[0].isIntersecting) { window.addEventListener("scroll", onScroll, { passive: true }); update(); }
        else { window.removeEventListener("scroll", onScroll); update(); }
      }).observe(el);
    });
  }

  /* ── PROJECTS PAGE: grid + filters ────────────────────────── */
  function renderProjectsPage() {
    const grid = $("#projectGrid");
    if (!grid) return;
    grid.innerHTML = ENTRIES.map(p => folderHtml(p, "h2")).join("");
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
      const swap = () => $$(".folder", grid).forEach(c => {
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

  /* ── PHOTOGRAPHY ──────────────────────────────────────────── */
  const PHOTO_LIST = typeof PHOTOS !== "undefined" ? PHOTOS : [];
  const photoSrc   = (p, small) => `Photography/personal/${p.id}${small ? "-sm" : ""}.webp`;
  const eventSrc   = (name, small) => `Photography/events/${name}${small ? "-sm" : ""}.webp`;
  const albumSrc   = (name, small) => `Photography/albums/${name}${small ? "-sm" : ""}.webp`;
  const PHOTO_CAT  = { birds: "Birds", landscape: "Landscape", nature: "Nature", wildlife: "Wildlife" };

  function albumHtml(a, i) {
    const sheets = a.photos.map((n, k) => `<div class="sheet s${k + 1}"><img src="${albumSrc(n, true)}" alt="" loading="lazy" decoding="async"></div>`).join("");
    return `
      <a class="folder album" href="${a.url}" target="_blank" rel="noopener" data-reveal>
        <div class="folder-back" aria-hidden="true"><span class="folder-tab fig">${pad2(i + 1)}</span></div>
        <div class="folder-sheets" aria-hidden="true">${sheets}</div>
        <div class="folder-front">
          <div class="work-meta"><span class="cat">${esc(a.kind)}</span><span>${a.items.toLocaleString("en")} photos</span></div>
          <h3 class="folder-title">${esc(a.title)}</h3>
          ${a.titleSi ? `<p class="album-si" lang="si">${esc(a.titleSi)}</p>` : ""}
          <p>${esc(a.note)}</p>
          <span class="folder-open">Open album on Facebook${svg(ICON.arrow)}</span>
          <span class="visually-hidden">${esc(a.alt)} (opens in a new tab)</span>
        </div>
      </a>`;
  }

  function renderPhotographyPage() {
    const grid = $("#photoGrid");
    if (!grid) return;
    grid.innerHTML = PHOTO_LIST.map((p, i) => `
      <button class="photo-item" type="button" data-lightbox="${i}" data-cat="${p.cat}" style="--ar:${(p.w / p.h).toFixed(3)}" data-reveal aria-label="Enlarge: ${esc(p.alt)}">
        <img src="${photoSrc(p, true)}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" decoding="async">
        <span class="photo-tag">${PHOTO_CAT[p.cat]}</span>
      </button>`).join("");

    const events = $("#eventGrid");
    if (events && typeof EVENTS !== "undefined") {
      events.innerHTML = EVENTS.map((ev, i) => {
        const sheets = ev.photos.slice(0, 3).map((ph, k) => `<div class="sheet s${k + 1}"><img src="${eventSrc(ph[0], true)}" alt="" loading="lazy" decoding="async"></div>`).join("");
        return `
        <button class="folder album event" type="button" data-event="${i}" data-reveal>
          <div class="folder-back" aria-hidden="true"><span class="folder-tab fig">${pad2(i + 1)}</span></div>
          <div class="folder-sheets" aria-hidden="true">${sheets}</div>
          <div class="folder-front">
            <div class="work-meta"><span class="cat">${esc(ev.kind)}</span><span>${esc(ev.year)}</span></div>
            <h3 class="folder-title">${esc(ev.title)}</h3>
            <p>Shot independently · ${ev.photos.length} selects</p>
            <span class="folder-open">View photos${svg(ICON.arrow)}</span>
          </div>
        </button>`;
      }).join("");
      const openList = makeLightbox();
      $$("[data-event]", events).forEach(b => b.addEventListener("click", () => {
        const ev = EVENTS[+b.dataset.event];
        openList(ev.photos.map(ph => ({ src: eventSrc(ph[0]), alt: ph[3], caption: `${ev.title} — ${ph[3]}` })), 0);
      }));
    }

    const albums = $("#albumGrid");
    if (albums && typeof ALBUMS !== "undefined") albums.innerHTML = ALBUMS.map(albumHtml).join("");
    if (typeof LIGHTLINE !== "undefined") {
      const s = $("#llSite"), f = $("#llAlbums");
      if (s) s.href = LIGHTLINE.site;
      if (f) f.href = LIGHTLINE.albums;
    }

    const btns = $$(".filter");
    btns.forEach(b => {
      const cat = b.dataset.filter;
      $(".count", b).textContent = cat === "all" ? PHOTO_LIST.length : PHOTO_LIST.filter(p => p.cat === cat).length;
    });
    function apply(cat, animate) {
      btns.forEach(b => {
        const on = b.dataset.filter === cat;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      const swap = () => $$(".photo-item", grid).forEach(el => {
        el.classList.toggle("is-hidden", !(cat === "all" || el.dataset.cat === cat));
        el.classList.add("is-in");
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

    initLightbox(PHOTO_LIST.map(p => ({ src: photoSrc(p), alt: p.alt, caption: `${PHOTO_CAT[p.cat]} — ${p.alt}` })));
  }

  // Home: a tilted strip of a few photos linking to the Photography page
  function renderPhotoTeaser() {
    const strip = $("#photoStrip");
    if (!strip || !PHOTO_LIST.length) return;
    const pick = ["1315558763019707", "1063874404854812", "5291766037530045", "242404264551470", "605352044923355"];
    strip.innerHTML = pick.map(id => PHOTO_LIST.find(p => p.id === id)).filter(Boolean).map(p => `
      <li><img src="${photoSrc(p, true)}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></li>`).join("");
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
  // One shared viewer; open(list, n) shows any list of {src, alt, caption}
  let lbOpen = null;
  function initLightbox(images) {
    const openList = makeLightbox();
    $$("[data-lightbox]").forEach(b => b.addEventListener("click", () => openList(images, +b.dataset.lightbox)));
  }
  function makeLightbox() {
    if (lbOpen) return lbOpen;
    let images = [];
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
    function open(list, n) { images = list; opener = document.activeElement; show(n); lb.classList.add("open"); lockScroll(true); $(".lb-close", lb).focus(); }
    function close() { lb.classList.remove("open"); lockScroll(false); if (opener) opener.focus(); }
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
    lbOpen = open;
    return open;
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
  initDisciplines();
  initMarquee();
  initScrollLit();
  renderProjectsPage();
  renderPhotographyPage();
  renderPhotoTeaser();
  renderProjectDetail();
  initContact();
  initReveals();
  // Lenis is loaded after this file so a slow CDN never holds the page back
  document.addEventListener("DOMContentLoaded", initLenis);
  initCounts();
  initPortrait3D();
})();
