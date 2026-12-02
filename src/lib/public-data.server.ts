import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { computeProjectStats, isSalesStageCol, stripAdminOnly, type ProjectStats, type UnitLite } from "@/lib/property-numbers";
import type { ProjectRow, UnitRow } from "@/lib/types";

const PROJECT_COLUMNS = "id,slug,name,category,type,tagline,district,status,cover_image,sheet_tab,sort_order,columns,price_valid_until,name_en,type_en,tagline_en,district_en";
const UNIT_COLUMNS = "id,project_id,unit_number,status,plan_image,plan_override,sort_order,extra,rooms";

// Anonymous read-only client: public pages rely on the existing public SELECT policies.
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export async function loadHome(): Promise<(ProjectRow & ProjectStats)[]> {
  const client = publicClient();
  const [projects, units] = await Promise.all([
    client.from("projects").select(PROJECT_COLUMNS).order("sort_order"),
    client.from("units").select("project_id,status,extra").limit(5000),
  ]);
  if (projects.error) throw new Error(projects.error.message);
  if (units.error) throw new Error(units.error.message);
  const byProject = new Map<string, UnitLite[]>();
  for (const unit of units.data as UnitLite[]) byProject.set(unit.project_id, [...(byProject.get(unit.project_id) ?? []), unit]);
  return (projects.data as unknown as ProjectRow[]).map((project) => ({ ...project, columns: (project.columns ?? []).filter((column) => !isSalesStageCol(column)), ...computeProjectStats(byProject.get(project.id) ?? [], project.columns) }));
}

export async function loadProject(slug: string): Promise<{ project: ProjectRow; units: UnitRow[] } | null> {
  const client = publicClient();
  const { data: project, error } = await client.from("projects").select(PROJECT_COLUMNS).eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  if (!project) return null;
  const units = await client.from("units").select(UNIT_COLUMNS).eq("project_id", project.id).order("sort_order");
  if (units.error) throw new Error(units.error.message);
  return stripAdminOnly(project as unknown as ProjectRow, units.data as unknown as UnitRow[]);
}
