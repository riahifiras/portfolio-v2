import Image from "next/image";
import { useContext } from "react";
import { DarkModeContext } from "../../context/DarkModeContext";

export default function Skills({ settings }) {
  const { darkMode } = useContext(DarkModeContext);
  const items = (settings?.items || [])
    .filter((skill) => skill.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section
      id="Skills"
      className={`px-6 py-20 sm:px-10 lg:px-20 ${darkMode ? "bg-[#cbd4d4] text-black" : "bg-[#16181d] text-white"}`}
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 text-center text-5xl font-semibold lg:text-6xl">
          {settings?.title || "Skills"}
        </h2>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((skill) => (
            <article key={skill.id} className="rounded-3xl border border-gray-500/20 bg-gray-800 p-6 text-white shadow-lg">
              <div className="flex items-center gap-4">
                {skill.icon && <Image src={skill.icon} alt="" width={48} height={48} className="h-12 w-12 object-contain" />}
                <h3 className="text-xl font-semibold">{skill.title}</h3>
              </div>
              <p className="mt-4 leading-7 text-white/75">{skill.desc}</p>
              <p className="mt-5 text-sm font-semibold text-blue-300">{skill.title1}</p>
              <p className="mt-1 text-sm text-white/75">{(skill.app || []).join(", ")}</p>
              <p className="mt-4 text-sm font-semibold text-blue-300">{skill.title2}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(skill.tools || []).map((tool, index) => (
                  <span key={`${skill.id}-${index}`} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/80">
                    {typeof tool === "string" ? tool : tool.name}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
