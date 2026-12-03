import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import ArticleCard from "../../components/ArticleCard";
import NewsletterForm from "../../components/NewsletterForm";
import { listArticles } from "@/lib/articles";
import { isEventArticle } from "@/lib/events";
import { getSettings } from "@/lib/settings";
import { getSiteChrome } from "@/lib/site";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: `Events & Webinars | ${settings.siteName}`,
    description: `Upcoming events, webinars and expert conversations from ${settings.siteName}.`,
    alternates: { canonical: siteUrl("/resources/events") }
  };
}

export default async function EventsPage() {
  const [{ settings, nav, menu, footerPages, ads }, articles] = await Promise.all([
    getSiteChrome(),
    listArticles({ status: "published" })
  ]);
  const events = articles.filter(isEventArticle);

  return (
    <main>
      <div className="topline" />
      <SiteHeader menu={menu} siteName={settings.siteName} ad={ads.header} />

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span>/</span> <Link href="/resources">Resources</Link> <span>/</span>{" "}
        <b>Events &amp; Webinars</b>
      </nav>

      <section className="page-hero">
        <p className="eyebrow">RESOURCE CENTER</p>
        <h1>Events &amp; Webinars.</h1>
        <p className="page-hero-lede">
          Join upcoming briefings, expert conversations and practical sessions from the SalesInfoPro newsroom.
        </p>
        <div className="chip-row">
          <Link className="chip" href="/resources/whitepaper">Whitepapers</Link>
          <Link className="chip" href="/resources/press-release">Press Releases</Link>
          <Link className="chip chip-active" href="/resources/events">Events &amp; Webinars</Link>
        </div>
      </section>

      <section className="reviews" aria-labelledby="event-list-title">
        <div className="section-heading">
          <p>PROGRAMME</p>
          <h2 id="event-list-title">What&rsquo;s next.</h2>
        </div>
        {events.length > 0 ? (
          <div className="review-grid">
            {events.map((article) => <ArticleCard article={article} showDate key={article.id} />)}
          </div>
        ) : (
          <div className="resource-event-empty">
            <div>
              <h2>New sessions are being prepared.</h2>
              <p>Subscribe to get the next event announcement as soon as registration opens.</p>
            </div>
            <NewsletterForm blurb="Event invitations and essential research, sent without clutter." />
          </div>
        )}
      </section>

      <SiteFooter nav={nav} settings={settings} pages={footerPages} ad={ads.footer} />
    </main>
  );
}
