import Sidebar from "@/components/layout/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f3f1e9] text-[#1a3334] flex flex-col md:flex-row font-sans selection:bg-[#305455]/20 selection:text-[#1a3334]">
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Content Area with Desktop Left Margin corresponding to Sidebar width */}
      <main className="flex-1 md:ml-[240px] sm:md:ml-[250px] min-w-0 flex flex-col min-h-screen">
        <div className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
