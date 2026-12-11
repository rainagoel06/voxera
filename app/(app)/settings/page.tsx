import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import Logout from "@/components/Logout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings | Voxera",
  description: "Manage your Voxera user profile and account session.",
};

export default async function SettingsPage() {
  const u = await getUser();
  if (!u) redirect("/login");

  return (
    <div className="max-w-xl mx-auto md:mx-0">
      {/* Settings Card Box */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-[#e5e2d6] shadow-[0_15px_35px_-10px_rgba(26,51,52,0.07)] space-y-6">
        {/* Box Title Header */}
        <div className="border-b border-[#e5e2d6]/70 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1a3334] tracking-tight">Settings</h1>
        </div>

        {/* Profile Section */}
        <div className="space-y-2.5">
          <h2 className="text-base sm:text-lg font-bold text-[#1a3334]">Profile</h2>
          <div className="space-y-1.5 text-sm text-[#1a3334] bg-[#f9f8f4] p-4 rounded-xl border border-[#e5e2d6]/60">
            <p>
              <span className="text-[#566f70] font-medium">Name: </span>
              <span className="font-semibold text-[#1a3334]">{u?.name || "User"}</span>
            </p>
            <p>
              <span className="text-[#566f70] font-medium">Email: </span>
              <span className="font-semibold text-[#1a3334]">{u?.email || "Not specified"}</span>
            </p>
          </div>
        </div>

        {/* Account Section */}
        <div className="space-y-3 pt-2 border-t border-[#e5e2d6]/70">
          <h2 className="text-base sm:text-lg font-bold text-[#1a3334]">Account</h2>
          <div>
            <Logout />
          </div>
        </div>
      </div>
    </div>
  );
}
