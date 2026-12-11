"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface Toy {
  id: number;
  name: string;
  age_min: number;
  age_max: number;
  skill_supported: string;
  environment: string;
  price_range: string;
  why_useful: string;
  safety_info: string;
  emoji_icon: string;
}

const TOY_PALETTES = [
  "bg-soft-blue border-editorial/20",
  "bg-light-coral/60 border-coral/30",
  "bg-ivory border-border",
];

export default function ToyGuidePage() {
  const [ageFilter, setAgeFilter] = useState<string>("");

  const { data: toys } = useQuery<Toy[]>({
    queryKey: ["toys", ageFilter],
    queryFn: () => apiFetch<Toy[]>(ageFilter ? `/toys?age=${ageFilter}` : "/toys"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 w-full space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
              Play Today. Learn for Tomorrow.
            </h1>
            <p className="text-sm text-muted">Safe, colorful, age-appropriate toys that children love to play with.</p>
          </div>

          <select
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            className="px-4 py-2 rounded-full bg-white border border-border text-sm font-semibold text-editorial"
          >
            <option value="">All Ages (1–10)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((a) => (
              <option key={a} value={a}>Age {a}</option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {toys?.map((t, idx) => (
            <div key={t.id} className="bg-white rounded-3xl p-6 border border-border shadow-sm space-y-4">
              <div className={`h-40 rounded-2xl border flex flex-col items-center justify-center relative overflow-hidden ${TOY_PALETTES[idx % TOY_PALETTES.length]}`}>
                <div className="text-7xl drop-shadow-sm">{t.emoji_icon}</div>
                <span className="mt-2 px-3 py-0.5 rounded-full bg-white/90 text-[11px] font-bold text-editorial">
                  {t.environment} Play
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span className="font-semibold text-editorial">Ages {t.age_min}–{t.age_max}</span>
                <span>{t.price_range}</span>
              </div>
              <h2 className="font-serif text-xl font-bold text-editorial">{t.name}</h2>
              <p className="text-xs font-semibold text-coral">{t.skill_supported}</p>
              <p className="text-xs text-muted">{t.why_useful}</p>
              <div className="bg-ivory rounded-xl p-3 text-[11px] text-editorial">
                <strong>Safety:</strong> {t.safety_info}
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
