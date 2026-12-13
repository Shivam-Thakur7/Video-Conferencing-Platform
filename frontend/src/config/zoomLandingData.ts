export interface MegaMenuCategory {
  id: string;
  label: string;
  description: string;
  items: Array<{ label: string; href: string }>;
}

export const PRODUCTS_MEGA_CATEGORIES: MegaMenuCategory[] = [
  {
    id: "popular",
    label: "Popular",
    description:
      "What's hot, what's trending, what's building buzz — the solutions Zoom customers are into right now.",
    items: [
      { label: "My Notes", href: "#my-notes" },
      { label: "Meetings", href: "/workspace" },
      { label: "ZoomMate", href: "#platform" },
      { label: "Rooms", href: "/workspace" },
      { label: "Phone", href: "/workspace" },
      { label: "Canvas", href: "#platform" },
      { label: "Contact Center", href: "#platform" },
      { label: "CX Insights", href: "#platform" },
      { label: "Bonsai", href: "#platform" },
      { label: "Webinars & Events", href: "#platform" },
    ],
  },
  {
    id: "workplace",
    label: "Zoom Workplace",
    description:
      "An AI-first open collaboration platform combining video meetings, team chat, phone, and scheduling.",
    items: [
      { label: "Meetings", href: "/workspace" },
      { label: "Team Chat", href: "/workspace" },
      { label: "Phone", href: "/workspace" },
      { label: "Mail & Calendar", href: "/workspace" },
      { label: "Scheduler", href: "/workspace" },
      { label: "Whiteboard", href: "#platform" },
      { label: "Clips", href: "#platform" },
      { label: "Workvivo", href: "#platform" },
    ],
  },
  {
    id: "business",
    label: "Zoom Business Services",
    description:
      "Marketing, sales, and customer engagement solutions designed to build stronger relationships.",
    items: [
      { label: "Zoom Contact Center", href: "#platform" },
      { label: "Zoom Virtual Agent", href: "#platform" },
      { label: "Zoom Events", href: "#platform" },
      { label: "Zoom Webinars", href: "#platform" },
      { label: "Revenue Accelerator", href: "#platform" },
      { label: "Workforce Engagement", href: "#platform" },
    ],
  },
  {
    id: "zoom-cx",
    label: "Zoom CX",
    description:
      "AI-first customer experience suite delivering seamless omnichannel support.",
    items: [
      { label: "Contact Center", href: "#platform" },
      { label: "Virtual Agent", href: "#platform" },
      { label: "CX Insights", href: "#platform" },
      { label: "Workforce Management", href: "#platform" },
      { label: "Quality Management", href: "#platform" },
    ],
  },
  {
    id: "ai",
    label: "Zoom AI",
    description:
      "Secure, personalized AI built into every layer of communication and productivity.",
    items: [
      { label: "ZoomMate", href: "#platform" },
      { label: "My Notes", href: "#my-notes" },
      { label: "AI Companion", href: "#my-notes" },
      { label: "AI Services", href: "#platform" },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    description:
      "Embed Zoom video, audio, and AI directly inside your own web and mobile apps.",
    items: [
      { label: "Video SDK", href: "/workspace" },
      { label: "Meeting SDK", href: "/workspace" },
      { label: "APIs & Webhooks", href: "/workspace" },
      { label: "Zoom Marketplace", href: "/workspace" },
    ],
  },
  {
    id: "integrations",
    label: "Apps and Integrations",
    description:
      "Connect Zoom Workplace with thousands of business tools you already rely on.",
    items: [
      { label: "Zoom App Marketplace", href: "/workspace" },
      { label: "Slack & Microsoft Teams", href: "/workspace" },
      { label: "Salesforce & HubSpot", href: "/workspace" },
      { label: "Google Workspace", href: "/workspace" },
    ],
  },
];

export const SEARCH_SUGGESTIONS = [
  "where are my zoom cloud recordings",
  "cancel current plan",
  "reports",
  "translated captions",
  "zoom meeting test",
];

export const APP_LAUNCHER_WORKPLACE = [
  { label: "Meetings", href: "/workspace", color: "#0B5CFF" },
  { label: "Chat", href: "/workspace", color: "#0B5CFF" },
  { label: "Phone", href: "/workspace", color: "#0B5CFF" },
  { label: "Mail & Calendar", href: "/workspace", color: "#0B5CFF" },
  { label: "Scheduler", href: "/workspace", color: "#0B5CFF" },
  { label: "Whiteboard", href: "/workspace", color: "#0B5CFF" },
  { label: "Clips", href: "/workspace", color: "#0B5CFF" },
  { label: "Rooms", href: "/workspace", color: "#0B5CFF" },
  { label: "Zoom Marketplace", href: "/workspace", color: "#0B5CFF" },
];

export const AI_MEGA_CATEGORIES: MegaMenuCategory[] = [
  {
    id: "ai-at-zoom",
    label: "AI at Zoom",
    description: "AI that turns conversations into action.",
    items: [
      { label: "ZoomMate", href: "#platform" },
      { label: "AI Services", href: "#platform" },
      { label: "My Notes", href: "#my-notes" },
      { label: "AI On-Prem", href: "#platform" },
      { label: "Virtual Agent", href: "#platform" },
    ],
  },
  {
    id: "ai-resources",
    label: "AI Productivity Suite",
    description: "Turn inspired discussions into impressive deliverables.",
    items: [
      { label: "Canvas", href: "#platform" },
      { label: "Sheets", href: "#platform" },
      { label: "Slides", href: "#platform" },
      { label: "Paper", href: "#platform" },
    ],
  },
];

export const SOLUTIONS_MEGA_COLUMNS = [
  {
    heading: "By industry",
    links: [
      "Education",
      "Financial Services",
      "Professionals",
      "Government",
      "Healthcare",
      "Manufacturing",
      "Retail",
      "Broadcast",
    ],
  },
  {
    heading: "By audience",
    links: ["Small and midsize business"],
    secondHeading: "Enterprise",
    secondLinks: [
      "Information Technology",
      "Customer Experience",
      "Sales and Revenue",
      "Facilities",
      "Marketing and Events",
    ],
  },
  {
    heading: "For Developer",
    subheading: "Build",
    links: ["Video SDK", "Co-Browse", "AI Services"],
    secondHeading: "Integrate",
    secondLinks: [
      "Zoom Marketplace",
      "MCP",
      "Realtime Media Streams",
      "APIs",
      "Zoom Apps",
      "Meeting SDK",
    ],
  },
  {
    heading: "For partners",
    links: [
      "Partner Solutions",
      "Find a Partner",
      "Become a Partner",
      "Partner Portal",
      "Partner Learning Center",
    ],
  },
];

export interface HeroProductCard {
  id: string;
  title: string;
  image: string;
  alt: string;
  actionType: "instant" | "join" | "notes" | "workspace";
}

export const HERO_PRODUCT_CARDS: HeroProductCard[] = [
  {
    id: "rooms",
    title: "Rooms",
    image: "/zoom-assets/zoom-rooms.jpg",
    alt: "Zoom Rooms conference room",
    actionType: "workspace",
  },
  {
    id: "brighthire",
    title: "BrightHire",
    image: "/zoom-assets/brighthire_hp_card.webp",
    alt: "BrightHire Interview Assistant",
    actionType: "workspace",
  },
  {
    id: "virtual-agent",
    title: "Virtual Agent",
    image: "/zoom-assets/virtual.jpg",
    alt: "Zoom Virtual Agent",
    actionType: "workspace",
  },
  {
    id: "contact-center",
    title: "Contact Center",
    image: "/zoom-assets/contact-center.jpg",
    alt: "Zoom Contact Center agent",
    actionType: "join",
  },
  {
    id: "workvivo",
    title: "workvivo",
    image: "/zoom-assets/workvivo_hp_card.webp",
    alt: "Workvivo employee platform",
    actionType: "workspace",
  },
  {
    id: "meetings",
    title: "Meetings",
    image: "/zoom-assets/meetings.jpg",
    alt: "Zoom Meetings interface",
    actionType: "instant",
  },
  {
    id: "my-notes",
    title: "My Notes",
    image: "/zoom-assets/my-notes-hp-card.webp",
    alt: "Zoom My Notes AI note taker",
    actionType: "notes",
  },
  {
    id: "zoommate",
    title: "ZoomMate",
    image: "/zoom-assets/ZoomMate.webp",
    alt: "ZoomMate AI assistant",
    actionType: "workspace",
  },
  {
    id: "ai-suite",
    title: "AI Productivity Suite",
    image: "/zoom-assets/AI-suite.webp",
    alt: "AI Productivity Suite",
    actionType: "workspace",
  },
  {
    id: "phone",
    title: "Zoom Phone",
    image: "/zoom-assets/phone.jpg",
    alt: "Zoom Phone",
    actionType: "workspace",
  },
  {
    id: "webinars",
    title: "Webinars",
    image: "/zoom-assets/web.jpg",
    alt: "Zoom Webinars",
    actionType: "workspace",
  },
  {
    id: "bonsai",
    title: "Bonsai",
    image: "/zoom-assets/bonsai_hp_card-new.webp",
    alt: "Bonsai client portal",
    actionType: "workspace",
  },
];

export interface AnalystReportCard {
  id: string;
  image: string;
  alt: string;
  ctaLabel: string;
}

export const ANALYST_REPORTS: AnalystReportCard[] = [
  {
    id: "ucaas",
    image: "/zoom-assets/Leader.webp",
    alt: "See why Zoom is a Leader in the 2026 Gartner Magic Quadrant for UCaaS",
    ctaLabel: "Read the report",
  },
  {
    id: "ccaas",
    image: "/zoom-assets/Zoom-recognized-2026.webp",
    alt: "Zoom recognized in the 2026 Gartner Voice of the Customer for CCaaS",
    ctaLabel: "Explore the report",
  },
  {
    id: "frost",
    image: "/zoom-assets/forrester-block-img.webp",
    alt: "Zoom named a Visionary Leader in the Frost Radar",
    ctaLabel: "Read the report",
  },
];

export interface PlatformTab {
  id: string;
  label: string;
  bullets: Array<{ title: string; body: string }>;
  ctaLabel: string;
  image: string;
  imageAlt: string;
}

export const PLATFORM_TABS: PlatformTab[] = [
  {
    id: "collaboration",
    label: "Collaboration",
    bullets: [
      {
        title: "Support hybrid and remote work:",
        body: "Keep global teams engaged with reliable video, chat, documents, and more.",
      },
      {
        title: "Seamless communication:",
        body: "Save time and cut costs with Meetings, Phone, Chat, and more, in one UCaaS platform.",
      },
      {
        title: "Keep workflows moving:",
        body: "From brainstorms to documents, Zoom helps teams cut friction and avoid stalls.",
      },
      {
        title: "Do more with AI:",
        body: "Built-in AI summarizes meetings and automates next steps, while ZoomMate goes further and generates quality assets like decks and docs.",
      },
    ],
    ctaLabel: "Explore products",
    image: "/zoom-assets/collaboration.webp",
    imageAlt: "ZoomMate Collaboration preview",
  },
  {
    id: "support",
    label: "Customer support",
    bullets: [
      {
        title: "Resolve inquiries faster:",
        body: "AI Virtual Agent handles routine questions across voice, chat, and SMS with instant context.",
      },
      {
        title: "Empower live agents:",
        body: "Real-time sentiment cues and suggested replies reduce handle time and escalations.",
      },
      {
        title: "Video escalation in one click:",
        body: "Switch seamlessly from chat or voice to face-to-face Zoom video support.",
      },
      {
        title: "Unified quality management:",
        body: "Track CSAT, call abandonment, and coaching moments in one dashboard.",
      },
    ],
    ctaLabel: "Explore Contact Center",
    image: "/zoom-assets/customer-support.jpg",
    imageAlt: "Zoom Customer Support",
  },
  {
    id: "marketing",
    label: "Marketing",
    bullets: [
      {
        title: "Host unforgettable webinars:",
        body: "Scale interactive keynotes, multi-track virtual events, and branded studio production.",
      },
      {
        title: "Capture high-intent leads:",
        body: "Built-in polls, Q&A, and registration analytics sync straight to your CRM.",
      },
      {
        title: "Repurpose sessions with AI:",
        body: "Turn long webinars into highlight clips, blog drafts, and follow-up campaigns.",
      },
      {
        title: "Engage global audiences:",
        body: "Live translated captions and multi-language interpretation out of the box.",
      },
    ],
    ctaLabel: "Explore Zoom Events",
    image: "/zoom-assets/marketing.jpg",
    imageAlt: "Zoom Marketing & Events",
  },
  {
    id: "sales",
    label: "Sales",
    bullets: [
      {
        title: "Accelerate deal velocity:",
        body: "Revenue Accelerator captures buyer signals, objections, and next steps automatically.",
      },
      {
        title: "Automated CRM hygiene:",
        body: "Sync structured meeting summaries and action items straight to opportunity records.",
      },
      {
        title: "Coach winning behaviors:",
        body: "Compare talk-to-listen ratios and replicate top-rep discovery playbooks.",
      },
      {
        title: "Collaborate in deal rooms:",
        body: "Bring solutions engineers and executives into customer calls without friction.",
      },
    ],
    ctaLabel: "Explore Revenue AI",
    image: "/zoom-assets/Sales-block-img.webp",
    imageAlt: "Zoom Revenue Accelerator for Sales",
  },
  {
    id: "engagement",
    label: "Employee engagement",
    bullets: [
      {
        title: "Build connected culture:",
        body: "Workvivo gives hybrid and frontline employees a vibrant social intranet.",
      },
      {
        title: "Town halls at enterprise scale:",
        body: "Broadcast executive updates with live reactions, Q&A, and instant replays.",
      },
      {
        title: "Recognize wins together:",
        body: "Peer shoutouts, spaces, and surveys keep distributed teams aligned.",
      },
      {
        title: "Measure employee pulse:",
        body: "Real-time engagement analytics help leaders support every department.",
      },
    ],
    ctaLabel: "Explore Workvivo",
    image: "/zoom-assets/employee-engagement.jpg",
    imageAlt: "Workvivo Employee Engagement",
  },
];

export const TRUSTED_LOGO_ASSETS = [
  { alt: "Walmart", src: "/zoom-assets/wm.jpg" },
  { alt: "Werner", src: "/zoom-assets/wn.jpg" },
  { alt: "Moffitt", src: "/zoom-assets/mf.jpg" },
  { alt: "ExxonMobil", src: "/zoom-assets/exm.jpg" },
  { alt: "Capital One", src: "/zoom-assets/co.jpg" },
  { alt: "The New York Times", src: "/zoom-assets/nt.jpg" },
];

export const PLATFORM_RATINGS = [
  { score: "4.5/5", reviews: "out of 7k reviews", platform: "Gartner Peer Insights™" },
  { score: "4.6/5", reviews: "out of 63.9k reviews", platform: "G2" },
  { score: "8.6/10", reviews: "out of 6k reviews", platform: "TrustRadius" },
];

export interface CustomerStory {
  id: string;
  brand: string;
  logo?: string;
  customMark?: "theshareco";
  bgImage: string;
  headline: string;
  quote: string;
  author: string;
  role: string;
  summary: string;
  impactMetric: string;
  articleUrl: string;
}

export const CUSTOMER_STORIES: CustomerStory[] = [
  {
    id: "mlb",
    brand: "Major League Baseball™",
    logo: "/zoom-assets/logo-4.svg",
    bgImage: "/zoom-assets/baseball-club-bg-n.jpg",
    headline: "Major League Baseball™ and Zoom expand the employee-fan experience",
    quote:
      '"Zoom has allowed us to continue a tradition of really being a technology-focused company and making sure that we are using cutting-edge technology not only to advance our business but also for our fans."',
    author: "Noah Garden",
    role: "Chief Revenue Officer",
    summary:
      "Major League Baseball™ integrates Zoom across front-office collaboration and live replay operations to connect clubs, umpires, and fans seamlessly during every game.",
    impactMetric: "30 MLB clubs connected in real time",
    articleUrl: "https://www.zoom.com/en/customer-stories/major-league-baseball/",
  },
  {
    id: "theshareco",
    brand: "TheShareCo",
    customMark: "theshareco",
    bgImage: "/zoom-assets/share-bg.jpg",
    headline: "Advancing mental wellness through TheShareCo’s journey with Zoom Video SDK",
    quote:
      '"Zoom Video SDKs full flexibility in layout customization allowed us to achieve a real-life experience within the limited real estate presented by a phone or smart device."',
    author: "Tan Han Sing",
    role: "Founder and CEO, TheShareCo",
    summary:
      "TheShareCo embeds low-latency Zoom Video SDK sessions inside mobile counseling workflows so therapists and clients connect privately in constrained network conditions.",
    impactMetric: "Custom mobile video layout via Zoom Video SDK",
    articleUrl: "https://www.zoom.com/en/customer-stories/theshareco/",
  },
  {
    id: "cricut",
    brand: "Cricut",
    logo: "/zoom-assets/logo-2.svg",
    bgImage: "/zoom-assets/cricut-bg.jpg",
    headline: "Cricut slashed call abandonment rates by 90% with Zoom",
    quote:
      '"With Zoom Contact Center, our support specialists resolve member questions in half the time—and can jump onto live video to help hands-on."',
    author: "Marcus Bennett",
    role: "Director of Member Care",
    summary:
      "Cricut modernizes omnichannel customer support with Zoom Contact Center, empowering care specialists to escalate voice calls into live video troubleshooting.",
    impactMetric: "90% lower call abandonment rate",
    articleUrl: "https://www.zoom.com/en/customer-stories/cricut/",
  },
  {
    id: "capitalone",
    brand: "Capital One",
    logo: "/zoom-assets/logo-3.svg",
    bgImage: "/zoom-assets/capital-one-bg.jpg",
    headline: "A connected, collaborative workforce drives innovation at Capital One",
    quote:
      '"Hybrid collaboration across engineering and product teams works seamlessly when video, chat, and AI notes live in one trusted workspace."',
    author: "Priya Nair",
    role: "Head of Enterprise Collaboration",
    summary:
      "Capital One empowers hybrid engineering and product teams across distributed offices with secure enterprise Zoom Meetings, Team Chat, and AI summaries.",
    impactMetric: "Enterprise-scale hybrid collaboration",
    articleUrl: "https://www.zoom.com/en/customer-stories/capital-one/",
  },
];

export const NEWS_BENTO_CARDS = [
  {
    id: "my-notes-news",
    title: "Meet My Notes: Your new AI note taker",
    description:
      "Capture insights from your conversations on Zoom, in person, and across third-party platforms.",
    href: "https://www.zoom.com/en/products/ai-assistant/features/ai-note-taking/",
  },
  {
    id: "emmy-award",
    title: "Zoom wins Emmy for Engineering, Science & Technology",
    description:
      "From remote work to broadcast technology, Zoom is changing how the world connects.",
    legal: "©ATAS/NATAS",
    href: "https://news.zoom.com/zoom-wins-emmy-award-for-innovation-in-broadcast-contribution/",
  },
  {
    id: "eric-yuan-ai",
    title: "Eric Yuan on accessible AI: Include AI tools for business",
    description:
      "Zoom CEO, Eric Yuan, discusses how Zoom is making AI available at no extra cost.",
    href: "https://www.youtube.com/watch?v=AbLapi4wIvg",
  },
  {
    id: "ucaas-leader",
    title: "Recognized as a Leader for UCaaS for the seventh consecutive year",
    description:
      "See why Zoom is a Leader in the 2026 Gartner® Magic Quadrant™ for UCaaS.",
    href: "https://click.zoom.com/2026-gartner-magic-quadrant",
  },
];

export interface FooterColumn {
  heading: string;
  sections: Array<{
    subheading?: string;
    links: Array<{ label: string; href: string }>;
  }>;
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Products",
    sections: [
      {
        subheading: "Zoom Workplace",
        links: [
          { label: "Meetings", href: "/workspace" },
          { label: "Phone", href: "/workspace" },
          { label: "AI Receptionist", href: "#platform" },
          { label: "Chat", href: "/workspace" },
          { label: "Spaces", href: "#platform" },
          { label: "Whiteboard", href: "#platform" },
          { label: "Scheduler", href: "/workspace" },
        ],
      },
      {
        subheading: "Zoom CX & GTM",
        links: [
          { label: "Contact Center", href: "#platform" },
          { label: "Virtual Agent", href: "#platform" },
          { label: "Webinars & Events", href: "#platform" },
          { label: "Revenue Accelerator", href: "#platform" },
        ],
      },
      {
        subheading: "AI, Productivity & Platform",
        links: [
          { label: "ZoomMate", href: "#platform" },
          { label: "My Notes", href: "#my-notes" },
          { label: "Zoom AI Services", href: "#platform" },
          { label: "AI Productivity", href: "#platform" },
          { label: "Developer Platform", href: "/workspace" },
        ],
      },
    ],
  },
  {
    heading: "About",
    sections: [
      {
        links: [
          { label: "Zoom Blog", href: "#news" },
          { label: "Customers", href: "#stories" },
          { label: "Our Team", href: "#stories" },
          { label: "Careers", href: "#cta" },
          { label: "Integrations", href: "#platform" },
          { label: "Analyst Coverage", href: "#reports" },
          { label: "Partners", href: "#stories" },
          { label: "Investors", href: "#news" },
          { label: "Press", href: "#news" },
          { label: "Sustainability & ESG", href: "#news" },
          { label: "Zoom Cares", href: "#news" },
          { label: "Media Kit", href: "#news" },
          { label: "AI Research", href: "#my-notes" },
          { label: "Zoom Ventures", href: "#news" },
        ],
      },
    ],
  },
  {
    heading: "Download",
    sections: [
      {
        links: [
          { label: "Zoom Workplace App", href: "/workspace" },
          { label: "Zoom Rooms App", href: "/workspace" },
          { label: "Zoom Rooms Controller", href: "/workspace" },
          { label: "Browser Extension", href: "/workspace" },
          { label: "Outlook Plug-in", href: "/workspace" },
          { label: "iPhone/iPad App", href: "/workspace" },
          { label: "Android App", href: "/workspace" },
          { label: "Zoom Virtual Backgrounds", href: "/workspace" },
        ],
      },
      {
        subheading: "Sales",
        links: [
          { label: "+1.888.799.9666", href: "#cta" },
          { label: "Contact Sales", href: "#cta" },
          { label: "Plans & Pricing", href: "#cta" },
          { label: "Request a Demo", href: "#cta" },
          { label: "Upcoming Webinars", href: "/workspace" },
          { label: "Zoom Experience Center", href: "#cta" },
          { label: "Zoom for Startups", href: "#cta" },
        ],
      },
    ],
  },
  {
    heading: "Support",
    sections: [
      {
        links: [
          { label: "Test Zoom", href: "/join" },
          { label: "Account", href: "/workspace" },
          { label: "Support Center", href: "#cta" },
          { label: "Learning Center", href: "#cta" },
          { label: "Zoom Community", href: "#cta" },
          { label: "Technical Content Library", href: "#reports" },
          { label: "Feedback", href: "#cta" },
          { label: "Contact Us", href: "#cta" },
          { label: "Accessibility", href: "#cta" },
          { label: "Developer Support", href: "#cta" },
          {
            label:
              "Privacy, Security, Legal Policies, and Modern Slavery Act Transparency Statement",
            href: "#cta",
          },
        ],
      },
    ],
  },
];
