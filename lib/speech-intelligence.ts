// Speech Intelligence data types & pattern analysis engine.
// Completely separate from Emotion Analysis.

export type VoiceProfileData = {
  average_pitch: number; // Hz
  pitch_variation: number; // Hz spread
  vocal_energy: number; // RMS
  vocal_energy_level: "Low" | "Moderate" | "Elevated" | "High";
  speech_rate: number; // wpm
  pause_frequency: number; // count
  pauses_per_minute: number;
  average_pause_duration: number; // seconds
  speaking_duration: number; // seconds
  voice_stability: "High Stability" | "Moderate Stability" | "Dynamic / Variable";
  vocal_variation: "Expressive / Dynamic" | "Steady / Moderate" | "Controlled / Monotone";
};

export type SpeechPatternData = {
  speaking_pace: "Deliberate" | "Steady" | "Brisk" | "Fast";
  sentence_length: "Concise" | "Balanced" | "Extended";
  repetition_count: number;
  filler_words: string[];
  pauses_hesitations: "Infrequent" | "Moderate" | "Frequent";
  speaking_consistency: "Highly Consistent" | "Moderate" | "Variable Cadence";
  vocabulary_characteristics: string[];
  clarity_indicators: string[];
};

export type SpeechVsVoiceData = {
  text_signal: string; // What the speaker said (e.g. "Neutral / objective language")
  voice_signal: string; // How the speaker sounded (e.g. "Elevated energy + fast rate")
  alignment: "Aligned" | "Moderate Alignment" | "Mismatch";
  alignment_explanation: string; // Objective, neutral phrasing (e.g. "The linguistic content appears relatively neutral, while the vocal delivery shows elevated intensity.")
};

export type SpeechIntelligenceData = {
  voice_profile: VoiceProfileData;
  speech_patterns: SpeechPatternData;
  speech_vs_voice: SpeechVsVoiceData;
  speech_summary: string;
};

/**
 * Computes deterministic voice profile & speech pattern metrics from audio measurements & transcript
 */
export function computeSpeechIntelligence(
  feat: {
    pitch?: number;
    pitch_variation?: number;
    energy?: number;
    energy_variation?: number;
    voiced_ratio?: number;
    pauses?: number;
    duration?: number;
    speech_rate?: number;
  },
  transcript: string
): VoiceProfileData {
  const duration = Math.max(1, Number(feat.duration) || 5);
  const pitch = Math.round(feat.pitch ?? 145);
  const pitchVar = Math.round(feat.pitch_variation ?? 25);
  const energy = Number((feat.energy ?? 0.08).toFixed(3));
  const voicedRatio = Math.max(0.1, feat.voiced_ratio ?? 0.6);
  const pauses = feat.pauses ?? 1;

  const words = transcript.split(/\s+/).filter(Boolean).length;
  const spokenSeconds = Math.max(1, duration * voicedRatio);
  const speechRate = feat.speech_rate || Math.round(words / (spokenSeconds / 60));

  const pausesPerMin = Number((pauses / (duration / 60)).toFixed(1));
  const totalPauseTime = Math.max(0, duration - spokenSeconds);
  const avgPauseDuration = pauses > 0 ? Number((totalPauseTime / pauses).toFixed(1)) : 0.5;

  const energyLevel: VoiceProfileData["vocal_energy_level"] =
    energy > 0.15 ? "High" : energy > 0.1 ? "Elevated" : energy > 0.04 ? "Moderate" : "Low";

  const pitchCv = pitch > 0 ? pitchVar / pitch : 0;
  const vocalVar: VoiceProfileData["vocal_variation"] =
    pitchCv > 0.25 ? "Expressive / Dynamic" : pitchCv < 0.1 ? "Controlled / Monotone" : "Steady / Moderate";

  const stability: VoiceProfileData["voice_stability"] =
    pitchCv < 0.15 && (feat.energy_variation ?? 0) < 0.05
      ? "High Stability"
      : pitchCv > 0.3
      ? "Dynamic / Variable"
      : "Moderate Stability";

  return {
    average_pitch: pitch,
    pitch_variation: pitchVar,
    vocal_energy: energy,
    vocal_energy_level: energyLevel,
    speech_rate: speechRate,
    pause_frequency: pauses,
    pauses_per_minute: pausesPerMin,
    average_pause_duration: avgPauseDuration,
    speaking_duration: Number(duration.toFixed(1)),
    voice_stability: stability,
    vocal_variation: vocalVar,
  };
}
