import type { EmotionV2, WhyEntry } from "@/lib/emotions";

export type EmotionAnalysisRecord = {
  id: string;
  transcript: string;
  detected_emotion: string;
  emotion_confidence: number;
  sentiment: string;
  emotion_distribution: Record<string, number>;
  linguistic_insights: { tone: string; keywords: string[]; v2?: EmotionV2 };
  vocal_features: { pitch: number; energy: number; pauses: number; speech_rate: number };
  explanation: string[];
  created_at: string;
};

const pct = (n: number) => `${Math.round(n * 100)}%`;
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const cardStyle = "bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-xs";
const eyebrowStyle = "text-xs font-semibold uppercase tracking-wider text-[#566f70]";
const pillStyle = "text-xs font-medium px-3.5 py-1 rounded-full border";

function SignalList({ title, items, emptyText }: { title: string; items: string[]; emptyText: string }) {
  return (
    <div className="space-y-2">
      <h5 className="text-[11px] font-semibold uppercase tracking-wider text-[#566f70]">{title}</h5>
      {items.length ? (
        <ul className="space-y-1.5">
          {items.map((s, i) => (
            <li key={i} className="text-xs sm:text-sm text-[#1a3334] leading-relaxed pl-3 border-l-2 border-[#305455]/30">
              {s}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-[#8a9e9e] italic">{emptyText}</p>
      )}
    </div>
  );
}

function WhyBlock({ w, primary }: { w: WhyEntry; primary: boolean }) {
  return (
    <div className={`rounded-2xl border border-[#e5e2d6]/70 bg-[#f9f8f4] ${primary ? "p-5" : "p-4"} space-y-3.5`}>
      <div className="flex items-center justify-between">
        <span className={`font-semibold text-[#1a3334] ${primary ? "text-sm sm:text-base" : "text-xs sm:text-sm"}`}>
          {cap(w.emotion)}
        </span>
        <span className="text-xs font-semibold text-[#305455] bg-[#d8e7e5]/60 px-2.5 py-0.5 rounded-full border border-[#b9d6d3]/60">
          {pct(w.confidence)}
        </span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 pt-1">
        <SignalList
          title="Linguistic Emotional Indicators"
          items={w.linguistic}
          emptyText="No specific words in the transcript supported this emotion."
        />
        <SignalList
          title="Vocal Emotional Indicators"
          items={w.vocal}
          emptyText="No measured vocal characteristic specifically supported this emotion."
        />
      </div>
    </div>
  );
}

export default function EmotionAnalysisResult({ a }: { a: EmotionAnalysisRecord }) {
  const v2 = a.linguistic_insights.v2;
  const uncertain = v2?.uncertain ?? a.detected_emotion === "uncertain";
  const primaryName = v2?.primary.emotion ?? a.detected_emotion;
  const primaryConf = v2?.primary.confidence ?? a.emotion_confidence;

  const distributionEntries = Object.entries(a.emotion_distribution)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 8);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Primary & Secondary Emotion Summary Card */}
      <div className={`${cardStyle} space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d8e7e5] text-[#305455] text-xs font-semibold border border-[#b9d6d3]">
              <span className="w-2 h-2 rounded-full bg-[#305455]"></span>
              <span>Emotion Analysis</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#1a3334] tracking-tight pt-1">
              {uncertain ? "Uncertain Emotional State" : cap(primaryName)}
            </h2>

            <p className="text-xs sm:text-sm text-[#566f70] leading-relaxed max-w-2xl">
              {v2
                ? v2.summary
                : `Voxera detected ${cap(primaryName)} with ${pct(primaryConf)} confidence based on emotional signals.`}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className={`${pillStyle} bg-[#305455] text-white border-[#305455] font-semibold shadow-xs`}>
                {pct(primaryConf)} Confidence
              </span>
              <span className={`${pillStyle} bg-[#eae7db] text-[#1a3334] border-[#e0ddcd] capitalize`}>
                Sentiment: {a.sentiment}
              </span>
              <span className={`${pillStyle} bg-[#eae7db] text-[#1a3334] border-[#e0ddcd] capitalize`}>
                Tone: {a.linguistic_insights.tone}
              </span>
            </div>
          </div>

          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#305455] text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-[#305455]/15">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Secondary Emotions Section */}
        {v2 && !uncertain && v2.secondary.length > 0 && (
          <div className="pt-4 border-t border-[#e5e2d6]/70 space-y-2">
            <span className={eyebrowStyle}>Secondary Emotions Detected</span>
            <div className="flex flex-wrap gap-2.5 pt-1">
              {v2.secondary.map((s) => (
                <span
                  key={s.emotion}
                  className="inline-flex items-center gap-2 text-xs text-[#1a3334] bg-[#f9f8f4] border border-[#e5e2d6] rounded-full px-4 py-1.5 font-medium shadow-2xs"
                >
                  <span className="font-semibold">{cap(s.emotion)}</span>
                  <span className="text-[#305455] font-bold">— {pct(s.confidence)}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Emotional Keywords & Spoken Content Grid */}
      <div className="grid sm:grid-cols-2 gap-6">
        {/* Keywords */}
        <div className={`${cardStyle} space-y-3`}>
          <h3 className="font-bold text-base text-[#1a3334]">Emotional Keywords</h3>
          <p className="text-xs text-[#566f70]">Specific words and phrases carrying emotional weight:</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {a.linguistic_insights.keywords.length > 0 ? (
              a.linguistic_insights.keywords.map((kw) => (
                <span
                  key={kw}
                  className="bg-[#d8e7e5]/70 text-[#305455] text-xs font-semibold px-3.5 py-1.5 rounded-full border border-[#b9d6d3]"
                >
                  #{kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#8a9e9e] italic">No specific emotional keywords flagged.</span>
            )}
          </div>
        </div>

        {/* Audio Transcript Snippet */}
        <div className={`${cardStyle} space-y-3`}>
          <h3 className="font-bold text-base text-[#1a3334]">Spoken Content</h3>
          <p className="text-xs text-[#566f70]">Recording transcript used for emotional analysis:</p>
          <p className="text-xs sm:text-sm text-[#1a3334] italic bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70 line-clamp-4 leading-relaxed">
            &quot;{a.transcript}&quot;
          </p>
        </div>
      </div>

      {/* 3. Full Emotion Distribution Breakdown */}
      <div className={`${cardStyle} space-y-4`}>
        <h3 className="font-bold text-base text-[#1a3334]">Emotion Probability Distribution</h3>
        <p className="text-xs text-[#566f70]">Likelihood breakdown across evaluated emotion categories:</p>

        <div className="space-y-3 pt-2">
          {distributionEntries.map(([name, val]) => (
            <div key={name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#1a3334]">
                <span>{cap(name)}</span>
                <span className="text-[#305455] font-semibold">{pct(val)}</span>
              </div>
              <div className="h-2 w-full bg-[#f0eee4] rounded-full overflow-hidden">
                <div className="h-full bg-[#305455] rounded-full transition-all duration-500" style={{ width: `${val * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Why Voxera Detected This (Explainable Emotion AI) */}
      <div className={`${cardStyle} space-y-5`}>
        <div>
          <h3 className="text-xl font-bold text-[#1a3334] tracking-tight">Why Voxera Detected This Emotion</h3>
          <p className="text-xs sm:text-sm text-[#566f70] mt-0.5">
            Real-time evidence breakdown connecting expressed language and vocal delivery signals.
          </p>
        </div>

        {v2 ? (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#1a3334] font-medium leading-relaxed bg-[#f9f8f4] p-4 rounded-2xl border border-[#e5e2d6]/70">
              The speech content and vocal acoustic delivery indicate {cap(primaryName)} as the primary emotion expressed by the speaker.
            </p>

            <div className="space-y-3">
              {v2.why.map((w, i) => (
                <WhyBlock key={w.emotion} w={w} primary={i === 0} />
              ))}
            </div>
          </div>
        ) : (
          <ul className="space-y-2 pt-1">
            {a.explanation.map((reason, idx) => (
              <li
                key={idx}
                className="text-xs sm:text-sm text-[#1a3334] bg-[#f9f8f4] p-4 rounded-xl border border-[#e5e2d6]/70 leading-relaxed"
              >
                {reason}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
