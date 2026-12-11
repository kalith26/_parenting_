"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface Lesson {
  id: number;
  title: string;
  age_min: number;
  age_max: number;
  duration_minutes: number;
  thumbnail_emoji: string;
  learning_objective: string;
}

export default function ParentingAnimationsPage() {
  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ["animations"],
    queryFn: () => apiFetch<Lesson[]>("/animations"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            Learn Parenting Through Simple Stories and Animation.
          </h1>
          <p className="text-sm text-muted">
            Select a skill you want to teach—watch step-by-step demonstrations, parent scripts, and practice activities.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons?.map((l) => (
            <div key={l.id} className="bg-white rounded-3xl p-6 border border-border shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="h-32 rounded-2xl bg-soft-blue flex items-center justify-center text-6xl">
                  {l.thumbnail_emoji}
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Ages {l.age_min}–{l.age_max}</span>
                  <span>{l.duration_minutes} min</span>
                </div>
                <h2 className="font-serif text-xl font-bold text-editorial">{l.title}</h2>
                <p className="text-xs text-muted">{l.learning_objective}</p>
              </div>
              <Link
                href={`/parenting-animations/${l.id}`}
                className="block text-center py-2.5 rounded-full bg-coral text-white text-xs font-semibold hover:opacity-95 transition"
              >
                Start Lesson →
              </Link>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
