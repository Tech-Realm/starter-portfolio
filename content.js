// The one data file. Every page is generated from this object.
// Edit it, then run `node scripts/build.mjs` (or `npm run build`).
// Everything below is sample content: the person, the clients and the numbers are invented.

export default {
  site: {
    // Full address of the live site, e.g. "https://yourname.com". Leave empty until you have one:
    // it is only used for the canonical link, the absolute social image address and sitemap.xml.
    url: "",
    // Path the site is served from, e.g. "/" on your own domain. Leave empty to keep every link relative.
    // Only 404.html uses it (a 404 can be shown at any depth, so relative links cannot work there).
    root: "",
    lang: "en",
    description:
      "Tove Marlo is a designer who codes. She makes calm interfaces for dense, difficult work: timetables, instruments, ledgers and maps.",
    sampleNote: "Sample content. Tove Marlo, her clients and every figure on this site are invented for the template.",
  },

  person: {
    name: "Tove Marlo",
    role: "Designer who codes",
    location: "Lisbon",
    email: "tove@example.com",
    currently: "Booking two projects for spring 2027",
  },

  links: [
    { label: "Email", href: "mailto:tove@example.com" },
    { label: "Code", href: "https://example.com/tove/code" },
    { label: "Notes", href: "https://example.com/tove/notes" },
    { label: "Photos", href: "https://example.com/tove/photos" },
  ],

  hero: {
    // One entry per line of the headline. Keep each under about 16 characters so it holds on a phone.
    lines: ["Calm interfaces", "for difficult,", "dense work."],
    intro:
      "I design and build software for people who read timetables, instruments and ledgers all day. Independent since 2019, working with small teams from first sketch to shipped front end.",
    primary: "See the work",
    secondary: "Start a project",
  },

  marquee: [
    "Data-dense interfaces",
    "Design systems",
    "Front-end builds",
    "Prototypes in code",
    "Tables people can read",
    "Accessibility reviews",
  ],

  projects: [
    {
      slug: "tidetable",
      title: "Tidetable",
      summary: "Ferry timetables for a network of nine islands, readable on a wet phone in one hand.",
      year: 2026,
      role: "Product design, front end",
      client: "An island ferry operator (fictional)",
      stack: ["Web app", "Offline first", "SVG maps"],
      tags: ["Product", "Mobile"],
      featured: true,
      art: { kind: "wave", bg: "#2733d9", fg: "#edefe9", pop: "#ff6a3d", alt: "#131a7a" },
      problem: [
        "The operator published its sailings as a 14-page PDF. Crossings change with the tide and the weather, so the PDF was wrong by lunchtime most days, and the harbour office spent its mornings answering the same phone call.",
        "Passengers did not want an app. They wanted to know one thing while walking to the quay: is the next boat running, and when is the one after it.",
      ],
      approach: [
        {
          title: "Ride the routes",
          body: "I spent four days on the boats with a notebook, watching where people looked for information and what they asked the crew. Almost every question was about the next two sailings from where they stood.",
          figure: { caption: "Field sketch: where passengers look, mapped across nine quays.", variant: 1 },
        },
        {
          title: "One answer per screen",
          body: "The first screen became a single sentence: the next departure from your nearest quay, with its status. The full timetable is one swipe away and reads like a printed table, because that is what regulars already know.",
          figure: { caption: "The departure sentence at three states: on time, delayed, cancelled.", variant: 2 },
        },
        {
          title: "Work without signal",
          body: "Half the network has no coverage. The app keeps the last good timetable on the phone and says plainly how old it is. Changes from the harbour office arrive as a 2 KB patch the moment a bar of signal appears.",
        },
      ],
      outcome: [
        "Tidetable replaced the PDF in March 2026. The harbour office now changes a sailing in one form, and every phone and quay display follows within a minute.",
      ],
      results: [
        { value: "61%", label: "fewer calls to the harbour office in the first season" },
        { value: "1.2s", label: "to the next departure on a five-year-old phone" },
        { value: "9", label: "quays with displays fed by the same data" },
      ],
    },
    {
      slug: "quarry",
      title: "Quarry",
      summary: "A design system for a maker of lab instruments, shared by touch panels and a web console.",
      year: 2025,
      role: "Design system lead",
      client: "A laboratory instrument maker (fictional)",
      stack: ["Design tokens", "Web components", "Docs site"],
      tags: ["Design system", "Product"],
      featured: true,
      art: { kind: "blocks", bg: "#d9d4c7", fg: "#1b1c20", pop: "#2733d9", alt: "#f3c13a" },
      problem: [
        "Three product teams had drawn the same reading panel eleven different ways. A technician moving between a centrifuge and a spectrometer had to relearn where the stop control was, with gloves on.",
        "The company had tried a component library twice. Both were abandoned because they described buttons, and nobody was arguing about buttons.",
      ],
      approach: [
        {
          title: "Start from the bench",
          body: "Quarry begins with the six things a technician does at any instrument: start, stop, read, compare, log and hand over. Each got one pattern, tested at arm's length with gloves on a 7-inch panel.",
          figure: { caption: "The six bench actions as a grid of patterns.", variant: 1 },
        },
        {
          title: "Tokens that survive glare",
          body: "Colour and size tokens were set against the worst screen in the catalogue, under lab lighting. If a state could not be told apart there, it was redrawn with shape as well as colour.",
        },
        {
          title: "Ship it as code",
          body: "Patterns are published as web components with the documentation generated from the same source, so the docs cannot drift from what the instruments run.",
          figure: { caption: "One source, two targets: panel firmware and the web console.", variant: 2 },
        },
      ],
      outcome: [
        "Four instrument lines now run on Quarry. New panels are assembled from patterns in days, and the stop control is in the same place on every one of them.",
      ],
      results: [
        { value: "11→1", label: "reading panel designs across the catalogue" },
        { value: "4", label: "instrument lines shipped on the system" },
        { value: "38%", label: "less front-end code in the web console" },
      ],
    },
    {
      slug: "lumen-ledger",
      title: "Lumen Ledger",
      summary: "An energy dashboard that tells a housing co-op what it used, what it cost and what to change.",
      year: 2025,
      role: "Design, data visualisation",
      client: "A housing co-operative (fictional)",
      stack: ["Dashboard", "Charts drawn in SVG", "Print stylesheet"],
      tags: ["Data", "Product"],
      featured: true,
      art: { kind: "bars", bg: "#14161f", fg: "#f2e36b", pop: "#f2f3ee", alt: "#3a3f55" },
      problem: [
        "The co-op had smart meters in 240 flats and a spreadsheet nobody opened. Residents received a yearly bill and no way to connect it to anything they did.",
        "The board wanted a dashboard. The residents wanted to know whether the new heat pumps were worth it.",
      ],
      approach: [
        {
          title: "Ask what gets decided",
          body: "Interviews with residents and the board produced three decisions the data could inform: when to run things, what to repair first, and whether last year's upgrade paid off. The dashboard has exactly three views.",
        },
        {
          title: "Draw fewer charts",
          body: "Each view leads with a sentence and a single chart. Comparisons are always against the same building last year, the one baseline everybody trusted.",
          figure: { caption: "A week of use against the same week last year.", variant: 1 },
        },
        {
          title: "Make it printable",
          body: "A third of residents asked for paper. The monthly summary prints on one A4 sheet from the same page, with the charts redrawn for black ink.",
          figure: { caption: "The monthly sheet, as it goes on the noticeboard.", variant: 2 },
        },
      ],
      outcome: [
        "The ledger goes out on the first of each month. The board used it to bring a roof insulation project forward by a year, with the numbers on one page.",
      ],
      results: [
        { value: "72%", label: "of households open the monthly summary" },
        { value: "3", label: "views, down from a 40-tab spreadsheet" },
        { value: "A4", label: "one printed sheet per building, every month" },
      ],
    },
    {
      slug: "sedge",
      title: "Sedge",
      summary: "An offline survey tool for wetland ecologists who count plants in the rain.",
      year: 2024,
      role: "Product design, prototype",
      client: "A wetland research group (fictional)",
      stack: ["Mobile web", "Offline storage", "CSV export"],
      tags: ["Mobile", "Data"],
      featured: true,
      art: { kind: "dots", bg: "#2f5d46", fg: "#e6ead9", pop: "#f3b6c8", alt: "#1d3b2d" },
      problem: [
        "Survey teams recorded species counts on waterproof paper, then typed them up at night. Transcription took two hours per person per day and introduced errors that surfaced months later.",
        "Earlier apps failed in the field: small targets, sign-in screens and spinners waiting for a network that was forty kilometres away.",
      ],
      approach: [
        {
          title: "Design for cold thumbs",
          body: "Every control is at least 56 px, reachable with one thumb, and works through a wet screen protector. Counting is a tap on the species; correcting is a long press.",
          figure: { caption: "The count grid: one quadrat, one screen.", variant: 1 },
        },
        {
          title: "Keep the paper's shape",
          body: "The recording sheet the team had refined over ten years became the layout. Nothing was renamed. New staff were productive in the first hour.",
        },
        {
          title: "Sync is a button",
          body: "Data stays on the device until someone presses Send at base. The export is the same CSV the group's analysis scripts already read.",
          figure: { caption: "A season of quadrats, exported.", variant: 2 },
        },
      ],
      outcome: [
        "Sedge was used for the whole 2024 season across three sites. Evening transcription is gone, and the group reports cleaner data than any previous year.",
      ],
      results: [
        { value: "2h", label: "of typing saved per surveyor, per day" },
        { value: "0", label: "sign-in screens" },
        { value: "3", label: "sites, one season, no lost records" },
      ],
    },
    {
      slug: "slow-paper",
      title: "Slow Paper",
      summary: "The website and reading system for a quarterly magazine about repair.",
      year: 2024,
      role: "Design, front end",
      client: "An independent magazine (fictional)",
      stack: ["Static site", "Type system", "Reader accounts"],
      tags: ["Editorial", "Design system"],
      featured: false,
      art: { kind: "type", bg: "#f0c8d2", fg: "#1b1c20", pop: "#e5482f", alt: "#ffffff" },
      problem: [
        "The magazine's print edition was admired and its website was a shop with a blog attached. Long pieces, the reason people subscribe, were hard to read on a phone and impossible to find a month later.",
      ],
      approach: [
        {
          title: "Set the text first",
          body: "The reading column was designed before anything else: one serif, three sizes, a measure of 62 characters. Every other page was built outward from it.",
          figure: { caption: "The reading column and its three sizes.", variant: 1 },
        },
        {
          title: "An archive you can browse",
          body: "Issues are shelves, not feeds. Each one has a contents page that matches the printed one, so readers can find a piece by remembering where it sat.",
        },
        {
          title: "No build pipeline to mind",
          body: "The editors publish from plain text files. The whole site rebuilds in under two seconds and has no scripts a reader needs.",
        },
      ],
      outcome: [
        "The new site launched with issue nine. Reading time per visit doubled, and the editors stopped emailing me.",
      ],
      results: [
        { value: "2×", label: "reading time per visit" },
        { value: "62", label: "characters per line, everywhere" },
        { value: "0", label: "scripts needed to read an article" },
      ],
    },
    {
      slug: "perigee",
      title: "Perigee",
      summary: "A scheduling console for a ground station that talks to forty satellites a day.",
      year: 2023,
      role: "Interface design",
      client: "A satellite ground station (fictional)",
      stack: ["Desktop web", "Timeline canvas", "Keyboard first"],
      tags: ["Data", "Product"],
      featured: false,
      art: { kind: "rings", bg: "#0f1124", fg: "#c9ccff", pop: "#ff6a3d", alt: "#272b57" },
      problem: [
        "Operators planned antenna time in a tool built for the first three satellites. With forty passes a day, conflicts were found by eye on a chart that scrolled in two directions.",
      ],
      approach: [
        {
          title: "Sit the night shift",
          body: "Two nights in the control room showed that operators rarely plan. They repair a plan that the weather has just broken, quickly and under pressure.",
        },
        {
          title: "Show the conflict, offer the fix",
          body: "The timeline marks every clash and proposes the nearest valid slot. One key accepts it. The operator stays in charge and stops doing arithmetic.",
          figure: { caption: "A night of passes with two conflicts resolved.", variant: 1 },
        },
        {
          title: "Everything from the keyboard",
          body: "Every action has a key, shown next to its control. After a week the mouse was mostly idle.",
          figure: { caption: "The key map, printed and taped to the desk.", variant: 2 },
        },
      ],
      outcome: [
        "Perigee went live in late 2023. Re-planning after a weather hold dropped from twenty minutes to under three.",
      ],
      results: [
        { value: "40", label: "passes scheduled per day" },
        { value: "3min", label: "to re-plan after a weather hold, down from 20" },
        { value: "92%", label: "of actions taken from the keyboard" },
      ],
    },
  ],

  about: {
    statement: "Fifteen years of making busy screens behave.",
    bio: [
      "I trained as a typographer and learned to program because the developers kept moving my tables. I still think most interface problems are typesetting problems: too much on the page, in the wrong order, at the wrong size.",
      "I work alone or inside a small team, usually for three to six months. I draw, I prototype in the browser and I write the production front end, so nothing is lost between the design and the thing people use.",
    ],
    capabilities: [
      { title: "Interface design", text: "Flows, screens and states for tools with a lot of data and not much room." },
      { title: "Design systems", text: "Tokens, patterns and documentation that teams keep using after I leave." },
      { title: "Front-end builds", text: "Semantic HTML, modern CSS and small, careful JavaScript. Fast on old phones." },
      { title: "Research on site", text: "Time with the people who do the work, where they do it." },
    ],
  },

  experience: [
    { years: "2019 to now", role: "Independent designer and developer", place: "Lisbon and remote" },
    { years: "2016 to 2019", role: "Design lead, operations tools", place: "A logistics company (fictional), Rotterdam" },
    { years: "2013 to 2016", role: "Interface designer", place: "A mapping studio (fictional), Copenhagen" },
    { years: "2011 to 2013", role: "Typesetter", place: "A book publisher (fictional), Gothenburg" },
  ],

  contact: {
    heading: "Tell me about the difficult screen.",
    intro: "A paragraph is plenty. I reply within two working days, and I say so when I am not the right person.",
    topics: ["A new product", "A design system", "A front-end build", "Something else"],
  },
};
