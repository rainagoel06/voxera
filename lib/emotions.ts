// Emotion taxonomy, grounded voice descriptors, multimodal fusion and alignment.
// Pure functions only: usable from both the API route and UI components.

export const EMOTIONS = [
  "happy", "sad", "angry", "fearful", "disgusted", "surprised", "neutral",
  "anxious", "frustrated", "excited", "calm", "confident", "nervous", "bored",
  "confused", "embarrassed", "relieved", "hopeful", "worried", "amused", "disappointed",
] as const;
export type Emotion = (typeof EMOTIONS)[number];
export type Scores = Partial<Record<Emotion, number>>;

const SYN: Record<string, Emotion> = {
  happiness: "happy", joy: "happy", joyful: "happy", glad: "happy", pleased: "happy",
  sadness: "sad", unhappy: "sad", sorrow: "sad",
  anger: "angry", mad: "angry", furious: "angry", irritated: "angry", annoyed: "angry",
  fear: "fearful", afraid: "fearful", scared: "fearful",
  disgust: "disgusted",
  surprise: "surprised", shocked: "surprised",
  anxiety: "anxious", tense: "anxious",
  frustration: "frustrated",
  excitement: "excited", enthusiastic: "excited",
  relaxed: "calm", composed: "calm",
  assured: "confident",
  nervousness: "nervous",
  boredom: "bored",
  confusion: "confused", puzzled: "confused",
  embarrassment: "embarrassed",
  relief: "relieved",
  hope: "hopeful", optimistic: "hopeful",
  worry: "worried", concerned: "worried",
  amusement: "amused", entertained: "amused",
  disappointment: "disappointed",
};

export function normEmotion(x: unknown): Emotion | null {
  const k = String(x ?? "").trim().toLowerCase();
  if ((EMOTIONS as readonly string[]).includes(k)) return k as Emotion;
  return SYN[k] ?? null;
}

export const emotionLabel = (e: string) => (e ? e[0].toUpperCase() + e.slice(1) : e);

const FAMILY: Record<Emotion, string> = {
  happy: "joy", excited: "joy", amused: "joy", relieved: "joy", hopeful: "joy",
  sad: "sorrow", disappointed: "sorrow",
  angry: "anger", frustrated: "anger", disgusted: "anger",
  fearful: "fear", anxious: "fear", nervous: "fear", worried: "fear",
  calm: "composed", confident: "composed",
  neutral: "neutral", surprised: "surprise", bored: "bored",
  confused: "confused", embarrassed: "embarrassed",
};

const POSITIVE = new Set<Emotion>(["happy", "excited", "amused", "relieved", "hopeful", "calm", "confident"]);
const NEUTRALISH = new Set<Emotion>(["neutral", "surprised"]);
const valence = (e: Emotion) => (POSITIVE.has(e) ? "positive" : NEUTRALISH.has(e) ? "neutral" : "negative");

export type Alignment = "Aligned" | "Partial" | "Mismatch" | "Unclear";

export function topOf(s: Scores): { emotion: Emotion; score: number } | null {
  let best: { emotion: Emotion; score: number } | null = null;
  for (const e of EMOTIONS) {
    const v = s[e] ?? 0;
    if (v > 0 && (!best || v > best.score)) best = { emotion: e, score: v };
  }
  return best;
}

export function alignment(text: Scores, voice: Scores): Alignment {
  const t = topOf(text);
  const v = topOf(voice);
  if (!t || !v || t.score < 0.25 || v.score < 0.25) return "Unclear";
  if (t.emotion === v.emotion || FAMILY[t.emotion] === FAMILY[v.emotion]) return "Aligned";
  const tn = t.emotion === "neutral";
  const vn = v.emotion === "neutral";
  if (tn !== vn) return "Mismatch";
  const tv = valence(t.emotion);
  const vv = valence(v.emotion);
  if (tv === "neutral" || vv === "neutral" || tv === vv) return "Partial";
  return "Mismatch";
}

/**
 * Combine per-modality evidence scores (0..1, independent per emotion).
 * Non-neutral emotions use a noisy-OR so agreement strengthens and a single
 * strong modality can carry. Neutral requires both modalities to look neutral,
 * because neutral wording says little about delivery (and vice versa).
 */
export function fuseScores(text: Scores, voice: Scores, wt: number, wv: number): Record<Emotion, number> {
  const out = {} as Record<Emotion, number>;
  for (const e of EMOTIONS) {
    const t = Math.min(1, (text[e] ?? 0) * wt);
    const v = Math.min(1, (voice[e] ?? 0) * wv);
    const s =
      e === "neutral"
        ? wt === 0 ? v : wv === 0 ? t : Math.sqrt(t * v)
        : 1 - (1 - t) * (1 - v);
    out[e] = Math.min(0.97, Math.round(s * 100) / 100);
  }
  return out;
}

export const textReliability = (words: number) => (words < 3 ? 0.3 : words < 8 ? 0.55 : words < 20 ? 0.8 : 0.95);
export const voiceReliability = (duration: number, voicedRatio: number) =>
  duration < 2 || voicedRatio < 0.2 ? 0.4 : 0.65;

// ---------- Grounded voice descriptors (derived only from measurements) ----------

export type VoiceKey = "energy" | "pitch_variation" | "speech_rate" | "pauses" | "pitch";
export type VoiceDescriptor = {
  key: VoiceKey;
  label: string;
  value: string;
  level: string;
  sentence: string;
};

export function describeVoice(f: {
  duration: number;
  pitch: number;
  pitch_variation: number;
  energy: number;
  energy_variation: number;
  voiced_ratio: number;
  pauses: number;
  speech_rate: number;
}): VoiceDescriptor[] {
  const voicedEnergy = f.energy / Math.max(f.voiced_ratio, 0.2);
  const energyLevel = voicedEnergy < 0.04 ? "Low" : voicedEnergy > 0.14 ? "Elevated" : "Typical";
  const cv = f.pitch > 0 ? f.pitch_variation / f.pitch : 0;
  const varLevel = cv < 0.1 ? "Flat" : cv > 0.25 ? "Highly varied" : "Typical";
  const rateLevel = f.speech_rate < 110 ? "Slow" : f.speech_rate > 170 ? "Fast" : "Typical";
  const ppm = f.pauses / Math.max(f.duration / 60, 0.1);
  const pauseLevel = ppm > 10 ? "Frequent" : ppm < 2 ? "Few" : "Typical";

  return [
    {
      key: "energy", label: "Energy", value: `${voicedEnergy.toFixed(3)} RMS`, level: energyLevel,
      sentence: `Vocal energy was ${energyLevel.toLowerCase()} (${voicedEnergy.toFixed(3)} RMS while speaking).`,
    },
    {
      key: "pitch_variation", label: "Pitch variation", value: `${Math.round(f.pitch_variation)} Hz spread`, level: varLevel,
      sentence: `Pitch variation was ${varLevel.toLowerCase()} (${Math.round(f.pitch_variation)} Hz spread around ${Math.round(f.pitch)} Hz).`,
    },
    {
      key: "speech_rate", label: "Speech rate", value: `${f.speech_rate} wpm`, level: rateLevel,
      sentence: `Speech rate was ${rateLevel.toLowerCase()} (${f.speech_rate} words per minute).`,
    },
    {
      key: "pauses", label: "Pauses", value: `${f.pauses} (${ppm.toFixed(1)}/min)`, level: pauseLevel,
      sentence: `Pauses were ${pauseLevel.toLowerCase()} (${f.pauses} pauses over half a second, ${ppm.toFixed(1)} per minute).`,
    },
    {
      key: "pitch", label: "Average pitch", value: `${Math.round(f.pitch)} Hz`, level: "Speaker-dependent",
      sentence: `Median pitch was ${Math.round(f.pitch)} Hz (not compared to a personal baseline).`,
    },
  ];
}

// ---------- Stored result shape (inside linguistic_insights.v2) ----------

export type EmotionScore = { emotion: string; confidence: number };
export type WhyEntry = { emotion: string; confidence: number; linguistic: string[]; vocal: string[] };

export type EmotionV2 = {
  version: 2;
  primary: EmotionScore;
  uncertain: boolean;
  secondary: EmotionScore[];
  text_signal: { emotion: string; confidence: number; sentiment: string; tone: string } | null;
  voice_signal: { emotion: string; confidence: number } | null;
  voice_profile: VoiceDescriptor[];
  alignment: Alignment;
  alignment_note: string;
  summary: string;
  why: WhyEntry[];
};
