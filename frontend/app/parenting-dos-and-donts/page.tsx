"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { apiFetch } from "@/lib/api-client";

interface DoDontItem {
  id: number;
  title: string;
  explanation: string;
  example_situation: string;
  better_approach: string;
  conversation_example: string;
}

export default function ParentingDosAndDontsPage() {
  const [age, setAge] = useState(2);

  const { data } = useQuery<{ age: number; dos: DoDontItem[]; donts: DoDontItem[] }>({
    queryKey: ["dos-donts", age],
    queryFn: () => apiFetch(`/parenting-dos-donts/${age}`),
  });

  return (
    <div className="min-h-screen flex flex-col bg-ivory">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-editorial">
            Parenting With Confidence.
          </h1>
          <div className="flex flex-wrap justify-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((a) => (
              <button
                key={a}
                onClick={() => setAge(a)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  age === a ? "bg-coral text-white border-coral" : "bg-white text-editorial border-border"
                }`}
              >
                Age {a}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-success">What Parents Should Do</h2>
            {data?.dos.map((d) => (
              <div key={d.id} className="bg-white rounded-3xl p-5 border border-border space-y-2">
                <h3 className="font-bold text-editorial">{d.title}</h3>
                <p className="text-xs text-muted">{d.explanation}</p>
                <p className="text-xs text-editorial bg-ivory p-2.5 rounded-xl">
                  <strong>Try saying:</strong> {d.conversation_example}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-coral">What Parents Should Avoid</h2>
            {data?.donts.map((d) => (
              <div key={d.id} className="bg-white rounded-3xl p-5 border border-border space-y-2">
                <h3 className="font-bold text-editorial">{d.title}</h3>
                <p className="text-xs text-muted">{d.explanation}</p>
                <p className="text-xs text-editorial bg-ivory p-2.5 rounded-xl">
                  <strong>Better approach:</strong> {d.better_approach}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
