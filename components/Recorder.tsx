"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { type A } from "./Result";

async function extractAudioFeatures(blob: Blob) {
  let ctx: AudioContext | null = null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AudioCtx();
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const channelData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;
    const windowSize = Math.floor(sampleRate * 0.05);

    let sumRms = 0;
    let pauses = 0;
    let quietWindows = 0;
    const pitches: number[] = [];
    const rmsList: number[] = [];

    for (let i = 0; i + windowSize <= channelData.length; i += windowSize) {
      let energySum = 0;
      for (let j = 0; j < windowSize; j++) {
        energySum += channelData[i + j] ** 2;
      }
      const rms = Math.sqrt(energySum / windowSize);
      sumRms += rms;
      rmsList.push(rms);

      if (rms < 0.01) {
        quietWindows++;
        if (quietWindows === 10) pauses++;
      } else {
        quietWindows = 0;
        if (pitches.length < 200 && (i / windowSize) % 4 === 0) {
          let bestCorrelation = 0;
          let bestLag = 0;
          const minLag = Math.floor(sampleRate / 400);
          const maxLag = Math.floor(sampleRate / 70);

          for (let lag = minLag; lag < maxLag; lag++) {
            let correlation = 0;
            for (let j = 0; j < windowSize - lag; j++) {
              correlation += channelData[i + j] * channelData[i + j + lag];
            }
            if (correlation > bestCorrelation) {
              bestCorrelation = correlation;
              bestLag = lag;
            }
          }
          if (bestLag && bestCorrelation > energySum * 0.3) {
            pitches.push(sampleRate / bestLag);
          }
        }
      }
    }

    const totalWindows = Math.floor(channelData.length / windowSize) || 1;
    const std = (arr: number[]) => {
      if (arr.length < 2) return 0;
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
    };
    const pitchStd = std(pitches);
    const voiced = rmsList.filter((r) => r >= 0.01);
    const energyStd = std(voiced);
    pitches.sort((a, b) => a - b);
    const medianPitch = pitches[Math.floor(pitches.length / 2)] ?? 145;

    return {
      duration: audioBuffer.duration,
      energy: sumRms / totalWindows,
      pauses,
      pitch: medianPitch,
      pitch_variation: pitchStd,
      energy_variation: energyStd,
      voiced_ratio: voiced.length / totalWindows,
    };
  } catch {
    // Features could not be measured: return nothing rather than fake values.
    return {} as Record<string, number>;
  } finally {
    await ctx?.close().catch(() => {});
  }
}

const WORKFLOW_STEPS = [
  "Record / Upload",
  "Transcribe Speech",
  "Analyze Voice",
  "Analyze Language",
  "Generate Insights",
];

export default function Recorder() {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [currentStep, setCurrentStep] = useState(-1);
  const [analysisResult, setAnalysisResult] = useState<A | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isRecording) {
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  async function startRecording() {
    setError("");
    setAnalysisResult(null);
    setBlob(null);
    setAudioUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        setBlob(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setError("Microphone permission denied or audio device unavailable.");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setAnalysisResult(null);
    if (file) {
      setBlob(file);
      setAudioUrl(URL.createObjectURL(file));
    }
  }

  async function runAnalysis() {
    if (!blob) return;
    setError("");
    setAnalysisResult(null);
    setCurrentStep(1);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => Math.min(prev + 1, WORKFLOW_STEPS.length - 1));
    }, 1500);

    try {
      const features = await extractAudioFeatures(blob);
      const formData = new FormData();
      formData.append("audio", blob, (blob as File).name ?? "speech_recording.webm");
      formData.append("features", JSON.stringify(features));

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Analysis failed.");

      setAnalysisResult(json.analysis);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
      setAnalysisResult(null);
    } finally {
      clearInterval(stepTimer);
      setCurrentStep(-1);
    }
  }

  function clearAudio() {
    setBlob(null);
    setAudioUrl(null);
    setAnalysisResult(null);
    setError("");
    setCurrentStep(-1);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Workflow Visual Progress Banner */}
      <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 border border-[#e5e2d6] shadow-xs">
        <h4 className="text-xs font-semibold text-[#566f70] uppercase tracking-wider mb-4">
          Speech Emotion Processing Workflow
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {WORKFLOW_STEPS.map((stepLabel, idx) => {
            const isDone = currentStep > idx || (currentStep === -1 && analysisResult !== null);
            const isCurrent = currentStep === idx;
            return (
              <div
                key={stepLabel}
                className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                  isCurrent
                    ? "bg-[#305455] text-white border-[#305455] shadow-xs"
                    : isDone
                    ? "bg-[#d8e7e5]/70 text-[#1a3334] border-[#b9d6d3]"
                    : "bg-[#f9f8f4] text-[#566f70] border-[#e5e2d6]/70"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                    isCurrent
                      ? "bg-white text-[#305455]"
                      : isDone
                      ? "bg-[#305455] text-white"
                      : "bg-[#e5e2d6] text-[#566f70]"
                  }`}
                >
                  {isDone ? "✓" : idx + 1}
                </div>
                <span className="truncate">{stepLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recording & Upload Panel */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1a3334]">Record or Upload Speech</h2>
            <p className="text-xs sm:text-sm text-[#566f70] mt-0.5">
              Speak into your microphone or upload an audio file to analyze speech emotion and vocal metrics.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#305455] bg-[#d8e7e5]/60 hover:bg-[#d8e7e5] px-4 py-2.5 rounded-full cursor-pointer transition-colors border border-[#b9d6d3]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span>Upload Audio File</span>
            <input ref={fileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        {/* Primary Controls (Record / Stop) */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          {!isRecording ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-2.5 bg-[#305455] hover:bg-[#234142] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md shadow-[#305455]/20"
            >
              <span className="w-3 h-3 rounded-full bg-red-400 inline-block animate-pulse"></span>
              <span>Start Microphone Recording</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2.5 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md shadow-red-600/20"
            >
              <span className="w-3 h-3 bg-white rounded-xs inline-block"></span>
              <span>Stop Recording ({formatTimer(recordSeconds)})</span>
            </button>
          )}

          {isRecording && (
            <div className="flex items-center gap-2 text-xs text-[#305455] bg-[#d8e7e5]/70 px-3.5 py-2 rounded-full border border-[#b9d6d3]">
              <span className="w-2 h-2 rounded-full bg-[#305455] animate-ping"></span>
              <span className="font-semibold">Recording live speech...</span>
            </div>
          )}
        </div>

        {/* Audio Player Preview & Verification */}
        {audioUrl && !isRecording && (
          <div className="bg-[#f9f8f4] p-5 rounded-2xl border border-[#e5e2d6] space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#1a3334]">
              <span>Audio Recording Preview</span>
              <div className="flex items-center gap-3">
                <span className="text-[#566f70] font-normal">Ready for analysis</span>
                <button
                  type="button"
                  disabled={currentStep >= 0}
                  onClick={clearAudio}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg border border-red-200 transition-colors disabled:opacity-50"
                >
                  Clear
                </button>
              </div>
            </div>
            <audio controls src={audioUrl} className="w-full h-10 accent-[#305455]" />

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={currentStep >= 0}
                onClick={runAnalysis}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-8 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md shadow-[#305455]/20 disabled:opacity-50"
              >
                {currentStep >= 0 ? (
                  <span>Processing Analysis...</span>
                ) : (
                  <>
                    <span>Start Speech Emotion Analysis</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={currentStep >= 0}
                onClick={clearAudio}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-white hover:bg-red-50 text-red-600 hover:text-red-700 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold transition-all border border-red-200 shadow-xs disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Clear</span>
              </button>
            </div>
          </div>
        )}

        {/* Step Processing Feedback Indicator */}
        {currentStep >= 0 && (
          <div className="bg-[#d8e7e5]/40 p-5 rounded-2xl border border-[#b9d6d3] space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[#1a3334]">
              <span>Analyzing Speech Data</span>
              <span>Step {currentStep} of 4</span>
            </div>
            <div className="h-2 w-full bg-white rounded-full overflow-hidden">
              <div
                className="h-full bg-[#305455] transition-all duration-500 rounded-full"
                style={{ width: `${(currentStep / 4) * 100}%` }}
              ></div>
            </div>
            <p className="text-xs text-[#566f70] animate-pulse">
              Currently processing: {WORKFLOW_STEPS[currentStep]}...
            </p>
          </div>
        )}

        {/* Error alert */}
        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Primary Speech Analysis Result Summary & Direct Links */}
      {analysisResult && (
        <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[#e5e2d6]/60 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
              <h3 className="font-bold text-base text-[#1a3334]">Speech Analysis Completed</h3>
            </div>
            <span className="text-xs text-[#566f70]">
              {new Date(analysisResult.created_at).toLocaleTimeString()}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-[#f9f8f4] p-4 rounded-2xl border border-[#e5e2d6]/70">
              <span className="text-xs text-[#566f70] uppercase font-semibold">Primary Emotion</span>
              <p className="text-2xl font-bold text-[#1a3334] capitalize mt-1">
                {analysisResult.detected_emotion}
              </p>
              <p className="text-xs text-[#305455] font-semibold mt-1">
                {Math.round(analysisResult.emotion_confidence * 100)}% Confidence • {analysisResult.sentiment} Sentiment
              </p>
              {analysisResult.linguistic_insights.v2 && analysisResult.linguistic_insights.v2.secondary.length > 0 && (
                <p className="text-xs text-[#566f70] mt-2 capitalize">
                  Also: {analysisResult.linguistic_insights.v2.secondary
                    .map((s) => `${s.emotion} ${Math.round(s.confidence * 100)}%`)
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="bg-[#f9f8f4] p-4 rounded-2xl border border-[#e5e2d6]/70">
              <span className="text-xs text-[#566f70] uppercase font-semibold">Speech Snippet</span>
              <p className="text-xs sm:text-sm text-[#1a3334] italic mt-1 line-clamp-2">
                &quot;{analysisResult.transcript}&quot;
              </p>
            </div>
          </div>

          {/* Navigation Links to Separate Detailed Feature Pages */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href={`/speech-insights?id=${analysisResult.id}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full text-xs font-semibold transition-all shadow-xs"
            >
              <span>View Speech Insights</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>

            <Link
              href={`/emotion-analysis?id=${analysisResult.id}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#d8e7e5] hover:bg-[#c5e1de] text-[#305455] px-5 py-2.5 rounded-full text-xs font-semibold transition-all border border-[#b9d6d3]"
            >
              <span>View Emotion Analysis</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
