import { privacy } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";

export const metadata = pageMetadata({ title: `${privacy.title} | Roof Fortress`, description: privacy.metaDescription, path: "/privacy" });

export default function Page() {
  return <LegalPage doc={privacy} path="/privacy" />;
}
