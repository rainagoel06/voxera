import Recorder from "@/components/Recorder";

export const metadata = {
  title: "Speech Analyzer | Voxera",
  description: "Record or upload speech to extract emotion insights, vocal features, and linguistic tone.",
};

export default function SpeechAnalyzerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Speech Analyzer</h1>
        <p className="text-xs sm:text-sm text-[#566f70] mt-1">
          Primary speech emotion extraction engine. Record or upload an audio file below.
        </p>
      </div>

      <Recorder />
    </div>
  );
}
