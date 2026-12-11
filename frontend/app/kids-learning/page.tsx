"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { Volume2, Star, Trophy, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { buildHundredQuestions } from "@/lib/kids-questions";

const FULL_ALPHABET = [
  { letter: "A", word: "Apple", emoji: "🍎" },
  { letter: "B", word: "Ball", emoji: "⚽" },
  { letter: "C", word: "Cat", emoji: "🐱" },
  { letter: "D", word: "Dog", emoji: "🐶" },
  { letter: "E", word: "Elephant", emoji: "🐘" },
  { letter: "F", word: "Fish", emoji: "🐟" },
  { letter: "G", word: "Grapes", emoji: "🍇" },
  { letter: "H", word: "Hat", emoji: "👒" },
  { letter: "I", word: "Ice Cream", emoji: "🍦" },
  { letter: "J", word: "Juice", emoji: "🧃" },
  { letter: "K", word: "Kite", emoji: "🪁" },
  { letter: "L", word: "Lion", emoji: "🦁" },
  { letter: "M", word: "Moon", emoji: "🌙" },
  { letter: "N", word: "Nest", emoji: "🪹" },
  { letter: "O", word: "Orange", emoji: "🍊" },
  { letter: "P", word: "Penguin", emoji: "🐧" },
  { letter: "Q", word: "Queen", emoji: "👑" },
  { letter: "R", word: "Rainbow", emoji: "🌈" },
  { letter: "S", word: "Sun", emoji: "☀️" },
  { letter: "T", word: "Tree", emoji: "🌳" },
  { letter: "U", word: "Umbrella", emoji: "☂️" },
  { letter: "V", word: "Violin", emoji: "🎻" },
  { letter: "W", word: "Whale", emoji: "🐋" },
  { letter: "X", word: "Xylophone", emoji: "🎶" },
  { letter: "Y", word: "Yo-Yo", emoji: "🪀" },
  { letter: "Z", word: "Zebra", emoji: "🦓" },
];

interface LevelQuestion {
  level: "Easy" | "Medium" | "Hard";
  prompt: string;
  audio: string;
  hint: string;
  options: Array<{ label: string; emoji: string; correct: boolean }>;
}

const QUIZ_LEVELS: LevelQuestion[] = [
  // Easy: Alphabet
  {
    level: "Easy",
    prompt: "Which picture begins with the letter A?",
    audio: "Which picture begins with the letter A?",
    hint: "It is a crunchy red fruit!",
    options: [
      { label: "Apple", emoji: "🍎", correct: true },
      { label: "Ball", emoji: "⚽", correct: false },
      { label: "Zebra", emoji: "🦓", correct: false },
    ],
  },
  {
    level: "Easy",
    prompt: "Which picture begins with the letter M?",
    audio: "Which picture begins with the letter M?",
    hint: "You see it glowing in the night sky!",
    options: [
      { label: "Lion", emoji: "🦁", correct: false },
      { label: "Moon", emoji: "🌙", correct: true },
      { label: "Kite", emoji: "🪁", correct: false },
    ],
  },
  // Medium: Word Meaning
  {
    level: "Medium",
    prompt: "What does the word 'Kind' mean?",
    audio: "What does the word Kind mean?",
    hint: "Think about how we treat friends when we care!",
    options: [
      { label: "Being caring and helpful to others", emoji: "💛", correct: true },
      { label: "Running very fast", emoji: "🏃", correct: false },
      { label: "Sleeping all day", emoji: "😴", correct: false },
    ],
  },
  {
    level: "Medium",
    prompt: "What does the word 'Brave' mean?",
    audio: "What does the word Brave mean?",
    hint: "Trying something new even when you feel a little scared!",
    options: [
      { label: "Hiding under a blanket", emoji: "🙈", correct: false },
      { label: "Facing fear with courage", emoji: "🦁", correct: true },
      { label: "Eating sweet candy", emoji: "🍬", correct: false },
    ],
  },
  // Hard: Sentence Forming
  {
    level: "Hard",
    prompt: "Form the correct sentence: (apple / I / an / eat)",
    audio: "Which sentence is in the correct order?",
    hint: "Start with 'I', then the action 'eat'!",
    options: [
      { label: "I eat an apple.", emoji: "🍎", correct: true },
      { label: "Apple eat I an.", emoji: "❓", correct: false },
      { label: "Eat an I apple.", emoji: "🔄", correct: false },
    ],
  },
  {
    level: "Hard",
    prompt: "Complete the sentence: 'The little bird ___ in the sky.'",
    audio: "The little bird blank in the sky. Pick the right word.",
    hint: "What do birds do with their wings?",
    options: [
      { label: "swims", emoji: "🐟", correct: false },
      { label: "flies", emoji: "🐦", correct: true },
      { label: "reads", emoji: "📖", correct: false },
    ],
  },
];

export default function KidsLearningPage() {
  const [selectedLetter, setSelectedLetter] = useState(FULL_ALPHABET[0]);
  const [qIdx, setQIdx] = useState(0);
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<{ type: "ok" | "retry"; text: string } | null>(null);
  const [completed, setCompleted] = useState(false);

  const QUIZ_LEVELS = useMemo(() => buildHundredQuestions(), []);
  const question = QUIZ_LEVELS[qIdx];

  const speak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
    }
  };

  const handleOption = (opt: { correct: boolean }) => {
    if (opt.correct) {
      setStars((s) => s + 1);
      speak("Great job! Level up!");
      if (qIdx + 1 < QUIZ_LEVELS.length) {
        setFeedback({ type: "ok", text: `Awesome! Moving to Level ${qIdx + 2} (${QUIZ_LEVELS[qIdx + 1].level})... ⭐` });
        setTimeout(() => {
          setQIdx((i) => i + 1);
          setFeedback(null);
        }, 700);
      } else {
        setCompleted(true);
        setFeedback(null);
      }
    } else {
      setFeedback({ type: "retry", text: "Oops! Wrong answer — restarting from Level 1! You can do it!" });
      speak("Oops! Wrong answer. Let's start from the beginning!");
      setTimeout(() => {
        setQIdx(0);
        setFeedback(null);
      }, 1200);
    }
  };

  const restartQuiz = () => {
    setQIdx(0);
    setCompleted(false);
    setFeedback(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full space-y-10">
        <div className="text-center space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            Let&apos;s Learn and Play! 🌟
          </h1>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-light-coral text-editorial text-sm font-bold">
            <Star className="w-4 h-4 text-coral fill-coral" /> Stars Earned: {stars}
          </div>
          <div>
            <Link
              href="/drawing"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-editorial text-ivory text-xs font-semibold hover:opacity-95 transition"
            >
              🎨 Open Drawing &amp; Coloring Pad →
            </Link>
          </div>
        </div>

        {/* Full A-Z Alphabet Explorer */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-editorial">Full Alphabet Explorer (A–Z)</h2>
            <span className="text-xs font-semibold text-coral">Click any letter to hear &amp; learn!</span>
          </div>

          <div className="grid md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 flex flex-wrap gap-2">
              {FULL_ALPHABET.map((item) => (
                <button
                  key={item.letter}
                  onClick={() => {
                    setSelectedLetter(item);
                    speak(`${item.letter} for ${item.word}`);
                  }}
                  className={`w-12 h-12 rounded-xl text-lg font-bold border-2 transition ${
                    selectedLetter.letter === item.letter
                      ? "bg-coral text-white border-coral shadow-sm"
                      : "bg-soft-blue text-editorial border-border hover:border-coral"
                  }`}
                >
                  {item.letter}
                </button>
              ))}
            </div>

            <div className="bg-ivory rounded-3xl p-6 text-center space-y-2 border border-border">
              <div className="text-6xl">{selectedLetter.emoji}</div>
              <div className="font-serif text-2xl font-bold text-editorial">
                {selectedLetter.letter} for {selectedLetter.word}
              </div>
              <button
                onClick={() => speak(`${selectedLetter.letter} for ${selectedLetter.word}`)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-editorial text-ivory text-xs font-semibold"
              >
                <Volume2 className="w-4 h-4" /> Hear Sound
              </button>
            </div>
          </div>
        </section>

        {/* Progressive Quiz: Easy (Alphabet) -> Medium (Word Meaning) -> Hard (Sentence Forming) */}
        {completed ? (
          <div className="bg-white rounded-3xl p-10 border border-border shadow-sm text-center space-y-5">
            <Trophy className="w-16 h-16 text-coral mx-auto" />
            <h2 className="font-serif text-3xl font-bold text-editorial">
              Amazing! You Completed All Levels! 🎉
            </h2>
            <p className="text-sm text-muted">You mastered Alphabet (Easy), Word Meaning (Medium), and Sentence Forming (Hard)!</p>
            <button
              onClick={restartQuiz}
              className="px-6 py-3 rounded-full bg-coral text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Play Again
            </button>
          </div>
        ) : (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-border shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <span className="px-3.5 py-1 rounded-full bg-soft-blue text-editorial text-xs font-bold">
                Level {qIdx + 1}/{QUIZ_LEVELS.length}: {question.level}
              </span>
              <button
                onClick={() => speak(question.audio)}
                className="px-3.5 py-1.5 rounded-full bg-ivory border border-border text-xs font-semibold text-editorial inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-coral" /> Hear Question
              </button>
            </div>

            <h2 className="font-serif text-2xl font-bold text-editorial text-center">{question.prompt}</h2>

            <div className="grid sm:grid-cols-3 gap-4">
              {question.options.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleOption(opt)}
                  className="bg-ivory rounded-2xl p-5 border-2 border-border hover:border-coral transition text-center space-y-2"
                >
                  <div className="text-4xl">{opt.emoji}</div>
                  <div className="text-sm font-bold text-editorial">{opt.label}</div>
                </button>
              ))}
            </div>

            {feedback && (
              <div
                className={`p-3.5 rounded-2xl text-sm font-semibold text-center ${
                  feedback.type === "ok" ? "bg-soft-blue text-success" : "bg-light-coral text-editorial"
                }`}
              >
                {feedback.text}
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
