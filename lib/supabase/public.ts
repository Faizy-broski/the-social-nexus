import "server-only";
import { createClient } from "@supabase/supabase-js";

let warned = false;

/** A real client whose requests never leave the machine and always return []. */
function getEmptyClient() {
  if (!warned) {
    warned = true;
    console.warn("[supabase] not configured: running with empty data (development only).");
  }
  return createClient("http://supabase.invalid", "local-dev", {
    auth: { persistSession: false },
    global: {
      fetch: async () =>
        new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } }),
    },
  });
}

/**
 * Anon-key Supabase client for public-facing pages. Reads go through RLS
 * (see supabase/migrations/0001_init.sql's "published = true" policies)
 * instead of bypassing it like the service-role admin client does — so
 * even a query that forgets to filter on `published` can't leak drafts.
 * Server-only: every caller is a Server Component or route data-fetcher.
 */
export function getSupabasePublic() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    // Local development without a database: every query returns no rows, so
    // pages render with their database-driven sections empty. Production still
    // fails loudly rather than silently publishing an empty site.
    if (process.env.NODE_ENV !== "production") return getEmptyClient();
    throw new Error("Supabase is not configured — set SUPABASE_URL and SUPABASE_ANON_KEY in .env");
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}
