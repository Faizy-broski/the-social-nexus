import { loadComposerData } from "@/lib/billing/composer-data";
import { DocumentComposer } from "../../DocumentComposer";

export const metadata = { title: "New recurring payment" };

export default async function Page({ searchParams }: { searchParams: Promise<{ client?: string; lead?: string }> }) {
  const [data, params] = await Promise.all([loadComposerData(), searchParams]);
  return <DocumentComposer mode="subscription" data={data} initialClientId={params.client} initialLeadId={params.lead} />;
}
