"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Volume2, Moon, Sun, ChevronLeft, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { apiFetch } from "@/lib/api-client";

interface StoryDetail {
  id: number;
  title: string;
  cover_emoji: string;
  moral_lesson: string;
  reflection_question: string;
  parent_conversation_prompt: string;
  pages: Array<{ page_number: number; content: string }>;
}

export default function StoryReaderPage() {
  const params = useParams<{ story_id: string }>();
  const [pageIndex, setPageIndex] = useState(0);
  const [nightMode, setNightMode] = useState(false);

  const { data: story } = useQuery<StoryDetail>({
    queryKey: ["story", params.story_id],
    queryFn: () => apiFetch<StoryDetail>(`/stories/${params.story_id}`),
  });

  const speakPage = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    }
  };

  const currentPage = story?.pages[pageIndex];
  const isLast = story ? pageIndex === story.pages.length - 1 : false;

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${nightMode ? "bg-editorial text-ivory" : "bg-ivory text-editorial"}`}>
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 py-10 w-full space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/storybooks" className="text-xs font-semibold text-coral hover:underline">
            ← Back to Storybooks
          </Link>
          <button
            onClick={() => setNightMode(!nightMode)}
            className="px-3 py-1.5 rounded-full border border-border text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {nightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {nightMode ? "Day Mode" : "Night Mode"}
          </button>
        </div>

        {!story ? (
          <div className="text-center py-12 text-muted">Loading story...</div>
        ) : (
          <div className={`rounded-3xl p-8 border shadow-sm space-y-6 ${nightMode ? "bg-white/10 border-white/20" : "bg-white border-border"}`}>
            <div className="text-center space-y-2">
              <div className="text-6xl">{story.cover_emoji}</div>
              <h1 className="font-serif text-3xl font-bold">{story.title}</h1>
              <p className="text-xs opacity-75">
                Page {pageIndex + 1} of {story.pages.length}
              </p>
            </div>

            <div className="py-6 text-center text-lg sm:text-xl font-serif leading-relaxed">
              {currentPage?.content}
            </div>

            {isLast && (
              <div className="rounded-2xl p-4 bg-light-coral/30 border border-coral/30 space-y-1 text-xs">
                <p><strong>Moral:</strong> {story.moral_lesson}</p>
                <p><strong>Ask your child:</strong> {story.reflection_question}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                disabled={pageIndex === 0}
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                className="px-4 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                onClick={() => currentPage && speakPage(currentPage.content)}
                className="px-4 py-2 rounded-full bg-soft-blue text-editorial text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" /> Read Aloud
              </button>

              <button
                disabled={isLast}
                onClick={() => setPageIndex((p) => p + 1)}
                className="px-4 py-2 rounded-full bg-coral text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
