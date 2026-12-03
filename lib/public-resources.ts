import type { ResourceType } from "./types";

/** Resource formats that are visible on the public Resource Center. */
export const PUBLIC_RESOURCE_TYPES = ["whitepaper", "press-release"] as const satisfies readonly ResourceType[];

export type PublicResourceType = (typeof PUBLIC_RESOURCE_TYPES)[number];

export const PUBLIC_RESOURCE_LANDING_COPY: Record<PublicResourceType, { title: string; description: string }> = {
  whitepaper: {
    title: "Whitepapers.",
    description: "In-depth reports, evidence and practical frameworks for better business decisions."
  },
  "press-release": {
    title: "Press Releases.",
    description: "Official SalesInfoPro announcements, company updates and newsroom releases."
  }
};

export function isPublicResourceType(value: unknown): value is PublicResourceType {
  return (PUBLIC_RESOURCE_TYPES as readonly unknown[]).includes(value);
}

/** Update the former default copy while preserving any genuinely custom blurb. */
export function publicResourcesBlurb(blurb: string) {
  return blurb.replace(
    "Whitepapers, ebooks, case studies and announcements",
    "Whitepapers, press releases, events and webinars"
  );
}
