"use client";

import { useRouter } from "next/navigation";

export interface RecordingSummary {
  id: string;
  transcript: string;
  detected_emotion?: string;
  emotion_confidence?: number;
  created_at: string;
  audio_reference?: string;
}

interface RecordingSelectorProps {
  items: RecordingSummary[];
  activeId: string;
  basePath: string; // e.g. "/emotion-analysis" or "/speech-intelligence"
  placeholder?: string;
  variant?: "default" | "minimal";
}

export default function RecordingSelector({
  items,
  activeId,
  basePath,
  placeholder,
  variant = "default",
}: RecordingSelectorProps) {
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (selectedId) {
      router.push(`${basePath}?id=${selectedId}`);
    }
  };

  const activeItem = items.find((it) => it.id === activeId);

  if (variant === "minimal") {
    return (
      <div className="relative flex items-center w-full bg-[#f9f8f4] border border-[#e5e2d6] rounded-xl px-3 py-2 text-xs font-medium text-[#1a3334] focus-within:ring-1 focus-within:ring-[#305455] focus-within:border-[#305455] transition-all">
        <div className="w-5 h-5 text-[#305455] flex items-center justify-center shrink-0 mr-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z"
            />
          </svg>
        </div>
        <select
          id="recording-select"
          value={activeId}
          onChange={handleChange}
          disabled={!items.length}
          className="bg-transparent text-[#1a3334] w-full focus:outline-none cursor-pointer text-xs font-medium truncate appearance-none pr-5 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {placeholder && <option value="">{placeholder}</option>}
          {!items.length ? (
            <option value="" disabled>
              No saved recordings found
            </option>
          ) : (
            items.map((item, idx) => (
              <option key={item.id} value={item.id}>
                #{items.length - idx}: {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} — &quot;{item.transcript.slice(0, 30)}...&quot; {item.detected_emotion ? `(${item.detected_emotion})` : ""}
              </option>
            ))
          )}
        </select>
        <div className="pointer-events-none text-[#566f70] absolute right-3 shrink-0">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    );
  }

  if (!items.length) return null;

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 border border-[#e5e2d6] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#d8e7e5] text-[#305455] flex items-center justify-center shrink-0 border border-[#b9d6d3]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
        </div>
        <div>
          <span className="text-xs font-semibold text-[#1a3334] block">
            {activeItem ? "Active Recording Analysis" : "Select Speech Recording"}
          </span>
          <span className="text-[11px] text-[#566f70] block">
            {activeItem
              ? `Showing recording from ${new Date(activeItem.created_at).toLocaleString()}`
              : "Choose a speech recording to view detailed insights"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <label htmlFor="recording-select" className="text-xs font-medium text-[#566f70] shrink-0 hidden sm:inline">
          {activeItem ? "Switch Recording:" : "Select Recording:"}
        </label>
        <select
          id="recording-select"
          value={activeId}
          onChange={handleChange}
          className="w-full sm:w-80 px-3 py-2 rounded-xl text-xs font-medium bg-[#f9f8f4] border border-[#e5e2d6] text-[#1a3334] focus:outline-none focus:ring-1 focus:ring-[#305455] cursor-pointer"
        >
          {placeholder && <option value="">{placeholder}</option>}
          {items.map((item, idx) => (
            <option key={item.id} value={item.id}>
              #{items.length - idx}: {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} — &quot;{item.transcript.slice(0, 35)}...&quot; {item.detected_emotion ? `(${item.detected_emotion})` : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
