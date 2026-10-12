# Portfolio — Hashin Gayasha Maharambage

Personal engineering portfolio site for Hashin Gayasha Maharambage, a Mechatronics Engineering student at Curtin University Colombo. Showcases work-related, university, and personal projects spanning embedded systems, PLC/industrial automation, robotics, and mechanical design.

A static multi-page site — no build step, no framework, no npm install. HTML, CSS and vanilla JavaScript, with animation libraries loaded from a CDN.

## Pages

| Page | Content |
|---|---|
| `index.html` | Home — hero (animated name, rotating role line, globe canvas, 3D portrait), stats, about teaser, pinned horizontal featured-projects track, skills marquee, CTA. |
| `about.html` | Bio, experience and education timelines, skills, achievements. |
| `projects.html` | Filterable grid of every project (`?filter=work\|university\|personal`). |
| `project.html` | Case-study page for one project, rendered from data: `project.html?id=<key>` (e.g. `?id=bpe`). |
| `contact.html` | Contact cards, copy-email button, CV download. |

## Files

| File / Folder | Purpose |
|---|---|
| `styles.css` | All styling: theme tokens (dark default, light alternate), components, page sections, responsive breakpoints, reduced-motion rules, view-transition styles. |
| `script.js` | Shared header/footer (injected into `#site-header` / `#site-footer` on every page), theme toggle, mobile nav, project cards + detail page rendering, lightbox, and all motion (GSAP, Lenis smooth scroll, custom cursor, page transitions, globe canvas, 3D portrait). |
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

- GSAP 3.13 (ScrollTrigger, SplitText, ScrambleText, Flip, DrawSVG) and Lenis are loaded from jsdelivr with pinned versions. If the CDN is unreachable the site still renders — hidden "before" states are only ever set by JavaScript.
- Page transitions use native cross-document View Transitions (Chrome/Edge/Safari 18); other browsers get a GSAP wipe.
- `prefers-reduced-motion` disables smooth scroll, the cursor, pinning, canvases and the 3D portrait; content shows immediately.

### 3D portrait (experimental)

The hero photo is rebuilt as a Three.js point cloud (`three@0.160.0`, loaded on demand on the home page only). Switch with the 2D/3D chip on the portrait or `index.html?portrait=flat` / `?portrait=3d` (remembered in localStorage). It falls back to the flat image without WebGL, on reduced motion, and on screens narrower than 700px.

## Large videos

`Projects/Dual mode robotic car/Demo.mp4` and `Projects/Karto slam/*.mp4` are over GitHub's 100 MB limit and are git-ignored; those projects link to Google Drive instead.

## Running locally

Serve the folder statically (the 3D portrait needs http://, not file://):

```
python -m http.server 8000
```

then open `http://localhost:8000`.
