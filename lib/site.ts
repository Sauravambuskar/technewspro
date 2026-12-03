import { activeAds } from "./ads";
import { listPages } from "./pages";
import { navSections } from "./sections";
import { getSettings } from "./settings";

export type NavItem = { label: string; href: string };

/** A top-level nav entry; `links` fills its dropdown when non-empty. */
export type NavEntry = NavItem & {
  id: string;
  links: NavItem[];
};

function uniqueByHref<T extends NavItem>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const href = item.href.replace(/\/+$/, "") || "/";
    if (seen.has(href)) return false;
    seen.add(href);
    return true;
  });
}

/** Everything the header and footer need, resolved once per request. */
export async function getSiteChrome() {
  const [settings, sections, pages, ads] = await Promise.all([
    getSettings(),
    navSections(),
    listPages("published"),
    activeAds()
  ]);

  // Dropdowns list the section's sub-categories that actually have published
  // content — an empty sub-category is a thin page and doesn't earn a nav slot.
  // Sections with no qualifying sub-category fall back to recent headlines so
  // the menu is never empty.
  const categories: NavEntry[] = sections.map((section) => ({
    id: section.id,
    label: section.label,
    href: `/category/${section.id}`,
    links: []
  }));

  // Keep the public Resources menu focused on the requested research format.
  // Ebooks and case studies remain available in the CMS, so this navigation
  // change does not delete any existing content.
  const resourceLinks: NavItem[] = [
    { label: "Whitepapers", href: "/resources/whitepaper" },
    { label: "Press Releases", href: "/resources/press-release" },
    { label: "Events & Webinars", href: "/resources/events" }
  ];

  // Custom pages opt in to the header and the footer independently.
  const navPages: NavEntry[] = pages
    .filter((page) => page.showInNav)
    .map((page) => ({ id: `page-${page.id}`, label: page.title, href: `/${page.slug}`, links: [] }));

  const footerPages: NavItem[] = uniqueByHref(pages
    .filter((page) => page.showInFooter)
    .map((page) => ({ label: page.title, href: `/${page.slug}` })));

  const menu: NavEntry[] = uniqueByHref([
    ...categories,
    { id: "resources", label: "Resources", href: "/resources", links: resourceLinks },
    { id: "about", label: "About Us", href: "/about", links: [] },
    { id: "contact", label: "Contact Us", href: "/contact", links: [] },
    { id: "promote-with-us", label: "Promote With Us", href: "/promote-with-us", links: [] },
    ...navPages
  ]);

  // Footer columns
  const nav: NavItem[] = categories.map(({ label, href }) => ({ label, href }));

  return { settings, nav, menu, resourceLinks, footerPages, ads };
}
