import { Analytics } from "@vercel/analytics/react"
import './index.css'
import { getPublishedSiteSettings } from "../lib/site-settings"

export const dynamic = "force-dynamic";

const fallbackMetadata = {
  title: "Firas Riahi",
  description: "My handcrafted portfolio",
};

export async function generateMetadata() {
  const settings = await getPublishedSiteSettings();
  return settings?.metadata ?? fallbackMetadata;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
