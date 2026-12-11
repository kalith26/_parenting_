"use client";

import { useState } from "react";
import { Send, Bot } from "lucide-react";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { apiFetch } from "@/lib/api-client";

const SUGGESTED = [
  "My child is crying frequently. What should I do?",
  "How can I create a bedtime routine?",
  "How do I manage tantrums?",
  "My child refuses to eat vegetables.",
];

export default function AIParentingAssistantPage() {
  const [age, setAge] = useState(2);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    {
      role: "assistant",
      content: "Hello! I'm LittleSteps AI. Ask me anything about your child's development, routines, or big emotions.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await apiFetch<{ conversation_id: number; reply: string }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          age_context: age,
          conversation_id: conversationId,
        }),
      });
      setConversationId(res.conversation_id);
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Please log in to save and continue your AI parenting conversations." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-ivory">
      <DashboardSidebar />
      <main className="flex-1 p-6 lg:p-8 flex flex-col max-w-4xl mx-auto w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-editorial flex items-center gap-2">
              <Bot className="w-7 h-7 text-coral" /> Ask LittleSteps AI
            </h1>
            <p className="text-xs text-muted">Parenting questions are welcome. Let&apos;s work through them together.</p>
          </div>
          <select
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="px-4 py-2 rounded-full bg-white border border-border text-xs font-semibold text-editorial"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((a) => (
              <option key={a} value={a}>Child Age: {a} yr</option>
            ))}
          </select>
        </div>

        <div className="flex-1 bg-white rounded-3xl border border-border p-6 overflow-y-auto space-y-4 mb-4 min-h-[380px]">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-2xl p-4 text-sm whitespace-pre-line ${
                m.role === "user"
                  ? "ml-auto bg-soft-blue text-editorial"
                  : "bg-ivory border border-border text-editorial"
              }`}
            >
              {m.content}
            </div>
          ))}
          {loading && <div className="text-xs text-muted">LittleSteps AI is thinking...</div>}
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {SUGGESTED.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              className="px-3 py-1.5 rounded-full bg-white border border-border text-xs text-editorial hover:border-coral transition"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your parenting question..."
            className="flex-1 px-4 py-3 rounded-full bg-white border border-border text-sm focus:outline-none focus:border-coral"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-3 rounded-full bg-coral text-white font-semibold inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
