import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Login | Voxera Speech Intelligence",
  description: "Log in to your Voxera account to access speech emotion insights and analysis history.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center bg-[#f3f1e9] text-[#1a3334]">
          <div className="flex items-center gap-3 font-semibold text-sm">
            <span className="w-3 h-3 rounded-full bg-[#305455] animate-ping" />
            Loading login portal...
          </div>
        </div>
      }
    >
      <AuthForm mode="login" />
    </Suspense>
  );
}

