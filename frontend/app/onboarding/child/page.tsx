"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

const CONCERNS = [
  "Feeding", "Sleeping", "Emotional development", "Speech and communication",
  "Physical development", "Behavior", "School learning", "Safety", "Daily routine", "General parenting",
];

interface ChildProfile {
  id: number;
  name: string;
  date_of_birth: string;
  age_display: string;
  gender_optional: string | null;
  parent_relationship: string;
  is_first_child: boolean;
  primary_concerns: string | null;
  preferred_language: string;
}

export default function ChildOnboardingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: children, isLoading } = useQuery<ChildProfile[]>({
    queryKey: ["children"],
    queryFn: () => apiFetch<ChildProfile[]>("/children"),
    staleTime: 0,
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [dob, setDob] = useState("2024-06-15");
  const [gender, setGender] = useState("");
  const [relationship, setRelationship] = useState("Mother");
  const [isFirstChild, setIsFirstChild] = useState(true);
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>(["General parenting"]);
  const [language, setLanguage] = useState("English");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleConcern = (c: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const startEdit = (c: ChildProfile) => {
    setEditingId(c.id);
    setName(c.name);
    setDob(c.date_of_birth);
    setGender(c.gender_optional || "");
    setRelationship(c.parent_relationship);
    setIsFirstChild(c.is_first_child);
    setSelectedConcerns(c.primary_concerns ? c.primary_concerns.split(", ").filter(Boolean) : ["General parenting"]);
    setLanguage(c.preferred_language || "English");
    setSuccessMsg("");
    setError("");
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDob("2024-06-15");
    setGender("");
    setRelationship("Mother");
    setIsFirstChild(true);
    setSelectedConcerns(["General parenting"]);
    setLanguage("English");
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/children/${id}`, { method: "DELETE" });
    queryClient.invalidateQueries({ queryKey: ["children"] });
    if (editingId === id) resetForm();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);
    try {
      const payload = {
        name: name || "Little Star",
        date_of_birth: dob,
        gender_optional: gender || null,
        parent_relationship: relationship,
        is_first_child: isFirstChild,
        primary_concerns: selectedConcerns.join(", "),
        preferred_language: language,
      };
      if (editingId) {
        await apiFetch(`/children/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Child profile updated!");
      } else {
        await apiFetch("/children", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccessMsg("Child profile saved!");
      }
      await queryClient.invalidateQueries({ queryKey: ["children"] });
      resetForm();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not save child profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-coral hover:underline">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
        </div>

        {/* Saved Children List */}
        {!isLoading && children && children.length > 0 && (
          <div className="bg-white rounded-3xl border border-border shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-editorial">Your Saved Children</h2>
              <button
                onClick={resetForm}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-soft-blue text-editorial text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {children.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl bg-ivory border border-border flex items-center justify-between gap-3">
                  <div>
                    <div className="font-serif font-bold text-editorial">{c.name}</div>
                    <div className="text-xs text-coral font-semibold">{c.age_display}</div>
                    <div className="text-[11px] text-muted mt-0.5">{c.primary_concerns || "General parenting"}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => startEdit(c)}
                      className="p-2 rounded-xl bg-white border border-border text-editorial hover:border-coral"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-2 rounded-xl bg-white border border-border text-coral hover:bg-light-coral"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Create / Edit Form */}
        <div className="bg-white rounded-3xl border border-border shadow-sm p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="text-5xl">👶💛</div>
            <h1 className="font-serif text-3xl font-bold text-editorial">
              {editingId ? "Update Child Profile" : "Let's Get to Know Your Little One."}
            </h1>
            <p className="text-sm text-muted">
              Every child grows differently. Tell us about your child so we can guide you better.
            </p>
          </div>

          {error && <div className="p-3 rounded-xl bg-light-coral text-editorial text-xs font-medium">{error}</div>}
          {successMsg && <div className="p-3 rounded-xl bg-soft-blue text-success text-xs font-semibold">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-editorial mb-1">Child&apos;s Name or Nickname</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ananya"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-editorial mb-1">Date of Birth</label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-editorial mb-1">Gender (Optional)</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Girl">Girl</option>
                  <option value="Boy">Boy</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-editorial mb-1">Your Relationship</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm"
                >
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Guardian">Guardian</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-editorial mb-1">Preferred Language</label>
                <input
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-editorial mb-2">Is this your first child?</label>
              <div className="flex gap-3">
                {[{ label: "Yes, first child", val: true }, { label: "No", val: false }].map((opt) => (
                  <button
                    type="button"
                    key={String(opt.val)}
                    onClick={() => setIsFirstChild(opt.val)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                      isFirstChild === opt.val ? "bg-coral text-white border-coral" : "bg-ivory text-editorial border-border"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-editorial mb-2">Main Parenting Focus</label>
              <div className="flex flex-wrap gap-2">
                {CONCERNS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleConcern(c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      selectedConcerns.includes(c) ? "bg-editorial text-ivory border-editorial" : "bg-ivory text-muted border-border"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3.5 rounded-full bg-coral text-white font-semibold text-sm hover:opacity-95 transition"
              >
                {loading ? "Saving..." : editingId ? "Update Child Profile" : "Save Child Profile"}
              </button>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="px-6 py-3.5 rounded-full border border-editorial text-editorial font-semibold text-sm"
              >
                Go to Dashboard →
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
