"use client";

import { useEffect, useState } from "react";
import type { Ad } from "@/lib/types";
import AdHtml from "./AdHtml";
import AdBeacon from "./AdBeacon";

/**
 * Renders whichever ad is live in a slot. An empty slot renders nothing at all —
 * no placeholder, no reserved space — so the page looks the same as before an ad
 * was sold.
 */
export default function AdSlot({ ad, className = "" }: { ad?: Ad; className?: string }) {
  const [imageState, setImageState] = useState<"loading" | "loaded" | "failed">("loading");

  useEffect(() => {
    setImageState("loading");
  }, [ad?.id, ad?.image]);

  if (!ad) return null;
  if (ad.type === "image" && imageState === "failed") return null;

  // Uploaded images are already first-party. Legacy remote creatives use a
  // neutral same-origin media URL so privacy filters do not remove the unit.
  const imageSource = ad.image.startsWith("/")
    ? ad.image
    : `/api/site-media?id=${encodeURIComponent(ad.id)}&mode=image`;

  const image = (
    <img
      src={imageSource}
      alt={ad.imageAlt}
      width={1200}
      height={300}
      onLoad={() => setImageState("loaded")}
      onError={() => setImageState("failed")}
    />
  );

  return (
    <aside className={`site-placement placement-${ad.placement} ${className}`.trim()} aria-label="Partner message">
      <p className="placement-note">Advertisement</p>

      {ad.type === "html" ? (
        <AdHtml html={ad.html} placement={ad.placement} />
      ) : ad.image ? (
        ad.href ? (
          // Clicks route through the API so they can be counted, then forwarded.
          <a
            href={`/api/site-media?id=${encodeURIComponent(ad.id)}&mode=visit`}
            target="_blank"
            rel="noopener sponsored"
          >
            {image}
          </a>
        ) : (
          image
        )
      ) : null}

      {(ad.type === "html" || imageState === "loaded") && <AdBeacon id={ad.id} />}
    </aside>
  );
}
