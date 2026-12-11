import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { listAnalyses } from "@/lib/db";
import Charts from "@/components/Charts";
import type { A } from "@/components/Result";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const u = await getUser();
  if (!u) redirect("/login");

  const rows = (listAnalyses(u.id) || []) as A[];

  // Empty state when user has no analyses yet
  if (!rows.length) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Dashboard</h1>
          <p className="text-xs sm:text-sm text-[#566f70] mt-1">Welcome, {u.name}. Here is your speech intelligence summary.</p>
        </div>

        <div className="bg-white/90 backdrop-blur-md border border-[#e5e2d6] rounded-3xl p-10 text-center shadow-xs max-w-2xl mx-auto my-12">
          <div className="w-14 h-14 rounded-full bg-[#d8e7e5] text-[#305455] flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-[#1a3334]">No speech analyses yet</h2>
          <p className="text-sm text-[#566f70] mt-2 max-w-md mx-auto leading-relaxed">
            Record or upload your first speech recording to generate emotion, vocal, and linguistic insights.
          </p>
          <div className="mt-6">
            <Link
              href="/speech-analyzer"
              className="inline-flex items-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-medium transition-all shadow-sm"
            >
              <span>Start Analyzing Speech</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const countMap: Record<string, number> = {};
  rows.forEach((r) => {
    countMap[r.detected_emotion] = (countMap[r.detected_emotion] ?? 0) + 1;
  });

  const mostCommonEmotion = Object.entries(countMap).sort((a, b) => b[1] - a[1])[0][0];
  const avgConfidence = Math.round(
    (rows.reduce((sum, r) => sum + r.emotion_confidence, 0) / rows.length) * 100
  );
  const latestAnalysis = rows[0];

  const metrics = [
    {
      label: "Total Analyses",
      value: rows.length.toString(),
      subtext: "Total recorded sessions",
      icon: (
        <svg className="w-5 h-5 text-[#305455]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      label: "Avg Confidence",
      value: `${avgConfidence}%`,
      subtext: "Model confidence score",
      icon: (
        <svg className="w-5 h-5 text-[#305455]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Most Common",
      value: mostCommonEmotion,
      subtext: `Found in ${countMap[mostCommonEmotion]} sessions`,
      icon: (
        <svg className="w-5 h-5 text-[#305455]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "Last Analysis",
      value: new Date(latestAnalysis.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      subtext: "Most recent speech session",
      icon: (
        <svg className="w-5 h-5 text-[#305455]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-[#566f70] mt-1">
            Welcome back, <span className="font-semibold text-[#1a3334]">{u.name}</span>. Here is your speech analysis summary.
          </p>
        </div>

        <Link
          href="/speech-analyzer"
          className="inline-flex items-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all shadow-sm self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Analysis</span>
        </Link>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-[#e5e2d6] shadow-xs flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#566f70] uppercase tracking-wider">{m.label}</span>
              <div className="w-9 h-9 rounded-xl bg-[#d8e7e5]/50 flex items-center justify-center">{m.icon}</div>
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1a3334] capitalize tracking-tight">{m.value}</p>
              <p className="text-[11px] text-[#566f70] mt-1">{m.subtext}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <Charts
        trend={[...rows].reverse().map((r) => ({
          d: new Date(r.created_at).toLocaleDateString(undefined, { month: "numeric", day: "numeric" }),
          c: Math.round(r.emotion_confidence * 100),
        }))}
        pie={Object.entries(countMap).map(([name, value]) => ({ name, value }))}
      />

      {/* Detailed Cards: Recent Analysis & Linguistic/Voice Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Analysis Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-[#e5e2d6] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm sm:text-base text-[#1a3334]">Latest Analysis</h3>
              <span className="text-xs text-[#566f70]">
                {new Date(latestAnalysis.created_at).toLocaleString()}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#566f70] italic leading-relaxed bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/60">
              &quot;{latestAnalysis.transcript.slice(0, 180)}...&quot;
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#e5e2d6]/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#1a3334] capitalize">{latestAnalysis.detected_emotion}</span>
              <span className="text-[#566f70]">
                ({Math.round(latestAnalysis.emotion_confidence * 100)}% confidence)
              </span>
            </div>
            <Link href={`/emotion-analysis?id=${latestAnalysis.id}`} className="text-[#305455] font-semibold hover:underline">
              View Insights &rarr;
            </Link>
          </div>
        </div>

        {/* Linguistic & Voice Summary */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-[#e5e2d6] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-sm sm:text-base text-[#1a3334] mb-3">Linguistic &amp; Voice Summary</h3>
            <div className="space-y-2.5 text-xs sm:text-sm text-[#566f70]">
              <div className="flex items-center justify-between">
                <span>Sentiment &amp; Tone:</span>
                <span className="font-medium text-[#1a3334] capitalize">
                  {latestAnalysis.sentiment} · {latestAnalysis.linguistic_insights.tone}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Key Keywords:</span>
                <span className="font-medium text-[#1a3334]">
                  {latestAnalysis.linguistic_insights.keywords.join(", ") || "None detected"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Avg Pitch / Speed:</span>
                <span className="font-medium text-[#1a3334]">
                  {Math.round(latestAnalysis.vocal_features.pitch)} Hz · {latestAnalysis.vocal_features.speech_rate} wpm
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Pauses &amp; Energy:</span>
                <span className="font-medium text-[#1a3334]">
                  {latestAnalysis.vocal_features.pauses} pauses · {latestAnalysis.vocal_features.energy.toFixed(2)} energy
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#e5e2d6]/60 flex items-center justify-between text-xs">
            <span className="text-[#566f70]">Speech Profile</span>
            <Link href={`/speech-insights?id=${latestAnalysis.id}`} className="text-[#305455] font-semibold hover:underline">
              Speech Insights &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
