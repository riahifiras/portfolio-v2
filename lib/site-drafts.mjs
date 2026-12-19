import { initialSiteSettings, siteSettingsSchema } from "./site-settings-schema.mjs";
import { FALLBACK_SITE_DRAFT_ID } from "./site-draft-constants.mjs";

export { FALLBACK_SITE_DRAFT_ID } from "./site-draft-constants.mjs";

function parseSettings(settings) {
  return siteSettingsSchema.parse({
    ...settings,
    content: settings?.content ?? {},
  });
}

export function normalizeSiteDrafts(document) {
  const storedDrafts = Array.isArray(document?.drafts)
    ? document.drafts.filter((draft) =>
      draft &&
      typeof draft.id === "string" &&
      typeof draft.name === "string" &&
      draft.settings,
    )
    : [];
  const configurableDrafts = storedDrafts.length
    ? storedDrafts.map((draft) => ({
      id: draft.id,
      name: draft.name,
      settings: parseSettings(draft.settings),
      updatedAt: draft.updatedAt || document.updatedAt || null,
    }))
    : [{
      id: "main",
      name: "Main draft",
      settings: parseSettings(document?.draft || initialSiteSettings),
      updatedAt: document?.updatedAt || null,
    }];

  const fallback = configurableDrafts.find(({ id }) => id === FALLBACK_SITE_DRAFT_ID);
  const fallbackSettings = document?.draft
    ? parseSettings(document.draft)
    : configurableDrafts.find(({ id }) => id === document?.activeDraftId)?.settings
      || configurableDrafts[0].settings;
  const drafts = fallback
    ? configurableDrafts
    : [
      ...configurableDrafts,
      {
        id: FALLBACK_SITE_DRAFT_ID,
        name: "Original configuration",
        settings: structuredClone(fallbackSettings),
        updatedAt: document?.updatedAt || null,
      },
    ];

  const activeDraftId = drafts.some(({ id }) => id === document?.activeDraftId)
    ? document.activeDraftId
    : configurableDrafts[0].id;

  return { drafts, activeDraftId };
}

export function publicSiteDrafts(drafts) {
  return drafts.map(({ id, name, updatedAt }) => ({
    id,
    name,
    updatedAt,
    isFallback: id === FALLBACK_SITE_DRAFT_ID,
  }));
}
