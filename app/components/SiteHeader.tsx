"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { NavEntry } from "@/lib/site";
import type { Ad } from "@/lib/types";
import BrandMark from "./BrandMark";
import AdSlot from "./AdSlot";
import ThemeToggle from "./ThemeToggle";

type SearchHit = { href: string; title: string; tag: string };

export default function SiteHeader({
  menu,
  siteName,
  ad,
  showNotification = false,
  showThemeToggle = true
}: {
  menu: NavEntry[];
  siteName: string;
  /** The live header banner, when one is running. */
  ad?: Ad;
  /** The public header no longer advertises the notification demo. */
  showNotification?: boolean;
  /** Offer the same dark/light reading palette across public pages. */
  showThemeToggle?: boolean;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function closeAll() {
    setSearchOpen(false);
    setDrawerOpen(false);
    setOpenMenu(null);
  }

  function supportsHover() {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeAll();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        const payload = await response.json();
        setResults(payload.ok ? payload.data : []);
      } catch {
        // Aborted by the next keystroke, or the request failed — keep the last results.
      } finally {
        setSearching(false);
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  const brand = <BrandMark />;

  return (
    <>
    <header className={`site-header${showThemeToggle ? " has-theme-toggle" : ""}`}>
      <a className="skip-link" href="#after-site-header">Skip to content</a>
      <div className="header-top">
        <button
          className="menu-toggle"
          aria-label={drawerOpen ? "Close menu" : "Open menu"}
          aria-expanded={drawerOpen}
          onClick={() => {
            setDrawerOpen((open) => !open);
            setSearchOpen(false);
            setOpenMenu(null);
          }}
        >
          <span /><span /><span />
        </button>

        <Link className="brand" href="/" aria-label={`${siteName} home`} onClick={closeAll}>
          {brand}
        </Link>

        <div className="header-actions">
          {showThemeToggle && <ThemeToggle />}
          {showNotification && (
            <Link
              href="/notifications"
              className="notification-link"
              aria-label="Open notification styles demo"
              title="Notifications demo"
              onClick={closeAll}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
                <path d="M10 21h4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
              <span className="notification-link-dot" />
            </Link>
          )}
          <button
            className="search"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((open) => !open);
              setDrawerOpen(false);
              setOpenMenu(null);
            }}
          >
            {searchOpen ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" strokeWidth="2.1" /><path d="M15.8 15.8L21 21" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" /></svg>
            )}
          </button>
          <Link href="/#newsletter" className="subscribe" onClick={closeAll}>Subscribe</Link>
        </div>
      </div>

      <nav className="main-nav" aria-label="Sections">
        <ul>
          {menu.map((section) => (
            <li
              className={`nav-item${openMenu === section.id ? " nav-open" : ""}`}
              key={section.id}
              onMouseEnter={() => {
                if (section.links.length > 0 && supportsHover()) setOpenMenu(section.id);
              }}
              onMouseLeave={() => {
                if (section.links.length > 0 && supportsHover()) setOpenMenu(null);
              }}
            >
              {section.links.length > 0 ? (
                <>
                  <button
                    type="button"
                    aria-expanded={openMenu === section.id}
                    aria-controls={`nav-dropdown-${section.id}`}
                    onClick={() => setOpenMenu((current) => current === section.id ? null : section.id)}
                  >
                    {section.label} <span className="nav-caret" aria-hidden="true" />
                  </button>
                  {openMenu === section.id && (
                    <div className="nav-dropdown" id={`nav-dropdown-${section.id}`}>
                      {section.links.map((link) => (
                        <Link href={link.href} key={link.href} onClick={closeAll}>{link.label}</Link>
                      ))}
                      <Link className="nav-dropdown-all" href={section.href} onClick={closeAll}>
                        All resources <span>&rarr;</span>
                      </Link>
                    </div>
                  )}
                </>
              ) : (
                <Link href={section.href} onClick={closeAll}>{section.label}</Link>
              )}
            </li>
          ))}

        </ul>
      </nav>

      {drawerOpen && (
        <div className="nav-drawer">
          <div className="drawer-grid">
            {menu.map((section) => (
              <div className="drawer-col" key={section.id}>
                <h4>
                  <Link href={section.href} onClick={closeAll}>{section.label}</Link>
                </h4>
                {section.links.length > 0 ? (
                  section.links.map((link) => (
                    <Link href={link.href} key={link.href} onClick={closeAll}>
                      {link.label}
                    </Link>
                  ))
                ) : (
                  <p className="drawer-empty">Visit the section →</p>
                )}
              </div>
            ))}
          </div>

          <div className="drawer-links">
            <Link href="/category" onClick={closeAll}>All categories</Link>
            <Link href="/resources" onClick={closeAll}>Resource center</Link>
            <Link href="/about" onClick={closeAll}>About us</Link>
            <Link href="/contact" onClick={closeAll}>Contact us</Link>
            <Link href="/promote-with-us" onClick={closeAll}>Promote with us</Link>
            <Link href="/#newsletter" onClick={closeAll}>Subscribe</Link>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="search-panel" role="search">
          <div className="search-panel-inner">
            <input
              ref={inputRef}
              type="text"
              name="site-search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search insights, research and resources…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                // Enter takes you to the full results page, not just the dropdown.
                if (e.key !== "Enter") return;
                const term = query.trim();
                if (!term) return;
                closeAll();
                router.push(`/search?q=${encodeURIComponent(term)}`);
              }}
              aria-label="Search the site"
            />
            {query.trim() && (
              <div className="search-results" aria-live="polite">
                {results.length > 0 ? (
                  results.map((hit) => (
                    <Link href={hit.href} key={hit.href} onClick={closeAll}>
                      <span>{hit.tag}</span>
                      {hit.title}
                    </Link>
                  ))
                ) : (
                  <p className="search-empty">
                    {searching ? "Searching…" : `Nothing matches “${query}”.`}
                  </p>
                )}
                {/* The dropdown is capped at a handful of hits; this is the way to the rest. */}
                <Link
                  className="search-see-all"
                  href={`/search?q=${encodeURIComponent(query.trim())}`}
                  onClick={closeAll}
                >
                  See all results for “{query.trim()}” &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
    <AdSlot ad={ad} />
    <span className="skip-target" id="after-site-header" tabIndex={-1} />
    </>
  );
}
