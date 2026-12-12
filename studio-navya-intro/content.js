/**
 * EDIT HERE: all copy, colours and particle settings for the Studio Navya intro.
 * Placeholders in [BRACKETS] are waiting on you. Rebuild/refresh after editing (dev server hot-reloads).
 */
export default {
  brand: "Studio Navya",
  tagline: "[TAGLINE]", // TODO: one line, e.g. what the studio does and for whom
  email: "[EMAIL]", // TODO: contact email. If it is a real address it becomes a mailto: link

  // Palette (deep navy + cyan + amber, original to this site)
  colors: { bg: "#0B1020", cyan: "#38BDF8", amber: "#F5A524", white: "#F4F8FF", ink: "#0B1020" },

  // Particle budget. `auto` picks desktop/mobile from the device; set a number to force it.
  particles: { desktop: 36000, mobile: 9000, low: 4000, force: null },

  // Each section: one big kinetic word + a short service list. TODO: your real services.
  sections: {
    tech: {
      word: "TECH",
      kicker: "01 · Technology",
      headline: "[TECH SERVICES]",
      services: ["[Tech service one]", "[Tech service two]", "[Tech service three]"],
    },
    bio: {
      word: "BIO",
      kicker: "02 · Biomedical",
      headline: "[BIO SERVICES]",
      services: ["[Bio service one]", "[Bio service two]", "[Bio service three]"],
    },
    ops: {
      word: "OPS",
      kicker: "03 · Operations",
      headline: "[OPS SERVICES]",
      services: ["[Ops service one]", "[Ops service two]", "[Ops service three]"],
    },
  },

  // Team / credits (optional). Set show:false to drop it, or move it to its own page later.
  team: {
    show: true,
    title: "The people",
    members: [
      { name: "Navya Gupta", role: "Founder" },
      { name: "[Name Two]", role: "[Role]" },
      { name: "[Name Three]", role: "[Role]" },
      { name: "[Name Four]", role: "[Role]" },
    ],
  },

  contact: { kicker: "04 · Contact", headline: "Let's build something that heals and scales." },
};
