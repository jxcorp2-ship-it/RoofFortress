import { terms } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";

export const metadata = pageMetadata({ title: `${terms.title} | Roof Fortress`, description: terms.metaDescription, path: "/terms" });

export default function Page() {
  return <LegalPage doc={terms} path="/terms" />;
}
