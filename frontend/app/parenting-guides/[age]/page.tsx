"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface GuideDetail {
  age_years: number;
  title: string;
  stage_name: string;
  main_focus: string;
  overview: string;
  what_to_expect: string;
  what_to_do: string;
  what_to_avoid: string;
  daily_care: string;
  feeding_nutrition: string;
  sleep_routine: string;
  emotional_development: string;
  learning_play: string;
  safety_guidance: string;
  communication_tips: string;
  disclaimer: string;
}

export default function AgeGuideDetailPage() {
  const params = useParams<{ age: string }>();
  const age = params.age;

  const { data: guide, isLoading, isError } = useQuery<GuideDetail>({
    queryKey: ["guide", age],
    queryFn: () => apiFetch<GuideDetail>(`/guides/${age}`),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <Link href="/parenting-guides" className="text-xs font-semibold text-coral hover:underline">
          ← Back to All Ages
        </Link>

        {isLoading ? (
          <div className="bg-white rounded-3xl p-8 border border-border text-center text-muted">
            Loading age {age} guide...
          </div>
        ) : isError || !guide ? (
          <div className="bg-white rounded-3xl p-8 border border-border text-center space-y-3">
            <p className="font-serif text-xl font-bold text-editorial">Could not load age {age} guide</p>
            <p className="text-sm text-muted">Please make sure the backend server is running on port 8000.</p>
            <Link href="/parenting-guides" className="inline-block px-5 py-2 rounded-full bg-coral text-white text-xs font-semibold">
              Back to All Ages
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-3xl p-8 border border-border shadow-sm space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-soft-blue text-editorial text-xs font-bold">
                Age {guide.age_years} • {guide.stage_name}
              </span>
              <h1 className="font-serif text-3xl font-bold text-editorial">{guide.title}</h1>
              <p className="text-sm font-semibold text-coral">Focus: {guide.main_focus}</p>
              <p className="text-sm text-muted leading-relaxed">{guide.overview}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl p-6 border border-border space-y-2">
                <h2 className="font-serif text-xl font-bold text-success">What Parents Should Do</h2>
                <p className="text-sm text-muted leading-relaxed">{guide.what_to_do}</p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-border space-y-2">
                <h2 className="font-serif text-xl font-bold text-coral">What Parents Should Avoid</h2>
                <p className="text-sm text-muted leading-relaxed">{guide.what_to_avoid}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-border space-y-4">
              <h2 className="font-serif text-2xl font-bold text-editorial">Daily Care &amp; Development</h2>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div><strong className="text-editorial">Expectations:</strong> <span className="text-muted">{guide.what_to_expect}</span></div>
                <div><strong className="text-editorial">Feeding &amp; Nutrition:</strong> <span className="text-muted">{guide.feeding_nutrition}</span></div>
                <div><strong className="text-editorial">Sleep &amp; Routine:</strong> <span className="text-muted">{guide.sleep_routine}</span></div>
                <div><strong className="text-editorial">Emotional Growth:</strong> <span className="text-muted">{guide.emotional_development}</span></div>
                <div><strong className="text-editorial">Learning &amp; Play:</strong> <span className="text-muted">{guide.learning_play}</span></div>
                <div><strong className="text-editorial">Safety:</strong> <span className="text-muted">{guide.safety_guidance}</span></div>
              </div>
            </div>

            <div className="bg-soft-blue rounded-2xl p-4 text-xs text-editorial flex flex-wrap items-center justify-between gap-3">
              <span>{guide.disclaimer}</span>
              <Link href="/ai-parenting-assistant" className="px-4 py-2 rounded-full bg-coral text-white font-semibold">
                Ask LittleSteps AI →
              </Link>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
