"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { apiFetch } from "@/lib/api-client";

interface TaskItem {
  assignment_id: number;
  title: string;
  description: string;
  instructions: string;
  is_compulsory: boolean;
  status: string;
}

export default function DailyParentingPage() {
  const queryClient = useQueryClient();
  const [childId, setChildId] = useState<number | null>(null);

  const { data: children } = useQuery<Array<{ id: number; name: string }>>({
    queryKey: ["children"],
    queryFn: () => apiFetch("/children"),
  });

  useEffect(() => {
    if (children && children.length > 0 && !childId) setChildId(children[0].id);
  }, [children, childId]);

  const { data: tasks } = useQuery<TaskItem[]>({
    queryKey: ["daily-tasks", childId],
    queryFn: () => apiFetch(`/tasks/daily/${childId}`),
    enabled: !!childId,
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/tasks/${id}/complete`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["daily-tasks", childId] }),
  });

  const skipMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/tasks/${id}/skip`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["daily-tasks", childId] }),
  });

  return (
    <div className="min-h-screen flex bg-ivory">
      <DashboardSidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-editorial">Small Things You Can Do Every Day.</h1>
          <p className="text-sm text-muted">Gentle reminders—never feel guilty if you skip an optional activity.</p>
        </div>

        <div className="space-y-4">
          {tasks?.map((t) => (
            <div key={t.assignment_id} className="bg-white rounded-2xl p-5 border border-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {t.status === "completed" ? (
                  <CheckCircle2 className="w-6 h-6 text-success mt-0.5" />
                ) : (
                  <Circle className="w-6 h-6 text-muted mt-0.5" />
                )}
                <div>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${t.is_compulsory ? "bg-soft-blue text-editorial" : "bg-light-coral text-coral"}`}>
                    {t.is_compulsory ? "Essential Care" : "Optional Play"}
                  </span>
                  <h2 className="font-serif text-lg font-bold text-editorial mt-1">{t.title}</h2>
                  <p className="text-xs text-muted">{t.instructions}</p>
                </div>
              </div>

              <div className="flex gap-2">
                {t.status !== "completed" && (
                  <>
                    <button
                      onClick={() => completeMutation.mutate(t.assignment_id)}
                      className="px-4 py-2 rounded-full bg-coral text-white text-xs font-semibold"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => skipMutation.mutate(t.assignment_id)}
                      className="px-4 py-2 rounded-full border border-border text-xs font-semibold text-muted"
                    >
                      Skip
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
