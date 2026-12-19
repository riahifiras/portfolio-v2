import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "../../../../../lib/auth";
import { getSiteSettingsCollection } from "../../../../../lib/site-settings";
import {
  FALLBACK_SITE_DRAFT_ID,
  normalizeSiteDrafts,
  publicSiteDrafts,
} from "../../../../../lib/site-drafts.mjs";

export const runtime = "nodejs";

const draftNameSchema = z.string().trim().min(1).max(60);
const draftIdSchema = z.string().regex(/^[a-zA-Z0-9-]{1,64}$/);

async function authorize(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  try {
    if (new URL(origin).host !== host) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  return null;
}

export async function PATCH(request, { params }) {
  const authorizationError = await authorize(request);
  if (authorizationError) return authorizationError;
  const { draftId } = await params;
  const idResult = draftIdSchema.safeParse(draftId);
  if (!idResult.success) return NextResponse.json({ error: "Invalid configuration id." }, { status: 400 });

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const nameResult = draftNameSchema.safeParse(payload.name);
  if (!nameResult.success) {
    return NextResponse.json({ error: "Configuration names must be 1–60 characters." }, { status: 400 });
  }

  const collection = await getSiteSettingsCollection();
  const document = await collection.findOne({ _id: "primary" });
  if (!document) return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  const { drafts, activeDraftId } = normalizeSiteDrafts(document);
  const index = drafts.findIndex(({ id }) => id === idResult.data);
  if (index === -1) return NextResponse.json({ error: "The configuration does not exist." }, { status: 404 });
  if (idResult.data === FALLBACK_SITE_DRAFT_ID) {
    return NextResponse.json({ error: "The original configuration cannot be renamed." }, { status: 409 });
  }
  if (drafts.some(({ id, name }) => id !== idResult.data && name.toLowerCase() === nameResult.data.toLowerCase())) {
    return NextResponse.json({ error: "A configuration with that name already exists." }, { status: 409 });
  }
  drafts[index] = { ...drafts[index], name: nameResult.data };
  await collection.updateOne({ _id: "primary" }, { $set: { drafts } });
  return NextResponse.json({
    draft: drafts.find(({ id }) => id === activeDraftId).settings,
    drafts: publicSiteDrafts(drafts),
    activeDraftId,
  });
}

export async function DELETE(request, { params }) {
  const authorizationError = await authorize(request);
  if (authorizationError) return authorizationError;
  const { draftId } = await params;
  const idResult = draftIdSchema.safeParse(draftId);
  if (!idResult.success) return NextResponse.json({ error: "Invalid configuration id." }, { status: 400 });

  const collection = await getSiteSettingsCollection();
  const document = await collection.findOne({ _id: "primary" });
  if (!document) return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  const { drafts, activeDraftId } = normalizeSiteDrafts(document);
  if (!drafts.some(({ id }) => id === idResult.data)) {
    return NextResponse.json({ error: "The configuration does not exist." }, { status: 404 });
  }
  if (idResult.data === FALLBACK_SITE_DRAFT_ID) {
    return NextResponse.json({ error: "The original configuration cannot be deleted." }, { status: 409 });
  }
  if (drafts.filter(({ id }) => id !== FALLBACK_SITE_DRAFT_ID).length <= 1) {
    return NextResponse.json({ error: "At least one editable configuration must remain." }, { status: 409 });
  }

  const nextDrafts = drafts.filter(({ id }) => id !== idResult.data);
  const nextActiveId = activeDraftId === idResult.data
    ? nextDrafts.find(({ id }) => id !== FALLBACK_SITE_DRAFT_ID)?.id || FALLBACK_SITE_DRAFT_ID
    : activeDraftId;
  const active = nextDrafts.find(({ id }) => id === nextActiveId);
  await collection.updateOne(
    { _id: "primary" },
    {
      $set: {
        drafts: nextDrafts,
        activeDraftId: nextActiveId,
        draft: active.settings,
      },
    },
  );
  return NextResponse.json({
    draft: active.settings,
    drafts: publicSiteDrafts(nextDrafts),
    activeDraftId: nextActiveId,
  });
}
