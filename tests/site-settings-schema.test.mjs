import test from "node:test";
import assert from "node:assert/strict";
import { initialSiteSettings, siteSettingsSchema } from "../lib/site-settings-schema.mjs";
import { normalizeSiteDrafts, publicSiteDrafts } from "../lib/site-drafts.mjs";

test("initial site settings are valid", () => {
  assert.equal(siteSettingsSchema.safeParse(initialSiteSettings).success, true);
});

test("site settings reject non-HTTPS external actions", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.hero.actions[1].href = "javascript:alert(1)";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("site settings reject invalid colors", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.theme.accent = "blue";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("background settings default to the existing particle presentation", () => {
  const legacySettings = structuredClone(initialSiteSettings);
  delete legacySettings.background;

  const parsed = siteSettingsSchema.parse(legacySettings);

  assert.deepEqual(parsed.background, {
    mode: "particles",
    particleColor: "#2563eb",
    image: "",
  });
});

test("background settings support image and disabled modes", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.background = {
    mode: "image",
    particleColor: "#2563eb",
    image: "https://res.cloudinary.com/demo/image/upload/background.jpg",
  };
  assert.equal(siteSettingsSchema.safeParse(settings).success, true);

  settings.background = { mode: "none", particleColor: "#2563eb", image: "" };
  assert.equal(siteSettingsSchema.safeParse(settings).success, true);

  settings.background.mode = "video";
  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("background images must use Cloudinary HTTPS URLs", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.background = {
    mode: "image",
    particleColor: "#2563eb",
    image: "https://example.com/background.jpg",
  };

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("site settings reject unrecognized fields", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.hero.unsafeHtml = "<script>alert(1)</script>";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("site settings reject duplicate hero actions", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.hero.actions[1].id = "contact";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("site settings reject ambiguous backslash paths", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.hero.actions[0].href = "/\\\\external.example";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("profile image URLs must use Cloudinary", () => {
  const settings = structuredClone(initialSiteSettings);
  settings.hero.profileImage.secureUrl = "https://example.com/profile.jpg";

  assert.equal(siteSettingsSchema.safeParse(settings).success, false);
});

test("legacy settings normalize to an editable draft and protected original snapshot", () => {
  const legacySettings = structuredClone(initialSiteSettings);
  legacySettings.metadata.title = "Legacy portfolio";

  const result = normalizeSiteDrafts({ draft: legacySettings });

  assert.equal(result.activeDraftId, "main");
  assert.equal(result.drafts.length, 2);
  assert.equal(result.drafts[0].id, "main");
  assert.equal(result.drafts[0].name, "Main draft");
  assert.deepEqual(result.drafts[0].settings, siteSettingsSchema.parse(legacySettings));
  assert.equal(result.drafts[0].updatedAt, null);
  assert.equal(result.drafts[1].id, "fallback");
  assert.equal(result.drafts[1].name, "Original configuration");
  assert.deepEqual(result.drafts[1].settings, legacySettings);
  assert.notEqual(result.drafts[1].settings, result.drafts[0].settings);
});

test("legacy settings without content normalize with an empty content record", () => {
  const legacySettings = structuredClone(initialSiteSettings);
  delete legacySettings.content;

  const result = normalizeSiteDrafts({ draft: legacySettings });

  assert.deepEqual(result.drafts[0].settings.content, {});
  assert.deepEqual(result.drafts[1].settings.content, {});
});

test("draft normalization falls back to the first valid draft when active id is stale", () => {
  const firstSettings = structuredClone(initialSiteSettings);
  firstSettings.metadata.title = "First";
  const secondSettings = structuredClone(initialSiteSettings);
  secondSettings.metadata.title = "Second";

  const result = normalizeSiteDrafts({
    drafts: [
      { id: "first", name: "First draft", settings: firstSettings },
      { id: "second", name: "Second draft", settings: secondSettings },
    ],
    activeDraftId: "deleted",
  });

  assert.equal(result.activeDraftId, "first");
  assert.deepEqual(result.drafts.map(({ id }) => id), ["first", "second", "fallback"]);
  assert.deepEqual(result.drafts.map(({ settings }) => settings.metadata.title), ["First", "Second", "First"]);
});

test("existing drafts create the fallback from the current root draft without changing the active id", () => {
  const activeSettings = structuredClone(initialSiteSettings);
  activeSettings.metadata.title = "Current draft";
  const savedSettings = structuredClone(initialSiteSettings);
  savedSettings.metadata.title = "Original snapshot";

  const result = normalizeSiteDrafts({
    activeDraftId: "active",
    draft: savedSettings,
    drafts: [
      { id: "active", name: "Active", settings: activeSettings },
    ],
  });

  assert.equal(result.activeDraftId, "active");
  assert.equal(result.drafts.find(({ id }) => id === "fallback").settings.metadata.title, "Original snapshot");
});

test("public draft metadata marks only the original snapshot as protected", () => {
  const { drafts } = normalizeSiteDrafts({ draft: structuredClone(initialSiteSettings) });

  assert.deepEqual(publicSiteDrafts(drafts).map(({ id, isFallback }) => ({ id, isFallback })), [
    { id: "main", isFallback: false },
    { id: "fallback", isFallback: true },
  ]);
});

test("the protected original can be selected without becoming the default editable configuration", () => {
  const { activeDraftId } = normalizeSiteDrafts({
    activeDraftId: "fallback",
    draft: structuredClone(initialSiteSettings),
    drafts: [
      { id: "main", name: "Main", settings: structuredClone(initialSiteSettings) },
      { id: "fallback", name: "Original configuration", settings: structuredClone(initialSiteSettings) },
    ],
  });

  assert.equal(activeDraftId, "fallback");
});
