"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { apiFetch, clearTokens } from "@/lib/api-client";

export default function SettingsPage() {
  const router = useRouter();
  const [savedMsg, setSavedMsg] = useState("");

  const { data: user } = useQuery<{ full_name: string; email: string }>({
    queryKey: ["me"],
    queryFn: () => apiFetch("/users/me"),
  });

  const handleDeleteAccount = async () => {
    await apiFetch("/users/me", { method: "DELETE" });
    clearTokens();
    router.push("/");
  };

  return (
    <div className="min-h-screen flex bg-ivory">
      <DashboardSidebar />
      <main className="flex-1 p-6 lg:p-8 max-w-3xl space-y-6">
        <h1 className="font-serif text-3xl font-bold text-editorial">Parent Settings &amp; Profile</h1>

        <div className="bg-white rounded-3xl p-6 border border-border space-y-3">
          <h2 className="font-serif text-xl font-bold text-editorial">Your Profile</h2>
          <p className="text-sm text-editorial"><strong>Name:</strong> {user?.full_name || "Parent"}</p>
          <p className="text-sm text-editorial"><strong>Email:</strong> {user?.email || "—"}</p>
          {savedMsg && <p className="text-xs text-success">{savedMsg}</p>}
        </div>

        <div className="bg-white rounded-3xl p-6 border border-border space-y-3">
          <h2 className="font-serif text-xl font-bold text-editorial">Privacy &amp; Data</h2>
          <p className="text-xs text-muted">
            You can export or permanently delete your account and associated child profiles at any time.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setSavedMsg("Preferences saved.")}
              className="px-4 py-2 rounded-full bg-editorial text-ivory text-xs font-semibold"
            >
              Save Preferences
            </button>
            <button
              onClick={handleDeleteAccount}
              className="px-4 py-2 rounded-full bg-light-coral text-coral text-xs font-semibold"
            >
              Delete Account
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
