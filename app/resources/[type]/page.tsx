import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import ResourceBrowser from "../../components/ResourceBrowser";
import { listResources } from "@/lib/resources";
import { listSections } from "@/lib/sections";
import { getSettings } from "@/lib/settings";
import { getSiteChrome } from "@/lib/site";
import { RESOURCE_TYPE_LABELS } from "@/lib/types";
import { isPublicResourceType, PUBLIC_RESOURCE_LANDING_COPY, PUBLIC_RESOURCE_TYPES } from "@/lib/public-resources";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (!isPublicResourceType(params.type)) return {};
  const settings = await getSettings();
  const label = RESOURCE_TYPE_LABELS[params.type].plural;
  const copy = PUBLIC_RESOURCE_LANDING_COPY[params.type];
  return {
    title: `${label} | ${settings.siteName}`,
    description: copy.description,
    alternates: { canonical: siteUrl(`/resources/${params.type}`) }
  };
}

export default async function ResourceTypePage(props: { params: Promise<{ type: string }> }) {
  const params = await props.params;
  if (!isPublicResourceType(params.type)) notFound();
  const type = params.type;

  const [{ settings, nav, menu, footerPages, ads }, sections, resources] = await Promise.all([
    getSiteChrome(),
    listSections(),
    listResources({ type, status: "published" })
  ]);

  const label = RESOURCE_TYPE_LABELS[type];
  const copy = PUBLIC_RESOURCE_LANDING_COPY[type];

  return (
    <main>
      <div className="topline" />
      <SiteHeader menu={menu} siteName={settings.siteName} ad={ads.header} />

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span>/</span> <Link href="/resources">Resources</Link> <span>/</span>{" "}
        <b>{label.plural}</b>
      </nav>

      <section className="page-hero">
        <p className="eyebrow">RESOURCE CENTER</p>
        <h1>{copy.title}</h1>
        <p className="page-hero-lede">{copy.description}</p>
        <div className="chip-row">
          {PUBLIC_RESOURCE_TYPES.map((other) => (
            <Link
              className={`chip${other === type ? " chip-active" : ""}`}
              href={`/resources/${other}`}
              key={other}
            >
              {RESOURCE_TYPE_LABELS[other].plural}
            </Link>
          ))}
          <Link className="chip" href="/resources/events">Events &amp; Webinars</Link>
        </div>
      </section>

      <section className="resource-listing">
        <ResourceBrowser resources={resources} sections={sections} lockedType={type} />
      </section>

      <SiteFooter nav={nav} settings={settings} pages={footerPages} ad={ads.footer} />
    </main>
  );
}
