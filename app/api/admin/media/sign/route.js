import { randomUUID, createHash } from "node:crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../../../../lib/auth";

export const runtime = "nodejs";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const maxFileSize = 8 * 1024 * 1024;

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

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !apiKey || !apiSecret || !uploadPreset) {
    return NextResponse.json({ error: "Cloudinary is not configured on the server." }, { status: 503 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!allowedTypes.has(payload?.mimeType) || !Number.isInteger(payload?.size) || payload.size < 1 || payload.size > maxFileSize) {
    return NextResponse.json({ error: "Choose a JPG, PNG, WebP, or AVIF image up to 8 MB." }, { status: 400 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "portfolio";
  const publicId = randomUUID();
  const allowedFormats = "jpg,png,webp,avif";
  const signatureParameters = {
    allowed_formats: allowedFormats,
    folder,
    public_id: publicId,
    timestamp,
    upload_preset: uploadPreset,
  };
  const signaturePayload = Object.keys(signatureParameters)
    .sort()
    .map((key) => `${key}=${signatureParameters[key]}`)
    .join("&");
  const signature = createHash("sha1")
    .update(`${signaturePayload}${apiSecret}`)
    .digest("hex");

  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    folder,
    publicId,
    allowedFormats,
    uploadPreset,
    signature,
  });
}
