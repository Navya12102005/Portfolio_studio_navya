import "./style.css";

// ---- Eager part (kept tiny so first paint is just HTML + CSS + this) -----------------------------
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

// Per-word stagger: wrap each word, then reveal when its heading scrolls into view.
document.querySelectorAll("[data-reveal]").forEach((el) => {
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text); // the split spans are decorative, screen readers read the label
  el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
});
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.35 });
document.querySelectorAll("[data-reveal], .svc, .cue").forEach((el, i) => { if (el.matches(".svc li, .svc")) el.querySelectorAll?.("li").forEach((li, k) => li.style.setProperty("--i", k)); io.observe(el); });

// ---- Lazy 3D: only after first paint, never under reduced motion ---------------------------------
if (!reduce) {
  const load = () => import("./scene.js").then((m) => m.start()).catch((e) => console.warn("3D scene unavailable, showing static poster.", e));
  if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 1500 }); else setTimeout(load, 300);
}
