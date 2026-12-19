import App from "./App";
import { getPublishedSiteSettings } from "../lib/site-settings";

export const dynamic = "force-dynamic";

const MINIMUM_LOADING_TIME_MS = 1200;

export default async function Home() {
  const [siteSettings] = await Promise.all([
    getPublishedSiteSettings(),
    new Promise((resolve) => setTimeout(resolve, MINIMUM_LOADING_TIME_MS)),
  ]);

  return <App siteSettings={siteSettings} />;
}