# Portfolio — Hashin Gayasha Maharambage

Personal engineering portfolio site for Hashin Gayasha Maharambage, a Mechatronics Engineering student at Curtin University Colombo. Showcases work-related, university, and personal projects spanning embedded systems, PLC/industrial automation, robotics, and mechanical design.

🔗 **Live site:** [hashin2003.github.io/Portfolio](https://hashin2003.github.io/Portfolio/) (hosted with GitHub Pages)

A static multi-page site — no build step, no framework, no npm install. HTML, CSS and vanilla JavaScript.

Design language: an "engineering notebook" — warm paper background, near-black ink, a single engineering-orange accent, Instrument Serif headlines over Geist body text, thin rules and "Fig. 01" captions. Light is the default; the header button switches to dark and the choice is remembered.

## Pages

| Page | Content |
|---|---|
| `index.html` | Home — hero with portrait (optional 3D view), quick facts, selected work (featured projects as alternating rows), about teaser, contact CTA. |
| `about.html` | Bio, experience, education, skills, recognition. |
| `projects.html` | Filterable grid of every project (`?filter=work\|university\|personal`). |
| `project.html` | Case-study page for one project, rendered from data: `project.html?id=<key>` (e.g. `?id=bpe`). |
| `contact.html` | Contact list (email with copy button, phone, LinkedIn, GitHub, CV). |

## Files

| File / Folder | Purpose |
|---|---|
| `styles.css` | All styling: theme tokens (light "paper" default, dark alternate), components, page sections, responsive breakpoints (1024 / 860 / 640px), reduced-motion rules, view-transition styles. |
| `script.js` | Shared header, mobile menu and footer (injected into `#site-header` / `#site-footer` on every page), theme toggle, project folders + detail page rendering, "What I work on" list, marquee, scroll-lit text, filters, lightbox, scroll reveals, Lenis smooth scroll, and the 3D portrait. |
| `projects-data.js` | **Single source of truth for projects** — card metadata and the full case study for each one. |
| `Projects/` | Images, videos and documents referenced by `projects-data.js` (one subfolder per project). |
| `resume.pdf` | Downloadable résumé. |
| `563A6831.JPG` | Portrait (hero, About page, and the 3D point-cloud portrait). |

## Adding or editing a project

Edit only `projects-data.js`. Each entry is keyed by an id (used in `project.html?id=<id>`):

```js
"my-project": {
  category: "university",        // "work" | "university" | "personal" — drives the filter
  order: 16,                     // position in the grid and prev/next order
  featured: false,               // true = also shown on the home page
  summary: "One-line card text.",
  icon: '<path d="..."/>',       // inner SVG markup (24×24), used when there's no image
  cover: "Projects/...jpg",      // optional; defaults to the first gallery image / video poster
  title, type, year, tech: [...], repo: {...}, media: {...}, body: `...html...`
}
```

Cards, counts, the featured row and the detail page all update automatically.

## Motion

Motion is deliberately quiet so text stays easy to read:

- Elements marked `data-reveal` fade up as they scroll into view (CSS transitions, triggered by an IntersectionObserver in `script.js`). If `script.js` doesn't run within 4 seconds, a fallback in each page's `<head>` shows everything.
- Intro screen (`intro.css`, `intro.js`): the home page opens with a "hold to power on" screen, once per browser session. The power button in the header, next to the light/dark switch, turns it on or off (saved in `localStorage` as `hm-intro`); Skip intro, Enter site and Esc go straight in.
- Home page extras: a tilted skills marquee, an About paragraph whose words light up as you scroll (`data-lit`), a numbered "What I work on" list (side panel on desktop, accordion on phones), and a 2px scroll-progress line under the header. Projects are drawn as folders with up to three of their pictures fanned out behind them.
- Lenis smooth scrolling (pinned version from jsdelivr) loads after the site script, so a slow CDN never delays the page.
- Page transitions use native cross-document View Transitions (Chrome/Edge/Safari 18); other browsers simply navigate.
- `prefers-reduced-motion` turns off reveals, smooth scroll, transitions and the 3D portrait.

### 3D portrait (experimental)

The hero photo can be rebuilt as a Three.js point cloud (`three@0.160.0`, loaded only when asked for). It is off by default: the "3D view" button under the portrait, or `index.html?portrait=3d` / `?portrait=flat`, switches it (remembered in localStorage). The button is hidden without WebGL, on reduced motion, and on very low-end devices.

## Large videos

`Projects/Dual mode robotic car/Demo.mp4` and `Projects/Karto slam/*.mp4` are over GitHub's 100 MB limit and are git-ignored; those projects link to Google Drive instead.

## Publishing

Work on the `main` branch only. Every push to `main` goes live automatically:

1. The **Publish site** workflow (`.github/workflows/publish.yml`) copies `main` to `master`.
2. GitHub Pages rebuilds from `master` and serves it at https://hashin2003.github.io/Portfolio/ about a minute later.

Don't commit to `master` directly; the workflow overwrites it on the next push. `.nojekyll` tells Pages to serve the files as they are, without a Jekyll build.

GitHub Pages lets browsers cache pages for up to 10 minutes, so right after a push a browser that visited recently may show the previous version until it reloads (Ctrl+F5 forces it).

## Running locally

Serve the folder statically (the 3D portrait needs http://, not file://):

```
python -m http.server 8000
```

then open `http://localhost:8000`.

## Adding photos (Photography page)

1. Export a 1600px-long-edge `.webp` and a 640px `-sm.webp` copy (strip GPS/EXIF), e.g. `123.webp` + `123-sm.webp`.
2. Put them in `Photography/personal/`.
3. Add a line to `PHOTOS` in `photos-data.js`: `{ id: "123", cat: "birds", w: 1600, h: 1067, alt: "What's in the photo" }`.
   `cat` is one of `birds`, `landscape`, `nature`, `wildlife`; `w`/`h` are the large file's pixel size.
4. LightLineLK event albums live in `ALBUMS` (three cover shots each in `Photography/albums/`, linking to the Facebook album).
