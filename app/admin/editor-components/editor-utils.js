import { FaEnvelope, FaFacebook, FaGithub, FaGlobe, FaLinkedin } from "react-icons/fa";

export const editorSections = [
  { id: "site", label: "Site & theme", path: null },
  { id: "header", label: "Header & navigation", path: ["header"] },
  { id: "hero", label: "Hero", path: null },
  { id: "about", label: "About & domains", path: ["about"] },
  { id: "interests", label: "Interests", path: ["interests"] },
  { id: "testimonials", label: "Testimonials", path: ["testimonials"] },
  { id: "projects", label: "Projects", path: ["projects"] },
  { id: "blogs", label: "Blogs", path: ["blogs"] },
  { id: "contact", label: "Contact & footer", path: ["contact"] },
];

export const sectionVisibilityKeys = {
  header: "header",
  hero: "hero",
  about: "about",
  interests: "interests",
  testimonials: "testimonials",
  projects: "projects",
  blogs: "blogs",
  contact: "contact",
};

export const socialIconByName = {
  facebook: FaFacebook,
  github: FaGithub,
  linkedin: FaLinkedin,
  email: FaEnvelope,
  website: FaGlobe,
};

export function humanize(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function collectionName(path) {
  const collection = path.at(-2) || path.at(-1);
  const names = {
    items: "item",
    testimonials: "testimonial",
    projects: "project",
    blogs: "blog post",
    domains: "domain",
    categories: "category",
    gallery: "gallery image",
    links: "contact link",
    navigation: "navigation link",
  };
  return names[collection] || singular(collection || "item");
}

export function emptyLike(value, key, path = []) {
  if (Array.isArray(value)) {
    return value.length > 0 ? emptyLike(value[0], key, path) : emptyForKey(key, path);
  }
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, child]) => [
        childKey,
        childKey === "id" ? crypto.randomUUID() : emptyLike(child, childKey, [...path, childKey]),
      ]),
    );
  }
  return "";
}

export function emptyForKey(key, path) {
  if (key === "items") {
    const parent = path.at(-2);
    const base = { id: crypto.randomUUID(), enabled: true, sortOrder: 0 };
    if (parent === "projects") return { ...base, image: "", name: "", url: "", demo: "", description: "", tags: [], technologies: [], usefulDocs: [], collaborators: [] };
    if (parent === "blogs") return { ...base, title: "", excerpt: "", date: "", readTime: "", category: "", content: "" };
    if (parent === "testimonials") return { ...base, person: { name: "", description: "", picture: "", link: "" }, testimony: "" };
    if (parent === "domains") return { ...base, icon: "", title: "", tools: [], description: "" };
    return { ...base, title: "", description: "" };
  }
  if (key === "navigation") {
    return { id: crypto.randomUUID(), label: "", href: "#", enabled: true, sortOrder: 0 };
  }
  if (key === "links") {
    return { id: crypto.randomUUID(), label: "", href: "", icon: "website", enabled: true, sortOrder: 0 };
  }
  if (key === "categories") {
    return { id: crypto.randomUUID(), title: "", icon: "", enabled: true, sortOrder: 0, gallery: [] };
  }
  if (key === "gallery") {
    return { id: crypto.randomUUID(), image: "", description: "", enabled: true, sortOrder: 0 };
  }
  if (key === "collaborators" || key === "people") {
    return { name: "", description: "", picture: "", link: "", enabled: true, sortOrder: 0 };
  }
  if (key === "technologies" || key === "tools") {
    return { name: "", icon: "", link: "", enabled: true, sortOrder: 0 };
  }
  if (key === "usefulDocs") {
    return { title: "", url: "", enabled: true, sortOrder: 0 };
  }
  return "";
}

export function pathValue(source, path) {
  return path.reduce((value, key) => value?.[key], source);
}

export function setAtPath(source, path, value) {
  const next = structuredClone(source);
  let target = next;
  for (const key of path.slice(0, -1)) target = target[key];
  target[path[path.length - 1]] = value;
  return next;
}

export function itemSubtitle(item) {
  if (typeof item === "string") return "";
  if (!item || typeof item !== "object") return "";
  return item.testimony || item.description || item.excerpt || item.desc || item.label || item.href || "";
}

export function findPreviewSource(item) {
  if (!item || typeof item !== "object") return "";
  const candidates = [
    item.image,
    item.picture,
    item.icon,
    item.person?.picture,
    item.person?.icon,
  ];
  return candidates.find((candidate) =>
    typeof candidate === "string" &&
    (candidate.startsWith("/") || /^https?:\/\//i.test(candidate))
  ) || "";
}

export const inputClassName = "admin-input w-full rounded-lg border border-white/10 bg-[#111318] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/10";

export function singular(label) {
  if (/ies$/i.test(label)) return label.replace(/ies$/i, "y").toLowerCase();
  if (/s$/i.test(label)) return label.slice(0, -1).toLowerCase();
  return label.toLowerCase();
}

export function itemTitle(item) {
  if (typeof item === "string") return item;
  if (!item || typeof item !== "object") return "";
  return item.title || item.name || item.person?.name || item.label || item.category || item.id || "";
}
