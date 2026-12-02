  // Shared types. Safe to import from client components — no node APIs in here.

export type ArticleStatus = "draft" | "published";

export const TWITTER_CARDS = ["summary_large_image", "summary"] as const;
export type TwitterCard = (typeof TWITTER_CARDS)[number];

/** Extra meta-robots directives, beyond plain index/follow. */
export const ROBOTS_DIRECTIVES = ["noimageindex", "noarchive", "nosnippet"] as const;
export type RobotsDirective = (typeof ROBOTS_DIRECTIVES)[number];

/**
 * Per-item search and social overrides. Every text field is optional — an empty
 * string means "fall back to the item's own title / dek / hero image", which is
 * what the public pages do when they build their metadata.
 */
export type Seo = {
  /** Used only by the editor's on-page checks; never rendered on the site. */
  focusKeyword: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  index: boolean;
  follow: boolean;
  advanced: RobotsDirective[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: TwitterCard;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
};

export function emptySeo(): Seo {
  return {
    focusKeyword: "",
    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    index: true,
    follow: true,
    advanced: [],
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    twitterCard: "summary_large_image",
    twitterTitle: "",
    twitterDescription: "",
    twitterImage: ""
  };
}

/** Rows written before the SEO box existed have no object; fill in the defaults. */
export function normaliseSeo(value: unknown): Seo {
  const base = emptySeo();
  if (!value || typeof value !== "object") return base;
  const input = value as Record<string, unknown>;

  const text = (key: keyof Seo) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  const flag = (key: keyof Seo, fallback: boolean) =>
    typeof input[key] === "boolean" ? (input[key] as boolean) : fallback;

  return {
    ...base,
    focusKeyword: text("focusKeyword"),
    metaTitle: text("metaTitle"),
    metaDescription: text("metaDescription"),
    canonicalUrl: text("canonicalUrl"),
    index: flag("index", true),
    follow: flag("follow", true),
    advanced: Array.isArray(input.advanced)
      ? (input.advanced.filter((d) => (ROBOTS_DIRECTIVES as readonly unknown[]).includes(d)) as RobotsDirective[])
      : [],
    ogTitle: text("ogTitle"),
    ogDescription: text("ogDescription"),
    ogImage: text("ogImage"),
    twitterCard: (TWITTER_CARDS as readonly unknown[]).includes(input.twitterCard)
      ? (input.twitterCard as TwitterCard)
      : base.twitterCard,
    twitterTitle: text("twitterTitle"),
    twitterDescription: text("twitterDescription"),
    twitterImage: text("twitterImage")
  };
}

export type Article = {
  id: string;
  slug: string;
  section: string;
  /** Optional sub-category id within the section; "" when unclassified. */
  subcategory: string;
  tag: string;
  /** Narrower topic tags for internal linking/SEO. Not a replacement for section/subcategory. */
  tags: string[];
  title: string;
  dek: string;
  image: string;
  /** Describes the image for screen readers and search engines. */
  imageAlt: string;
  minutes: number;
  date: string;
  body: string[];
  status: ArticleStatus;
  featured: boolean;
  author: string;
  seo: Seo;
  views: number;
  createdAt: string;
  updatedAt: string;
};

export type Subcategory = {
  id: string;
  label: string;
  order: number;
  /** Short intro shown on the sub-category page so it isn't a bare archive. */
  intro: string;
};

export type Section = {
  id: string;
  label: string;
  subcategories: Subcategory[];
  eyebrow: string;
  heading: string;
  cta: string;
  /** Short intro shown on the category page so it isn't a bare archive. */
  intro: string;
  order: number;
  showInNav: boolean;
  showOnHome: boolean;
};

export type TickerItem = {
  id: string;
  text: string;
  order: number;
  enabled: boolean;
};

export type Subscriber = {
  id: string;
  email: string;
  status: "subscribed" | "unsubscribed";
  source: string;
  createdAt: string;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export const RESOURCE_TYPES = ["whitepaper", "ebook", "case-study", "press-release"] as const;

export type ResourceType = (typeof RESOURCE_TYPES)[number];

export const RESOURCE_TYPE_LABELS: Record<ResourceType, { singular: string; plural: string }> = {
  whitepaper: { singular: "Whitepaper", plural: "Whitepapers" },
  ebook: { singular: "Ebook", plural: "Ebooks" },
  "case-study": { singular: "Case Study", plural: "Case Studies" },
  "press-release": { singular: "Press Release", plural: "Press Releases" }
};

export function isResourceType(value: unknown): value is ResourceType {
  return typeof value === "string" && (RESOURCE_TYPES as readonly string[]).includes(value);
}

export type Resource = {
  id: string;
  slug: string;
  type: ResourceType;
  category: string;
  title: string;
  summary: string;
  image: string;
  /** Describes the image for screen readers and search engines. */
  imageAlt: string;
  body: string[];
  highlights: string[];
  pages: number;
  fileUrl: string;
  /** Gated resources require the lead form before the download is revealed. */
  gated: boolean;
  /** Optional reusable forms selected in the resource editor. */
  primaryFormId: string;
  secondaryFormId: string;
  status: ArticleStatus;
  featured: boolean;
  author: string;
  date: string;
  seo: Seo;
  views: number;
  downloads: number;
  createdAt: string;
  updatedAt: string;
};

/**
 * How much of the site's chrome a page keeps, in the spirit of Elementor's
 * page templates: the default reading column, an edge-to-edge landing page, or
 * a blank canvas with no header or footer at all.
 */
export const PAGE_LAYOUTS = ["default", "full-width", "canvas"] as const;
export type PageLayout = (typeof PAGE_LAYOUTS)[number];

export const PAGE_LAYOUT_LABELS: Record<PageLayout, { label: string; hint: string }> = {
  default: {
    label: "Default",
    hint: "Header, footer, breadcrumb and a centred reading column. Right for policies and long text."
  },
  "full-width": {
    label: "Full width",
    hint: "Header and footer stay, but the content runs edge to edge. Right for a landing page."
  },
  canvas: {
    label: "Canvas",
    hint: "No header, no footer, no breadcrumb — a blank page. Right for a campaign or standalone offer."
  }
};

export function isPageLayout(value: unknown): value is PageLayout {
  return typeof value === "string" && (PAGE_LAYOUTS as readonly string[]).includes(value);
}

export const PAGE_BLOCK_TYPES = ["hero", "heading", "text", "image", "points", "cta", "form", "spacer"] as const;
export type PageBlockType = (typeof PAGE_BLOCK_TYPES)[number];
export type PageBlockAlign = "left" | "center" | "right";
export type PageSectionWidth = "contained" | "wide" | "full";
export type PageSectionPadding = "none" | "small" | "medium" | "large";
export type PageColumn = 0 | 1 | 2 | 3;
export type PageColumns = 1 | 2 | 3 | 4;
export type PageColumnLayout = "equal" | "sidebar-left" | "sidebar-right" | "feature-left" | "feature-right";
export type PageFontFamily = "inherit" | "sans" | "display" | "serif" | "mono";

/** A safe, structured content block. No arbitrary HTML is stored or rendered. */
export type PageBlock = {
  id: string;
  type: PageBlockType;
  column: PageColumn;
  eyebrow: string;
  heading: string;
  text: string;
  level: "h2" | "h3";
  align: PageBlockAlign;
  image: string;
  imageAlt: string;
  caption: string;
  items: string[];
  buttonLabel: string;
  buttonHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  formId: string;
  theme: "light" | "dark" | "accent";
  height: number;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  fontFamily: PageFontFamily;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  padding: number;
  marginTop: number;
  marginBottom: number;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  maxWidth: number;
  shadow: boolean;
};

export type PageBuilderSection = {
  id: string;
  name: string;
  columns: PageColumns;
  columnLayout: PageColumnLayout;
  columnGap: number;
  width: PageSectionWidth;
  padding: PageSectionPadding;
  paddingTop: number;
  paddingBottom: number;
  paddingInline: number;
  background: string;
  textColor: string;
  blocks: PageBlock[];
};

export type PageBuilder = {
  version: 1;
  sections: PageBuilderSection[];
};

/**
 * A standalone page — privacy policy, terms, advertise-with-us and so on.
 * Lives at the site root (/privacy-policy), so its slug must not collide with a
 * built-in route; see RESERVED_SLUGS.
 */
export type Page = {
  id: string;
  slug: string;
  title: string;
  /** Shown under the heading, and the fallback meta description. */
  summary: string;
  body: string[];
  status: ArticleStatus;
  layout: PageLayout;
  /** Visual section/block content. Empty sections preserve the legacy body renderer. */
  builder: PageBuilder;
  headerVisible: boolean;
  footerVisible: boolean;
  breadcrumbVisible: boolean;
  /** Lets the body supply its own opening heading instead. */
  hideTitle: boolean;
  /** Id of a form to render under the body; "" for none. */
  formId: string;
  showInNav: boolean;
  showInFooter: boolean;
  order: number;
  seo: Seo;
  author: string;
  views: number;
  createdAt: string;
  updatedAt: string;
};

/** Paths the app already owns, which a custom page may not take over. */
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "about",
  "contact",
  "articles",
  "category",
  "insights",
  "resources",
  "sitemap.xml",
  "robots.txt",
  "favicon.ico"
];

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.includes(slug.trim().toLowerCase());
}

/* --------------------------------------------------------------------- ads */

export const AD_PLACEMENTS = ["header", "article", "footer"] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];

/** Existing remote creatives that still need a first-party compatibility path. */
export const LEGACY_AD_IMAGE_HOSTS = ["r.testifier.nl"] as const;

export function isFirstPartyAdImageUrl(value: string) {
  return /^\/api\/uploads\/[a-f0-9-]{36}$/i.test(value.trim());
}

export function isLegacyAdImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && (LEGACY_AD_IMAGE_HOSTS as readonly string[]).includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Calendar date used by campaign scheduling, fixed to the site's timezone. */
export function currentSiteDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

export const AD_PLACEMENT_LABELS: Record<
  AdPlacement,
  { label: string; hint: string; sizes: string; ratio: number }
> = {
  header: {
    label: "Header banner",
    hint: "A strip directly under the navigation, on every page — your most valuable inventory.",
    sizes: "970×90 (billboard) or 728×90 (leaderboard). On phones it scales down, so keep any text large.",
    ratio: 970 / 90
  },
  article: {
    label: "In-article",
    hint: "Between the story and its tags. Readers are already reading, so this earns the most attention per view.",
    sizes: "580×400 or 300×250 (medium rectangle). Anything roughly square works.",
    ratio: 580 / 400
  },
  footer: {
    label: "Above the footer",
    hint: "The last thing before the footer, on every page. Good for house ads, partners and swaps.",
    sizes: "970×90 or 728×90, same as the header.",
    ratio: 970 / 90
  }
};

/** Why an ad is not on the site right now — "" when it is showing. */
export function adBlockedReason(ad: Ad, today = currentSiteDate()): string {
  if (ad.type === "image" && !ad.image) return "No banner image yet.";
  if (ad.type === "html" && !ad.html) return "No ad code yet.";
  if (!ad.enabled) return "Switched off.";
  const issue = adPublishIssues(ad)[0];
  if (issue) return issue;
  if (ad.startsAt && today < ad.startsAt) return `Scheduled — starts ${ad.startsAt}.`;
  if (ad.endsAt && today > ad.endsAt) return `Finished — ended ${ad.endsAt}.`;
  return "";
}

/** An image creative we host, or a snippet from an ad network. */
export const AD_TYPES = ["image", "html"] as const;
export type AdType = (typeof AD_TYPES)[number];

export type Ad = {
  id: string;
  /** Internal name — readers never see it. */
  name: string;
  placement: AdPlacement;
  type: AdType;

  // type: "image"
  image: string;
  imageAlt: string;
  /** Where a click goes. Public clicks use a neutral first-party redirect. */
  href: string;

  // type: "html" — an AdSense/GAM snippet, or any markup
  html: string;

  enabled: boolean;
  /** YYYY-MM-DD, or "" for no bound. */
  startsAt: string;
  endsAt: string;

  impressions: number;
  clicks: number;
  createdAt: string;
  updatedAt: string;
};

export function isAdPlacement(value: unknown): value is AdPlacement {
  return typeof value === "string" && (AD_PLACEMENTS as readonly string[]).includes(value);
}

export function isAdType(value: unknown): value is AdType {
  return typeof value === "string" && (AD_TYPES as readonly string[]).includes(value);
}

/** True when today falls inside the ad's optional start/end window. */
export function adIsLive(ad: Ad, today = currentSiteDate()) {
  if (!ad.enabled) return false;
  // An ad with nothing to show must not claim the slot — it would beat a
  // perfectly good ad behind it and then render an empty box.
  if (adPublishIssues(ad).length > 0) return false;
  if (ad.startsAt && today < ad.startsAt) return false;
  if (ad.endsAt && today > ad.endsAt) return false;
  return true;
}

/** Problems that must be fixed before an ad can safely go on air. */
export function adPublishIssues(ad: Pick<Ad, "name" | "type" | "image" | "imageAlt" | "href" | "html" | "startsAt" | "endsAt">) {
  const issues: string[] = [];
  const webUrl = /^https?:\/\/[^\s]+$/i;

  if (!ad.name.trim()) issues.push("Add an internal campaign name.");

  if (ad.type === "image") {
    if (!ad.image.trim()) issues.push("Add a banner image.");
    else if (!isFirstPartyAdImageUrl(ad.image) && !isLegacyAdImageUrl(ad.image)) {
      issues.push("Upload the banner image. Direct image links are not supported by privacy browsers.");
    }
    if (!ad.imageAlt.trim()) issues.push("Add alt text for the banner.");
  } else if (!ad.html.trim()) {
    issues.push("Paste the ad network code.");
  }

  if (ad.href.trim() && !webUrl.test(ad.href)) {
    issues.push("The click destination must start with http:// or https://.");
  }
  if (ad.startsAt && ad.endsAt && ad.startsAt > ad.endsAt) {
    issues.push("The end date must be on or after the start date.");
  }

  return issues;
}

/* ------------------------------------------------------------------- forms */

export const FIELD_TYPES = [
  "text",
  "email",
  "tel",
  "location",
  "number",
  "date",
  "textarea",
  "select",
  "radio",
  "checkbox"
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: "Single line text",
  email: "Email address",
  tel: "Phone number",
  location: "Location / geolocation",
  number: "Number",
  date: "Date",
  textarea: "Paragraph text",
  select: "Dropdown",
  radio: "Choose one",
  checkbox: "Tick box"
};

/** Types whose answers come from a fixed list the author writes. */
export const CHOICE_TYPES: FieldType[] = ["select", "radio"];

export type FormField = {
  id: string;
  type: FieldType;
  label: string;
  /** Key the answer is stored under. Derived from the label, editable. */
  name: string;
  placeholder: string;
  help: string;
  required: boolean;
  /** Only used by select and radio. */
  options: string[];
  width: "full" | "half";
};

export type FormDefinition = {
  id: string;
  name: string;
  /** Internal campaign attribution shown with every response. */
  campaignName: string;
  /** Identifies the landing-page or creative variation (for example A or B). */
  campaignVariant: string;
  /** Up to two campaign owners who receive this form's notifications. */
  notificationEmails: string[];
  /** Shown above the fields on the public page. */
  description: string;
  fields: FormField[];
  submitLabel: string;
  successMessage: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
};

export type FormSubmission = {
  id: string;
  formId: string;
  /** Answers keyed by field name, as submitted. */
  values: Record<string, string>;
  campaignName: string;
  campaignVariant: string;
  landingPage: string;
  createdAt: string;
};

export function isFieldType(value: unknown): value is FieldType {
  return typeof value === "string" && (FIELD_TYPES as readonly string[]).includes(value);
}

/** A stable, storable key for a field, derived from its label. */
export function fieldName(label: string, fallback: string) {
  const key = label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  return key || fallback;
}

export type Lead = {
  id: string;
  name: string;
  email: string;
  company: string;
  jobTitle: string;
  phone: string;
  interest: string;
  intent: "download" | "syndication" | "partnership" | "advertising" | "general";
  resourceId: string | null;
  resourceTitle: string;
  message: string;
  createdAt: string;
};

export type SocialLink = { id: string; label: string; href: string; glyph: string };

export type ValueProp = { id: string; title: string; body: string };

export type Settings = {
  siteName: string;
  metaTitle: string;
  metaDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroTitleAccent: string;
  heroDescription: string;
  heroCta: string;
  heroCtaHref: string;
  heroCtaSecondary: string;
  heroCtaSecondaryHref: string;
  heroFootnote: string;
  featuredSlug: string;
  newsletterEyebrow: string;
  newsletterTitle: string;
  newsletterBlurb: string;
  footerTagline: string;
  footerCopyright: string;
  socials: SocialLink[];
  tickerEnabled: boolean;

  // Resource centre
  resourcesEyebrow: string;
  resourcesTitle: string;
  resourcesBlurb: string;

  // "Why Sales Info Pro"
  whyEyebrow: string;
  whyTitle: string;
  whyBlurb: string;
  whyPoints: ValueProp[];

  // About Us
  aboutOverview: string;
  aboutMission: string;
  aboutVision: string;
  aboutEditorialFocus: string;
  aboutIndustries: string[];

  // Contact / lead generation
  contactEyebrow: string;
  contactTitle: string;
  contactBlurb: string;
  contactEmail: string;

  // Where notification email goes, and which events send it. Nothing is sent
  // until RESEND_API_KEY is configured; see lib/email.ts.
  notifyEmail: string;
  notifyOnMessage: boolean;
  notifyOnLead: boolean;
  notifyOnSubscriber: boolean;
  notifyOnFormSubmission: boolean;
  contactPhone: string;
  contactAddress: string;
};

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor";
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
};

export type PublicUser = Omit<AdminUser, "passwordHash">;

export function topicSlug(topic: string) {
  return topic.toLowerCase().replaceAll(" ", "-").replace("&", "and");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function formatDate(date: string) {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function readingMinutes(body: string[]) {
  const words = body.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
