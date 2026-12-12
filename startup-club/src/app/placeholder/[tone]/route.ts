/** Generated placeholder artwork (12 palette-based tones) until real photos are uploaded. */
const PAIRS = [
  ["#23305C", "#38BDF8"], ["#111111", "#E8590C"], ["#1A9582", "#23305C"], ["#0A8BC2", "#111111"],
  ["#E8590C", "#23305C"], ["#23305C", "#1A9582"], ["#111111", "#38BDF8"], ["#1A9582", "#E8590C"],
  ["#0A8BC2", "#23305C"], ["#23305C", "#E8590C"], ["#111111", "#1A9582"], ["#38BDF8", "#23305C"],
];
export async function GET(_: Request, ctx: { params: Promise<{ tone: string }> }) {
  const n = Math.min(12, Math.max(1, parseInt((await ctx.params).tone, 10) || 1));
  const [a, b] = PAIRS[n - 1];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="Placeholder image"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".18">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="600"/>`).join("")}${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="800" y2="${i * 100}"/>`).join("")}</g><circle cx="${200 + n * 40}" cy="${180 + (n % 4) * 60}" r="${90 + (n % 3) * 30}" fill="#fff" fill-opacity=".14"/><text x="40" y="560" font-family="Georgia,serif" font-size="34" fill="#fff" fill-opacity=".85">S²</text></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
