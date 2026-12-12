import { defineConfig } from "vite";
import content from "./content.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Poster shown instantly while the 3D chunk loads (and permanently under reduced motion): a static dotted helix. */
function poster() {
  let s = 1, out = "";
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) out += `<circle cx="${(r() * 1000).toFixed(0)}" cy="${(r() * 700).toFixed(0)}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="#F4F8FF" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`;
  for (let i = 0; i < 260; i++) {
    const t = (i / 260) * 4 * Math.PI, strand = i % 2;
    const a = t + strand * Math.PI, y = 80 + (i / 260) * 540;
    const x = 500 + Math.cos(a) * 130, depth = (Math.sin(a) + 1) / 2;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.6 + depth * 2.6).toFixed(1)}" fill="${strand ? content.colors.amber : content.colors.cyan}" opacity="${(0.35 + depth * 0.6).toFixed(2)}"/>`;
    if (i % 9 === 0) out += `<line x1="${(500 + Math.cos(t) * 130).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(500 - Math.cos(t) * 130).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${content.colors.white}" stroke-opacity=".18"/>`;
  }
  return `<svg class="poster" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${out}</svg>`;
}

const list = (items) => items.map((x) => `<li>${esc(x)}</li>`).join("");
const isMail = /^[^\s@\[\]]+@[^\s@\[\]]+\.[^\s@\[\]]+$/.test(content.email);

function render(html) {
  const C = content, S = C.sections;
  const map = {
    BRAND: esc(C.brand), TAGLINE: esc(C.tagline), POSTER: poster(),
    TECH_WORD: esc(S.tech.word), TECH_KICKER: esc(S.tech.kicker), TECH_HEAD: esc(S.tech.headline), TECH_LIST: list(S.tech.services),
    BIO_WORD: esc(S.bio.word), BIO_KICKER: esc(S.bio.kicker), BIO_HEAD: esc(S.bio.headline), BIO_LIST: list(S.bio.services),
    OPS_WORD: esc(S.ops.word), OPS_KICKER: esc(S.ops.kicker), OPS_HEAD: esc(S.ops.headline), OPS_LIST: list(S.ops.services),
    CONTACT_KICKER: esc(C.contact.kicker), CONTACT_HEAD: esc(C.contact.headline),
    EMAIL: isMail ? `<a href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : esc(C.email),
    TEAM: C.team.show
      ? `<section class="team" id="team" aria-labelledby="team-h"><div class="fly" aria-hidden="true">${C.team.members.map((m, i) => `<span class="fly-row" data-dir="${i % 2 ? 1 : -1}">${esc(m.name)}</span>`).join("")}</div>
         <div class="wrap"><h2 id="team-h" data-reveal>${esc(C.team.title)}</h2><ul class="cards">${C.team.members.map((m) => `<li class="card"><b>${esc(m.name)}</b><span>${esc(m.role)}</span></li>`).join("")}</ul></div></section>`
      : "",
    TEAM_NAV: C.team.show ? `<a href="#team">Team</a>` : "",
    THEME: `--bg:${C.colors.bg};--cyan:${C.colors.cyan};--amber:${C.colors.amber};--white:${C.colors.white};`,
    CONFIG_JSON: JSON.stringify({ colors: C.colors, particles: C.particles }),
  };
  return html.replace(/%([A-Z_]+)%/g, (m, k) => (k in map ? map[k] : m));
}

export default defineConfig({
  plugins: [{ name: "content-template", transformIndexHtml: { order: "pre", handler: render } }],
  build: { target: "es2020", chunkSizeWarningLimit: 700 },
});
