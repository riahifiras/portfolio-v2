import { z } from "zod";

const safeHref = z.string().trim().min(1).max(2048).refine((value) => {
  if (value.startsWith("#")) return true;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;

  try {
    return ["https:", "mailto:", "tel:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, "Use an internal path, anchor, or HTTPS URL.");

const imageUrl = z.string().max(2048).refine((value) => {
  if (value === "") return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}, "Use a Cloudinary HTTPS image URL or leave empty to keep the bundled profile image.");

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex color.");
const backgroundSchema = z.object({
  mode: z.enum(["particles", "image", "none"]),
  particleColor: hexColor,
  image: imageUrl,
}).strict().default({
  mode: "particles",
  particleColor: "#2563eb",
  image: "",
});

const jsonValueSchema = z.lazy(() => z.union([
  z.string().max(50000),
  z.number().finite(),
  z.boolean(),
  z.null(),
  z.array(jsonValueSchema).max(1000),
  z.record(z.string(), jsonValueSchema),
]));

const contentSchema = z.record(z.string().regex(/^[a-z][a-zA-Z0-9]*$/), jsonValueSchema)
  .superRefine((content, context) => {
    let nodeCount = 0;
    function inspect(value, path = [], depth = 0) {
      nodeCount += 1;
      if (nodeCount > 30000) {
        context.addIssue({ code: "custom", path, message: "Content exceeds the maximum size." });
        return;
      }
      if (depth > 20) {
        context.addIssue({ code: "custom", path, message: "Content nesting is too deep." });
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((item, index) => inspect(item, [...path, index], depth + 1));
        return;
      }
      if (!value || typeof value !== "object") {
        if (typeof value === "string" && /^(?:href|url|link|demo|repository)$/i.test(String(path.at(-1)))) {
          if (value === "") return;
          if (value.startsWith("#") || (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"))) return;
          try {
            const parsed = new URL(value);
            if (["https:", "mailto:", "tel:"].includes(parsed.protocol)) return;
          } catch {}
          context.addIssue({ code: "custom", path, message: "Links must use HTTPS, mailto, tel, or an internal path." });
        }
        if (typeof value === "string" && /^(?:image|picture|icon|src|coverImage|profileImage)$/i.test(String(path.at(-1)))) {
          if (/^icon$/i.test(String(path.at(-1))) && /^[a-z][a-z0-9-]*$/i.test(value)) return;
          if (value.startsWith("/") && !value.startsWith("//")) return;
          try {
            const parsed = new URL(value);
            if (parsed.protocol === "https:" && parsed.hostname === "res.cloudinary.com") return;
          } catch {}
          context.addIssue({ code: "custom", path, message: "Images must use a local asset or Cloudinary HTTPS URL." });
        }
        return;
      }
      for (const [key, child] of Object.entries(value)) {
        if (["__proto__", "prototype", "constructor"].includes(key)) {
          context.addIssue({ code: "custom", path: [...path, key], message: "Unsafe content key." });
        }
        inspect(child, [...path, key], depth + 1);
      }
    }
    inspect(content);
  });

export const siteSettingsSchema = z.object({
  metadata: z.object({
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(300),
  }).strict(),
  hero: z.object({
    greeting: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(120),
    roles: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
    profileImage: z.object({
      secureUrl: imageUrl,
      alt: z.string().trim().min(1).max(200),
    }).strict(),
    actions: z.array(z.object({
      id: z.enum(["contact", "resume"]),
      label: z.string().trim().min(1).max(60),
      href: safeHref,
      enabled: z.boolean(),
    }).strict()).length(2).refine(
      (actions) => new Set(actions.map(({ id }) => id)).size === 2,
      "Contact and resume actions must each appear once.",
    ),
  }).strict(),
  theme: z.object({
    defaultMode: z.enum(["light", "dark"]),
    accent: hexColor,
    accentHover: hexColor,
    background: z.object({
      light: hexColor,
      dark: hexColor,
    }).strict(),
    foreground: z.object({
      light: hexColor,
      dark: hexColor,
    }).strict(),
  }).strict(),
  background: backgroundSchema,
  sectionVisibility: z.object({
    header: z.boolean(),
    hero: z.boolean(),
    about: z.boolean(),
    skills: z.boolean(),
    interests: z.boolean(),
    testimonials: z.boolean(),
    projects: z.boolean(),
    blogs: z.boolean(),
    contact: z.boolean(),
    footer: z.boolean(),
  }).strict(),
  content: contentSchema,
}).strict();

export const initialSiteSettings = {
  metadata: {
    title: "Firas Riahi",
    description: "My handcrafted portfolio",
  },
  hero: {
    greeting: "Hi, I'm",
    name: "Firas Riahi",
    roles: [
      "Web & mobile development",
      "Game development",
      "Graphic design",
      "Computer aided design",
    ],
    profileImage: {
      secureUrl: "",
      alt: "Portrait of Firas Riahi",
    },
    actions: [
      { id: "contact", label: "Contact me", href: "#Contact", enabled: true },
      {
        id: "resume",
        label: "Get Resume",
        href: "https://drive.google.com/file/d/1_3kyVvmDAoKKDDaPfubXJuCEJT_ZszoF/view?usp=sharing",
        enabled: true,
      },
    ],
  },
  theme: {
    defaultMode: "light",
    accent: "#1d4ed8",
    accentHover: "#2563eb",
    background: { light: "#cbd4d4", dark: "#16181d" },
    foreground: { light: "#000000", dark: "#ffffff" },
  },
  background: {
    mode: "particles",
    particleColor: "#2563eb",
    image: "",
  },
  sectionVisibility: {
    header: true,
    hero: true,
    about: true,
    skills: true,
    interests: true,
    testimonials: true,
    projects: true,
    blogs: true,
    contact: true,
    footer: true,
  },
  content: {},
};
