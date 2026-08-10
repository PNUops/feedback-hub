import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { filterFromParams, listFeedbacks, getStatusCounts } from "@/lib/queries";
import { isAdminServer } from "@/lib/auth";
import { STATUS_GROUPS } from "@/lib/status";
import { FilterBar } from "@/components/filter-bar";
import { ListToolbar } from "@/components/list-toolbar";
import { FeedbackRow } from "@/components/feedback-row";

export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;

export default async function HomePage({ searchParams }: { searchParams: Promise<SP> }) {
  const raw = await searchParams;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string") sp.set(k, v);
    else if (Array.isArray(v) && v[0]) sp.set(k, v[0]);
  }

  const filter = filterFromParams(sp);
  const admin = await isAdminServer();
  const [{ items, total }, projects, labels, stats] = await Promise.all([
    listFeedbacks(filter, admin),
    prisma.project.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.label.findMany({ orderBy: { id: "asc" } }),
    getStatusCounts(filter, admin),
  ]);

  const activeStatus = sp.get("status");

  // 상태 타일 링크는 현재 필터(프로젝트/분류/검색)를 유지하고 status만 바꾼다.
  // 그룹 타일은 소속 상태 전부를 CSV로 넘긴다(예: DEPLOYED,PROC_DONE).
  const withStatus = (s: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (s) next.set("status", s);
    else next.delete("status");
    next.delete("page");
    const qs = next.toString();
    return qs ? `/?${qs}` : "/";
  };

  const tiles = [
    { label: "전체", href: withStatus(null), count: stats.total, active: !activeStatus },
    ...STATUS_GROUPS.map((g) => {
      const key = g.statuses.join(",");
      return {
        label: g.label,
        href: withStatus(key),
        count: g.statuses.reduce((n, s) => n + (stats.byStatus[s] ?? 0), 0),
        active: activeStatus === key,
      };
    }),
  ];

  return (
    <div className="space-y-5">
      <FilterBar projects={projects} labels={labels} />

      <div className="flex flex-wrap gap-2">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className={`flex-1 min-w-[6rem] rounded-xl border px-2 py-3 text-center transition ${
              t.active ? "border-primary bg-primary/5" : "bg-white hover:bg-slate-50"
            }`}
          >
            <div className="text-xl font-bold tabular-nums">{t.count}</div>
            <div className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">{t.label}</div>
          </Link>
        ))}
      </div>

      <ListToolbar total={total} />

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed py-20 text-center text-slate-400">
          <p className="text-sm">조건에 맞는 피드백이 없습니다.</p>
          <Link href="/issues/new" className="text-primary text-sm font-medium hover:underline">
            첫 피드백을 남겨보세요
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <FeedbackRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
