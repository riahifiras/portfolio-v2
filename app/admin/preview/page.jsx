import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../../lib/auth";
import { getAdminSiteSettings } from "../../../lib/site-settings";
import App from "../../App";
import DarkModeProvider from "../../context/DarkModeContext";

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "owner") redirect("/admin/login");

  const { draft } = await getAdminSiteSettings();

  return (
    <>
      <div className="fixed left-1/2 top-3 z-[100] -translate-x-1/2 rounded-full border border-blue-300/30 bg-[#16181d]/90 px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-xl backdrop-blur">
        DRAFT PREVIEW - NOT PUBLIC
        <a href="/admin/editor" className="ml-3 text-blue-300 underline">Back to editing room</a>
      </div>
      <DarkModeProvider initialMode={draft.theme.defaultMode}>
        <App siteSettings={draft} />
      </DarkModeProvider>
    </>
  );
}
