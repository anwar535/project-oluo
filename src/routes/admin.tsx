import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/useAuth";
import { SiteHeader } from "@/components/SiteHeader";
import type { ProjectRow, UnitRow } from "@/lib/types";
import { UNIT_STATUSES, PROJECT_STATUSES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { AdminUnitPlans } from "@/components/project/AdminUnitPlans";
import { BulkPlansDialog } from "@/components/project/BulkPlansDialog";
import { preparePlan, uploadUnitPlan } from "@/components/project/plan-upload";
import { isPriceCol } from "@/components/project/unit-utils";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "لوحة التحكم | علو العقارية" }, { name: "description", content: "إدارة مشاريع علو ووحداتها والمخططات والمكونات." }, { property: "og:title", content: "لوحة تحكم علو العقارية" }, { property: "og:description", content: "إدارة الوحدات والمخططات والمكونات." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
});

function AdminPage() {
  const { session, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [tab, setTab] = useState<"data" | "plans">("data");
  const [bulkOpen, setBulkOpen] = useState(false);

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/login" });
  }, [loading, session, navigate]);

  const { data: projects = [] } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data as ProjectRow[];
    },
    enabled: !!session,
  });

  const { data: units = [], refetch: refetchUnits } = useQuery({
    queryKey: ["admin-units", selectedProject],
    queryFn: async () => {
      if (!selectedProject) return [];
      const { data, error } = await supabase
        .from("units")
        .select("*")
        .eq("project_id", selectedProject)
        .order("sort_order");
      if (error) throw error;
      return data as unknown as UnitRow[];
    },
    enabled: !!selectedProject && isAdmin,
  });

  async function runSync() {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const { data: auth } = await supabase.auth.getSession();
      const res = await fetch("/api/public/hooks/sync-sheet", { method: "POST", headers: { Authorization: `Bearer ${auth.session?.access_token ?? ""}` } });
      if (res.status === 401 || res.status === 403) throw new Error("غير مصرح");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "خطأ في المزامنة");
      setSyncMsg(`تمت المزامنة: ${json.inserted} جديد، ${json.updated} محدث`);
      await qc.invalidateQueries();
      await refetchUnits();
    } catch (e: any) {
      setSyncMsg("فشل المزامنة: " + e.message);
    } finally {
      setSyncing(false);
    }
  }

  async function updateUnit(id: string, patch: Partial<UnitRow>) {
    const unit = units.find((item) => item.id === id);
    const fields = [...(unit?.manual_fields ?? [])];
    if (patch.status !== undefined) fields.push("status");
    if (patch.extra && Object.keys(patch.extra).some((key) => isPriceCol(key) && patch.extra?.[key] !== unit?.extra[key])) fields.push("price");
    const { error } = await supabase.from("units").update({ ...patch, manual_fields: [...new Set(fields)] }).eq("id", id);
    if (error) { alert(error.message); throw error; }
    await refreshUnits();
  }

  async function refreshUnits() {
    await refetchUnits();
    await qc.invalidateQueries({ queryKey: ["project"] });
    await qc.invalidateQueries({ queryKey: ["projects"] });
  }

  async function updateProject(id: string, patch: Partial<ProjectRow>) {
    const { error } = await supabase.from("projects").update(patch).eq("id", id);
    if (error) alert(error.message);
    else qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function uploadPlan(unitId: string, file: File) {
    const unit = units.find((item) => item.id === unitId);
    if (!unit) return;
    try {
      const plan = await preparePlan(file);
      try { await uploadUnitPlan(unit, plan); await refreshUnits(); } finally { URL.revokeObjectURL(plan.preview); }
    } catch (error) { alert(error instanceof Error ? error.message : "فشل الرفع"); }
  }

  async function uploadCover(projectId: string, file: File) {
    const path = `covers/${projectId}-${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from("plans").upload(path, file, {
      upsert: true,
    });
    if (error) return alert(error.message);
    const { data } = supabase.storage.from("plans").getPublicUrl(path);
    await updateProject(projectId, { cover_image: data.publicUrl });
  }

  async function addUnit() {
    if (!selectedProject) return;
    const num = prompt("رقم الوحدة؟");
    if (!num) return;
    const { error } = await supabase
      .from("units")
      .insert({ project_id: selectedProject, unit_number: num });
    if (error) alert(error.message);
    else refetchUnits();
  }

  async function deleteUnit(id: string) {
    if (!confirm("حذف الوحدة؟")) return;
    const { error } = await supabase.from("units").delete().eq("id", id);
    if (error) alert(error.message);
    else refetchUnits();
  }

  if (loading) return <div className="p-10 text-center">جارٍ التحقق...</div>;
  if (!session) return null;
  if (!isAdmin)
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="p-10 text-center text-red-600">
          ليس لديك صلاحية الوصول للوحة التحكم.
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-black text-navy">لوحة التحكم</h1>
          <div className="flex gap-2 items-center">
            <button
              onClick={runSync}
              disabled={syncing}
              className="px-4 py-2 rounded-lg bg-brand text-white text-sm font-semibold disabled:opacity-50"
            >
              {syncing ? "جارٍ المزامنة..." : "مزامنة من Google Sheet"}
            </button>
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/login" });
              }}
              className="px-4 py-2 rounded-lg border border-border text-sm"
            >
              خروج
            </button>
          </div>
        </div>
        {syncMsg && (
          <div className="mb-4 p-3 rounded-lg bg-accent/40 text-sm">{syncMsg}</div>
        )}

        <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="إدارة المشاريع">
          <Button role="tab" aria-selected={tab === "data"} variant={tab === "data" ? "default" : "outline"} onClick={() => setTab("data")}>بيانات المشاريع</Button>
          <Button role="tab" aria-selected={tab === "plans"} variant={tab === "plans" ? "default" : "outline"} onClick={() => setTab("plans")}>المخططات والمكونات</Button>
        </div>

        {tab === "plans" && <div className="mb-6"><select aria-label="اختيار المشروع" value={selectedProject ?? ""} onChange={(e) => setSelectedProject(e.target.value || null)} className="mb-5 h-10 w-full max-w-sm rounded-md border border-border bg-background px-3"><option value="">اختر مشروعاً</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select>{projects.find((project) => project.id === selectedProject) && <AdminUnitPlans key={selectedProject} project={projects.find((project) => project.id === selectedProject) as ProjectRow} units={units} onRefresh={refreshUnits} />}</div>}

        {tab === "data" && <>

        <section className="mb-8">
          <h2 className="text-lg font-bold mb-3">المشاريع</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm text-right">
              <thead className="bg-navy text-navy-foreground">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">الاسم</th>
                  <th className="px-3 py-2">الحي</th>
                  <th className="px-3 py-2">الحالة</th>
                  <th className="px-3 py-2">الغلاف</th>
                  <th className="px-3 py-2">الوحدات</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-t border-border">
                    <td className="px-3 py-2 font-bold text-brand">{p.id}</td>
                    <td className="px-3 py-2">
                      <input
                        defaultValue={p.name}
                        onBlur={(e) =>
                          e.target.value !== p.name &&
                          updateProject(p.id, { name: e.target.value })
                        }
                        className="bg-transparent border-b border-border w-full"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        defaultValue={p.district ?? ""}
                        onBlur={(e) =>
                          updateProject(p.id, { district: e.target.value })
                        }
                        className="bg-transparent border-b border-border w-full"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        defaultValue={p.status}
                        onChange={(e) =>
                          updateProject(p.id, { status: e.target.value })
                        }
                        className="bg-transparent border border-border rounded px-1"
                      >
                        {PROJECT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <label className="text-xs text-brand cursor-pointer">
                        رفع
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            e.target.files?.[0] && uploadCover(p.id, e.target.files[0])
                          }
                        />
                      </label>
                      {p.cover_image && (
                        <img
                          src={p.cover_image}
                          alt=""
                          className="h-8 w-12 inline-block mr-2 rounded object-cover"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => setSelectedProject(p.id)}
                        className="text-brand text-xs hover:underline"
                      >
                        إدارة ←
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {selectedProject && (
          <section>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h2 className="text-lg font-bold">
                وحدات مشروع {selectedProject}
              </h2>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => setBulkOpen(true)}>رفع مخططات بالجملة</Button>
                <button
                  onClick={addUnit}
                  className="px-3 py-1.5 rounded-lg bg-navy text-navy-foreground text-xs"
                >
                  + إضافة وحدة
                </button>
              </div>
            </div>
            {(() => {
              const proj = projects.find((p) => p.id === selectedProject);
              const dynCols = proj?.columns ?? [];
              async function updateExtra(u: UnitRow, key: string, val: string) {
                const nextExtra = { ...(u.extra ?? {}), [key]: val };
                await updateUnit(u.id, { extra: nextExtra });
              }
              return (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-xs text-right">
                <thead className="bg-accent">
                  <tr>
                    <th className="px-2 py-2">الوحدة</th>
                    {dynCols.map((c) => (
                      <th key={c} className="px-2 py-2 whitespace-nowrap">{c}</th>
                    ))}
                    <th className="px-2 py-2">الحالة</th>
                    <th className="px-2 py-2">المخطط</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((u) => (
                    <tr key={u.id} className="border-t border-border">
                      <EditableCell value={u.unit_number} onSave={(v) => updateUnit(u.id, { unit_number: v })} />
                      {dynCols.map((c) => (
                        <EditableCell
                          key={c}
                          value={u.extra?.[c] ?? ""}
                          onSave={(v) => updateExtra(u, c, v)}
                        />
                      ))}
                      <td className="px-2 py-1">
                        <select
                          defaultValue={u.status}
                          onChange={(e) => updateUnit(u.id, { status: e.target.value })}
                          className="bg-transparent border border-border rounded"
                        >
                          {UNIT_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-1">
                        <label className="text-brand cursor-pointer">
                          رفع
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,.pdf"
                            className="hidden"
                            onChange={(e) =>
                              e.target.files?.[0] && uploadPlan(u.id, e.target.files[0])
                            }
                          />
                        </label>
                        {(u.plan_override || u.plan_image) && (
                          <a href={u.plan_override || u.plan_image || ""} target="_blank" rel="noreferrer" className="text-brand mr-2">
                            عرض
                          </a>
                        )}
                      </td>
                      <td className="px-2 py-1">
                        <button onClick={() => deleteUnit(u.id)} className="text-red-600">حذف</button>
                      </td>
                    </tr>
                  ))}
                  {units.length === 0 && (
                    <tr><td colSpan={3 + dynCols.length + 1} className="p-6 text-center text-muted-foreground">لا توجد وحدات بعد. شغّل المزامنة من Google Sheet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
              );
            })()}

          </section>
        )}
        </>}
        {bulkOpen && selectedProject && <BulkPlansDialog units={units} columns={projects.find((project) => project.id === selectedProject)?.columns ?? []} onClose={() => setBulkOpen(false)} onApplied={refreshUnits} />}
      </main>
    </div>
  );
}

function EditableCell({ value, onSave }: { value: string; onSave: (v: string) => void | Promise<void> }) {
  const [val, setVal] = useState(value ?? "");
  const [saved, setSaved] = useState(false);
  useEffect(() => { setVal(value ?? ""); }, [value]);
  const dirty = val !== (value ?? "");
  async function commit() {
    if (!dirty) return;
    await onSave(val);
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  }
  return (
    <td className="px-2 py-1">
      <div className="flex items-center gap-1">
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
          className={`bg-transparent border-b w-full min-w-[80px] ${dirty ? "border-brand" : "border-border"}`}
        />
        {dirty && (
          <button
            type="button"
            onClick={commit}
            className="px-1.5 py-0.5 rounded bg-brand text-white text-[10px] font-bold shrink-0"
            title="حفظ"
          >
            حفظ
          </button>
        )}
        {saved && <span className="text-emerald-600 text-[10px]">✓</span>}
      </div>
    </td>
  );
}
