/**
 * CORRIDOR CONTENT. Edit this file to change what hangs in the 3D corridor.
 *
 * Each entry in `panels` is one framed panel AND its detail view AND its URL (/events/<slug>).
 * Order in the array is the order along the corridor. To add a panel, copy an entry, give it a
 * unique `slug`, and save. See README, "Add a corridor panel".
 *
 *   image   : path under /public (e.g. "/corridor/synergy.jpg") or an https URL.
 *             Leave "" to show the generated placeholder (uses `tone` 1-12 for the colour).
 *   size    : "lg" (main events) or "sm" (round panels).
 *   cta     : the button in the detail view. `href` can be any page, such as the ticket flow.
 *   body    : "text" | "sessions" | "rounds" | "round" | "gallery" | "team" | "contact"
 *             picks which extra block the detail view renders under the description.
 *
 * TODO(open item): real panel images for every event and session. Until then placeholders show.
 */
import { site } from "./site";

export type Cta = { label: string; href: string };
export interface Panel {
  slug: string;
  size: "lg" | "sm";
  kicker: string; // small label above the title in the detail view
  title: string;
  label: string; // the one-line label shown in the detail view
  description: string;
  facts: { k: string; v: string }[];
  image: string;
  tone: number;
  cta?: Cta;
  secondary?: Cta;
  body: "text" | "sessions" | "rounds" | "round" | "gallery" | "team" | "contact";
  round?: number;
}

export interface Session {
  id: string;
  title: string;
  time: string;
  day: string;
  venue: string;
  detail: string;
  image: string;
  tone: number;
}

const s2 = site.s2;
const n = site.nirman;

/** Session panels inside the Synergy detail view. Time, venue and copy come from site.ts; add images here. */
const sessionImages: Record<string, { image: string; tone: number }> = {
  "Industry leader talk": { image: "", tone: 1 },
  "Technical workshop with Hemant Jain": { image: "", tone: 3 },
  "Stand-up comedy (with Bioengineering Club)": { image: "", tone: 5 },
  "Robotics demo with a founder's talk": { image: "", tone: 7 },
  "Cultural event": { image: "", tone: 2 },
  "Nirman 2.0 mentorship": { image: "", tone: 6 },
  "Ideathon cum symposium (with Bioengineering Club)": { image: "", tone: 9 },
};

export const sessions: Session[] = s2.days.flatMap((d) =>
  d.sessions.map((s, i) => ({
    id: `${d.id}-${i}`,
    title: s.title,
    time: s.time,
    day: `${d.label} · ${d.weekday} ${d.date}`,
    venue: ("venue" in s && s.venue ? s.venue : d.venue) as string,
    detail: s.detail,
    ...(sessionImages[s.title] ?? { image: "", tone: 4 }),
  })),
);

const roundTone = [2, 4, 6, 8];
const roundDetail: Record<number, { description: string; facts: { k: string; v: string }[] }> = {
  1: {
    description: "Register your team and submit an idea deck online. Registration closes 31 December; the deck can be uploaded or replaced until 10 January.",
    facts: [
      { k: "Registration", v: "15–31 Dec" }, { k: "PPT submissions", v: "15 Dec – 10 Jan" }, { k: "Results", v: "13 Jan" },
      { k: "Teams", v: "100 teams, up to 5 per team" }, { k: "Advance", v: "Top 60% (60 teams)" },
    ],
  },
  2: {
    description: "Pitch to a panel and show evidence that real customers want what you are building.",
    facts: [{ k: "Dates", v: "28 Jan – 3 Feb" }, { k: "Format", v: "5-minute pitch, 10 slides" }, { k: "Teams", v: "60 (45 internal, 15 external)" }, { k: "Advance", v: "Top 40% (24 teams)" }],
  },
  3: {
    description: "Define the product architecture, learn from a speaker session and prove the unit economics.",
    facts: [{ k: "Dates", v: "1 – 9 Mar (before TEE)" }, { k: "Teams", v: "24, across HW and SW tracks" }, { k: "Advance", v: "Top 12" }],
  },
  4: {
    description: "Build a native MVP with mentor support, then present at the Niveshak finale for the final investment or seed grant.",
    facts: [{ k: "MVP build", v: "1 Apr – 13 Jun" }, { k: "Finale", v: "12 – 16 Jul" }, { k: "Award", v: "Final investment / seed grant for the top 12 finalists" }],
  },
};

export const corridor = {
  defaultTheme: "dark" as "dark" | "light", // TODO(open item): dark or light by default?
  hint: "Scroll, drag or use ← → to move through the corridor. Enter opens a panel.",

  panels: <Panel[]>[
    {
      slug: "synergy",
      size: "lg",
      kicker: `${s2.code} · ${s2.dateLabel}`,
      title: `${s2.code} ${s2.title}`,
      label: "Two-day startup and culture fest · VIT Bhopal",
      description: s2.blurb,
      facts: [
        { k: "Dates", v: s2.dateLabel },
        { k: "Day 1", v: `${s2.days[0].weekday} 21 Jan · ${s2.days[0].venue}` },
        { k: "Day 2", v: `${s2.days[1].weekday} 22 Jan · ${s2.days[1].venue}` },
        { k: "Co-host", v: s2.coHost },
        { k: "Open to", v: "VIT Bhopal students and participants from colleges and organisations in Indore and Bhopal" },
      ],
      image: "",
      tone: 1,
      cta: { label: "Book tickets", href: "/startup-synergy/book" },
      secondary: { label: "Full schedule", href: "/startup-synergy" },
      body: "sessions",
    },
    {
      slug: "nirman",
      size: "lg",
      kicker: `${n.title} · Round 1 closes 31 Dec`,
      title: n.title,
      label: "Startup competition with Tata Incubation Centre mentors and funding",
      description: n.blurb,
      facts: [
        { k: "Partner", v: `${n.partner} (industry mentors and funding support)` },
        { k: "Rounds", v: "4, from a PPT idea to a funded MVP" },
        { k: "Teams", v: `Up to ${n.maxTeams}, ${n.maxMembers} members each` },
        { k: "Cost", v: n.registrationFee === 0 ? "Free to register" : `₹${n.registrationFee}` },
      ],
      image: "",
      tone: 10,
      cta: { label: "Register team", href: "/nirman/register" },
      secondary: { label: "Nirman 2.0 page", href: "/nirman" },
      body: "rounds",
    },
    ...n.rounds.map(
      (r): Panel => ({
        slug: `nirman-round-${r.n}`,
        size: "sm",
        kicker: `Nirman 2.0 · Round ${r.n} of 4`,
        title: `Round ${r.n}: ${r.title.replace(/^'Niveshak': /, "Niveshak: ")}`,
        label: r.window,
        description: roundDetail[r.n].description,
        facts: roundDetail[r.n].facts,
        image: "",
        tone: roundTone[r.n - 1],
        cta: { label: "Register team", href: "/nirman/register" },
        secondary: { label: "All rounds", href: "/events/nirman" },
        body: "round",
        round: r.n,
      }),
    ),
    {
      slug: "about",
      size: "lg",
      kicker: "The club",
      title: "About the club and initiative",
      label: site.initiative.headline,
      description: site.initiative.lead,
      facts: [{ k: "Mission", v: site.initiative.mission }],
      image: "",
      tone: 3,
      cta: { label: "Our initiative", href: "/initiative" },
      body: "text",
    },
    {
      slug: "gallery",
      size: "lg",
      kicker: "Archive",
      title: "Previous events gallery",
      label: "S²-25, previous editions and Nirman",
      description: "Photos from earlier editions of the fest and the competition.",
      facts: [],
      image: "",
      tone: 7,
      cta: { label: "Open the full gallery", href: "/gallery" },
      body: "gallery",
    },
    {
      slug: "team",
      size: "lg",
      kicker: "People",
      title: "The team",
      label: "Core team and event coordinators",
      description: "The students who run the club and its events.",
      facts: [],
      image: "",
      tone: 5,
      cta: { label: "Meet the team", href: "/team" },
      body: "team",
    },
    {
      slug: "contact",
      size: "lg",
      kicker: "Say hello",
      title: "Contact",
      label: "Tickets, sponsorship, Nirman, joining",
      description: "Write to us or find us on campus. Common questions are answered in the FAQ.",
      facts: [],
      image: "",
      tone: 11,
      cta: { label: "Contact and FAQ", href: "/contact" },
      body: "contact",
    },
  ],
};

export const panelBySlug = (slug: string) => corridor.panels.find((p) => p.slug === slug);
