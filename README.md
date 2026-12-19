# Firas Riahi Portfolio

A responsive personal portfolio built with Next.js. The public website is backed by MongoDB and Cloudinary, and includes a private owner dashboard for managing portfolio content, appearance, and published configurations.

## Features

- Responsive portfolio with hero, about, interests, testimonials, projects, blog posts, contact links, and footer.
- Owner-only dashboard protected by Auth.js Credentials; there is no public registration.
- Edit site metadata, hero content and actions, theme colors, page background, section visibility, navigation, and portfolio content.
- Manage projects, blogs, testimonials, domains, galleries, and links, including ordering and visibility controls.
- Save independent named configurations, preview a saved draft, and publish a configuration to the live site. The original configuration is preserved as a protected, read-only reference.
- Upload images directly to Cloudinary and choose existing images from the private media library.
- MongoDB-backed portfolio content and Cloudinary-hosted images, SVGs, and PDF assets.
- Form validation, protected admin APIs, and rate-limited owner sign-in attempts.

## Requirements

- Node.js 20.9 or newer
- npm
- A MongoDB database containing the portfolio settings/content document
- A Cloudinary account for image uploads and the media library

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Configure the variables in `.env.local`:

   | Variable | Purpose |
   | --- | --- |
   | `MONGODB_URI` | MongoDB connection string for the portfolio database |
   | `NEXTAUTH_URL` | Application URL, usually `http://localhost:3000` for local development |
   | `NEXTAUTH_SECRET` | Auth.js session secret; generate one with `openssl rand -base64 32` |
   | `ADMIN_EMAIL` | Owner email used by the one-time seed command |
   | `ADMIN_PASSWORD` | Owner password used by the one-time seed command; at least 14 characters |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret; keep server-side |
   | `CLOUDINARY_UPLOAD_PRESET` | Signed Cloudinary upload preset |

   Never commit `.env.local` or place secrets in client-side code.

4. Configure a **signed** Cloudinary upload preset for the `portfolio` folder. Allow JPG, PNG, WebP, and AVIF images, with an 8 MB maximum upload size. See [the admin setup guide](./docs/admin-setup.md) for detailed provider setup and deployment notes.

5. Point `MONGODB_URI` at the database containing the existing portfolio settings/content, then seed the owner account:

   ```bash
   npm run admin:seed
   ```

   The seed command creates the owner account if it does not exist and sets up the login-attempt TTL index. It does not initialize or restore portfolio content, and it does not reset an existing owner's password.

6. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000) for the public site or [http://localhost:3000/admin/login](http://localhost:3000/admin/login) to sign in.

## Dashboard usage

1. Sign in with the owner credentials.
2. On the configurations page, select a saved configuration or create a new one. You can maintain up to 20 editable configurations. The **Original configuration** is a protected reference; create a copy of it to make changes.
3. Open the editing room and choose a section:
   - **Site & theme** — metadata, background effect, theme palette, and public section visibility.
   - **Header & navigation** — navigation labels, destinations, ordering, and visibility.
   - **Hero** — greeting, name, rotating roles, profile image, and action buttons.
   - **About & domains**, **Interests**, **Testimonials**, **Projects**, and **Blogs** — edit content and manage collection entries.
   - **Contact & footer** — contact form, offer banner, footer text, and contact links.
4. For image fields, upload a JPG, PNG, WebP, or AVIF file, or choose an existing image from the Cloudinary library. PDFs are stored in Cloudinary but are not shown in the image picker.
5. Use **Save draft** to store work without changing the public website. Use **Full-site preview** to inspect the most recently saved draft.
6. When ready, choose **Publish** to update the public website. The published site reads the selected published content from MongoDB.

The editor is responsive and can be used on mobile. Changes to visibility controls do not delete the underlying content.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production server after building |
| `npm run lint` | Run ESLint |
| `npm run test:admin` | Run admin settings and configuration tests |
| `npm run admin:seed` | Create the owner account if missing and prepare login rate-limit indexing |

## Data and deployment

The public runtime reads portfolio settings and content from MongoDB. Images, SVGs, and PDFs are stored in Cloudinary. A MongoDB backup and access to the matching Cloudinary account are both required to restore the complete portfolio.

For Vercel, configure the MongoDB, Auth.js, and Cloudinary variables as encrypted environment variables. Seed the production owner account from a trusted environment with production database credentials; do not expose the seed command as a public endpoint. Keep `ADMIN_EMAIL` and `ADMIN_PASSWORD` limited to the trusted seed environment.

See [docs/admin-setup.md](./docs/admin-setup.md) for the complete MongoDB, Cloudinary, and deployment setup instructions.
