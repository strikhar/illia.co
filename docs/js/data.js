/* data.js — all site content that is reused across pages (nav, projects, testimonials, Illia LLM answers).
   Page-specific prose lives in the HTML files. Keep this file free of DOM code. */

window.ILLIA = (function () {
  const root = document.documentElement.dataset.root || "./";
  const R = (p) => root + p.replace(/^\.?\//, "");

  const contact = {
    email: "hi@illia.co",
    /* opens a new email with a subject and a short template, so people know what to write */
    mailto: "mailto:hi@illia.co?subject=Hello%20from%20your%20portfolio&body=Hi%20Illia%2C%0D%0A%0D%0AI%20came%20across%20your%20portfolio%20and%20wanted%20to%20get%20in%20touch%20about%3A%0D%0A%0D%0A%5BWhat%20are%20you%20working%20on%2C%20or%20what%20do%20you%20need%20help%20with%3F%5D%0D%0A%0D%0AA%20little%20context%3A%0D%0A-%20Who%20I%20am%20/%20my%20company%3A%0D%0A-%20Timeline%3A%0D%0A-%20Where%20I%27m%20at%20%28idea%2C%20MVP%2C%20live%20product%29%3A%0D%0A%0D%0AHappy%20to%20jump%20on%20a%20call%20whenever%20works%20for%20you.%0D%0A%0D%0AThanks%2C%0D%0A%5BYour%20name%5D",
    linkedin: "https://www.linkedin.com/in/strikhar/",
    instagram: "https://www.instagram.com/hi.illia/",
    resume: R("assets/Illia-Strikhar-CV.pdf"),
    github: "https://github.com/strikhar",
  };

  const nav = [
    { label: "Home", href: R("index.html"), match: /(^|\/)(index\.html)?$/ },
    { label: "Work", href: R("index.html#work"), match: /\/work\// },
    { label: "About", href: R("about.html"), match: /about\.html$/ },
    { label: "Vibe-coded", href: R("vibe-coded.html"), match: /vibe-coded\.html$/ },
  ];

  /* Case studies — order = display order on Home, newest first. Years drive the timeline groups. */
  const projects = [
    {
      slug: "giftly",
      url: "https://www.giftly.com",
      name: "Giftly",
      client: "Giftly",
      year: 2024,
      years: "2024 – now",
      role: "Senior Product Designer",
      timeframe: "May 2024 – present",
      type: "Responsive web",
      tags: ["Consumer", "E-commerce", "Design system"],
      summary:
        "I redesigned the gift marketplace on one design system, then the flows people use most: Home, Calendar, Events and social gifting. Conversion doubled after the redesign.",
      cover: R("assets/work/giftly/cover.webp"), ar: 1.212,
      href: R("work/giftly.html"),
    },
    {
      slug: "soax",
      url: "https://soax.com",
      name: "SOAX",
      client: "SOAX",
      year: 2023,
      years: "2023 – 2024",
      role: "Lead UX/UI Designer",
      timeframe: "Jul 2023 – Jan 2024",
      type: "Responsive web",
      tags: ["Developer tools", "Marketing site", "Design system"],
      summary:
        "I redesigned the website of a proxy and data-collection platform: 30+ responsive pages on one design system. The designs are still in use.",
      cover: R("assets/work/soax/cover.webp"), ar: 1.334,
      href: R("work/soax.html"),
    },
    {
      slug: "agenteur",
      name: "Agenteur",
      client: "Agenteur",
      year: 2023,
      years: "2023",
      role: "Product Designer (0→1 MVP)",
      timeframe: "8 weeks",
      type: "Web app + landing",
      tags: ["HR tech", "AI", "0→1"],
      summary:
        "A platform that matches companies with engineers using big data, psychological analysis and neuroscience. I ran the interviews and designed the MVP: landing pages, web app and emails.",
      cover: R("assets/work/agenteur/cover.webp"), ar: 1.419,
      href: R("work/agenteur.html"),
    },
    {
      slug: "atriumhq",
      url: "https://www.atriumhq.com",
      name: "Atrium",
      client: "AtriumHQ",
      year: 2022,
      years: "2022 – 2024",
      role: "Product Designer",
      timeframe: "Feb 2022 – Aug 2024",
      type: "Web app + marketing site",
      tags: ["B2B SaaS", "AI", "Design system"],
      summary:
        "An AI-powered sales management platform used by 150+ sales teams. I designed Sales Coach, Goals, Meetings, Org Chart and Playbooks from scratch, redesigned atriumhq.com, and built the design system that product, marketing and engineering share.",
      cover: R("assets/work/atriumhq/cover.webp"), ar: 1.615,
      href: R("work/atriumhq.html"),
    },
    {
      slug: "hirement",
      name: "Hirement",
      client: "Hirement",
      year: 2021,
      years: "Toptal",
      role: "Sole Designer (0→1)",
      timeframe: "2.5 months",
      type: "Web app",
      tags: ["HR tech", "0→1", "Branding"],
      summary:
        "A web platform for structured interviews. Logo, a lightweight design system and the full product UI in two and a half months, working directly with the founder.",
      cover: R("assets/work/hirement/cover.webp"), ar: 1.418,
      href: R("work/hirement.html"),
    },
    {
      slug: "seated",
      url: "https://www.seated.com",
      name: "Seated",
      client: "Seated",
      year: 2020,
      years: "2020",
      role: "Sole UX/UI Designer",
      timeframe: "Jan – Apr 2020",
      type: "Responsive web + emails",
      tags: ["Ticketing", "Light & dark", "Design system"],
      summary:
        "I took the brand identity UENO created for Seated into its presale pages, ticket booking in light and dark, the artist dashboard and emails. Thousands of artists and tens of millions of fans use it.",
      cover: R("assets/work/seated/cover.webp"), ar: 1.5,
      href: R("work/seated.html"),
    },
    {
      slug: "covid-apps",
      url: "https://share.google/BJrUxOp5MNKvaPLAu",
      name: "SlowCOVIDNC & COVIDWISE",
      client: "SpringML",
      year: 2020,
      years: "2020",
      role: "Product Designer",
      timeframe: "2020",
      type: "iOS + Android",
      tags: ["Healthtech", "Public sector", "Mobile"],
      summary:
        "Two official US COVID-19 exposure notification apps: COVIDWISE for Virginia (300k+ downloads in week one, 2.5M+ users) and SlowCOVIDNC for North Carolina. I designed the apps, their flows and the illustrations that explain how exposure notifications work.",
      cover: R("assets/work/covid-apps/cover.webp"), ar: 1.066,
      href: R("work/covid-apps.html"),
    },
    {
      slug: "nifty",
      url: "https://niftypm.com",
      name: "Nifty",
      client: "NiftyPM",
      year: 2016,
      years: "2016 – 2022",
      role: "Founding / Head of Product Design",
      timeframe: "6 years",
      type: "Web, iOS, Android, Mac",
      tags: ["SaaS", "Project management", "Design system"],
      summary:
        "I was the founding designer of this project management platform. I led UX from MVP to full launch on web, iOS, Android and Mac, and built the design system they share.",
      cover: R("assets/work/nifty/cover.webp"), ar: 1.5,
      href: R("work/nifty.html"),
    },
  ];

  /* things I build with AI: shown on the Experiments page, not in Selected work */
  const experiments = [
    {
      slug: "arkushi",
      url: "https://arkushi.com",
      name: "Arkushi",
      years: "2020 – now",
      summary: "The largest legal collection of Ukrainian poetry, free on iOS, Android and the web. I design, build and run it with Claude, including the tool that makes its posts and the calendar that plans them.",
      href: R("work/arkushi.html"),
    },
    {
      slug: "snip",
      url: "https://snip-now.vercel.app",
      name: "snip",
      years: "2026",
      summary: "A Mac app that turns a few seconds of webcam into a sticker of you, ready to paste into any chat.",
      href: R("work/snip.html"),
    },
    {
      slug: "folio",
      name: "Folio",
      years: "2026",
      summary: "A Figma plugin that turns screens and a few notes into a draft case study. My first experiment with Claude.",
      href: R("work/folio.html"),
    },
    {
      slug: "freebike",
      name: "Freebike",
      years: "2026",
      summary: "An iPhone app that finds Citi Bike stations with only e-bikes left, so members can ride one at no extra charge.",
      href: R("work/freebike.html"),
    },
  ];

  /* passcode-protected entries */
  const locked = [
    {
      slug: "matter",
      url: "https://matter.xyz",
      name: "Matter",
      year: 2025,
      years: "2025 – now",
      summary:
        "An emotional-fitness iOS app, picked as Apple's App of the Day multiple times. It's under NDA, so ask me for the passcode.",
      cover: R("assets/work/matter/cover.svg"), ar: 1.6,
      href: R("work/matter.html"),
      tags: ["iOS", "Consumer", "NDA"],
    },
  ];

  const sideProjects = [
    { emoji: "🪐", name: "Overspace", blurb: "A small product design studio I co-run with friends.", href: "https://overspace.co/", tag: "Studio" },
    { emoji: "📖", name: "Аркуші", blurb: "The largest legal collection of Ukrainian poetry. Non-profit, on iOS, Android and the web.", href: "https://apps.apple.com/us/app/id1500310604", tag: "iOS app" },
    { emoji: "✦", name: "This website", blurb: "Designed by me and built with Claude, the way I work for clients too.", href: R("vibe-coded.html"), tag: "Vibe-coded" },
  ];

  const testimonials = [
    {
      name: "Djordy Seelmann",
      role: "CEO @ HousingAnywhere",
      href: "https://www.linkedin.com/in/dseelmann",
      avatar: "https://avatars1.githubusercontent.com/u/9333324?s=200",
      quote: "Illia is one of the best interface designers I've worked with. His work has the power to change your business.",
      tilt: "-2deg",
    },
    {
      name: "Amay Sheth",
      role: "Co-Founder & CEO @ Showcase",
      href: "https://www.linkedin.com/in/amaydsheth/",
      avatar: "https://f6s-public.s3.amazonaws.com/profiles/2379756_original.jpg",
      quote: "Extremely fortunate to have worked with Illia — the first thing any user comments on is our clean, playful UI and straightforward UX. He designed all of our assets from scratch — all I sent him was a Dropbox Paper file. We're in a crowded market and without Illia, we couldn't have possibly stood out.",
      tilt: "1.5deg",
    },
    {
      name: "Vincent Chevalier",
      role: "Founder @ Impulse Analytics",
      href: "https://www.linkedin.com/in/vchevalierimpulse/",
      avatar: "",
      quote: "I had the chance to collaborate with Illia to build an innovative landing page builder. Landing page building is a complex topic, and he killed it. What a smart guy, committed to success, and a pleasure to work with. I cannot recommend Illia higher.",
      tilt: "-1deg",
    },
  ];

  /* ---------- Illia LLM content (same mechanics as niia.design's canned bot) ---------- */
  const PROJECT_CARDS = projects.map((p) => ({ title: p.name, caption: `${p.client} · ${p.years}`, image: p.cover, href: p.href }));
  const card = (slug) => PROJECT_CARDS.filter((c) => c.href.endsWith(`/${slug}.html`));

  const SUGGESTED_QUESTIONS = [
    "Which case study should I start with?",
    "How do you use AI?",
    "I'd like to hire you",
  ];

  const ANSWERS = [
    {
      keywords: ["hobbies", "hobby", "outside of work", "spare time", "free time", "for fun", "travel"],
      answer:
        "I travel a lot, and I used to run a travel blog. I also made Аркуші, a non-profit iOS app with Ukrainian poetry. There's a playlist on the About page too, if you want to hear what I listen to while I work.",
    },
    {
      keywords: ["arkushi", "аркуші", "poetry app", "poems", "poetry", "experiments", "side project"],
      answer:
        "Arkushi is the largest legal collection of Ukrainian poetry: more than 4,900 poems by 119 poets, free on iOS, Android and the web. It has been covered by Ukrainian news outlets and TV. I started it in 2020 with two developers, and now I design, build and run it on my own with Claude. I also built the tool that makes its Instagram posts and the calendar that plans them.",
      cards: [{ title: "Arkushi", caption: "Experiments · 2020 – now", image: R("assets/work/arkushi/20-three-places-poster.webp"), href: R("work/arkushi.html") }],
    },
    {
      keywords: ["snip", "sticker", "stickers", "reaction", "mac app", "menu bar"],
      answer:
        "snip is a small Mac app I designed and built with Claude in about a week. You make a face at your webcam, it cuts out the background, and you paste the sticker into any chat. You can also try it in the browser.",
      cards: [{ title: "snip", caption: "Experiments · 2026", image: R("assets/work/snip/04-real-app-poster.webp"), href: R("work/snip.html") }],
    },
    {
      keywords: ["folio", "figma plugin", "plugin", "first experiment"],
      answer:
        "Folio was my first experiment with Claude: a Figma plugin that turns screens and a few notes into a draft case study. I never launched it. I built it for myself.",
      cards: [{ title: "Folio", caption: "Experiments · 2026", image: R("assets/work/folio/02-in-figma-poster.webp"), href: R("work/folio.html") }],
    },
    {
      keywords: ["freebike", "citi bike", "citibike", "e-bike", "ebike", "bike app"],
      answer:
        "Freebike is a small iPhone app I made with Claude. It shows which Citi Bike stations only have e-bikes left, because members can ride those at no extra charge. Then the city capped e-bike rides at $3.65, so it didn't age well.",
      cards: [{ title: "Freebike", caption: "Experiments · 2026", image: R("assets/work/freebike/01-stations-poster.webp"), href: R("work/freebike.html") }],
    },
    {
      keywords: ["what do you do", "elevator pitch", "what do you help", "who is illia", "who are you", "introduce"],
      answer:
        "I'm Illia, a Senior Product Designer and Design Engineer with 10+ years of experience. I design 0→1 products for startups, and design systems and features for established teams. I'm at Giftly now. Before that I was Head of Product Design at Variant3D and the founding designer at Nifty.",
    },
    {
      keywords: ["process", "approach", "methodology", "how do you work", "workflow"],
      answer:
        "I start with research: the product, competitors, users and analytics. Then I write a text outline of the app and draw the user flows, including how people feel along the way. I make hi-fi wireframes because they're easier to test and I can reuse them in the UI. Before launch I check the CSS against the design. I like to ship early and learn from real use.",
    },
    {
      keywords: ["ai", "claude", "llm", "artificial intelligence", "vibe", "cursor", "lovable", "machine learning"],
      answer:
        "I use AI at most stages to move faster, and I make the design decisions. I prototype in Claude, write interaction specs as working code, and use AI to check the build against the design. I built this site that way too. Illia LLM itself is a set of pre-written answers, so there's no live model behind it.",
      cards: card("giftly"),
    },
    {
      keywords: ["giftly", "gift", "marketplace", "e-commerce", "ecommerce", "calendar"],
      answer:
        "Giftly is where I've been since May 2024. I lead product design for the main consumer experience (Home, Calendar, Events and social gifting) and contribute to the design system. Conversion doubled after the redesign.",
      cards: card("giftly"),
    },
    {
      keywords: ["agenteur", "talent", "hiring platform", "recruit", "engineers", "hr tech"],
      answer:
        "Agenteur is an engineering-talent platform that matches companies with engineers using big data and psychological analysis. I interviewed teams in the US and Europe, then designed the MVP: landing pages, web app and emails. The main challenge was showing skills and matches without overwhelming anyone.",
      cards: card("agenteur"),
    },
    {
      keywords: ["seated", "ticket", "concert", "ueno", "dark theme", "dark mode", "artists"],
      answer:
        "Seated is a ticketing platform used by thousands of artists (Billie Eilish, Harry Styles, John Mayer…). UENO designed the brand, and I was the sole designer who took it into presale pages, booking in light and dark, the artist dashboard and emails. Sofar later acquired it. The platform has helped artists sell over $650M in tickets and merch.",
      cards: card("seated"),
    },
    {
      keywords: ["nifty", "project management", "niftypm", "founding designer", "kanban", "roadmap"],
      answer:
        "I was the founding designer at Nifty from 2016 to 2022, my longest run anywhere. I took it from MVP to full launch on Web, iOS, Android and Mac, and built its design system. It has roadmaps, tasks in five views, discussions, docs, forms, time tracking and portfolios. Hundreds of teams use it.",
      cards: card("nifty"),
    },
    {
      keywords: ["atrium", "atriumhq", "sales coach", "sales management", "sales teams", "sales platform"],
      answer:
        "Atrium is an AI-powered sales management platform. It raised $13M and was used by 150+ sales teams at companies like Figma, SalesLoft and LaunchDarkly. I worked on it from early 2022 to mid-2024. I designed Sales Coach, Goal History & Recommendations, Meetings, Org Chart, and Playbooks & Saved Metrics from scratch. I also redesigned atriumhq.com and built the design system.",
      cards: card("atriumhq"),
    },
    {
      keywords: ["soax", "proxy", "proxies", "web scraping", "scraping", "data collection"],
      answer:
        "SOAX is a proxy and data-collection platform. From July 2023 to January 2024 I was the lead UX/UI designer for its website: 30+ responsive pages and the design system behind them. The designs are still live.",
      cards: card("soax"),
    },
    {
      keywords: ["hirement", "interview loop", "interview loops", "structured interview", "hiring flow", "hiring flows"],
      answer:
        "Hirement is a web platform for structured interviews, with rounds, question types and 1–5 star scores. I was the sole designer for two and a half months and worked directly with the founder. I designed the logo, a lightweight design system and the full UI.",
      cards: card("hirement"),
    },
    {
      keywords: ["covid", "covid-19", "coronavirus", "slowcovidnc", "covidwise", "exposure notification", "exposure notifications", "pandemic", "north carolina", "virginia", "springml", "public sector", "government"],
      answer:
        "In 2020, with SpringML, I designed two official US COVID-19 exposure notification apps: COVIDWISE for Virginia and SlowCOVIDNC for North Carolina. COVIDWISE was the first US state app on Apple and Google's system. It had 300k+ downloads in its first week and reached 2.5M+ people. Most of the design work was explaining how it protects your privacy, so people would feel fine turning it on.",
      cards: card("covid-apps"),
    },
    {
      keywords: ["matter", "nda", "app of the day", "wellness", "emotional"],
      answer:
        "Matter is an emotional-fitness iOS app I design for. Apple has picked it as App of the Day multiple times. It's under NDA, so the page has a passcode. Email me and I'll send it to you.",
    },
    {
      keywords: ["variant3d", "loop", "knit", "cad", "3d", "fast company"],
      answer:
        "At Variant3D (2023–2025) I was Head of Product Design for LOOP, a web-based CAD platform for 3D-knitted products. I joined as the first designer, built it from zero, then grew the team. Fast Company named it a World Changing Ideas finalist in 2024.",
    },
    {
      keywords: ["which case study", "which project", "read first", "first project", "where should i start", "recommend", "favorite", "favourite", "proudest", "best project", "start with"],
      answer:
        "Start with Giftly, the most recent one. Read Seated for light and dark themes, Nifty for six years on one product, and Agenteur for an MVP in eight weeks.",
      cards: PROJECT_CARDS,
    },
    {
      keywords: ["how did you build this", "build this portfolio", "this site", "this website", "how was this site", "made this"],
      answer:
        "I studied sites I love, wrote down what I liked about them, and built this one with Claude. It's plain HTML, CSS and JavaScript on GitHub Pages, with no framework. Try selecting some text.",
    },
    {
      keywords: ["design and build", "do you code", "do you build", "hands-on", "html", "css", "framer", "webflow"],
      answer:
        "Yes. I've written HTML and CSS for years, and I use Webflow and Framer for marketing sites. Lately I build prototypes in code with AI. I like to stay involved until a product is live, and I check the CSS against the design myself.",
    },
    {
      keywords: ["tool", "tools", "figma", "stack", "software", "design system"],
      answer:
        "Figma & FigJam for design, Claude and Lovable for prototyping and build, Webflow for sites, Mixpanel/Hotjar/FullStory for analytics, UserTesting for research, and Zeplin for handoff when a team needs it. And a lot of Notion.",
    },
    {
      keywords: ["value", "values", "believe", "philosophy", "principle", "humans"],
      answer:
        "I design for humans, not users. I find joy in products that are kind, simple and fun, and I think the best ones speak to people on an emotional level. For me design is an attitude, and I try to apply it wherever I can make a difference.",
    },
    {
      keywords: ["hire", "available", "availability", "rate", "cost", "price", "budget", "contract", "freelance", "work with you", "collaborate"],
      answer: `Glad you asked.
- Email me at ${contact.email}, or find me on LinkedIn. I read everything myself.
- I'm full-time at Giftly and take on select freelance work through Toptal: 0→1 MVPs, design systems, dashboards, mobile apps.
- If I'm not the right fit, I'll happily point you to someone who is.`,
    },
    {
      keywords: ["experience", "background", "career", "years", "history", "senior"],
      answer:
        "10+ years. Founding designer at Nifty (2016–2022), Head of Product Design at Variant3D (2023–2025), Senior Product Designer at Giftly (2024–now), and a lot of freelance work through Toptal, including Atrium, Seated, SOAX, HousingAnywhere, Ring4 and two official US COVID exposure apps. I'm based in New York City and originally from Ukraine.",
    },
    {
      keywords: ["berlin", "where are you", "location", "timezone", "remote", "nyc", "new york", "ukraine"],
      answer:
        "New York City. I work with teams here and across Europe, and I'm originally from Ukraine.",
    },
    {
      keywords: ["resume", "résumé", "cv", "pdf"],
      answer: `Sure, grab my résumé, connect on LinkedIn, or email me at ${contact.email}.`,
    },
    {
      keywords: ["contact", "email", "reach", "linkedin", "get in touch", "say hello", "instagram"],
      answer: `Email is ${contact.email}. LinkedIn and Instagram are in the footer. I reply to humans faster than to bots.`,
    },
    {
      keywords: ["easter egg", "secret", "hidden", "egg", "surprise"],
      answer:
        "There are a few. Move your mouse slowly over an empty part of the page, type my name anywhere, or hover over the big letters in the footer.",
    },
  ];

  const FALLBACKS = [
    `That one isn't in Illia LLM's script. Email me at ${contact.email} and I'll answer properly.`,
    `Illia LLM is a small set of pre-written answers, and this one isn't in it. Try a suggested question, or email ${contact.email}.`,
    `I haven't written an answer for that. ${contact.email} reaches the real me.`,
    `I don't have that on file. Ask about a case study, my process, or hiring, or write to ${contact.email}.`,
    `Outside my script for now. Email ${contact.email} and I'll reply myself.`,
  ];

  const FOLLOW_UPS = [
    { text: "How did you build this site?", category: "professional" },
    { text: "Do you design and build, or just design?", category: "professional" },
    { text: "What tools are in your stack?", category: "professional" },
    { text: "Tell me about Seated", category: "professional" },
    { text: "Tell me about Nifty", category: "professional" },
    { text: "What happened at Variant3D?", category: "professional" },
    { text: "What values guide your work?", category: "professional" },
    { text: "Can I see your résumé?", category: "professional" },
    { text: "What's your process?", category: "professional" },
    { text: "Where are you based?", category: "personal" },
    { text: "What do you do outside of work?", category: "personal" },
    { text: "Are there easter eggs on this site?", category: "personal" },
  ];

  /* backdrops: two tones for the whole site. "dark" goes behind dark screens, everything else gets the light one (colours: --tile-* in v4.css) */
  const tones = { seated: "dark", matter: "dark" };
  const tone = (slug) => tones[slug] || "light";

  return { root, R, contact, nav, projects, experiments, locked, sideProjects, testimonials, tone, llm: { SUGGESTED_QUESTIONS, ANSWERS, FALLBACKS, FOLLOW_UPS, PROJECT_CARDS } };
})();
