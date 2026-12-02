import { fail, handler, HttpError, ok, readJson, requireUser } from "@/lib/api";
import { deleteAd, getAdById, updateAd } from "@/lib/ads";
import { adPublishIssues, isAdPlacement, isAdType } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (_request: Request, ctx: Ctx) => {
  const params = await ctx.params;
  await requireUser();
  const ad = await getAdById(params.id);
  if (!ad) return fail("Ad not found.", 404);
  return ok(ad);
});

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const params = await ctx.params;
  await requireUser();
  const payload = await readJson<Record<string, unknown>>(request);

  const current = await getAdById(params.id);
  if (!current) return fail("Ad not found.", 404);

  const input = {
    name: typeof payload.name === "string" ? payload.name : undefined,
    placement: isAdPlacement(payload.placement) ? payload.placement : undefined,
    type: isAdType(payload.type) ? payload.type : undefined,
    image: typeof payload.image === "string" ? payload.image : undefined,
    imageAlt: typeof payload.imageAlt === "string" ? payload.imageAlt : undefined,
    href: typeof payload.href === "string" ? payload.href : undefined,
    html: typeof payload.html === "string" ? payload.html : undefined,
    enabled: typeof payload.enabled === "boolean" ? payload.enabled : undefined,
    startsAt: typeof payload.startsAt === "string" ? payload.startsAt : undefined,
    endsAt: typeof payload.endsAt === "string" ? payload.endsAt : undefined
  };

  const next = {
    ...current,
    name: input.name ?? current.name,
    placement: input.placement ?? current.placement,
    type: input.type ?? current.type,
    image: input.image ?? current.image,
    imageAlt: input.imageAlt ?? current.imageAlt,
    href: input.href ?? current.href,
    html: input.html ?? current.html,
    enabled: input.enabled ?? current.enabled,
    startsAt: input.startsAt ?? current.startsAt,
    endsAt: input.endsAt ?? current.endsAt
  };
  if (next.enabled) {
    const issues = adPublishIssues(next);
    if (issues.length) throw new HttpError(issues[0]);
  }

  const ad = await updateAd(params.id, input);

  if (!ad) return fail("Ad not found.", 404);
  return ok(ad);
});

export const DELETE = handler(async (_request: Request, ctx: Ctx) => {
  const params = await ctx.params;
  await requireUser();
  const removed = await deleteAd(params.id);
  if (!removed) return fail("Ad not found.", 404);
  return ok({ id: params.id, deleted: true });
});
