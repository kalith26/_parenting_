"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiFetch, setTokens } from "@/lib/api-client";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setError("");
    setLoading(true);
    try {
      const tokens = await apiFetch<{ access_token: string; refresh_token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });
      setTokens(tokens.access_token, tokens.refresh_token);
      const children = await apiFetch<Array<{ id: number }>>("/children");
      if (children.length === 0) {
        router.push("/onboarding/child");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-border shadow-sm overflow-hidden grid md:grid-cols-2">
        <div className="bg-soft-blue p-8 flex flex-col justify-center items-center text-center space-y-4">
          <div className="text-6xl">🏡💛</div>
          <h1 className="font-serif text-3xl font-bold text-editorial">Welcome Back, Parent.</h1>
          <p className="text-sm text-muted">
            Continue your personalized parenting journey with LittleSteps.
          </p>
        </div>

        <div className="p-8 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-editorial">Login</h2>

          {error && (
            <div className="p-3 rounded-xl bg-light-coral text-editorial text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              />
              {errors.password && <p className="text-xs text-coral mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-coral text-white font-semibold text-sm hover:opacity-95 transition disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-xs text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/auth/signup" className="text-coral font-semibold hover:underline">
              Create New Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
