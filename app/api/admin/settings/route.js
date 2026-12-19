import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../../../lib/auth";
import { getSiteSettingsCollection } from "../../../../lib/site-settings";
import {
  FALLBACK_SITE_DRAFT_ID,
  publicSiteDrafts,
  normalizeSiteDrafts,
} from "../../../../lib/site-drafts.mjs";
import { siteSettingsSchema } from "../../../../lib/site-settings-schema.mjs";

export const runtime = "nodejs";

async function requireOwner() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "owner" ? session : null;
}

function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function updateSettings(request, publish) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 2 * 1024 * 1024) {
    return NextResponse.json({ error: "Settings payload exceeds the 2 MB limit." }, { status: 413 });
  }
  if (!await requireOwner()) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = siteSettingsSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({
      error: "Settings are invalid.",
      details: parsed.error.flatten(),
    }, { status: 400 });
  }

  const collection = await getSiteSettingsCollection();
  const document = await collection.findOne({ _id: "primary" });
  if (!document) {
    return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  }
  const { drafts, activeDraftId } = normalizeSiteDrafts(document);
  const requestedDraftId = new URL(request.url).searchParams.get("draftId") || activeDraftId;
  const draftIndex = drafts.findIndex(({ id }) => id === requestedDraftId);
  if (draftIndex === -1) {
    return NextResponse.json({ error: "The selected draft does not exist." }, { status: 404 });
  }
  if (requestedDraftId === FALLBACK_SITE_DRAFT_ID) {
    return NextResponse.json({ error: "The original configuration is read-only." }, { status: 409 });
  }

  const updatedAt = new Date();
  drafts[draftIndex] = { ...drafts[draftIndex], settings: parsed.data, updatedAt };
  const setFields = {
    drafts,
    updatedAt,
    ...(requestedDraftId === activeDraftId ? { draft: parsed.data } : {}),
    ...(publish ? { published: parsed.data, publishedAt: updatedAt } : {}),
  };
  const result = await collection.updateOne({ _id: "primary" }, { $set: setFields });
  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Site settings have not been seeded." }, { status: 404 });
  }

  return NextResponse.json({
    draft: parsed.data,
    drafts: publicSiteDrafts(drafts),
    activeDraftId,
    updatedAt,
    ...(publish ? { published: parsed.data, publishedAt: updatedAt } : {}),
  });
}

export async function PUT(request) {
  return updateSettings(request, false);
}

export async function POST(request) {
  return updateSettings(request, true);
}
