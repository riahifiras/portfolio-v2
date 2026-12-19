import getMongoClientPromise from "./mongodb";
import { initialSiteSettings, siteSettingsSchema } from "./site-settings-schema.mjs";
import { FALLBACK_SITE_DRAFT_ID, normalizeSiteDrafts, publicSiteDrafts } from "./site-drafts.mjs";
export { siteSettingsSchema, initialSiteSettings } from "./site-settings-schema.mjs";

export async function getSiteSettingsCollection() {
  const client = await getMongoClientPromise();
  return client.db().collection("siteSettings");
}

export async function getSiteSettings() {
  const collection = await getSiteSettingsCollection();
  const settings = await collection.findOne({ _id: "primary" });
  return settings;
}

export async function getPublishedSiteSettings() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing required MONGODB_URI environment variable.");
  }

  const settings = await getSiteSettings();
  if (!settings?.published) {
    throw new Error("Published site settings are missing from MongoDB. Restore the portfolio settings document before serving the site.");
  }
  return siteSettingsSchema.parse(settings.published);
}

export async function getAdminSiteSettings() {
  const settings = await getSiteSettings();
  const { drafts, activeDraftId } = normalizeSiteDrafts(settings);
  const activeDraft = drafts.find(({ id }) => id === activeDraftId);
  if (!settings) {
    throw new Error("Site settings are missing from MongoDB. Restore the portfolio settings document before opening the editor.");
  }
  if (
    settings &&
    (
      !Array.isArray(settings.drafts) ||
      !settings.drafts.some((draft) => draft?.id === activeDraftId) ||
      !settings.drafts.some((draft) => draft?.id === FALLBACK_SITE_DRAFT_ID)
    )
  ) {
    const collection = await getSiteSettingsCollection();
    const migrationFilter = Object.prototype.hasOwnProperty.call(settings, "drafts")
      ? { _id: "primary", drafts: settings.drafts }
      : { _id: "primary", drafts: { $exists: false } };
    await collection.updateOne(
      migrationFilter,
      {
        $set: {
          drafts,
          activeDraftId,
          draft: activeDraft.settings,
        },
      },
    );
  }
  return {
    draft: siteSettingsSchema.parse(activeDraft.settings),
    drafts: publicSiteDrafts(drafts),
    activeDraftId,
    published: siteSettingsSchema.parse(settings.published || initialSiteSettings),
    updatedAt: settings?.updatedAt || null,
    publishedAt: settings?.publishedAt || null,
  };
}
