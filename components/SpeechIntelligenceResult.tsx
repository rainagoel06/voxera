import type { SpeechIntelligenceData } from "@/lib/speech-intelligence";

export type SpeechIntelligenceRecord = {
  id: string;
  transcript: string;
  vocal_features: { pitch: number; energy: number; pauses: number; speech_rate: number };
  speech_intelligence?: SpeechIntelligenceData | null;
  created_at: string;
};

const cardStyle = "bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-xs space-y-5";
const eyebrowStyle = "text-xs font-semibold uppercase tracking-wider text-[#566f70]";
const badgeStyle = "text-xs font-medium px-3.5 py-1 rounded-full border";

const ALIGN_BADGES: Record<string, string> = {
  Aligned: "bg-[#d8e7e5] text-[#305455] border-[#b9d6d3]",
  "Moderate Alignment": "bg-[#eae7db] text-[#1a3334] border-[#e0ddcd]",
  Mismatch: "bg-[#f4ead4] text-[#6f531a] border-[#e7d6ac]",
};

function MetricCard({ title, value, subtitle }: { title: string; value: string; subtitle: string }) {
  return (
    <div className="bg-[#f9f8f4] p-4 rounded-2xl border border-[#e5e2d6]/70 space-y-1">
      <span className="text-[#566f70] text-xs font-medium block">{title}</span>
      <span className="font-bold text-base sm:text-lg text-[#1a3334] block">{value}</span>
      <span className="text-[11px] text-[#566f70] block">{subtitle}</span>
    </div>
  );
}

function PatternRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center text-xs sm:text-sm py-1.5 border-b border-[#e5e2d6]/60 last:border-0">
      <span className="text-[#566f70]">{label}</span>
      <span className="font-semibold text-[#1a3334]">{value}</span>
    </div>
  );
}

export default function SpeechIntelligenceResult({ a }: { a: SpeechIntelligenceRecord }) {
  const intel = a.speech_intelligence;
  const v = a.vocal_features;

  // Fallback defaults if old legacy analysis record
  const profile = intel?.voice_profile || {
    average_pitch: Math.round(v.pitch),
    pitch_variation: 25,
    vocal_energy: v.energy,
    vocal_energy_level: v.energy > 0.1 ? "Elevated" : "Moderate",
    speech_rate: v.speech_rate,
    pause_frequency: v.pauses,
    pauses_per_minute: Number((v.pauses / 0.5).toFixed(1)),
    average_pause_duration: 0.6,
    speaking_duration: 6.0,
    voice_stability: "High Stability",
    vocal_variation: "Steady / Moderate",
  };

  const patterns = intel?.speech_patterns || {
    speaking_pace: profile.speech_rate > 160 ? "Fast" : profile.speech_rate < 110 ? "Deliberate" : "Steady",
    sentence_length: "Balanced",
    repetition_count: 0,
    filler_words: [],
    pauses_hesitations: profile.pause_frequency > 4 ? "Frequent" : "Infrequent",
    speaking_consistency: "Highly Consistent",
    vocabulary_characteristics: ["Direct phrasing", "Clear structure"],
    clarity_indicators: ["Fluent articulation"],
  };

  const vsVoice = intel?.speech_vs_voice || {
    text_signal: "Neutral / objective topic",
    voice_signal: `${profile.vocal_energy_level} energy, ${profile.speech_rate} wpm`,
    alignment: "Aligned",
    alignment_explanation: "The linguistic content appears relatively neutral, while the vocal delivery shows steady intensity.",
  };

  const summary =
    intel?.speech_summary ||
    `The speaker maintains a ${profile.speech_rate} wpm pace with ${profile.pause_frequency} pauses across a ${profile.speaking_duration}s recording.`;

  const alignBadgeClass = ALIGN_BADGES[vsVoice.alignment] || ALIGN_BADGES.Aligned;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* 1. Speech Summary Banner Card */}
      <div className={`${cardStyle}`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#305455] text-white text-xs font-semibold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Speech Intelligence Analysis</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight pt-1">
              Speech Behavioral Profile
            </h2>

            <p className="text-xs sm:text-sm text-[#566f70] leading-relaxed max-w-2xl">
              Analysis of acoustic delivery, vocal profile, sentence patterns, and speech-to-voice alignment.
            </p>
          </div>

          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#d8e7e5] text-[#305455] flex items-center justify-center flex-shrink-0 border border-[#b9d6d3]">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
        </div>

        {/* Speech Summary Box */}
        <div className="rounded-2xl bg-[#f9f8f4] p-4 sm:p-5 border border-[#e5e2d6]/80 space-y-1.5">
          <span className={eyebrowStyle}>Executive Speech Summary</span>
          <p className="text-xs sm:text-sm text-[#1a3334] font-medium leading-relaxed">
            {summary}
          </p>
        </div>
      </div>

      {/* 2. Voice Profile Grid */}
      <div className={`${cardStyle}`}>
        <div>
          <h3 className="text-xl font-bold text-[#1a3334] tracking-tight">Voice Profile</h3>
          <p className="text-xs sm:text-sm text-[#566f70] mt-0.5">
            Acoustic metrics measuring pitch, cadence, vocal energy, and pause dynamics.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          <MetricCard title="Average Pitch" value={`${profile.average_pitch} Hz`} subtitle={`±${profile.pitch_variation} Hz variation`} />
          <MetricCard title="Vocal Energy" value={profile.vocal_energy_level} subtitle={`${profile.vocal_energy.toFixed(3)} RMS`} />
          <MetricCard title="Speech Rate" value={`${profile.speech_rate} wpm`} subtitle={`${profile.speaking_duration}s spoken duration`} />
          <MetricCard title="Pause Frequency" value={`${profile.pause_frequency} pauses`} subtitle={`${profile.pauses_per_minute}/min rate`} />
          <MetricCard title="Avg Pause Duration" value={`${profile.average_pause_duration}s`} subtitle="per pause interval" />
          <MetricCard title="Voice Stability" value={profile.voice_stability} subtitle={profile.vocal_variation} />
        </div>
      </div>

      {/* 3. Speech Patterns Analysis */}
      <div className={`${cardStyle}`}>
        <div>
          <h3 className="text-xl font-bold text-[#1a3334] tracking-tight">Speech Patterns</h3>
          <p className="text-xs sm:text-sm text-[#566f70] mt-0.5">
            Behavioral analysis of cadence, sentence structure, hesitations, and vocabulary.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 pt-1">
          <div className="bg-[#f9f8f4] p-4 sm:p-5 rounded-2xl border border-[#e5e2d6]/80 space-y-2">
            <span className={eyebrowStyle}>Delivery &amp; Cadence</span>
            <PatternRow label="Speaking Pace" value={patterns.speaking_pace} />
            <PatternRow label="Sentence Structure" value={patterns.sentence_length} />
            <PatternRow label="Speaking Consistency" value={patterns.speaking_consistency} />
            <PatternRow label="Pauses &amp; Hesitations" value={patterns.pauses_hesitations} />
          </div>

          <div className="bg-[#f9f8f4] p-4 sm:p-5 rounded-2xl border border-[#e5e2d6]/80 space-y-3">
            <span className={eyebrowStyle}>Language &amp; Fillers</span>
            <div className="space-y-1">
              <span className="text-xs text-[#566f70] block">Filler Words / Repetitions:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {patterns.filler_words.length > 0 ? (
                  patterns.filler_words.map((fw) => (
                    <span key={fw} className="text-xs bg-[#eae7db] text-[#1a3334] px-2.5 py-1 rounded-md border border-[#e0ddcd]">
                      &quot;{fw}&quot;
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#566f70] font-medium">None detected ({patterns.repetition_count} repetitions)</span>
                )}
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <span className="text-xs text-[#566f70] block">Vocabulary Characteristics:</span>
              <div className="flex flex-wrap gap-1.5">
                {patterns.vocabulary_characteristics.map((vc) => (
                  <span key={vc} className="text-xs bg-[#d8e7e5]/70 text-[#305455] font-semibold px-2.5 py-1 rounded-md border border-[#b9d6d3]">
                    {vc}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Speech vs Voice (Content vs Delivery Comparison) */}
      <div className={`${cardStyle}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[#1a3334] tracking-tight">Speech vs Voice Comparison</h3>
            <p className="text-xs sm:text-sm text-[#566f70] mt-0.5">
              Comparing what the speaker said against how they sounded.
            </p>
          </div>
          <span className={`${badgeStyle} ${alignBadgeClass} font-semibold self-start sm:self-auto`}>
            Result: {vsVoice.alignment}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-1">
          <div className="rounded-2xl border border-[#e5e2d6]/80 bg-[#f9f8f4] p-4 space-y-2">
            <span className={eyebrowStyle}>What the speaker said (Text)</span>
            <p className="text-xs sm:text-sm text-[#1a3334] font-semibold">{vsVoice.text_signal}</p>
          </div>

          <div className="rounded-2xl border border-[#e5e2d6]/80 bg-[#f9f8f4] p-4 space-y-2">
            <span className={eyebrowStyle}>How the speaker sounded (Voice)</span>
            <p className="text-xs sm:text-sm text-[#1a3334] font-semibold">{vsVoice.voice_signal}</p>
          </div>
        </div>

        {/* Alignment Explanation */}
        <div className="rounded-2xl bg-[#305455] text-white p-4 sm:p-5 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b9d6d3]">Objective Delivery Analysis</span>
          <p className="text-xs sm:text-sm text-[#d8e7e5] leading-relaxed">
            {vsVoice.alignment_explanation}
          </p>
          <p className="text-[11px] text-[#b9d6d3]/80 italic pt-1">
            Note: Speech and voice alignment compares vocal delivery intensity relative to textual content. It does not infer deception or intent.
          </p>
        </div>
      </div>
    </div>
  );
}
