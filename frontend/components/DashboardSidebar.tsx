"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Film,
  Moon,
  Gamepad2,
  Bot,
  Baby,
  Settings,
  LogOut,
  CheckSquare,
  Heart,
  TrendingUp,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { clearTokens } from "@/lib/api-client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/parenting-guides", label: "Parenting Guides", icon: BookOpen },
  { href: "/parenting-animations", label: "Animation Lessons", icon: Film },
  { href: "/storybooks", label: "Storybooks", icon: Moon },
  { href: "/kids-learning", label: "Kids Learning", icon: Gamepad2 },
  { href: "/drawing", label: "Drawing Pad", icon: TrendingUp },
  { href: "/daily-parenting", label: "Daily Tasks", icon: CheckSquare },
  { href: "/first-time-parent-support", label: "First-Time Support", icon: Heart },
  { href: "/ai-parenting-assistant", label: "AI Assistant", icon: Bot },
  { href: "/child-progress", label: "Child Progress", icon: TrendingUp },
  { href: "/onboarding/child", label: "My Child Profile", icon: Baby },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    clearTokens();
    queryClient.clear();
    router.push("/auth/login");
  };

  return (
    <aside className="w-64 bg-editorial text-ivory min-h-screen flex flex-col justify-between p-4 shrink-0">
      <div>
        <Link href="/" className="flex items-center gap-2.5 px-3 py-3 mb-4">
          <span className="text-2xl">🏡</span>
          <div>
            <div className="font-serif text-lg font-bold leading-tight">LittleSteps</div>
            <div className="text-[11px] text-soft-blue/70">Grow Together</div>
          </div>
        </Link>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-coral text-white shadow-sm"
                    : "text-ivory/90 hover:bg-white/10"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0 text-current" strokeWidth={2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="bg-white/10 rounded-xl p-3 text-center">
          <p className="text-xs text-soft-blue/90">You&apos;re doing great, Parent! 💛</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-white/20 text-sm hover:bg-white/10 transition"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
