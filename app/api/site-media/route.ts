import { NextResponse } from "next/server";
import { getAdById, recordAdClick, recordAdImpression } from "@/lib/ads";
import { clientKey, rateLimit } from "@/lib/ratelimit";
import { isLegacyAdImageUrl } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const MAX_BYTES = 5 * 1024 * 1024;

function requestDetails(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const mode = url.searchParams.get("mode") || "";
  return { url, id, mode };
}

export async function GET(request: Request) {
  const { url, id, mode } = requestDetails(request);
  if (!/^[a-f0-9-]{36}$/i.test(id)) return new Response("Not found.", { status: 404 });

  if (mode === "visit") {
    const destination = await recordAdClick(id);
    const home = new URL("/", url).toString();
    return NextResponse.redirect(destination && /^https?:\/\//i.test(destination) ? destination : home, 302);
  }

  if (mode !== "image") return new Response("Not found.", { status: 404 });

  const placement = await getAdById(id);
  if (!placement || placement.type !== "image" || !placement.image) {
    return new Response("Image not found.", { status: 404 });
  }

  let source: URL;
  try {
    source = new URL(placement.image);
  } catch {
    return new Response("Unsupported image URL.", { status: 400 });
  }

  if (!isLegacyAdImageUrl(placement.image)) {
    return new Response("Unsupported image host.", { status: 400 });
  }

  const response = await fetch(source, {
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
    headers: {
      accept: "image/avif,image/webp,image/png,image/jpeg,image/gif",
      "user-agent": "SalesInfoPro/1.0 media-proxy"
    }
  }).catch(() => null);
  if (!response || !response.ok) return new Response("Image could not be loaded.", { status: 502 });

  const mimeType = (response.headers.get("content-type") || "").split(";", 1)[0].trim().toLowerCase();
  const declaredSize = Number(response.headers.get("content-length") || 0);
  if (!ALLOWED_TYPES.has(mimeType)) return new Response("Unsupported image response.", { status: 415 });
  if (declaredSize > MAX_BYTES) return new Response("Image is too large.", { status: 413 });

  const data = await response.arrayBuffer();
  if (!data.byteLength || data.byteLength > MAX_BYTES) return new Response("Image is too large.", { status: 413 });

  return new Response(data, {
    headers: {
      "content-type": mimeType,
      "cache-control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "content-security-policy": "default-src 'none'; sandbox",
      "x-content-type-options": "nosniff"
    }
  });
}

export async function POST(request: Request) {
  const { id, mode } = requestDetails(request);
  if (mode !== "view" || !/^[a-f0-9-]{36}$/i.test(id)) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  if (!rateLimit(clientKey(request, `placement:${id}`), { limit: 10, windowMs: 60_000 }).allowed) {
    return NextResponse.json({ ok: true, counted: false });
  }
  await recordAdImpression(id);
  return NextResponse.json({ ok: true, counted: true });
}
