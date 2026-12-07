import { loadComposerData } from "@/lib/billing/composer-data";
import { DocumentComposer } from "../../DocumentComposer";

export const metadata = { title: "New invoice" };

export default async function Page({ searchParams }: { searchParams: Promise<{ client?: string; lead?: string }> }) {
  const [data, params] = await Promise.all([loadComposerData(), searchParams]);
  return <DocumentComposer mode="invoice" data={data} initialClientId={params.client} initialLeadId={params.lead} />;
}
