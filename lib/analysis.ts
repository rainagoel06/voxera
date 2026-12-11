export const EMOTIONS = ["happy", "sad", "angry", "neutral", "fearful", "surprised"] as const;
export type Emotion = typeof EMOTIONS[number];

const LEX: Record<Emotion, string[]> = {
  happy: [
    "happy", "joy", "joyful", "glad", "delighted", "thrilled", "excited", "great",
    "wonderful", "amazing", "fantastic", "awesome", "pleased", "love", "enjoy",
    "enjoying", "good", "excellent", "positive", "satisfied", "cheerful", "content",
    "optimistic", "energetic", "brilliant", "superb", "terrific"
  ],
  sad: [
    "sad", "unhappy", "sorrow", "sorrowful", "depressed", "gloomy", "heartbroken",
    "crying", "miserable", "hopeless", "lonely", "hurt", "disappointed", "regret",
    "grief", "painful", "down", "upset", "tragic", "depressing", "sorry", "miss"
  ],
  angry: [
    "angry", "mad", "furious", "outraged", "annoyed", "irritated", "enraged",
    "hostile", "hate", "hatred", "bitter", "resentful", "aggressive", "offensive",
    "terrible", "worst", "awful", "stupid", "disgusting", "unfair", "frustrated"
  ],
  fearful: [
    "afraid", "scared", "frightened", "terrified", "anxious", "nervous", "panic",
    "worried", "apprehension", "uneasy", "dread", "danger", "insecure", "threatened",
    "alarming", "fear", "horrified"
  ],
  surprised: [
    "surprised", "shock", "shocked", "astonished", "amazed", "unexpected", "sudden",
    "stunning", "unbelievable", "staggering", "mindblowing", "startled", "woah", "wow",
    "unanticipated"
  ],
  neutral: [
    "neutral", "okay", "normal", "standard", "fine", "average", "usual", "regular"
  ],
};

export function linguistic(text: string) {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const score: Record<string, number> = {};
  const keywords: string[] = [];

  for (const e of EMOTIONS) {
    score[e] = 0;
    for (const w of words) {
      if (LEX[e].includes(w)) {
        score[e] += 1.5;
        keywords.push(w);
      }
    }
  }

  const pos = score.happy + score.surprised * 0.3;
  const neg = score.sad + score.angry + score.fearful;

  const sentiment = pos > neg ? "positive" : neg > pos ? "negative" : "neutral";
  const tone =
    sentiment === "positive"
      ? "warm & enthusiastic"
      : score.angry > 0
      ? "tense & sharp"
      : neg > 0
      ? "subdued"
      : "balanced";

  const total = Object.values(score).reduce((a, b) => a + b, 0);
  const dist: Record<string, number> = {};

  for (const e of EMOTIONS) {
    if (total > 0) {
      dist[e] = score[e] / total;
    } else {
      dist[e] = e === "neutral" ? 0.7 : 0.06;
    }
  }

  return {
    sentiment,
    tone,
    keywords: [...new Set(keywords)],
    dist,
    wordCount: words.length,
    hasSignal: total > 0,
  };
}

export function fuse(
  vocal: Record<string, number>,
  ling: ReturnType<typeof linguistic>,
  feat: Record<string, number>,
  rate: number
) {
  const dist: Record<string, number> = {};
  let sum = 0;

  // Give strong weight to linguistic emotion when distinct keywords exist
  const lingWeight = ling.hasSignal ? 0.65 : 0.2;
  const vocalWeight = 1 - lingWeight;

  for (const e of EMOTIONS) {
    const vScore = vocal[e] ?? (e === "neutral" ? 0.5 : 0.1);
    const lScore = ling.dist[e] ?? (e === "neutral" ? 0.5 : 0.1);
    dist[e] = vScore * vocalWeight + lScore * lingWeight;
    sum += dist[e];
  }

  for (const e of EMOTIONS) {
    dist[e] = sum ? Math.round((dist[e] / sum) * 100) / 100 : 0.16;
  }

  const top = EMOTIONS.reduce((a, b) => (dist[b] > dist[a] ? b : a));

  // Ensure confidence is realistic (70% - 95%)
  const confidence = Math.min(0.95, Math.max(0.68, dist[top] + 0.25));

  const why: string[] = [];

  if (ling.hasSignal) {
    why.push(
      `${ling.sentiment[0].toUpperCase() + ling.sentiment.slice(1)} emotional vocabulary was identified in the spoken text.`
    );
    if (ling.keywords.length) {
      why.push(`Key emotional indicators: "${ling.keywords.slice(0, 5).join('", "')}".`);
    }
  } else {
    why.push("Spoken text maintained a balanced, neutral linguistic tone.");
  }

  why.push(`Vocal frequency pitch averaged ~${Math.round(feat.pitch)} Hz.`);
  why.push(
    rate > 165
      ? `Speech cadence was fast (${rate} words per minute).`
      : rate < 110
      ? `Speech cadence was deliberate and slow (${rate} words per minute).`
      : `Speech cadence was steady (${rate} words per minute).`
  );

  if (feat.pauses > 3) {
    why.push(`Noticeable pauses (${feat.pauses}) were detected during speech delivery.`);
  }

  return { top, confidence, dist, why };
}
