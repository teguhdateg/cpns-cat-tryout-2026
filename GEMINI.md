# Project Rules — CPNS CAT Tryout

## Supabase & MCP Integration
- **Supabase Project Name:** `cpns-tryout-cat`
- **Supabase Project ID / Ref:** `jbehrtikrsrjyndwxbdq`
- **Region:** `ap-northeast-1`
- **MCP Server:** `supabase_mcp` (always pass `project_id: "jbehrtikrsrjyndwxbdq"` when calling `supabase_mcp` tools such as `list_tables`, `execute_sql`, `apply_migration`, `generate_typescript_types`, or `get_advisors`).
- **Environment Variables (`.env.local`):**
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Supabase Client Utilities:**
  - Browser / Client Components: `createClient()` from `@/lib/supabase/client`
  - Server Components / Route Handlers / Server Actions: `await createClient()` from `@/lib/supabase/server`
- **Security & Database Rules:**
  - Always enable Row Level Security (RLS) on tables in exposed schemas (`public`).
  - Never expose `service_role` or secret keys in `NEXT_PUBLIC_*` variables or client-side code.
