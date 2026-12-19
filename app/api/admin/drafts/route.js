import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "../../../../lib/auth";
import { getSiteSettingsCollection } from "../../../../lib/site-settings";
import { FALLBACK_SITE_DRAFT_ID, MAX_SITE_DRAFTS } from "../../../../lib/site-draft-constants.mjs";
import {
  normalizeSiteDrafts,
  publicSiteDrafts,
} from "../../../../lib/site-drafts.mjs";
import { siteSettingsSchema } from "../../../../lib/site-settings-schema.mjs";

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

export async function POST(request) {
  const authorizationError = await authorize(request);
  if (authorizationError) return authorizationError;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const nameResult = draftNameSchema.safeParse(payload.name);
  const settingsResult = siteSettingsSchema.safeParse(payload.settings);
  if (!nameResult.success || !settingsResult.success) {
    return NextResponse.json({ error: "Provide a valid name and configuration." }, { status: 400 });
  }

  const collection = await getSiteSettingsCollection();
  const document = await collection.findOne({ _id: "primary" });
  if (!document) return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  const { drafts, activeDraftId } = normalizeSiteDrafts(document);
  const configurableDrafts = drafts.filter(({ id }) => id !== FALLBACK_SITE_DRAFT_ID);
  if (configurableDrafts.length >= MAX_SITE_DRAFTS) {
    return NextResponse.json({ error: `You can create up to ${MAX_SITE_DRAFTS} configurations.` }, { status: 409 });
  }
  if (drafts.some(({ name }) => name.toLowerCase() === nameResult.data.toLowerCase())) {
    return NextResponse.json({ error: "A configuration with that name already exists." }, { status: 409 });
  }

  const sourceDraftId = typeof payload.sourceDraftId === "string" ? payload.sourceDraftId : activeDraftId;
  const sourceIndex = drafts.findIndex(({ id }) => id === sourceDraftId);
  if (sourceIndex === -1) {
    return NextResponse.json({ error: "The source configuration does not exist." }, { status: 404 });
  }
  const now = new Date();
  if (sourceDraftId !== FALLBACK_SITE_DRAFT_ID) {
    drafts[sourceIndex] = { ...drafts[sourceIndex], settings: settingsResult.data, updatedAt: now };
  }
  const draft = {
    id: crypto.randomUUID(),
    name: nameResult.data,
    settings: structuredClone(settingsResult.data),
    updatedAt: now,
  };
  const nextDrafts = [...drafts, draft];
  const result = await collection.updateOne(
    { _id: "primary" },
    {
      $set: {
        drafts: nextDrafts,
        activeDraftId: draft.id,
        draft: draft.settings,
        updatedAt: draft.updatedAt,
      },
    },
  );
  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  }

  return NextResponse.json({
    draft: draft.settings,
    drafts: publicSiteDrafts(nextDrafts),
    activeDraftId: draft.id,
  }, { status: 201 });
}

export async function PUT(request) {
  const authorizationError = await authorize(request);
  if (authorizationError) return authorizationError;

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const idResult = draftIdSchema.safeParse(payload.draftId);
  if (!idResult.success) {
    return NextResponse.json({ error: "A valid configuration id is required." }, { status: 400 });
  }

  const collection = await getSiteSettingsCollection();
  const document = await collection.findOne({ _id: "primary" });
  if (!document) return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  const { drafts } = normalizeSiteDrafts(document);
  const selected = drafts.find(({ id }) => id === idResult.data);
  if (!selected) return NextResponse.json({ error: "The selected configuration does not exist." }, { status: 404 });

  await collection.updateOne(
    { _id: "primary" },
    {
      $set: {
        drafts,
        activeDraftId: selected.id,
        draft: selected.settings,
      },
    },
  );
  return NextResponse.json({
    draft: selected.settings,
    drafts: publicSiteDrafts(drafts),
    activeDraftId: selected.id,
  });
}
