"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: (active: boolean) => React.ReactNode;
}

const mainNavItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (active) => (
      <svg
        className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2 : 1.75}
          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
        />
      </svg>
    ),
  },
  {
    href: "/speech-analyzer",
    label: "Speech Analyzer",
    icon: (active) => (
      <svg
        className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2 : 1.75}
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z"
        />
      </svg>
    ),
  },
  {
    href: "/emotion-analysis",
    label: "Emotion Analysis",
    icon: (active) => (
      <svg
        className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2 : 1.75}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
        />
      </svg>
    ),
  },
  {
    href: "/speech-insights",
    label: "Speech Insights",
    icon: (active) => (
      <svg
        className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2 : 1.75}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
    ),
  },
  {
    href: "/history",
    label: "History",
    icon: (active) => (
      <svg
        className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2 : 1.75}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

const settingsNavItem: NavItem = {
  href: "/settings",
  label: "Settings",
  icon: (active) => (
    <svg
      className={`w-5 h-5 transition-colors ${active ? "text-[#305455]" : "text-[#566f70] group-hover:text-[#305455]"}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={active ? 2 : 1.75}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={active ? 2 : 1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

export default function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const renderLink = (item: NavItem) => {
    const isActive = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 select-none ${
          isActive
            ? "bg-[#d8e7e5]/70 text-[#1a3334] font-semibold shadow-xs"
            : "text-[#566f70] hover:text-[#1a3334] hover:bg-[#eae7db]/60"
        }`}
      >
        {item.icon(isActive)}
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[#f3f1e9]/90 backdrop-blur-md border-b border-[#e5e2d6] px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-lg text-[#1a3334] tracking-tight flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#305455] inline-block"></span>
          <span className="font-semibold text-base tracking-tight">Voxera</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-[#1a3334] hover:bg-[#eae7db] rounded-lg transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </header>

      {/* Mobile Drawer Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-[#1a3334]/20 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Navigation Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-[240px] sm:w-[250px] bg-white border-r border-[#e5e2d6] flex flex-col justify-between p-5 transition-transform duration-300 ease-in-out md:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Logo Header */}
          <div className="px-2 pt-1 pb-6 mb-2 border-b border-[#e5e2d6]/60 flex items-center justify-between">
            <Link
              href="/dashboard"
              className="font-bold text-xl text-[#1a3334] tracking-tight flex items-center gap-2.5 group"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#305455] inline-block"></span>
              <span className="font-semibold text-lg tracking-tight text-[#1a3334]">Voxera</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="md:hidden text-[#566f70] hover:text-[#1a3334] p-1"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Main Navigation List */}
          <nav className="space-y-1.5">{mainNavItems.map((item) => renderLink(item))}</nav>
        </div>

        {/* Bottom Navigation Section (Settings) */}
        <div className="pt-4 border-t border-[#e5e2d6]/60">
          <nav>{renderLink(settingsNavItem)}</nav>
        </div>
      </aside>
    </>
  );
}
