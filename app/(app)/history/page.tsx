import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { listAnalyses } from "@/lib/db";
import HistoryList from "@/components/HistoryList";
import type { A } from "@/components/Result";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HistoryPage() {
  const u = await getUser();
  if (!u) redirect("/login");

  const items = (listAnalyses(u.id) || []) as A[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Analysis History</h1>
          <p className="text-xs sm:text-sm text-[#566f70] mt-1">
            Review and manage your previous speech emotion recordings. Strictly isolated to your account.
          </p>
        </div>

        <Link
          href="/speech-analyzer"
          className="inline-flex items-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all shadow-sm self-start sm:self-auto"
        >
          <span>New Analysis</span>
        </Link>
      </div>

      <HistoryList items={items} />
    </div>
  );
}
