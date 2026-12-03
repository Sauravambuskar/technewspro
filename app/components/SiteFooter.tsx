import Link from "next/link";
import type { NavItem } from "@/lib/site";
import type { Ad, Settings } from "@/lib/types";
import AdSlot from "./AdSlot";
import BrandMark from "./BrandMark";
import { SocialIcon } from "./Icons";

export default function SiteFooter({
  nav,
  settings,
  pages = [],
  ad
}: {
  nav: NavItem[];
  settings: Settings;
  /** Custom pages that opted into the footer. */
  pages?: NavItem[];
  /** The live above-the-footer banner, when one is running. */
  ad?: Ad;
}) {
  const seen = new Set<string>();
  const uniqueLinks = (items: NavItem[]) => items.filter((item) => {
    const href = item.href.replace(/\/+$/, "") || "/";
    if (seen.has(href)) return false;
    seen.add(href);
    return true;
  });

  const linkGroups = [
    {
      title: "Categories",
      links: uniqueLinks(nav)
    },
    {
      title: "Explore",
      links: uniqueLinks([
        { label: "All categories", href: "/category" },
        { label: "Resource center", href: "/resources" },
        { label: "Newsletter", href: "/#newsletter" }
      ])
    },
    {
      title: "Company",
      links: uniqueLinks([
        { label: "About us", href: "/about" },
        { label: "Contact us", href: "/contact" },
        { label: "Promote with us", href: "/promote-with-us" },
        ...pages
      ])
    }
  ];

  return (
    <>
      <AdSlot ad={ad} />
      <footer className="site-footer" id="about">
        <Link className="brand footer-brand" href="/">
          <BrandMark />
        </Link>
        <p>{settings.footerTagline}</p>
        <nav className="footer-links" aria-label="Footer navigation">
          {linkGroups.map((group) => (
            <section className="footer-link-group" key={group.title}>
              <h2>{group.title}</h2>
              <div>
                {group.links.map((item) => (
                  <Link href={item.href} key={item.href}>{item.label}</Link>
                ))}
              </div>
            </section>
          ))}
        </nav>
        <div className="socials">
          {settings.socials.map((social) => (
            <a key={social.id} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
              <SocialIcon id={social.id} glyph={social.glyph} />
            </a>
          ))}
        </div>
        <small>{settings.footerCopyright}</small>
      </footer>
    </>
  );
}
