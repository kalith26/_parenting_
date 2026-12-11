"use client";

import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface SupportTopic {
  id: string;
  title: string;
  category: string;
  understanding: string;
  possible_reasons: string[];
  what_to_try: string[];
  what_to_avoid: string[];
  when_to_seek_help: string;
}

export default function FirstTimeParentSupportPage() {
  const { data } = useQuery<{ topics: SupportTopic[] }>({
    queryKey: ["first-time-support"],
    queryFn: () => apiFetch<{ topics: SupportTopic[] }>("/support/first-time-parents"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            You Don&apos;t Have to Figure Everything Out Alone.
          </h1>
          <p className="text-sm text-muted">
            Support for the moments when parenting feels new, confusing, or overwhelming.
          </p>
        </div>

        <div className="space-y-5">
          {data?.topics.map((t) => (
            <div key={t.id} className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-light-coral text-editorial text-xs font-semibold">
                {t.category}
              </span>
              <h2 className="font-serif text-2xl font-bold text-editorial">{t.title}</h2>
              <p className="text-sm text-muted">{t.understanding}</p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2 text-sm">
                <div className="bg-ivory rounded-2xl p-4">
                  <h3 className="font-semibold text-success mb-2">What You Can Try</h3>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-muted">
                    {t.what_to_try.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
                <div className="bg-ivory rounded-2xl p-4">
                  <h3 className="font-semibold text-coral mb-2">What to Avoid</h3>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-muted">
                    {t.what_to_avoid.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </div>
              <p className="text-xs text-editorial bg-soft-blue rounded-xl p-3">
                <strong>When to Seek Professional Help:</strong> {t.when_to_seek_help}
              </p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
