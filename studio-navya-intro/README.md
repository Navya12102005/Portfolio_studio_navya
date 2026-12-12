# Studio Navya: scroll-driven particle intro

A kinetic hero that morphs a GPU particle object as you scroll: **DNA helix → neural-network graph → red blood cells → data dashboard → sphere**, with Tech / Bio / Ops sections, a team panel and a contact close.
Three.js (GPU `Points` + a custom shader), GSAP ScrollTrigger, plain HTML/CSS. Built with Vite.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/  (static, host anywhere)
npm run preview
```

## Swap things (all in `content.js`)

| Change | Where |
|---|---|
| Tagline, email | `tagline`, `email` (a real address becomes a `mailto:` link) |
| Service lists, big words, headlines | `sections.tech / bio / ops` |
| Team names and roles, or hide the team | `team.members`, `team.show` |
| Colours | `colors` (navy `bg`, `cyan`, `amber`, `white`) |
| **Particle count** | `particles.desktop` (36000), `particles.mobile` (9000), `particles.low` (4000, used on weak devices). `particles.force: 20000` overrides all |
| Particle size / break-apart strength | `uSize` and `uBreak` in `src/scene.js` |
| The shapes themselves | `src/shapes.js` (`ORDER` is the shape per section) |

## Which part is which (so you can review them separately)

| Part | Files |
|---|---|
| **Hero** (headline, tagline, DNA helix, poster) | `index.html` `#hero`, `shapes.js` `helix()`, poster generated in `vite.config.js` |
| **Section transitions** (the morphs, drift/break-apart, colour shift, object position) | `scene.js` (`apply()`, `VERT` shader), shapes `neural`, `rbc`, `dashboard`, `sphere` |
| **Kinetic text** (per-word reveal; big words that drift) | `main.js` (reveal), `scene.js` (big-word scrub), `style.css` |
| **Team panel** (outlined names flying in, then cards) | `index.html` `#team` (generated from `content.js`), `.fly-row` scrub in `scene.js`, `.cards` CSS |
| **Contact** (closing sphere + email) | `#contact`, `shapes.js` `sphere()` |

## Behaviour notes

* **Performance:** first paint is HTML + CSS + a 1.6 KB script (~9 KB gzipped). The 3D chunk (three.js + GSAP, ~178 KB gzipped) loads after first paint, and a static dotted-helix SVG poster shows until it is ready. Total under 190 KB gzipped.
* Quality adapts: ≤4 cores or ≤2 GB memory uses the low count; after warm-up, if frames are slow it drops resolution, then halves the particles. The pause/play button stops idle motion.
* **Reduced motion:** the 3D chunk is never requested. You get the poster and fully visible static sections.
* **Accessibility:** all text is real HTML; the canvas has `role="img"` and a description; skip link, visible focus, keyboard-reachable nav and sections; split words keep an `aria-label` of the full heading.
* Layout: object sits right of the text on desktop, above it on phones (checked at 320 and 375 px widths).
* Not measured: real-GPU frame rate. It was verified only in headless software rendering, so confirm 60/30 fps on your own laptop and phone.
