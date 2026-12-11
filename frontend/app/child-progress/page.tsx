"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { apiFetch } from "@/lib/api-client";

interface ProgressData {
  child_name: string;
  age_display: string;
  games_played: number;
  stars_earned: number;
  tasks_completed: number;
}

export default function ChildProgressPage() {
  const [childId, setChildId] = useState<number | null>(null);

  const { data: children } = useQuery<Array<{ id: number; name: string }>>({
    queryKey: ["children"],
    queryFn: () => apiFetch("/children"),
  });

  useEffect(() => {
    if (children && children.length > 0 && !childId) setChildId(children[0].id);
  }, [children, childId]);

  const { data: progress } = useQuery<ProgressData>({
    queryKey: ["progress", childId],
    queryFn: () => apiFetch(`/progress/${childId}`),
    enabled: !!childId,
  });

  return (
    <div className="min-h-screen flex bg-ivory">
      <DashboardSidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-editorial">Celebrate Every Little Achievement.</h1>
          <p className="text-sm text-muted">
            Tracks participation and joyful learning—every child grows at their own pace.
          </p>
        </div>

        {progress && (
          <div className="grid sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl p-6 border border-border text-center space-y-1">
              <div className="text-4xl font-bold text-coral">{progress.tasks_completed}</div>
              <div className="text-sm font-semibold text-editorial">Daily Tasks Completed</div>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-border text-center space-y-1">
              <div className="text-4xl font-bold text-editorial">{progress.games_played}</div>
              <div className="text-sm font-semibold text-editorial">Learning Games Played</div>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-border text-center space-y-1">
              <div className="text-4xl font-bold text-success">{progress.stars_earned} ⭐</div>
              <div className="text-sm font-semibold text-editorial">Stars Earned</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
