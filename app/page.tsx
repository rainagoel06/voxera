import Link from "next/link";
import HeroSoundwave from "@/components/HeroSoundwave";
import { getUser } from "@/lib/session";

export default async function Home() {
  const user = await getUser();

  return (
    <div className="min-h-screen bg-[#f3f1e9] text-[#1a3334] flex flex-col font-sans selection:bg-[#305455]/20 selection:text-[#1a3334]">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-[#f3f1e9]/85 backdrop-blur-md border-b border-[#e5e2d6]/70">
        <nav className="max-w-7xl mx-auto px-6 sm:px-10 py-4 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="font-bold text-xl text-[#1a3334] tracking-tight flex items-center gap-2.5 group">
            <span className="w-3.5 h-3.5 rounded-full bg-[#305455] inline-block"></span>
            <span className="font-semibold text-lg tracking-tight">Voxera</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-9 text-sm font-medium text-[#566f70]">
            <a href="#home" className="hover:text-[#1a3334] transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-[#1a3334] transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-[#1a3334] transition-colors">
              About
            </a>
          </div>

          {/* Auth CTA Buttons */}
          <div className="flex items-center gap-4 text-sm font-medium">
            {user ? (
              <Link
                href="/dashboard"
                className="bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all flex items-center gap-2"
              >
                <span>Go to Dashboard</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-[#305455] hover:text-[#1a3334] transition-colors px-2 py-1">
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-[#305455] hover:bg-[#234142] text-white px-5 py-2.5 rounded-full shadow-sm hover:shadow transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* HERO SECTION */}
        <section id="home" className="max-w-7xl mx-auto px-6 sm:px-10 pt-10 lg:pt-16 pb-20">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Hero Left Column */}
            <div className="lg:col-span-5 flex flex-col items-start pr-0 lg:pr-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#4b7573] mb-5">
                AI POWERED SPEECH INTELLIGENCE
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-normal leading-[1.12] text-[#1a3334] tracking-tight">
                Understand What <br />
                <span className="font-serif-italic font-normal italic text-[#1a3334]">Speech Reveals.</span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#566f70] leading-relaxed max-w-md">
                Voxera converts speech into text and analyzes linguistic and vocal patterns to reveal emotional insights.
              </p>

              {/* Primary CTA Button */}
              <div className="mt-8">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="group inline-flex items-center gap-3 bg-[#305455] hover:bg-[#234142] text-white px-7 py-3.5 rounded-full font-medium text-sm transition-all duration-300 shadow-md shadow-[#305455]/20"
                >
                  <span>{user ? "Open Speech Dashboard" : "Analyze Your Speech"}</span>
                  <svg
                    className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>

              {/* User Social Proof */}
              <div className="mt-12 flex items-center gap-4">
                <div className="flex -space-x-3 overflow-hidden p-0.5">
                  <div className="w-9 h-9 rounded-full ring-2 ring-[#f3f1e9] overflow-hidden bg-slate-300 flex-shrink-0">
                    <img src="/user_avatars.jpg" alt="User Avatar" className="w-full h-full object-cover object-left" />
                  </div>
                  <div className="w-9 h-9 rounded-full ring-2 ring-[#f3f1e9] overflow-hidden bg-slate-400 flex-shrink-0">
                    <img src="/user_avatars.jpg" alt="User Avatar" className="w-full h-full object-cover object-center" />
                  </div>
                  <div className="w-9 h-9 rounded-full ring-2 ring-[#f3f1e9] overflow-hidden bg-slate-500 flex-shrink-0">
                    <img src="/user_avatars.jpg" alt="User Avatar" className="w-full h-full object-cover object-right" />
                  </div>
                  <div className="w-9 h-9 rounded-full ring-2 ring-[#f3f1e9] overflow-hidden bg-[#305455] text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-[#f3f1e9] flex-shrink-0">
                    +10k
                  </div>
                </div>

                <div className="text-xs text-[#566f70] leading-snug">
                  <p className="font-semibold text-[#1a3334]">Trusted by 10,000+ users</p>
                  <p>for deeper communication insights</p>
                </div>
              </div>
            </div>

            {/* Hero Right Column: 3D Perspective Graphic with Interactive Working Soundwave */}
            <div className="lg:col-span-7 relative flex justify-center lg:justify-end">
              <HeroSoundwave />
            </div>

          </div>
        </section>


        {/* FEATURES SECTION */}
        <section id="features" className="py-24 bg-[#eae7db]/60 border-t border-b border-[#e0ddcd]/70">
          <div className="max-w-7xl mx-auto px-6 sm:px-10">
            <div className="grid lg:grid-cols-12 gap-12 items-start">
              
              {/* Features Left Column Header */}
              <div className="lg:col-span-4 flex flex-col items-start pr-0 lg:pr-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4b7573] mb-4">
                  FEATURES
                </span>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#1a3334] leading-tight tracking-tight">
                  Everything you need to understand speech.
                </h2>
                <p className="mt-4 text-base text-[#566f70] leading-relaxed">
                  Four powerful features that work together to give you deeper insights into what people really feel.
                </p>
              </div>

              {/* Features Right Column Grid (4 Cards) */}
              <div className="lg:col-span-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Feature 2 */}
                <div className="feature-card rounded-2xl p-6 flex flex-col justify-between group">
                  <div>
                    <div className="w-11 h-11 rounded-full bg-[#d8e7e5] text-[#305455] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-base text-[#1a3334] leading-snug">
                      Multimodal Emotion Analysis
                    </h3>
                    <p className="mt-3 text-xs sm:text-sm text-[#566f70] leading-relaxed">
                      Analyze both what the speaker says and how they say it using linguistic and vocal characteristics.
                    </p>
                  </div>
                  <div className="mt-8 text-[#305455]">
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="feature-card rounded-2xl p-6 flex flex-col justify-between group">
                  <div>
                    <div className="w-11 h-11 rounded-full bg-[#d8e7e5] text-[#305455] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-base text-[#1a3334] leading-snug">
                      Explainable Emotion Insights
                    </h3>
                    <p className="mt-3 text-xs sm:text-sm text-[#566f70] leading-relaxed">
                      Show the detected emotion, confidence, sentiment, and reasons behind the prediction.
                    </p>
                  </div>
                  <div className="mt-8 text-[#305455]">
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>

                {/* Feature 4 */}
                <div className="feature-card rounded-2xl p-6 flex flex-col justify-between group">
                  <div>
                    <div className="w-11 h-11 rounded-full bg-[#d8e7e5] text-[#305455] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="font-semibold text-base text-[#1a3334] leading-snug">
                      Analysis History
                    </h3>
                    <p className="mt-3 text-xs sm:text-sm text-[#566f70] leading-relaxed">
                      Allow authenticated users to securely revisit their previous analyses.
                    </p>
                  </div>
                  <div className="mt-8 text-[#305455]">
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>


        {/* ABOUT VOXERA SECTION */}
        <section id="about" className="py-24 max-w-7xl mx-auto px-6 sm:px-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* About Text Left */}
            <div className="lg:col-span-5 flex flex-col items-start pr-0 lg:pr-4 relative z-20">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4b7573] mb-4">
                ABOUT VOXERA
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#1a3334] leading-tight tracking-tight">
                More than just speech.
              </h2>
              <p className="mt-5 text-base sm:text-lg text-[#566f70] leading-relaxed">
                Voxera combines speech recognition, natural language processing, and vocal analysis to understand emotional patterns in spoken language.
              </p>
              <p className="mt-4 text-sm text-[#566f70]/80 leading-relaxed">
                Designed for researchers, communicators, and teams seeking deep insights into human conversation and vocal metrics.
              </p>
            </div>

            {/* About Visual Right - Only Outer Boundary Edges Submerged */}
            <div className="lg:col-span-7 relative flex justify-center lg:justify-end">
              <div
                className="relative w-full max-w-2xl flex justify-center overflow-hidden group"
                style={{
                  WebkitMaskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 6%, rgba(0,0,0,1) 94%, transparent 100%)",
                  WebkitMaskComposite: "destination-in",
                  maskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 6%, rgba(0,0,0,1) 94%, transparent 100%)",
                  maskComposite: "intersect",
                }}
              >
                <img
                  src="/about_dark_soundwave.png?v=9"
                  alt="Voxera Speech Intelligence Soundwave"
                  className="w-full h-auto object-contain rounded-2xl group-hover:scale-[1.015] transition-transform duration-700"
                />
              </div>
            </div>

          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e0ddcd]/70 py-10 bg-[#eae7db]/40">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#566f70]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#305455]"></span>
            <span className="font-bold text-[#1a3334]">Voxera</span>
            <span>&copy; {new Date().getFullYear()} Voxera. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#home" className="hover:text-[#1a3334] transition-colors">
              Home
            </a>
            <a href="#features" className="hover:text-[#1a3334] transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-[#1a3334] transition-colors">
              About
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
