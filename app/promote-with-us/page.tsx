import type { Metadata } from "next";
import Image from "next/image";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import PromoteWithUsForm from "../components/PromoteWithUsForm";
import JsonLd from "../components/JsonLd";
import { getSettings } from "@/lib/settings";
import { getSiteChrome } from "@/lib/site";
import { siteUrl } from "@/lib/seo";
import "./promote.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: `Promote with us | ${settings.siteName}`,
    description: `Put your brand in front of ${settings.siteName} readers with high-impact display and partnership opportunities.`,
    alternates: { canonical: siteUrl("/promote-with-us") }
  };
}

const opportunities = [
  {
    name: "Header banner",
    placement: "Across the site",
    copy: "A high-visibility billboard directly below the main navigation, designed for launches and broad awareness.",
    size: "Recommended creative: 970 × 90 or 728 × 90"
  },
  {
    name: "In-article spotlight",
    placement: "Inside the reading journey",
    copy: "Meet readers while they are engaged with an article, using a larger creative suited to a focused message.",
    size: "Recommended creative: 580 × 400 or 300 × 250"
  },
  {
    name: "Above-footer banner",
    placement: "At the next-action moment",
    copy: "Stay visible as readers finish a page and decide where to go next. Ideal for sustained, always-on campaigns.",
    size: "Recommended creative: 970 × 90 or 728 × 90"
  }
];

export default async function PromoteWithUsPage() {
  const { settings, nav, menu, footerPages, ads } = await getSiteChrome();

  return (
    <main className="promo-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: siteUrl("/promote-with-us"),
          name: `Promote with ${settings.siteName}`,
          description: `Advertising and brand partnership opportunities with ${settings.siteName}.`
        }}
      />

      <div className="topline" />
      <SiteHeader menu={menu} siteName={settings.siteName} ad={ads.header} />

      <section className="promo-hero">
        <div className="promo-hero-copy">
          <p>Promote with SalesInfoPro</p>
          <h1>Your brand, in front of business decisions.</h1>
          <span>
            Reach readers exploring sales, technology, finance, marketing and growth with placements built into the
            SalesInfoPro reading experience.
          </span>
          <a href="#promotion-enquiry">Plan a campaign</a>
        </div>

        <div className="promo-stage" aria-label="Illustration of SalesInfoPro advertising placements">
          <div className="promo-stage-browser">
            <div className="promo-stage-bar"><i /><i /><i /><b>salesinfopro.com</b></div>
            <div className="promo-stage-nav">SalesInfo<span>Pro</span></div>
            <div className="promo-stage-ad">CAMPAIGN PREVIEW <small>IN-ARTICLE PLACEMENT</small></div>
            <div className="promo-stage-campaign">
              <Image
                src="/nike-pegasus-campaign.png"
                alt="Nike Pegasus running campaign showing a relay team running through a mountain landscape"
                fill
                priority
                sizes="(max-width: 620px) calc(100vw - 72px), (max-width: 1000px) 560px, 40vw"
              />
            </div>
            <div className="promo-stage-credit"><b>NIKE RUNNING</b><span>Real campaign creative · sample placement</span></div>
          </div>
          <div className="promo-stage-note">High-attention placements.<br />Clear campaign reporting.</div>
        </div>
      </section>

      <section className="promo-opportunities" aria-labelledby="promo-options-title">
        <div className="promo-section-head">
          <h2 id="promo-options-title">Ways to promote with us</h2>
          <p>Choose one placement or combine them into a campaign. We can also discuss tailored content and research partnerships.</p>
        </div>

        <div className="promo-opportunity-grid">
          {opportunities.map((opportunity) => (
            <article key={opportunity.name}>
              <p>{opportunity.placement}</p>
              <h3>{opportunity.name}</h3>
              <span>{opportunity.copy}</span>
              <small>{opportunity.size}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="promo-fit">
        <div>
          <p>Built for relevance</p>
          <h2>Show up around the subjects your buyers already care about.</h2>
        </div>
        <div className="promo-fit-copy">
          <p>
            SalesInfoPro covers the ideas, tools and decisions shaping modern business. Your campaign can run across
            the site or sit closer to the editorial context that best matches your audience.
          </p>
          <ul>
            <li>Campaign dates and placement scheduling</li>
            <li>Hosted image creatives or trusted ad-network tags</li>
            <li>Impression and click reporting for every creative</li>
          </ul>
        </div>
      </section>

      <section className="promo-enquiry" id="promotion-enquiry">
        <div className="promo-enquiry-intro">
          <p>Start a conversation</p>
          <h2>Tell us what you want your campaign to achieve.</h2>
          <span>
            Share the objective, audience and timing. The SalesInfoPro team will respond with the most suitable placement options.
          </span>
        </div>
        <PromoteWithUsForm />
      </section>

      <SiteFooter nav={nav} settings={settings} pages={footerPages} ad={ads.footer} />
    </main>
  );
}
