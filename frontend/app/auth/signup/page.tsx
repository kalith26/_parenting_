"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch, setTokens } from "@/lib/api-client";

const signupSchema = z
  .object({
    full_name: z.string().min(2, "Please enter your full name"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm_password: z.string(),
    accept_terms: z.boolean().refine((v) => v, "Please accept the terms"),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

type SignupForm = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const onSubmit = async (data: SignupForm) => {
    setError("");
    setLoading(true);
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: data.full_name,
          email: data.email,
          password: data.password,
        }),
      });
      const tokens = await apiFetch<{ access_token: string; refresh_token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: data.email, password: data.password }),
      });
      setTokens(tokens.access_token, tokens.refresh_token);
      router.push("/onboarding/child");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-border shadow-sm overflow-hidden grid md:grid-cols-2">
        <div className="bg-soft-blue p-8 flex flex-col justify-center items-center text-center space-y-4">
          <div className="text-6xl">👩‍👧💛</div>
          <h1 className="font-serif text-3xl font-bold text-editorial">
            Your parenting journey starts here.
          </h1>
          <p className="text-sm text-muted">
            Join LittleSteps for calm, age-based guidance, daily tasks, bedtime stories, and joyful learning.
          </p>
        </div>

        <div className="p-8 space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-editorial">Create Your Account</h2>
            <p className="text-xs text-muted mt-1">Simple, safe, and personalized for your family.</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-light-coral text-editorial text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-editorial mb-1">Full Name</label>
              <input
                {...register("full_name")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm focus:outline-none focus:border-coral"
                placeholder="Priya Sharma"
              />
              {errors.full_name && <p className="text-xs text-coral mt-1">{errors.full_name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-editorial mb-1">Email Address</label>
              <input
                {...register("email")}
                type="email"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm focus:outline-none focus:border-coral"
                placeholder="priya@example.com"
              />
              {errors.email && <p className="text-xs text-coral mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-editorial mb-1">Password</label>
              <input
                {...register("password")}
                type="password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm focus:outline-none focus:border-coral"
                placeholder="At least 8 characters"
              />
              {errors.password && <p className="text-xs text-coral mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-editorial mb-1">Confirm Password</label>
              <input
                {...register("confirm_password")}
                type="password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-ivory/50 text-sm focus:outline-none focus:border-coral"
              />
              {errors.confirm_password && <p className="text-xs text-coral mt-1">{errors.confirm_password.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" {...register("accept_terms")} className="rounded border-border" />
              I agree to the Terms &amp; Privacy Policy
            </label>
            {errors.accept_terms && <p className="text-xs text-coral">{errors.accept_terms.message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-coral text-white font-semibold text-sm hover:opacity-95 transition disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs text-muted">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-coral font-semibold hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
