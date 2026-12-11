"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface StorySummary {
  id: number;
  title: string;
  age_min: number;
  age_max: number;
  reading_time_minutes: number;
  cover_emoji: string;
  preview_text: string;
}

const COVER_COLORS = [
  "from-[#173B5E] to-[#275A8A]",
  "from-[#F47C65] to-[#E05D44]",
  "from-[#4C9B79] to-[#357A5C]",
  "from-[#5B6EE1] to-[#3D4EB8]",
];

export default function StorybooksPage() {
  const [search, setSearch] = useState("");
  const { data: stories, isLoading } = useQuery<StorySummary[]>({
    queryKey: ["stories"],
    queryFn: () => apiFetch<StorySummary[]>("/stories"),
  });

  const filtered = stories?.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.preview_text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full space-y-8">
        <div className="bg-editorial text-ivory rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold">Little Stories. Big Dreams.</h1>
            <p className="text-sm text-soft-blue/80">
              {stories ? `${stories.length} illustrated stories` : "50+ illustrated stories"} for bedtime, kindness, and imagination.
            </p>
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stories..."
            className="px-4 py-2.5 rounded-full bg-white text-editorial text-sm w-full md:w-72 focus:outline-none"
          />
        </div>

        {isLoading ? (
          <div className="text-center text-muted py-12">Loading 50+ stories...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered?.map((s, idx) => (
              <Link
                key={s.id}
                href={`/storybooks/${s.id}`}
                className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className={`h-44 bg-gradient-to-br ${COVER_COLORS[idx % COVER_COLORS.length]} flex flex-col items-center justify-center p-4 text-white text-center`}>
                  <div className="text-6xl mb-2">{s.cover_emoji}</div>
                  <div className="font-serif font-bold text-base leading-snug line-clamp-2">{s.title}</div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h2 className="font-serif font-bold text-editorial text-base">{s.title}</h2>
                    <p className="text-xs text-muted mt-1 line-clamp-2">{s.preview_text}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-muted">Read in:</div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-editorial text-white text-[10px] font-semibold">English</span>
                      <span className="px-2 py-0.5 rounded bg-coral text-white text-[10px] font-semibold">Ages {s.age_min}–{s.age_max}</span>
                      <span className="px-2 py-0.5 rounded bg-success text-white text-[10px] font-semibold">{s.reading_time_minutes} min</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
