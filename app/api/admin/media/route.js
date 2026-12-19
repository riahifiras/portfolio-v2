import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../../../lib/auth";

export const runtime = "nodejs";

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ error: "Cloudinary is not configured on the server." }, { status: 503 });
  }

  const params = new URL(request.url).searchParams;
  const requestedLimit = Number(params.get("limit") || 24);
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 30) {
    return NextResponse.json({ error: "The media page size must be from 1 to 30." }, { status: 400 });
  }
  const cursor = params.get("cursor");
  if (cursor && cursor.length > 2048) {
    return NextResponse.json({ error: "The media cursor is invalid." }, { status: 400 });
  }

  const cloudinaryParams = new URLSearchParams({
    prefix: "portfolio/",
    max_results: String(requestedLimit),
  });
  if (cursor) cloudinaryParams.set("next_cursor", cursor);

  let response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/resources/image/upload?${cloudinaryParams}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );
  } catch {
    return NextResponse.json({ error: "Could not reach Cloudinary. Try again shortly." }, { status: 502 });
  }

  if (!response.ok) {
    return NextResponse.json({ error: "Cloudinary could not load the media library." }, { status: 502 });
  }

  let result;
  try {
    result = await response.json();
  } catch {
    return NextResponse.json({ error: "Cloudinary returned an unreadable media response." }, { status: 502 });
  }

  return NextResponse.json({
    assets: Array.isArray(result.resources)
      ? result.resources
        .filter((asset) => {
          if (typeof asset.public_id !== "string" || !asset.public_id.startsWith("portfolio/")) return false;
          try {
            const secureUrl = new URL(asset.secure_url);
            return secureUrl.protocol === "https:" && secureUrl.hostname === "res.cloudinary.com";
          } catch {
            return false;
          }
        })
        .map((asset) => ({
          publicId: asset.public_id,
          secureUrl: asset.secure_url,
          format: asset.format,
          width: asset.width,
          height: asset.height,
          createdAt: asset.created_at,
        }))
      : [],
    nextCursor: typeof result.next_cursor === "string" ? result.next_cursor : null,
  });
}
