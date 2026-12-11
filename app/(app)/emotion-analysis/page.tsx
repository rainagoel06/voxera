import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { listAnalyses } from "@/lib/db";
import EmotionAnalysisResult, { type EmotionAnalysisRecord } from "@/components/EmotionAnalysisResult";
import RecordingSelector from "@/components/RecordingSelector";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  searchParams?: { id?: string };
}

export default async function EmotionAnalysisPage({ searchParams }: PageProps) {
  const u = await getUser();
  if (!u) redirect("/login");

  const rows = (listAnalyses(u.id) || []) as EmotionAnalysisRecord[];
  const targetId = searchParams?.id;
  const selected = targetId ? rows.find((r) => r.id === targetId) || null : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Emotion Analysis</h1>
          <p className="text-xs sm:text-sm text-[#566f70] mt-1">
            Expressed emotional state analysis for the selected speech recording.
          </p>
        </div>

        <Link
          href="/speech-analyzer"
          className="inline-flex items-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all shadow-xs self-start sm:self-auto"
        >
          <span>New Analysis</span>
        </Link>
      </div>

      {!targetId ? (
        <div className="bg-white/90 backdrop-blur-md border border-[#e5e2d6] rounded-3xl p-8 sm:p-10 text-center shadow-xs max-w-xl mx-auto my-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#d8e7e5] text-[#305455] flex items-center justify-center mx-auto border border-[#b9d6d3]">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-[#1a3334]">No speech selected for emotion analysis</h3>
          <p className="text-xs sm:text-sm text-[#566f70] max-w-md mx-auto leading-relaxed">
            {rows.length > 0
              ? "Select a speech recording from your saved history below to analyze its emotion insights, or record new speech."
              : "Record or upload a speech recording in the Speech Analyzer to determine expressed emotions."}
          </p>

          {rows.length > 0 && (
            <div className="pt-2 max-w-md mx-auto">
              <RecordingSelector items={rows} activeId="" basePath="/emotion-analysis" placeholder="Select a speech recording..." />
            </div>
          )}

          <div className="pt-2">
            <Link
              href="/speech-analyzer"
              className="inline-block bg-[#305455] hover:bg-[#234142] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs transition-all"
            >
              Go to Speech Analyzer
            </Link>
          </div>
        </div>
      ) : !selected ? (
        <div className="bg-white/90 backdrop-blur-md border border-[#e5e2d6] rounded-3xl p-8 text-center shadow-xs max-w-xl mx-auto my-6 space-y-3">
          <h3 className="text-lg font-semibold text-[#1a3334]">Recording not found</h3>
          <p className="text-xs sm:text-sm text-[#566f70]">
            The requested speech recording could not be found in your account history.
          </p>
          <div className="pt-2">
            <Link
              href="/speech-analyzer"
              className="inline-block bg-[#305455] hover:bg-[#234142] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs transition-all"
            >
              Go to Speech Analyzer
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <RecordingSelector items={rows} activeId={selected.id} basePath="/emotion-analysis" />
          <EmotionAnalysisResult a={selected} />
        </div>
      )}
    </div>
  );
}
