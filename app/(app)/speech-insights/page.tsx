import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { listAnalyses } from "@/lib/db";
import Result, { type A } from "@/components/Result";
import RecordingSelector from "@/components/RecordingSelector";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  searchParams?: { id?: string };
}

export default async function SpeechInsightsPage({ searchParams }: PageProps) {
  const u = await getUser();
  if (!u) redirect("/login");

  const rows = (listAnalyses(u.id) || []) as A[];
  const targetId = searchParams?.id;
  const selected = targetId ? rows.find((r) => r.id === targetId) || null : null;

  return (
    <div className="space-y-6">
      {targetId && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#566f70] block mb-0.5">
              YOUR ANALYSIS
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Speech Insights</h1>
            <p className="text-xs sm:text-sm text-[#566f70] mt-1">
              Multimodal speech vs. voice comparison, acoustic metrics, and explainable emotion evidence.
            </p>
          </div>

          <Link
            href="/speech-analyzer"
            className="inline-flex items-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all shadow-xs self-start sm:self-auto"
          >
            <span>New Analysis</span>
          </Link>
        </div>
      )}

      {!targetId ? (
        <div className="bg-white/90 backdrop-blur-md border border-[#e5e2d6] rounded-3xl p-6 sm:p-8 md:p-10 shadow-xs relative overflow-hidden my-2">
          {/* Subtle Waveform Background Graphic */}
          <div className="absolute top-0 right-0 w-full sm:w-1/2 h-full opacity-[0.06] pointer-events-none flex items-center justify-end pr-4 sm:pr-8">
            <svg className="w-full max-w-lg h-36 text-[#1a3334]" viewBox="0 0 500 120" fill="none" stroke="currentColor">
              <path d="M0 60 C 50 20, 100 100, 150 40 C 200 80, 250 10, 300 90 C 350 30, 400 70, 450 50 L 500 60" strokeWidth="2" strokeLinecap="round" />
              <path d="M0 60 C 40 80, 90 30, 140 70 C 190 40, 240 90, 290 20 C 340 80, 390 40, 440 60 L 500 60" strokeWidth="1.2" strokeDasharray="6 6" strokeLinecap="round" />
              <path d="M0 60 C 60 40, 120 70, 180 50 C 240 65, 300 45, 360 60 C 420 55, 460 62, 500 60" strokeWidth="0.8" strokeLinecap="round" />
            </svg>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Column: Heading, Description & Control Area */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#566f70] block mb-1.5">
                  YOUR ANALYSIS
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">
                  Speech Insights
                </h1>
                <p className="text-xs sm:text-sm text-[#566f70] mt-2 leading-relaxed max-w-lg">
                  Explore the details behind your voice — from speech patterns to acoustic signals.
                </p>
              </div>

              <div className="space-y-3.5 pt-1">
                <p className="text-xs font-medium text-[#1a3334] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#305455]"></span>
                  Select a recording to explore its insights.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="flex-1 max-w-sm">
                    <RecordingSelector
                      items={rows}
                      activeId=""
                      basePath="/speech-insights"
                      placeholder="Choose a recording"
                      variant="minimal"
                    />
                  </div>

                  <Link
                    href="/speech-analyzer"
                    className="inline-flex items-center justify-center gap-2 border border-[#305455] text-[#305455] hover:bg-[#305455]/5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0"
                  >
                    <span>Go to Speech Analyzer</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Insight Preview Indicators */}
            <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#e5e2d6] pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#566f70]">
                  Insight Preview
                </span>
                <span className="text-[10px] text-[#566f70]/70 font-medium">Visual Overview</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Speech Placeholder */}
                <div className="bg-[#f9f8f4] border border-[#e5e2d6] rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1a3334]">Speech</span>
                    <div className="w-6 h-6 rounded-lg bg-[#d8e7e5]/70 text-[#305455] flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                      </svg>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full bg-[#e5e2d6] rounded-full"></div>
                    <div className="h-1.5 w-3/4 bg-[#e5e2d6]/70 rounded-full"></div>
                  </div>
                </div>

                {/* Voice Placeholder */}
                <div className="bg-[#f9f8f4] border border-[#e5e2d6] rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1a3334]">Voice</span>
                    <div className="w-6 h-6 rounded-lg bg-[#d8e7e5]/70 text-[#305455] flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
                      </svg>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-4/5 bg-[#e5e2d6] rounded-full"></div>
                    <div className="h-1.5 w-3/5 bg-[#e5e2d6]/70 rounded-full"></div>
                  </div>
                </div>

                {/* Acoustic Placeholder */}
                <div className="bg-[#f9f8f4] border border-[#e5e2d6] rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1a3334]">Acoustic</span>
                    <div className="w-6 h-6 rounded-lg bg-[#d8e7e5]/70 text-[#305455] flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full bg-[#e5e2d6] rounded-full"></div>
                    <div className="h-1.5 w-1/2 bg-[#e5e2d6]/70 rounded-full"></div>
                  </div>
                </div>

                {/* Emotion Placeholder */}
                <div className="bg-[#f9f8f4] border border-[#e5e2d6] rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1a3334]">Emotion</span>
                    <div className="w-6 h-6 rounded-lg bg-[#d8e7e5]/70 text-[#305455] flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-2/3 bg-[#e5e2d6] rounded-full"></div>
                    <div className="h-1.5 w-4/5 bg-[#e5e2d6]/70 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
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
              className="inline-block border border-[#305455] text-[#305455] hover:bg-[#305455]/5 px-6 py-2.5 rounded-full text-xs font-semibold shadow-xs transition-all"
            >
              Go to Speech Analyzer
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <RecordingSelector items={rows} activeId={selected.id} basePath="/speech-insights" />
          <Result a={selected} />
        </div>
      )}
    </div>
  );
}
