/**
 * SINGLE SOURCE OF TRUTH FOR SITE COPY AND CONTENT.
 *
 * Everything the club might want to reword lives here: motto, initiative text, event details,
 * timelines, ticket prices and capacity, Nirman rounds, FAQ, contact details and the *seed* for
 * the team panel and gallery (those two are then editable from /admin, which stores them in the DB).
 *
 * Items marked  TODO(open item)  are placeholders waiting on answers from the club.
 * While `draft` is true the site shows a "placeholder content" strip so nothing placeholder
 * goes live by accident. Set it to false at launch.
 */

export const site = {
  draft: true, // TODO(launch): set false once all TODO(open item) values are real

  name: "VIT Bhopal Startup Club",
  shortName: "Startup Club",
  university: "VIT Bhopal University",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // TODO(open item): club motto. Placeholder only, replace before launch.
  motto: "Ideas worth building. People worth building with.",
  mottoNote: "Placeholder motto",

  tagline: "The student startup community of VIT Bhopal.",

  // Logos. TODO(open item): the uploaded logo.png was not in the repo, so these are placeholder SVGs.
  // Drop the real files into /public/brand and update the paths here.
  brand: {
    vitLogo: { src: "/brand/vitb-wordmark.svg", alt: "VIT Bhopal University", width: 190, height: 44 },
    clubLogo: { src: "/brand/startup-club.svg", alt: "VIT Bhopal Startup Club", width: 168, height: 44 },
  },

  contact: {
    email: "startupclub@vitbhopal.ac.in", // TODO(open item): confirm
    instagram: "https://www.instagram.com/", // TODO(open item): club handle
    linkedin: "https://www.linkedin.com/", // TODO(open item): club page
    address: ["VIT Bhopal University", "Bhopal-Indore Highway, Kothrikalan", "Sehore, Madhya Pradesh 466114"],
  },

  nav: [
    { href: "/", label: "Home" },
    { href: "/startup-synergy", label: "StartUp Synergy 2.0" },
    { href: "/nirman", label: "Nirman 2.0" },
    { href: "/initiative", label: "Initiative" },
    { href: "/gallery", label: "Gallery" },
    { href: "/team", label: "Team" },
    { href: "/contact", label: "Contact" },
  ],

  initiative: {
    // TODO(open item): club to supply final initiative text. Draft below.
    headline: "Where campus ideas meet real-world founders.",
    lead:
      "The VIT Bhopal Startup Club exists so that a student with an idea does not have to wait until graduation to test it. We put founders, mentors, investors and builders in the same room, and give students a structured path from a napkin sketch to a working prototype.",
    mission:
      "Make entrepreneurship a normal, supported career path on campus by pairing students with mentors, capital and peers, and by creating stages (fests, competitions, workshops) where ideas get tested in public.",
    why: [
      "Most student ideas die because nobody around the student has ever built a company. We fix that by bringing founders and operators to campus.",
      "Technical students are rarely taught pitching, unit economics or customer discovery. Our programmes teach them by doing.",
      "Funding conversations should start early. Nirman 2.0, built with Tata Incubation Centre, puts seed support in front of student teams.",
    ],
    programmes: [
      { title: "StartUp Synergy", tag: "Fest", body: "A two-day startup and culture festival: industry speakers, workshops, a robotics demo, comedy, culture and an ideathon." },
      { title: "Nirman", tag: "Competition", body: "A four-round startup competition from idea PPT to funded MVP, mentored by industry experts from Tata Incubation Centre." },
      { title: "Workshops and talks", tag: "Skills", body: "Placement prep, coding interviews, DSA, AI/ML career paths, pitching and finance basics for founders." },
      { title: "Founder office hours", tag: "Mentorship", body: "Small-group sessions where student teams get blunt feedback from people who have shipped products." },
    ],
    join: [
      { step: "Follow and show up", body: "Come to any event. Everything public is open to VIT Bhopal students." },
      { step: "Pick a lane", body: "Events, sponsorship, design, tech or content. Tell us where you want to contribute." },
      { step: "Apply when recruitment opens", body: "Recruitment is announced on our Instagram and LinkedIn. Applications are a short form plus a conversation." },
    ],
    joinCta: { label: "Ask about joining", href: "/contact" },
  },

  // ---------------------------------------------------------------- S²-27
  s2: {
    code: "S²-27",
    title: "StartUp Synergy 2.0",
    kicker: "Startup and culture fest",
    blurb:
      "Two days of founders, workshops, a robotics demo, stand-up and an ideathon, hosted at VIT Bhopal. Open to VIT Bhopal students and participants from colleges and organisations in Indore and Bhopal.",
    coHost: "Bioengineering Club",
    startDate: "2027-01-21T10:00:00+05:30", // countdown target uses the date at 00:00 IST, see countdownTo
    countdownTo: "2027-01-21T00:00:00+05:30",
    dateLabel: "21–22 January 2027",
    venueLabel: "VIT Bhopal University",
    days: [
      {
        id: "day1",
        label: "Day 1",
        weekday: "Thursday",
        date: "21 January 2027",
        venue: "AB01 Auditorium 1",
        sessions: [
          { time: "10:00 – 11:00 AM", title: "Industry leader talk", detail: "Speaker session with live Q&A." },
          { time: "11:30 AM – 1:00 PM", title: "Technical workshop with Hemant Jain", detail: "Placement prep, coding interviews, DSA and AI/ML career paths." },
          { time: "2:00 – 3:00 PM", title: "Stand-up comedy (with Bioengineering Club)", detail: "In collaboration with the Bioengineering Club." },
          { time: "3:30 – 4:30 PM", title: "Robotics demo with a founder's talk", detail: "Live demo followed by a talk from the founder." },
          { time: "4:30 – 6:00 PM", title: "Cultural event", detail: "Closing act of Day 1." },
        ],
      },
      {
        id: "day2",
        label: "Day 2",
        weekday: "Friday",
        date: "22 January 2027",
        venue: "AB02 Audi 1 and AB02 Audi 2",
        sessions: [
          { time: "10:00 – 11:00 AM", venue: "AB02 Audi 2", title: "Nirman 2.0 mentorship", detail: "Mentors from the Nirman programme meet competing teams.", link: { href: "/nirman", label: "About Nirman 2.0" } },
          { time: "12:00 PM onwards", venue: "AB02 Audi 1", title: "Ideathon cum symposium (with Bioengineering Club)", detail: "In collaboration with the Bioengineering Club." },
        ],
      },
    ],
  },

  // ------------------------------------------------------------- Ticketing
  tickets: {
    currency: "INR",
    maxPerBooking: 6,
    holdMinutes: 15, // seats are held this long while the buyer pays
    // TODO(open item): all prices and capacities are placeholders. Prices are in rupees.
    audiences: [
      { id: "vit", label: "VIT Bhopal student", note: "Bring your VIT ID card to entry." },
      { id: "external", label: "External participant", note: "Students and professionals from colleges and organisations in Indore and Bhopal. Bring a college or organisation ID." },
    ],
    // price[audience][scope]; scope is day1 | day2 | full
    prices: {
      vit: { day1: 99, day2: 99, full: 149 },
      external: { day1: 199, day2: 199, full: 299 },
    },
    // Seats are a property of the rooms, so capacity is counted per day. A full pass uses a seat on both days.
    capacityPerDay: { day1: Number(process.env.CAP_DAY1 ?? 500), day2: Number(process.env.CAP_DAY2 ?? 400) }, // CAP_* env vars exist only so tests can use tiny capacities
    includes: {
      day1: ["Industry leader speaker session and Q&A", "Technical workshop with Hemant Jain", "Stand-up comedy", "Robotics demo and founder's speech", "Cultural event"],
      day2: ["Nirman 2.0 mentorship session", "Ideathon cum symposium"],
    },
    scopes: [
      { id: "day1", label: "Day 1 pass", days: ["day1"], tagline: "Thursday 21 Jan" },
      { id: "day2", label: "Day 2 pass", days: ["day2"], tagline: "Friday 22 Jan" },
      { id: "full", label: "Full pass", days: ["day1", "day2"], tagline: "Both days, best value" },
    ],
  },

  // ---------------------------------------------------------------- Nirman
  nirman: {
    title: "Nirman 2.0",
    kicker: "Startup competition",
    blurb:
      "A four-round startup competition built with Tata Incubation Centre, which provides industry mentors and funding support. Teams go from a PPT idea to a built MVP, and the top twelve receive seed investment.",
    partner: "Tata Incubation Centre",
    registrationFee: 0, // TODO(open item): confirm free. A paid fee would reuse the ticket payment layer.
    maxTeams: 100,
    maxMembers: 5,
    // Dates are the user-supplied calendar dates. Year assumptions: Dec 2026 to Jul 2027.
    registrationOpens: "2026-12-15T00:00:00+05:30",
    registrationCloses: "2026-12-31T23:59:59+05:30",
    submissionCloses: "2027-01-10T23:59:59+05:30",
    pptMaxMb: 10,
    rounds: [
      {
        n: 1,
        title: "Online PPT idea submission",
        window: "Registration 15–31 Dec · PPT 15 Dec–10 Jan",
        result: "Results on 13 Jan",
        facts: ["Teams of up to 5", "100 teams", "Top 60% advance (60 teams)"],
        body: "Register your team and submit an idea deck. Registration closes on 31 December; the deck can be uploaded or replaced until 10 January.",
      },
      {
        n: 2,
        title: "Pitching and market validation",
        window: "28 Jan – 3 Feb",
        result: "Top 24 teams advance",
        facts: ["5-minute pitch, 10 slides", "60 teams (45 internal, 15 external)", "Top 40% advance (24 teams)"],
        body: "Pitch to a panel and show evidence that real customers want what you are building.",
      },
      {
        n: 3,
        title: "Product architecture, speaker session and unit economics",
        window: "1 – 9 Mar (before TEE)",
        result: "Top 12 advance",
        facts: ["24 teams", "Hardware and software tracks", "Top 12 advance"],
        body: "Define the architecture, learn from speakers and prove the unit economics.",
      },
      {
        n: 4,
        title: "'Niveshak': seed funding and native MVP prototyping",
        window: "MVP build 1 Apr – 13 Jun · Finale 12–16 Jul",
        result: "Investment / seed grant for the top 12 finalists",
        facts: ["12 finalists", "MVP build 1 Apr – 13 Jun", "Finale 12 – 16 Jul"],
        body: "Build a native MVP with mentor support and present at the Niveshak finale for the final investment or seed grant.",
      },
    ],
  },

  faq: [
    {
      q: "Can I get a refund on my ticket?",
      // TODO(open item): confirm refund policy
      a: "Tickets are non-refundable once issued, except when an event day is cancelled by the organisers, in which case the pass for that day is refunded in full to the original payment method. If you paid but did not receive a ticket, write to us with your payment reference.",
    },
    {
      q: "What do I need to bring to enter?",
      a: "Your ticket QR code (on your phone or printed) and a valid photo ID: your VIT ID card for VIT students, or a college or organisation ID for external participants. Each QR code admits one person and works once per day it is valid for.",
    },
    {
      q: "Can external participants attend?",
      a: "Yes. StartUp Synergy 2.0 is open to students and professionals from colleges and organisations in Indore and Bhopal. Choose the External participant ticket and enter your college or organisation.",
    },
    {
      q: "Will I get a certificate?",
      // TODO(open item): confirm certificate policy
      a: "Certificates of participation are planned for attendees who check in at the event. Details will be emailed after the fest.",
    },
    {
      q: "Is Nirman 2.0 registration separate from the event tickets?",
      a: "Yes. Nirman 2.0 has its own team registration. A StartUp Synergy ticket is not required to compete, but the Day 2 Nirman mentorship session takes place during S²-27, so competing teams will want a Day 2 or Full pass.",
    },
    {
      q: "Can I change the name on a ticket?",
      a: "Contact us before the event with your booking ID and the new attendee's details and we will reissue the ticket.",
    },
  ],

  // ------------------------------------------------- Seed for editable content
  // Team and gallery are seeded from here into the database on first run and are then editable in /admin.
  teamSeed: [
    // TODO(open item): replace with real members, roles, bios and photos
    { id: "t1", group: "core", name: "Name Surname", role: "President", bio: "Placeholder bio. Leads the club and owns partnerships with Tata Incubation Centre.", linkedin: "https://www.linkedin.com/", photo: "", sort: 1 },
    { id: "t2", group: "core", name: "Name Surname", role: "Vice President", bio: "Placeholder bio. Runs programmes and the Nirman competition calendar.", linkedin: "https://www.linkedin.com/", photo: "", sort: 2 },
    { id: "t3", group: "core", name: "Name Surname", role: "Event Head", bio: "Placeholder bio. Owns the S²-27 run of show.", linkedin: "https://www.linkedin.com/", photo: "", sort: 3 },
    { id: "t4", group: "core", name: "Name Surname", role: "Sponsorship Head", bio: "Placeholder bio. Brings in partners and funding for events.", linkedin: "https://www.linkedin.com/", photo: "", sort: 4 },
    { id: "t5", group: "core", name: "Name Surname", role: "Design Head", bio: "Placeholder bio. Brand, posters and the look of every event.", linkedin: "https://www.linkedin.com/", photo: "", sort: 5 },
    { id: "t6", group: "core", name: "Name Surname", role: "Tech Head", bio: "Placeholder bio. Builds and runs the club website and ticketing.", linkedin: "https://www.linkedin.com/", photo: "", sort: 6 },
    { id: "t7", group: "coordinators", name: "Name Surname", role: "Event Coordinator", bio: "Placeholder bio.", linkedin: "https://www.linkedin.com/", photo: "", sort: 7 },
    { id: "t8", group: "coordinators", name: "Name Surname", role: "Logistics Coordinator", bio: "Placeholder bio.", linkedin: "https://www.linkedin.com/", photo: "", sort: 8 },
    { id: "t9", group: "coordinators", name: "Name Surname", role: "Outreach Coordinator", bio: "Placeholder bio.", linkedin: "https://www.linkedin.com/", photo: "", sort: 9 },
    { id: "t10", group: "coordinators", name: "Name Surname", role: "Content Coordinator", bio: "Placeholder bio.", linkedin: "https://www.linkedin.com/", photo: "", sort: 10 },
  ],
  teamGroups: [
    { id: "core", label: "Core team" },
    { id: "coordinators", label: "Event coordinators" },
  ],

  galleryEvents: [
    { id: "s2-25", label: "S²-25" },
    { id: "previous", label: "Previous editions" },
    { id: "nirman", label: "Nirman" },
  ],
  gallerySeed: [
    // TODO(open item): replace `src` with real photo URLs (upload in /admin) and fix titles, captions and dates.
    { id: "g1", event: "s2-25", title: "Opening keynote", caption: "Placeholder image. Keynote hall filling up on Day 1.", date: "2025-01-22", src: "", tone: 1 },
    { id: "g2", event: "s2-25", title: "Workshop floor", caption: "Placeholder image. Students during the technical workshop.", date: "2025-01-22", src: "", tone: 2 },
    { id: "g3", event: "s2-25", title: "Ideathon pitches", caption: "Placeholder image. Teams pitching to the panel.", date: "2025-01-23", src: "", tone: 3 },
    { id: "g4", event: "s2-25", title: "Cultural evening", caption: "Placeholder image. Closing performances.", date: "2025-01-23", src: "", tone: 4 },
    { id: "g5", event: "previous", title: "Founder talk", caption: "Placeholder image. A founder speaks with students.", date: "2024-03-10", src: "", tone: 5 },
    { id: "g6", event: "previous", title: "Startup expo", caption: "Placeholder image. Student teams demo their products.", date: "2024-03-11", src: "", tone: 6 },
    { id: "g7", event: "previous", title: "Networking hour", caption: "Placeholder image. Students and mentors.", date: "2024-03-11", src: "", tone: 7 },
    { id: "g8", event: "nirman", title: "Round 2 pitch", caption: "Placeholder image. Five-minute pitch in front of the panel.", date: "2026-02-02", src: "", tone: 8 },
    { id: "g9", event: "nirman", title: "Mentor huddle", caption: "Placeholder image. Mentors review a team's unit economics.", date: "2026-03-05", src: "", tone: 9 },
    { id: "g10", event: "nirman", title: "Finale stage", caption: "Placeholder image. Finalists on stage at the Niveshak finale.", date: "2026-07-14", src: "", tone: 10 },
  ],
};

export type Site = typeof site;
