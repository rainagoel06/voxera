import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Sign Up | Voxera Speech Intelligence",
  description: "Create a Voxera account to start analyzing speech patterns and vocal emotion insights.",
};

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center bg-[#f3f1e9] text-[#1a3334]">
          <div className="flex items-center gap-3 font-semibold text-sm">
            <span className="w-3 h-3 rounded-full bg-[#305455] animate-ping" />
            Loading portal...
          </div>
        </div>
      }
    >
      <AuthForm mode="signup" />
    </Suspense>
  );
}

