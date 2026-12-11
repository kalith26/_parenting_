"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Film, Moon, Gamepad2, Bot, Heart, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface HomeData {
  featured_guides: Array<{ id: number; age_years: number; title: string; stage_name: string; main_focus: string }>;
  featured_stories: Array<{ id: number; title: string; age_min: number; age_max: number; cover_emoji: string; preview_text: string }>;
  featured_games: Array<{ id: number; title: string; category: string; icon_emoji: string; description: string }>;
  featured_animations: Array<{ id: number; title: string; thumbnail_emoji: string; duration_minutes: number }>;
}

export default function HomePage() {
  const { data } = useQuery<HomeData>({
    queryKey: ["home-data"],
    queryFn: () => apiFetch<HomeData>("/home"),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-light-coral text-editorial text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-coral" /> Trusted Guidance for Ages 1–10
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-editorial leading-tight">
              Every Little Step. A Better Parenting Journey.
            </h1>
            <p className="text-lg text-muted leading-relaxed">
              Simple guidance, daily support, and joyful learning for parents raising children from 1 to 10 years—especially designed for first-time mothers and growing families.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/auth/signup"
                className="px-6 py-3.5 rounded-full bg-coral text-white font-semibold shadow-sm hover:opacity-95 transition inline-flex items-center gap-2"
              >
                Start Your Parenting Journey <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/parenting-guides"
                className="px-6 py-3.5 rounded-full border-2 border-editorial text-editorial font-semibold hover:bg-editorial hover:text-ivory transition"
              >
                Explore Parenting Guides
              </Link>
            </div>
          </motion.div>

          <div className="bg-soft-blue rounded-3xl p-8 border border-border shadow-sm flex flex-col items-center text-center space-y-4">
            <div className="text-7xl">👩‍👧📖</div>
            <h3 className="font-serif text-2xl font-bold text-editorial">
              Calm, Practical, Age-Based Support
            </h3>
            <p className="text-sm text-muted max-w-md">
              From first words and toddler tantrums to school confidence and bedtime stories—we walk beside you every day.
            </p>
            <div className="grid grid-cols-5 gap-2 w-full pt-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((age) => (
                <Link
                  key={age}
                  href={`/parenting-guides/${age}`}
                  className="py-2 rounded-xl bg-ivory border border-border text-xs font-semibold text-editorial hover:border-coral hover:text-coral transition"
                >
                  Age {age}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { href: "/parenting-guides", icon: BookOpen, title: "Parenting Guidance", desc: "Age-by-age milestones & tips" },
              { href: "/parenting-animations", icon: Film, title: "Animated Lessons", desc: "Step-by-step visual skills" },
              { href: "/storybooks", icon: Moon, title: "Bedtime Stories", desc: "Calm, illustrated tales" },
              { href: "/kids-learning", icon: Gamepad2, title: "Learning Games", desc: "Playful ABCs, math & more" },
              { href: "/ai-parenting-assistant", icon: Bot, title: "AI Assistant", desc: "Compassionate 24/7 answers" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-white rounded-2xl p-5 border border-border shadow-sm hover:border-coral transition group"
                >
                  <div className="w-10 h-10 rounded-xl bg-light-coral text-coral flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-editorial group-hover:text-coral transition">{item.title}</h3>
                  <p className="text-xs text-muted mt-1">{item.desc}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Guides */}
        {data?.featured_guides && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-editorial">
                Parenting Guidance by Age
              </h2>
              <Link href="/parenting-guides" className="text-sm font-semibold text-coral hover:underline">
                View All Ages →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.featured_guides.map((g) => (
                <Link
                  key={g.id}
                  href={`/parenting-guides/${g.age_years}`}
                  className="bg-white rounded-2xl p-5 border border-border shadow-sm hover:shadow-md transition"
                >
                  <span className="inline-block px-3 py-1 rounded-full bg-soft-blue text-editorial text-xs font-semibold mb-3">
                    Age {g.age_years}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-editorial">{g.stage_name}</h3>
                  <p className="text-sm text-muted mt-2">{g.main_focus}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured Stories & Games */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold text-editorial">Bedtime Storybooks</h2>
              <Link href="/storybooks" className="text-sm font-semibold text-coral">Explore →</Link>
            </div>
            <div className="space-y-3">
              {data?.featured_stories?.map((s) => (
                <Link
                  key={s.id}
                  href={`/storybooks/${s.id}`}
                  className="flex items-start gap-4 p-3 rounded-2xl bg-ivory hover:bg-soft-blue/50 transition"
                >
                  <span className="text-3xl">{s.cover_emoji}</span>
                  <div>
                    <h4 className="font-serif font-bold text-editorial">{s.title}</h4>
                    <p className="text-xs text-muted mt-0.5">{s.preview_text}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold text-editorial">Fun Learning Games</h2>
              <Link href="/kids-learning" className="text-sm font-semibold text-coral">Play Now →</Link>
            </div>
            <div className="space-y-3">
              {data?.featured_games?.map((gm) => (
                <Link
                  key={gm.id}
                  href={`/kids-learning?game=${gm.id}`}
                  className="flex items-start gap-4 p-3 rounded-2xl bg-ivory hover:bg-light-coral/40 transition"
                >
                  <span className="text-3xl">{gm.icon_emoji}</span>
                  <div>
                    <h4 className="font-serif font-bold text-editorial">{gm.title}</h4>
                    <p className="text-xs text-muted mt-0.5">{gm.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* First-Time Mother Support Banner */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-light-coral/60 rounded-3xl p-8 border border-coral/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-coral font-semibold text-sm">
                <Heart className="w-4 h-4" /> First-Time Parent Support
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-editorial">
                You Don&apos;t Have to Figure Everything Out Alone.
              </h2>
              <p className="text-sm text-muted">
                Practical, judgment-free guidance for crying, sleep routines, feeding, and caring for yourself.
              </p>
            </div>
            <Link
              href="/first-time-parent-support"
              className="px-6 py-3 rounded-full bg-coral text-white font-semibold shrink-0 hover:opacity-95 transition"
            >
              Read Support Guide →
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
