"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Result, { type A } from "./Result";

export default function HistoryList({ items }: { items: A[] }) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [isClearingAll, setIsClearingAll] = useState(false);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this analysis record?")) return;
    setDeletingId(id);
    setError("");

    try {
      const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error(res.status === 401 ? "Session expired. Please log in again." : "Failed to delete analysis.");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error deleting record.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleClearAll() {
    if (!confirm("Are you sure you want to clear ALL history records? This action cannot be undone.")) return;
    setIsClearingAll(true);
    setError("");

    try {
      const res = await fetch("/api/history", { method: "DELETE" });
      if (!res.ok) {
        throw new Error(res.status === 401 ? "Session expired. Please log in again." : "Failed to clear history.");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error clearing history.");
    } finally {
      setIsClearingAll(false);
    }
  }

  if (!items.length) {
    return (
      <div className="bg-white/90 backdrop-blur-md border border-[#e5e2d6] rounded-3xl p-10 text-center shadow-xs max-w-xl mx-auto my-8">
        <h3 className="text-lg font-semibold text-[#1a3334]">No previous analyses</h3>
        <p className="text-xs sm:text-sm text-[#566f70] mt-1">
          Your saved speech analysis history will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl">
      {/* Top Bar with Clear All History Option */}
      <div className="flex items-center justify-between bg-white/80 backdrop-blur-md rounded-2xl px-5 py-3 border border-[#e5e2d6] shadow-2xs">
        <span className="text-xs font-semibold text-[#566f70]">
          Total Records: {items.length}
        </span>
        <button
          type="button"
          disabled={isClearingAll}
          onClick={handleClearAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors border border-red-200 disabled:opacity-50"
        >
          <svg className="w-3.5 h-3.5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span>{isClearingAll ? "Clearing All..." : "Clear All History"}</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {items.map((item) => {
        const isExpanded = expandedId === item.id;
        const isDeleting = deletingId === item.id;

        return (
          <div
            key={item.id}
            className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-6 border border-[#e5e2d6] shadow-xs transition-all space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#566f70]">
                  <span>{new Date(item.created_at).toLocaleString()}</span>
                  <span>•</span>
                  <span className="capitalize font-semibold text-[#305455] bg-[#d8e7e5]/60 px-2.5 py-0.5 rounded-full border border-[#b9d6d3]">
                    {item.detected_emotion} ({Math.round(item.emotion_confidence * 100)}%)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#1a3334] font-medium truncate max-w-xl">
                  &quot;{item.transcript}&quot;
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#305455] bg-[#d8e7e5]/50 hover:bg-[#d8e7e5] transition-colors border border-[#b9d6d3]"
                >
                  {isExpanded ? "Hide Details" : "View Details"}
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleDelete(item.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors border border-red-200 disabled:opacity-50"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>

            {/* Expanded Detailed View */}
            {isExpanded && (
              <div className="pt-4 border-t border-[#e5e2d6] space-y-4">
                <div className="bg-[#f9f8f4] p-4 rounded-xl border border-[#e5e2d6]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-semibold text-[#566f70] uppercase mb-1">Full Transcript</h4>
                    <p className="text-xs sm:text-sm text-[#1a3334] leading-relaxed">&quot;{item.transcript}&quot;</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/speech-insights?id=${item.id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#305455] hover:bg-[#234142] transition-colors"
                    >
                      Speech Insights
                    </a>
                    <a
                      href={`/emotion-analysis?id=${item.id}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#305455] bg-[#d8e7e5] hover:bg-[#c5e1de] transition-colors border border-[#b9d6d3]"
                    >
                      Emotion Analysis
                    </a>
                  </div>
                </div>

                <Result a={item} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
