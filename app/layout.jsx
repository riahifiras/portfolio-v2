import { Analytics } from "@vercel/analytics/react"
import { cookies } from "next/headers";
import './index.css'
import { getPublishedSiteSettings } from "../lib/site-settings"
import DarkModeProvider from "./context/DarkModeContext";

export const dynamic = "force-dynamic";

const fallbackMetadata = {
  title: "Firas Riahi",
  description: "My handcrafted portfolio",
};

export async function generateMetadata() {
  const settings = await getPublishedSiteSettings();
  return settings?.metadata ?? fallbackMetadata;
}

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const savedTheme = cookieStore.get("site-theme-mode")?.value;
  const initialMode = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : (await getPublishedSiteSettings()).theme.defaultMode;

  return (
    <html lang="en" data-site-theme={initialMode}>
      <body>
        <DarkModeProvider initialMode={initialMode}>
          {children}
          <Analytics />
        </DarkModeProvider>
      </body>
    </html>
  )
}
