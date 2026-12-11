"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Play, Pause, RotateCcw, Volume2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface LessonDetail {
  id: number;
  title: string;
  age_min: number;
  age_max: number;
  duration_minutes: number;
  thumbnail_emoji: string;
  learning_objective: string;
  step_by_step: string;
  parent_instructions: string;
  what_to_do: string;
  what_not_to_do: string;
  example_conversation: string;
  practice_activity: string;
}

export default function AnimationLessonDetailPage() {
  const params = useParams<{ lesson_id: string }>();
  const [completed, setCompleted] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);

  const { data: lesson } = useQuery<LessonDetail>({
    queryKey: ["animation", params.lesson_id],
    queryFn: () => apiFetch<LessonDetail>(`/animations/${params.lesson_id}`),
  });

  const scenes = lesson
    ? [
        { emoji: "👩‍👧", caption: "Step 1: Connect calmly", text: lesson.step_by_step.split("\n")[0] || lesson.learning_objective },
        { emoji: lesson.thumbnail_emoji, caption: "Step 2: Demonstrate gently", text: lesson.step_by_step.split("\n")[1] || lesson.parent_instructions },
        { emoji: "💬", caption: "Step 3: Use warm words", text: lesson.example_conversation },
        { emoji: "🌟", caption: "Step 4: Practice together!", text: lesson.practice_activity },
      ]
    : [];

  useEffect(() => {
    if (!playing || scenes.length === 0) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [playing, scenes.length]);

  const speak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  };

  const markComplete = async () => {
    try {
      await apiFetch(`/animations/${params.lesson_id}/complete`, { method: "POST" });
    } catch {
      // Allow local completion feedback
    }
    setCompleted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-10 w-full space-y-6">
        <Link href="/parenting-animations" className="text-xs font-semibold text-coral hover:underline">
          ← Back to Lessons
        </Link>

        {!lesson ? (
          <div className="bg-white rounded-3xl p-8 border border-border text-center text-muted">Loading lesson...</div>
        ) : (
          <div className="bg-white rounded-3xl p-8 border border-border shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-coral">
                  Ages {lesson.age_min}–{lesson.age_max} • {lesson.duration_minutes} min
                </span>
                <h1 className="font-serif text-3xl font-bold text-editorial mt-1">{lesson.title}</h1>
              </div>
              <button
                onClick={markComplete}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition ${
                  completed ? "bg-success text-white" : "bg-coral text-white"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {completed ? "Lesson Completed!" : "Mark as Complete"}
              </button>
            </div>

            {/* Interactive Animated Player */}
            <div className="rounded-3xl bg-editorial text-ivory p-6 space-y-4 overflow-hidden">
              <div className="h-52 flex flex-col items-center justify-center relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={sceneIdx}
                    initial={{ opacity: 0, y: 18, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -18, scale: 0.9 }}
                    transition={{ duration: 0.45 }}
                    className="text-center space-y-3 max-w-lg"
                  >
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-7xl"
                    >
                      {scenes[sceneIdx]?.emoji}
                    </motion.div>
                    <div className="text-xs font-bold uppercase tracking-wider text-coral">
                      {scenes[sceneIdx]?.caption}
                    </div>
                    <p className="text-sm sm:text-base font-medium text-ivory/95 bg-white/10 rounded-2xl px-4 py-2.5">
                      {scenes[sceneIdx]?.text}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Player Controls */}
              <div className="flex items-center justify-between border-t border-white/15 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="px-4 py-1.5 rounded-full bg-coral text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {playing ? "Pause" : "Play"}
                  </button>
                  <button
                    onClick={() => { setSceneIdx(0); setPlaying(true); }}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20"
                    title="Restart"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => scenes[sceneIdx] && speak(scenes[sceneIdx].text)}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Voice
                  </button>
                </div>

                <div className="flex gap-1.5">
                  {scenes.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setSceneIdx(i)}
                      className={`h-2 rounded-full transition-all ${
                        sceneIdx === i ? "w-6 bg-coral" : "w-2 bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-ivory rounded-2xl p-4 space-y-1">
                <h3 className="font-bold text-editorial">Step-by-Step</h3>
                <p className="text-xs text-muted whitespace-pre-line">{lesson.step_by_step}</p>
              </div>
              <div className="bg-ivory rounded-2xl p-4 space-y-1">
                <h3 className="font-bold text-editorial">Parent Instructions</h3>
                <p className="text-xs text-muted">{lesson.parent_instructions}</p>
              </div>
              <div className="bg-soft-blue/60 rounded-2xl p-4 space-y-1">
                <h3 className="font-bold text-editorial">Example Conversation</h3>
                <p className="text-xs text-muted">{lesson.example_conversation}</p>
              </div>
              <div className="bg-light-coral/50 rounded-2xl p-4 space-y-1">
                <h3 className="font-bold text-editorial">Practice Activity</h3>
                <p className="text-xs text-muted">{lesson.practice_activity}</p>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
