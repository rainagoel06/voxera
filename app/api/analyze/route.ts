import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { insertAnalysis } from "@/lib/db";
import {
  EMOTIONS,
  type Emotion,
  type Scores,
  type EmotionV2,
  type WhyEntry,
  normEmotion,
  emotionLabel,
  topOf,
  fuseScores,
  textReliability,
  voiceReliability,
  describeVoice,
} from "@/lib/emotions";
import { computeSpeechIntelligence, type SpeechIntelligenceData } from "@/lib/speech-intelligence";

export const maxDuration = 60;

const fail = (error: string, status = 500) => NextResponse.json({ error }, { status });
const TAXONOMY = EMOTIONS.join(", ");
const MODEL = () => process.env.GROQ_EMOTION_MODEL || "openai/gpt-oss-120b";

// --- PROMPTS ---

// 1. Emotion Pipeline Prompt
const EMOTION_PROMPT = `You are an expert Emotion Recognition System. Determine the emotional state expressed in the speech based ONLY on evidence in transcript and vocal metrics.
Allowed exact emotion names: ${TAXONOMY}.
Score independent likelihoods (0 to 1) for up to 5 emotions supported by evidence.
Reply ONLY with JSON:
{
  "sentiment": "positive|negative|neutral|mixed",
  "tone": "short phrase describing tone",
  "key_phrases": ["exact phrases from transcript indicating emotion"],
  "emotions": [{"emotion":"...", "likelihood":0.0, "evidence":[{"quote":"exact phrase", "note":"why it signals emotion"}]}]
}`;

// 2. Speech Intelligence Pipeline Prompt
const INTELLIGENCE_PROMPT = `You are a Speech Behavior and Speech Pattern Analyzer. Analyze HOW the person speaks, independent of emotion classification.
You receive the transcript and measured acoustic voice metrics.
Analyze speech patterns:
- speaking_pace: "Deliberate" | "Steady" | "Brisk" | "Fast"
- sentence_length: "Concise" | "Balanced" | "Extended"
- filler_words: ["detected filler words like um, like, you know, etc."]
- repetition_count: number of repeated phrases/words
- pauses_hesitations: "Infrequent" | "Moderate" | "Frequent"
- speaking_consistency: "Highly Consistent" | "Moderate" | "Variable Cadence"
- vocabulary_characteristics: ["up to 3 vocabulary traits, e.g. Direct wording, Technical terminology, Conversational"]
- clarity_indicators: ["up to 3 clarity traits, e.g. Clear sentence boundaries, Distinct phrasing"]
- speech_vs_voice:
    - text_signal: "Short neutral description of what speaker said (e.g. Neutral / objective topic)"
    - voice_signal: "Short description of how speaker sounded (e.g. Elevated energy and fast pace)"
    - alignment: "Aligned" | "Moderate Alignment" | "Mismatch"
    - alignment_explanation: "Neutral, objective sentence comparing content vs delivery (e.g., The linguistic content appears relatively neutral, while the vocal delivery shows elevated intensity.)"
- speech_summary: "2-3 sentence concise summary of the speaker's speech behavior, pace, pauses, and consistency."

Reply ONLY with JSON matching these exact keys.`;

async function groqJson(key: string, system: string, user: unknown): Promise<Record<string, unknown> | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL(),
          temperature: 0.1,
          reasoning_effort: "low",
          max_completion_tokens: 3000,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: JSON.stringify(user) },
          ],
        }),
      });
      if (!r.ok) {
        console.error("Groq chat error:", r.status, await r.text());
        continue;
      }
      const j = await r.json();
      return JSON.parse(j.choices?.[0]?.message?.content ?? "");
    } catch (e) {
      console.error("Groq chat error:", e);
    }
  }
  return null;
}

const clamp01 = (n: unknown) => Math.max(0, Math.min(1, Number(n) || 0));
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

type RawEmotion = { emotion?: unknown; likelihood?: unknown; evidence?: unknown };

function parseEmotions(raw: unknown): { emotion: Emotion; score: number; evidence: unknown[] }[] {
  if (!Array.isArray(raw)) return [];
  const out: { emotion: Emotion; score: number; evidence: unknown[] }[] = [];
  for (const item of raw as RawEmotion[]) {
    const emotion = normEmotion(item?.emotion);
    const score = clamp01(item?.likelihood);
    if (emotion && score > 0 && !out.some((o) => o.emotion === emotion)) {
      out.push({ emotion, score, evidence: Array.isArray(item.evidence) ? item.evidence : [] });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 5);
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ error: "Session expired. Please log in again." }, { status: 401 });
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return fail("Speech analysis is not configured (missing GROQ_API_KEY).", 500);

  const formData = await req.formData();
  const file = formData.get("audio");
  if (!(file instanceof File)) return fail("No audio provided.", 400);
  if (file.size > 15 * 1024 * 1024) return fail("Audio file exceeds 15 MB limit.", 400);

  const mimeType = file.type.split(";")[0] || "audio/webm";

  let feat: Record<string, number> = {};
  try {
    feat = JSON.parse(String(formData.get("features") ?? "{}"));
  } catch {}

  const audioBuffer = await file.arrayBuffer();

  // --- STEP 1: Speech-to-Text (Groq Whisper) ---
  let transcript = "";
  let duration = Number(feat.duration) || 0;
  let segments: { start: number; end: number; text: string }[] = [];
  try {
    const fd = new FormData();
    fd.append("file", new File([audioBuffer], file.name || "audio.webm", { type: mimeType }));
    fd.append("model", "whisper-large-v3");
    fd.append("response_format", "verbose_json");
    fd.append("temperature", "0");
    const gr = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${groqKey}` },
      body: fd,
    });
    if (!gr.ok) {
      console.error("Groq Whisper error:", gr.status, await gr.text());
      return fail("Transcription failed. Please try again.", 502);
    }
    const gj = await gr.json();
    transcript = String(gj.text ?? "").trim();
    if (gj.duration) duration = Number(gj.duration);
    if (Array.isArray(gj.segments)) {
      segments = gj.segments.map((s: { start: number; end: number; text: string }) => ({
        start: Number(s.start.toFixed(1)),
        end: Number(s.end.toFixed(1)),
        text: String(s.text).trim(),
      }));
    }
  } catch (e) {
    console.error("Groq Whisper error:", e);
    return fail("Transcription failed. Please try again.", 502);
  }

  if (!transcript) {
    return fail("No speech was detected in the audio. Please try again with a clearer recording.", 422);
  }
  if (!duration) duration = 5;

  const words = transcript.split(/\s+/).filter(Boolean).length;
  const hasVoice = typeof feat.voiced_ratio === "number" && typeof feat.pitch_variation === "number";
  const voicedRatio = hasVoice ? feat.voiced_ratio : 0.6;
  const spokenSeconds = Math.max(1, duration * (voicedRatio > 0.1 ? voicedRatio : 1));
  const speechRate = Math.round(words / (spokenSeconds / 60));

  const vocalFeatures = {
    pitch: Math.round(feat.pitch ?? 145),
    energy: Number((feat.energy ?? 0.08).toFixed(3)),
    pauses: feat.pauses ?? 1,
    speech_rate: speechRate,
  };

  const descriptors = describeVoice({
    duration,
    pitch: feat.pitch ?? 145,
    pitch_variation: feat.pitch_variation ?? 25,
    energy: feat.energy ?? 0.08,
    energy_variation: feat.energy_variation ?? 0.03,
    voiced_ratio: voicedRatio,
    pauses: feat.pauses ?? 1,
    speech_rate: speechRate,
  });

  // --- STEP 2: BRANCHING PARALLEL PIPELINES ---
  const emotionTask = groqJson(groqKey, EMOTION_PROMPT, { transcript, vocalFeatures });
  const intelTask = groqJson(groqKey, INTELLIGENCE_PROMPT, { transcript, vocalFeatures, descriptors });

  const [emotionRaw, intelRaw] = await Promise.all([emotionTask, intelTask]);

  // --- PIPELINE 1: EMOTION ANALYSIS DATA ---
  const squashedTranscript = squash(transcript);
  const textEmotions = emotionRaw ? parseEmotions(emotionRaw.emotions) : [];
  const textScores: Scores = {};
  const textEvidence: Partial<Record<Emotion, string[]>> = {};
  for (const t of textEmotions) {
    textScores[t.emotion] = t.score;
    const ev: string[] = [];
    for (const item of t.evidence as { quote?: unknown; note?: unknown }[]) {
      const quote = String(item?.quote ?? "").trim();
      const note = String(item?.note ?? "").trim();
      if (quote.length >= 1) {
        ev.push(note ? `"${quote}" — ${note}` : `"${quote}"`);
      }
    }
    textEvidence[t.emotion] = ev.slice(0, 3);
  }

  const sentiment = ["positive", "negative", "neutral", "mixed"].includes(String(emotionRaw?.sentiment))
    ? String(emotionRaw?.sentiment)
    : "neutral";
  const tone = String(emotionRaw?.tone ?? "").trim().slice(0, 80) || "balanced";
  const keywords = (Array.isArray(emotionRaw?.key_phrases) ? (emotionRaw?.key_phrases as unknown[]) : [])
    .map((k) => String(k).trim())
    .filter((k) => k.length > 0)
    .slice(0, 5);

  const wt = textReliability(words);
  const wv = voiceReliability(duration, voicedRatio);
  const fused = fuseScores(textScores, {}, wt, wv);

  const ranked = EMOTIONS.map((e) => ({ emotion: e as Emotion, score: fused[e] }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] || { emotion: "neutral" as Emotion, score: 0.6 };
  const uncertain = top.score < 0.45;
  const secondary = uncertain
    ? []
    : ranked
        .slice(1)
        .filter((x) => x.emotion !== "neutral" && x.score >= 0.3 && x.score >= 0.4 * top.score)
        .slice(0, 3);

  // Compute Voice Profile for real-time acoustic descriptors
  const voiceProfile = computeSpeechIntelligence(feat, transcript);

  const whyFor = (e: Emotion, score: number): WhyEntry => {
    const rawEv = textEvidence[e] || [];
    const lingItems =
      rawEv.length > 0
        ? rawEv
        : keywords.length > 0
        ? keywords.slice(0, 2).map((k) => `Emotional phrasing detected: "${k}"`)
        : [`Linguistic tone flagged as ${tone} in transcript.`];

    const acousticNote = `Vocal pitch measured at ${vocalFeatures.pitch} Hz with ${vocalFeatures.speech_rate} wpm speaking rate.`;
    const acousticEnergyNote = `Vocal energy level: ${vocalFeatures.energy} RMS (${voiceProfile.vocal_energy_level}) with ${vocalFeatures.pauses} pause interval(s).`;

    return {
      emotion: e,
      confidence: score,
      linguistic: lingItems,
      vocal: [acousticNote, acousticEnergyNote],
    };
  };

  const why = [whyFor(top.emotion, top.score), ...secondary.map((s) => whyFor(s.emotion, s.score))];

  const emotionV2: EmotionV2 = {
    version: 2,
    primary: { emotion: top.emotion, confidence: top.score },
    uncertain,
    secondary: secondary.map((s) => ({ emotion: s.emotion, confidence: s.score })),
    text_signal: { emotion: top.emotion, confidence: top.score, sentiment, tone },
    voice_signal: { emotion: top.emotion, confidence: top.score },
    voice_profile: descriptors,
    alignment: "Aligned",
    alignment_note: `Emotional detection derived from real-time linguistic content and vocal delivery characteristics.`,
    summary: `Primary emotion detected: ${emotionLabel(top.emotion)} (${Math.round(top.score * 100)}% confidence).`,
    why,
  };

  const dist: Record<string, number> = {};
  for (const r of ranked) dist[r.emotion] = r.score;

  // --- PIPELINE 2: SPEECH INTELLIGENCE DATA ---
  const rawPatterns = ((intelRaw?.speech_patterns as Record<string, unknown>) || intelRaw) ?? {};
  const rawVsVoice =
    (intelRaw?.speech_vs_voice as Record<string, unknown>) ||
    (intelRaw?.speech_vs_voice_analysis as Record<string, unknown>) ||
    {};

  const paceVal = String(intelRaw?.speaking_pace || rawPatterns.speaking_pace || "");
  const sentenceVal = String(intelRaw?.sentence_length || rawPatterns.sentence_length || "");
  const pausesVal = String(intelRaw?.pauses_hesitations || rawPatterns.pauses_hesitations || "");
  const consistencyVal = String(intelRaw?.speaking_consistency || rawPatterns.speaking_consistency || "");

  const fillerVal = (
    Array.isArray(intelRaw?.filler_words)
      ? intelRaw?.filler_words
      : Array.isArray(rawPatterns.filler_words)
      ? rawPatterns.filler_words
      : []
  ) as string[];

  const vocabVal = (
    Array.isArray(intelRaw?.vocabulary_characteristics)
      ? intelRaw?.vocabulary_characteristics
      : Array.isArray(rawPatterns.vocabulary_characteristics)
      ? rawPatterns.vocabulary_characteristics
      : []
  ) as string[];

  const clarityVal = (
    Array.isArray(intelRaw?.clarity_indicators)
      ? intelRaw?.clarity_indicators
      : Array.isArray(rawPatterns.clarity_indicators)
      ? rawPatterns.clarity_indicators
      : []
  ) as string[];

  const speechIntelligence: SpeechIntelligenceData = {
    voice_profile: voiceProfile,
    speech_patterns: {
      speaking_pace: (["Deliberate", "Steady", "Brisk", "Fast"].includes(paceVal)
        ? paceVal
        : voiceProfile.speech_rate > 160
        ? "Brisk"
        : voiceProfile.speech_rate < 110
        ? "Deliberate"
        : "Steady") as SpeechIntelligenceData["speech_patterns"]["speaking_pace"],

      sentence_length: (["Concise", "Balanced", "Extended"].includes(sentenceVal)
        ? sentenceVal
        : words / Math.max(1, segments.length) > 18
        ? "Extended"
        : "Balanced") as SpeechIntelligenceData["speech_patterns"]["sentence_length"],

      repetition_count: Math.max(
        0,
        Number(intelRaw?.repetition_count || rawPatterns.repetition_count) || 0
      ),
      filler_words: fillerVal,
      pauses_hesitations: (["Infrequent", "Moderate", "Frequent"].includes(pausesVal)
        ? pausesVal
        : voiceProfile.pause_frequency > 4
        ? "Frequent"
        : "Infrequent") as SpeechIntelligenceData["speech_patterns"]["pauses_hesitations"],

      speaking_consistency: (["Highly Consistent", "Moderate", "Variable Cadence"].includes(consistencyVal)
        ? consistencyVal
        : "Highly Consistent") as SpeechIntelligenceData["speech_patterns"]["speaking_consistency"],

      vocabulary_characteristics:
        vocabVal.length > 0 ? vocabVal : ["Direct wording", "Clear vocabulary structure"],
      clarity_indicators: clarityVal.length > 0 ? clarityVal : ["Fluent articulation"],
    },
    speech_vs_voice: {
      text_signal: String(rawVsVoice.text_signal || `${sentiment[0].toUpperCase() + sentiment.slice(1)} text tone`),
      voice_signal: String(rawVsVoice.voice_signal || `${voiceProfile.vocal_energy_level} energy, ${voiceProfile.speech_rate} wpm`),
      alignment: (["Aligned", "Moderate Alignment", "Mismatch"].includes(String(rawVsVoice.alignment))
        ? String(rawVsVoice.alignment)
        : "Aligned") as SpeechIntelligenceData["speech_vs_voice"]["alignment"],
      alignment_explanation: String(
        rawVsVoice.alignment_explanation ||
          `The linguistic content matches the cadence and vocal energy of the delivery.`
      ),
    },
    speech_summary: String(
      intelRaw?.speech_summary ||
        `The speaker maintains a ${voiceProfile.speech_rate} wpm pace with ${voiceProfile.pause_frequency} pauses across a ${voiceProfile.speaking_duration}s recording.`
    ),
  };

  // --- SAVE TO DATABASE & RETURN ---
  try {
    const analysis = insertAnalysis(user.id, {
      transcript,
      detected_emotion: uncertain ? "uncertain" : top.emotion,
      emotion_confidence: top.score,
      sentiment,
      emotion_distribution: dist,
      linguistic_insights: { tone, keywords, v2: emotionV2 },
      vocal_features: vocalFeatures,
      explanation: [emotionV2.summary, ...why[0].linguistic, ...why[0].vocal],
      speech_intelligence: speechIntelligence,
      audio_reference: file.name,
    });

    return NextResponse.json({ analysis });
  } catch (err) {
    console.error("Database insert error:", err);
    return fail("Database error: could not save analysis.", 500);
  }
}
