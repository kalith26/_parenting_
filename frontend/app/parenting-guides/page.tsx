"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface GuideSummary {
  id: number;
  age_years: number;
  title: string;
  stage_name: string;
  main_focus: string;
  what_to_expect: string;
}

export default function ParentingGuidesPage() {
  const { data: guides, isLoading } = useQuery<GuideSummary[]>({
    queryKey: ["guides"],
    queryFn: () => apiFetch<GuideSummary[]>("/guides"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            Understand Your Child, One Age at a Time.
          </h1>
          <p className="text-sm text-muted">
            Select your child&apos;s age (1–10 years) for developmental milestones, daily care, and practical parenting tips.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center text-muted py-12">Loading parenting guides...</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {guides?.map((g) => (
              <Link
                key={g.id}
                href={`/parenting-guides/${g.age_years}`}
                className="bg-white rounded-3xl p-5 border border-border shadow-sm hover:border-coral hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-soft-blue text-editorial text-xs font-bold mb-3">
                    Age {g.age_years}
                  </span>
                  <h2 className="font-serif font-bold text-lg text-editorial">{g.stage_name}</h2>
                  <p className="text-xs text-coral font-semibold mt-1">{g.main_focus}</p>
                  <p className="text-xs text-muted mt-2 line-clamp-3">{g.what_to_expect}</p>
                </div>
                <span className="mt-4 inline-block text-xs font-semibold text-editorial">
                  Explore Guide →
                </span>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
