import type { ResourceType } from "./types";

/** Resource formats that are visible on the public Resource Center. */
export const PUBLIC_RESOURCE_TYPES = ["whitepaper", "press-release"] as const satisfies readonly ResourceType[];

export function isPublicResourceType(value: ResourceType): value is (typeof PUBLIC_RESOURCE_TYPES)[number] {
  return (PUBLIC_RESOURCE_TYPES as readonly ResourceType[]).includes(value);
}

/** Update the former default copy while preserving any genuinely custom blurb. */
export function publicResourcesBlurb(blurb: string) {
  return blurb.replace(
    "Whitepapers, ebooks, case studies and announcements",
    "Whitepapers and announcements"
  );
}
