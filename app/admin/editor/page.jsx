import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "../../../lib/auth";
import { getAdminSiteSettings } from "../../../lib/site-settings";
import DarkModeProvider from "../../context/DarkModeContext";
import SettingsEditor from "../settings-editor";

export const dynamic = "force-dynamic";

export default async function AdminEditorPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "owner") redirect("/admin/login");

  const settings = await getAdminSiteSettings();
  return (
    <DarkModeProvider initialMode={settings.draft.theme.defaultMode}>
      <SettingsEditor
        initialDraft={settings.draft}
        initialDrafts={settings.drafts}
        initialActiveDraftId={settings.activeDraftId}
      />
    </DarkModeProvider>
  );
}
