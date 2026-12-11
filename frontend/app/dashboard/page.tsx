"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle, Sparkles, ArrowRight } from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { apiFetch } from "@/lib/api-client";

interface ChildSummary {
  id: number;
  name: string;
  age_years: number;
  age_display: string;
}

interface DashboardData {
  parent_name: string;
  child: ChildSummary & { is_first_child: boolean };
  guide: { stage_name: string; main_focus: string; what_to_expect: string };
  tasks: Array<{ assignment_id: number; title: string; is_compulsory: boolean; status: string }>;
  recommended_toys: Array<{ id: number; name: string; emoji_icon: string }>;
  featured_animation: { id: number; title: string; thumbnail_emoji: string; learning_objective: string } | null;
  recommended_games: Array<{ id: number; title: string; icon_emoji: string }>;
  weekly_progress: { tasks_completed: number; total_tasks: number; completion_percent: number };
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);

  const {
    data: children,
    isLoading: isChildrenLoading,
    isError: isChildrenError,
  } = useQuery<ChildSummary[]>({
    queryKey: ["children"],
    queryFn: () => apiFetch<ChildSummary[]>("/children"),
  });

  useEffect(() => {
    if (children && children.length > 0 && !selectedChildId) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const { data: dash, isLoading: isDashLoading, isError: isDashError } = useQuery<DashboardData>({
    queryKey: ["dashboard", selectedChildId],
    queryFn: () => apiFetch<DashboardData>(`/dashboard/${selectedChildId}`),
    enabled: !!selectedChildId,
  });

  const completeMutation = useMutation({
    mutationFn: (assignmentId: number) =>
      apiFetch(`/tasks/${assignmentId}/complete`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", selectedChildId] });
    },
  });

  return (
    <div className="min-h-screen flex bg-ivory">
      <DashboardSidebar />

      <main className="flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-editorial">
              Welcome back, {dash?.parent_name || "Parent"}! 👋
            </h1>
            <p className="text-sm text-muted">Small steps today. A happier tomorrow.</p>
          </div>

          {children && children.length > 0 && (
            <select
              value={selectedChildId || ""}
              onChange={(e) => setSelectedChildId(Number(e.target.value))}
              className="px-4 py-2 rounded-full bg-white border border-border text-sm font-semibold text-editorial"
            >
              {children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.age_display})
                </option>
              ))}
            </select>
          )}
        </div>

        {isChildrenLoading || (!!selectedChildId && isDashLoading) ? (
          <div className="bg-white rounded-3xl p-8 border border-border text-center text-muted">
            Loading your personalized dashboard...
          </div>
        ) : isChildrenError || isDashError ? (
          <div className="bg-white rounded-3xl p-8 border border-border text-center space-y-4">
            <h2 className="font-serif text-2xl font-bold text-editorial">Sign in to view your personalized dashboard</h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              Log in to see your child&apos;s daily parenting tasks, age-specific guidance, toy picks, and weekly progress.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/auth/login" className="px-5 py-2.5 rounded-full bg-coral text-white text-sm font-semibold">
                Log In
              </Link>
              <Link href="/toy-guide" className="px-5 py-2.5 rounded-full bg-ivory border border-border text-sm font-semibold text-editorial">
                Browse Toy Guide
              </Link>
              <Link href="/parenting-guides" className="px-5 py-2.5 rounded-full bg-ivory border border-border text-sm font-semibold text-editorial">
                Parenting Guides
              </Link>
            </div>
          </div>
        ) : !children || children.length === 0 || !dash ? (
          <div className="bg-white rounded-3xl p-8 border border-border space-y-6">
            <div className="text-center space-y-3">
              <h2 className="font-serif text-2xl font-bold text-editorial">Set up your child&apos;s profile</h2>
              <p className="text-sm text-muted max-w-lg mx-auto">
                Add your child&apos;s name and age to unlock personalized daily tasks, developmental milestones, and age-matched toy recommendations.
              </p>
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral text-white text-sm font-semibold"
              >
                Add Child Profile <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-border">
              <Link href="/toy-guide" className="p-4 rounded-2xl bg-ivory hover:bg-soft-blue/40 transition">
                <p className="font-semibold text-editorial">🧸 100+ Toy Guide</p>
                <p className="text-xs text-muted mt-1">Explore safe, age-appropriate toys for ages 1–10.</p>
              </Link>
              <Link href="/ai-parenting-assistant" className="p-4 rounded-2xl bg-ivory hover:bg-soft-blue/40 transition">
                <p className="font-semibold text-editorial">🤖 AI Parenting Assistant</p>
                <p className="text-xs text-muted mt-1">Ask any parenting question and get instant guidance.</p>
              </Link>
              <Link href="/kids-learning" className="p-4 rounded-2xl bg-ivory hover:bg-soft-blue/40 transition">
                <p className="font-semibold text-editorial">🎮 Kids Learning</p>
                <p className="text-xs text-muted mt-1">Fun, interactive learning games and activities.</p>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left 2 Columns */}
            <div className="lg:col-span-2 space-y-6">
              {/* First-time Mom Banner */}
              <div className="bg-light-coral/70 rounded-3xl p-6 border border-coral/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-serif text-2xl font-bold text-editorial">
                    First-Time Parent? You&apos;re Not Alone!
                  </h2>
                  <p className="text-sm text-muted">
                    Simple, calm tips to build confidence in your parenting journey.
                  </p>
                  <Link
                    href="/first-time-parent-support"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-coral text-white text-xs font-semibold"
                  >
                    Read Support Guide <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="text-6xl">👩‍👧💛</div>
              </div>

              {/* Guidance & Recommended Toys */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-3">
                  <h3 className="font-serif text-xl font-bold text-editorial">
                    Guidance for {dash.child.age_years} Year{dash.child.age_years > 1 ? "s" : ""} Old
                  </h3>
                  <p className="text-xs font-semibold text-coral">{dash.guide.stage_name}</p>
                  <p className="text-sm text-muted">{dash.guide.main_focus}</p>
                  <Link
                    href={`/parenting-guides/${dash.child.age_years}`}
                    className="inline-block px-4 py-2 rounded-full bg-light-coral text-editorial text-xs font-semibold"
                  >
                    View Full Guide →
                  </Link>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-3">
                  <h3 className="font-serif text-xl font-bold text-editorial">Recommended Toys</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {dash.recommended_toys.map((t) => (
                      <div key={t.id} className="bg-ivory rounded-2xl p-3 text-center">
                        <div className="text-2xl">{t.emoji_icon}</div>
                        <div className="text-[11px] font-medium text-editorial mt-1">{t.name}</div>
                      </div>
                    ))}
                  </div>
                  <Link href="/toy-guide" className="inline-block text-xs font-semibold text-coral">
                    View More Toys →
                  </Link>
                </div>
              </div>

              {/* Fun Learning Games */}
              <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-bold text-editorial">Fun Learning Games</h3>
                  <Link href="/kids-learning" className="text-xs font-semibold text-coral">
                    Explore All Games →
                  </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {dash.recommended_games.map((g) => (
                    <Link
                      key={g.id}
                      href={`/kids-learning?game=${g.id}`}
                      className="bg-soft-blue/60 rounded-2xl p-4 text-center hover:bg-soft-blue transition"
                    >
                      <div className="text-3xl">{g.icon_emoji}</div>
                      <div className="text-xs font-semibold text-editorial mt-2">{g.title}</div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Today's Tasks, Animation, Progress, AI */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-bold text-editorial">Today&apos;s Tasks</h3>
                  <span className="text-xs font-semibold text-success">
                    {dash.weekly_progress.tasks_completed}/{dash.weekly_progress.total_tasks} Done
                  </span>
                </div>
                <div className="space-y-2.5">
                  {dash.tasks.map((t) => (
                    <button
                      key={t.assignment_id}
                      onClick={() => t.status !== "completed" && completeMutation.mutate(t.assignment_id)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-ivory/70 hover:bg-soft-blue/50 text-left transition"
                    >
                      {t.status === "completed" ? (
                        <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted shrink-0" />
                      )}
                      <span className={`text-xs font-medium ${t.status === "completed" ? "line-through text-muted" : "text-editorial"}`}>
                        {t.title}
                      </span>
                    </button>
                  ))}
                </div>
                <Link href="/daily-parenting" className="block text-right text-xs font-semibold text-coral">
                  View All Tasks →
                </Link>
              </div>

              {dash.featured_animation && (
                <div className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-3">
                  <h3 className="font-serif text-lg font-bold text-editorial">Animation Lesson</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{dash.featured_animation.thumbnail_emoji}</span>
                    <div>
                      <div className="font-semibold text-sm text-editorial">{dash.featured_animation.title}</div>
                      <p className="text-xs text-muted">{dash.featured_animation.learning_objective}</p>
                    </div>
                  </div>
                  <Link
                    href={`/parenting-animations/${dash.featured_animation.id}`}
                    className="block text-center py-2.5 rounded-full bg-coral text-white text-xs font-semibold"
                  >
                    Watch Now →
                  </Link>
                </div>
              )}

              <Link
                href="/ai-parenting-assistant"
                className="block bg-editorial text-ivory rounded-3xl p-6 shadow-sm hover:opacity-95 transition"
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-coral" />
                  <div>
                    <div className="font-serif font-bold text-lg">Ask LittleSteps AI</div>
                    <p className="text-xs text-soft-blue/80">Get instant, age-specific parenting guidance</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
