'use client';

export default function HeroSoundwave() {
  const playVoxeraSound = () => {
    // 1. Web Speech API for spoken audio of "Voxera"
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Voxera");
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }

    // 2. Web Audio API chime synthesis for clear audio tone feedback
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        // Syllable 1: "Vox"
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(440, now);
        osc1.frequency.exponentialRampToValueAtTime(523, now + 0.2);
        gain1.gain.setValueAtTime(0.2, now);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.25);

        // Syllable 2: "er"
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(523, now + 0.2);
        osc2.frequency.exponentialRampToValueAtTime(659, now + 0.4);
        gain2.gain.setValueAtTime(0.18, now + 0.2);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.2);
        osc2.stop(now + 0.45);

        // Syllable 3: "a"
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(659, now + 0.4);
        osc3.frequency.exponentialRampToValueAtTime(880, now + 0.7);
        gain3.gain.setValueAtTime(0.25, now + 0.4);
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.start(now + 0.4);
        osc3.stop(now + 0.85);
      }
    } catch (e) {
      console.log("AudioContext error:", e);
    }
  };

  return (
    <div
      onClick={playVoxeraSound}
      title="Click to hear Voxera sound"
      className="relative w-full max-w-[640px] mx-auto lg:mr-0 flex justify-center items-center cursor-pointer select-none"
    >
      {/* Exact 3D Perspective Graphic - Static with no visual animations */}
      <div className="relative w-full overflow-hidden rounded-3xl sm:rounded-[36px] shadow-[0_20px_50px_-10px_rgba(26,51,52,0.08)] border border-white/60 bg-[#f3f1e9]">
        <img
          src="/hero_3d_perspective.png"
          alt="Voxera Speech Intelligence 3D Interface"
          className="w-full h-auto object-cover block"
        />
      </div>
    </div>
  );
}


