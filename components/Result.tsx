import type { EmotionV2, WhyEntry } from "@/lib/emotions";

export type A = {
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

const card = "bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-xs";
const eyebrow = "text-xs font-semibold uppercase tracking-wider text-[#566f70]";
const pill = "text-xs font-medium px-3.5 py-1 rounded-full border";

const ALIGN_MAP: Record<string, { label: string; style: string }> = {
  Aligned: { label: "Strong Alignment", style: "bg-[#d8e7e5] text-[#305455] border-[#b9d6d3]" },
  Partial: { label: "Moderate Alignment", style: "bg-[#eae7db] text-[#1a3334] border-[#e0ddcd]" },
  Mismatch: { label: "Mismatch", style: "bg-[#f4ead4] text-[#6f531a] border-[#e7d6ac]" },
  Unclear: { label: "Unclear Signal", style: "bg-[#f0eee4] text-[#566f70] border-[#e5e2d6]" },
};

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
          title="Linguistic Signals"
          items={w.linguistic}
          emptyText="No phrase in the transcript specifically supported this emotion."
        />
        <SignalList
          title="Vocal Signals"
          items={w.vocal}
          emptyText="No measured vocal characteristic specifically supported this emotion."
        />
      </div>
    </div>
  );
}

function Row({ k, val }: { k: string; val: string }) {
  return (
    <div className="flex justify-between gap-3 text-xs sm:text-sm">
      <dt className="text-[#566f70] font-normal">{k}</dt>
      <dd className="font-semibold text-[#1a3334] text-right">{val}</dd>
    </div>
  );
}

export default function Result({ a }: { a: A }) {
  const v2 = a.linguistic_insights.v2;
  const v = a.vocal_features;
  const uncertain = v2?.uncertain ?? a.detected_emotion === "uncertain";
  const primaryName = v2?.primary.emotion ?? a.detected_emotion;
  const primaryConf = v2?.primary.confidence ?? a.emotion_confidence;
  const energy = v2?.voice_profile.find((d) => d.key === "energy");
  const rate = v2?.voice_profile.find((d) => d.key === "speech_rate");
  const pitchVar = v2?.voice_profile.find((d) => d.key === "pitch_variation");
  const pausesDesc = v2?.voice_profile.find((d) => d.key === "pauses");
  const pitchDesc = v2?.voice_profile.find((d) => d.key === "pitch");

  const alignInfo = v2 ? ALIGN_MAP[v2.alignment] || ALIGN_MAP.Unclear : ALIGN_MAP.Unclear;
  const others = Object.entries(a.emotion_distribution)
    .sort((x, y) => y[1] - x[1])
    .slice(0, 6);

  // Short one-line interpretation
  const oneLineInterpretation = v2
    ? v2.summary
    : `Voxera detected ${cap(primaryName)} with ${pct(primaryConf)} confidence based on multimodal speech analysis.`;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Detected Emotion Card */}
      <div className={`${card} space-y-5`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="space-y-2">
            <span className={eyebrow}>Detected Emotion</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1a3334] tracking-tight">
              {uncertain ? "Uncertain Signal" : cap(primaryName)}
            </h2>
            <p className="text-xs sm:text-sm text-[#566f70] leading-relaxed max-w-2xl">
              {oneLineInterpretation}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className={`${pill} bg-[#305455] text-white border-[#305455] font-semibold shadow-xs`}>
                {pct(primaryConf)} Confidence
              </span>
              <span className={`${pill} bg-[#eae7db] text-[#1a3334] border-[#e0ddcd] capitalize`}>
                Sentiment: {a.sentiment}
              </span>
              <span className={`${pill} bg-[#eae7db] text-[#1a3334] border-[#e0ddcd] capitalize`}>
                Tone: {a.linguistic_insights.tone}
              </span>
            </div>
          </div>

          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#d8e7e5] text-[#305455] flex items-center justify-center flex-shrink-0 border border-[#b9d6d3]">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        </div>

        {/* Secondary Emotions */}
        {v2 && !uncertain && v2.secondary.length > 0 && (
          <div className="pt-4 border-t border-[#e5e2d6]/70 space-y-2">
            <span className={eyebrow}>Secondary Emotions</span>
            <div className="flex flex-wrap gap-2 pt-1">
              {v2.secondary.map((s) => (
                <span
                  key={s.emotion}
                  className="inline-flex items-center gap-2 text-xs text-[#1a3334] bg-[#f9f8f4] border border-[#e5e2d6] rounded-full px-3.5 py-1.5 font-medium"
                >
                  <span>{cap(s.emotion)}</span>
                  <span className="text-[#305455] font-semibold">{pct(s.confidence)}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. SPEECH INSIGHTS (Unified Master Feature Section) */}
      <div className="bg-[#f9f8f4] border border-[#e5e2d6] rounded-3xl p-6 sm:p-8 space-y-8">
        {/* Feature Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e5e2d6] pb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d8e7e5] text-[#305455] text-xs font-semibold border border-[#b9d6d3] mb-1.5">
              <span className="w-2 h-2 rounded-full bg-[#305455]"></span>
              <span>Premium Feature</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#1a3334] tracking-tight">Speech Insights</h3>
          </div>
          <p className="text-xs sm:text-sm text-[#566f70] max-w-md italic">
            &ldquo;Voxera doesn&apos;t just tell you what emotion it detected — it shows you why, what your voice revealed, and whether your voice matched your words.&rdquo;
          </p>
        </div>

        {/* Feature Component 1: Speech vs Voice */}
        {v2 ? (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5e2d6] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-base text-[#1a3334]">Speech vs Voice Comparison</h4>
                <p className="text-xs text-[#566f70]">Comparing spoken content against vocal acoustics</p>
              </div>
              <span className={`${pill} font-semibold ${alignInfo.style} self-start sm:self-auto`}>
                Alignment: {alignInfo.label}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              {/* Text Signal */}
              <div className="rounded-xl border border-[#e5e2d6]/80 bg-[#f9f8f4] p-4 space-y-3">
                <span className={eyebrow}>Text Signal</span>
                {v2.text_signal ? (
                  <dl className="space-y-1.5">
                    <Row k="Text Emotion" val={`${cap(v2.text_signal.emotion)} (${pct(v2.text_signal.confidence)})`} />
                    <Row k="Text Sentiment" val={cap(v2.text_signal.sentiment)} />
                    <Row k="Tone" val={v2.text_signal.tone} />
                  </dl>
                ) : (
                  <p className="text-xs text-[#8a9e9e] italic">Text analysis unavailable.</p>
                )}
              </div>

              {/* Voice Signal */}
              <div className="rounded-xl border border-[#e5e2d6]/80 bg-[#f9f8f4] p-4 space-y-3">
                <span className={eyebrow}>Voice Signal</span>
                {v2.voice_signal ? (
                  <dl className="space-y-1.5">
                    <Row k="Vocal Emotion" val={`${cap(v2.voice_signal.emotion)} (${pct(v2.voice_signal.confidence)})`} />
                    {energy && <Row k="Vocal Energy" val={energy.level} />}
                    {rate && <Row k="Speech Rate" val={`${rate.level} (${rate.value})`} />}
                  </dl>
                ) : (
                  <p className="text-xs text-[#8a9e9e] italic">Voice features could not be measured.</p>
                )}
              </div>
            </div>

            {/* Explanation Note */}
            <div className="rounded-xl bg-[#305455] text-white p-4 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b9d6d3]">Comparison Synthesis</span>
              <p className="text-xs sm:text-sm text-[#d8e7e5] leading-relaxed">
                {v2.alignment_note}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-5 border border-[#e5e2d6] text-xs text-[#566f70]">
            <p>Multimodal comparison unavailable for this analysis record.</p>
          </div>
        )}

        {/* Feature Component 2: Voice Profile */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5e2d6] space-y-4">
          <div>
            <h4 className="font-bold text-base text-[#1a3334]">Voice Profile</h4>
            <p className="text-xs text-[#566f70]">Key acoustic characteristics measured from audio</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70">
              <span className="text-[#566f70] text-[11px] block font-medium">Pitch</span>
              <span className="font-bold text-sm text-[#1a3334] block mt-0.5">{Math.round(v.pitch)} Hz</span>
              <span className="text-[10px] text-[#566f70] mt-0.5 block">{pitchDesc?.level || "Measured"}</span>
            </div>

            <div className="bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70">
              <span className="text-[#566f70] text-[11px] block font-medium">Vocal Energy</span>
              <span className="font-bold text-sm text-[#1a3334] block mt-0.5">{energy?.level || "Normal"}</span>
              <span className="text-[10px] text-[#566f70] mt-0.5 block">{v.energy.toFixed(3)} RMS</span>
            </div>

            <div className="bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70">
              <span className="text-[#566f70] text-[11px] block font-medium">Speech Rate</span>
              <span className="font-bold text-sm text-[#1a3334] block mt-0.5">{rate?.level || "Steady"}</span>
              <span className="text-[10px] text-[#566f70] mt-0.5 block">{v.speech_rate} wpm</span>
            </div>

            <div className="bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70">
              <span className="text-[#566f70] text-[11px] block font-medium">Pause Frequency</span>
              <span className="font-bold text-sm text-[#1a3334] block mt-0.5">{pausesDesc?.level || "Normal"}</span>
              <span className="text-[10px] text-[#566f70] mt-0.5 block">{v.pauses} pauses</span>
            </div>

            <div className="bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70 col-span-2 sm:col-span-1">
              <span className="text-[#566f70] text-[11px] block font-medium">Vocal Variation</span>
              <span className="font-bold text-sm text-[#1a3334] block mt-0.5">{pitchVar?.level || "Dynamic"}</span>
              <span className="text-[10px] text-[#566f70] mt-0.5 block">{pitchVar?.value || "Measured"}</span>
            </div>
          </div>
        </div>

        {/* Feature Component 3: Why Voxera Detected This */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e5e2d6] space-y-4">
          <div>
            <h4 className="font-bold text-base text-[#1a3334]">Why Voxera Detected This</h4>
            <p className="text-xs text-[#566f70]">Explainable-AI breakdown of factors contributing to emotion detection</p>
          </div>

          {v2 ? (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-[#1a3334] font-medium leading-relaxed bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70">
                Voxera detected {cap(primaryName)} because {v2.summary.toLowerCase()}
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
                  className="text-xs sm:text-sm text-[#1a3334] bg-[#f9f8f4] p-3.5 rounded-xl border border-[#e5e2d6]/70 leading-relaxed"
                >
                  {reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Additional Context: Emotional Keywords & Other Emotions */}
      <div className="grid sm:grid-cols-2 gap-6">
        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold text-sm sm:text-base text-[#1a3334]">Emotional Keywords</h3>
          <p className="text-xs text-[#566f70]">Phrases from transcript influencing linguistic sentiment:</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {a.linguistic_insights.keywords.length > 0 ? (
              a.linguistic_insights.keywords.map((kw) => (
                <span
                  key={kw}
                  className="bg-[#d8e7e5]/70 text-[#305455] text-xs font-semibold px-3 py-1 rounded-full border border-[#b9d6d3]"
                >
                  {kw}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#8a9e9e] italic">No specific emotional keywords flagged.</span>
            )}
          </div>
        </div>

        <div className={`${card} space-y-3`}>
          <h3 className="font-semibold text-sm sm:text-base text-[#1a3334]">Speech Audio Reference</h3>
          <p className="text-xs text-[#566f70]">Transcript snippet and original audio metadata:</p>
          <p className="text-xs sm:text-sm text-[#1a3334] italic bg-[#f9f8f4] p-3 rounded-xl border border-[#e5e2d6]/70 line-clamp-3">
            &quot;{a.transcript}&quot;
          </p>
        </div>
      </div>

      {/* Collapsible: Full Emotion Probability Distribution */}
      <details className="bg-white/90 rounded-3xl border border-[#e5e2d6] shadow-xs px-6 py-4 group">
        <summary className="cursor-pointer text-sm font-semibold text-[#1a3334] select-none flex items-center justify-between">
          <span>Full Emotion Probability Distribution</span>
          <span className="text-xs text-[#566f70] font-normal group-open:hidden">Show details &rarr;</span>
        </summary>
        <div className="space-y-3 pt-4 border-t border-[#e5e2d6]/70 mt-3">
          {others.map(([name, val]) => (
            <div key={name} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#1a3334]">
                <span>{cap(name)}</span>
                <span className="text-[#305455] font-semibold">{pct(val)}</span>
              </div>
              <div className="h-1.5 w-full bg-[#f0eee4] rounded-full overflow-hidden">
                <div className="h-full bg-[#305455] rounded-full" style={{ width: `${val * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
