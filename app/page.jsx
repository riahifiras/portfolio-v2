import App from "./App";
import DarkModeProvider from "./context/DarkModeContext";
import { getPublishedSiteSettings } from "../lib/site-settings";

export const dynamic = "force-dynamic";

const MINIMUM_LOADING_TIME_MS = 1200;

export default async function Home() {
  const [siteSettings] = await Promise.all([
    getPublishedSiteSettings(),
    new Promise((resolve) => setTimeout(resolve, MINIMUM_LOADING_TIME_MS)),
  ]);

  return (
    <DarkModeProvider initialMode={siteSettings?.theme.defaultMode}>
      <App siteSettings={siteSettings} />
    </DarkModeProvider>
  );
}