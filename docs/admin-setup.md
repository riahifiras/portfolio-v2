# Admin foundation setup

The initial admin slice uses Auth.js Credentials, MongoDB Atlas, Zod validation, and bcrypt password hashes. There is no public registration flow. Sign-in attempts for the owner account are limited to ten per 15-minute window; expired attempt records are removed by a MongoDB TTL index.

## Local setup

1. Create a MongoDB Atlas database and a database user with access only to that database. Allow network access from your development machine.
2. Copy `.env.example` to `.env.local`.
3. Set `MONGODB_URI` to the Atlas connection string. Replace the placeholders in `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Follow the Cloudinary setup below before using image uploads or the media library.
   - Generate `NEXTAUTH_SECRET` locally with `openssl rand -base64 32`.
   - Use a unique password with at least 14 characters.
   - Do not share or commit `.env.local`.
4. Ensure `MONGODB_URI` points to the Atlas database containing the portfolio settings and content, then run `npm run admin:seed`. This creates the owner record with a bcrypt hash and refuses to run if the cloud portfolio content is missing.
5. Run `npm run dev`, then visit `/admin/login`.

## Cloudinary setup

1. Create a Cloudinary account and find the **Cloud name**, **API key**, and **API secret** in the Cloudinary Console.
2. Create an upload preset with **Signing Mode: Signed**. Configure it for the `portfolio` folder, JPG/PNG/WebP/AVIF only, and a maximum file size of 8 MB. The app signs uploads for that folder and enforces the same file types and size before sending an image; the preset applies the provider-side limits.
3. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLOUDINARY_UPLOAD_PRESET` in `.env.local`. Keep the API secret server-side; never add it to client code or share it in chat. Restart the dev server after changing environment variables.
4. Sign in at `/admin`, open an image field, and upload a small test image. Use **Choose from library** to confirm the uploaded image appears and can be selected in another field.
5. The original portfolio assets and data have already been migrated: raster/SVG images and PDFs are stored in Cloudinary, and the original structured data and asset index are retained in the MongoDB `siteSettings` document. Do not remove or replace that document without a database backup.

The seed command is intentionally one-time/bootstrap-only; it is not exposed as a web endpoint and no longer writes portfolio content. To rotate the owner password, update the corresponding hash through a controlled administrative procedure rather than adding public account creation.

## Deployment

Configure `MONGODB_URI`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and all four Cloudinary values as encrypted Vercel environment variables. Seed the production database from a trusted local environment using production credentials stored locally, not from a public route. Keep `ADMIN_EMAIL` and `ADMIN_PASSWORD` limited to the one-time seed environment; the running app uses the stored hash.

## Current scope

The public site reads site metadata, hero settings, theme values, section visibility, and portfolio content from MongoDB. Portfolio images and SVG icons are stored in Cloudinary; PDF assets are stored as raw Cloudinary files. Image fields support direct signed Cloudinary uploads and choosing existing images from the owner-only media library. The library lists image assets in the `portfolio/` folder; raw PDFs are not shown in that image picker.

The dashboard supports up to 20 named editable configurations. It also keeps an **Original configuration** snapshot of the current settings as a read-only reference. The snapshot cannot be renamed, edited, published, or deleted; create a copy of it to make changes.

The **Site & theme** editor also controls the public page background: animated particles with a configurable color, a Cloudinary-uploaded image, or no background effect.

The public runtime no longer imports `app/data.jsx`, `app/Images.jsx`, or `app/assets`; site content is loaded from MongoDB and media from Cloudinary. A MongoDB backup and the corresponding Cloudinary account are required to restore the complete portfolio.
