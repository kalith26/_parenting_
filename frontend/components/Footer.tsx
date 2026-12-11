import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-editorial text-ivory mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-serif text-xl font-bold mb-2">LittleSteps</h3>
          <p className="text-sm text-soft-blue/80">
            Simple guidance, daily support, and joyful learning for parents raising children from 1 to 10 years.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-coral">Parenting</h4>
          <ul className="space-y-2 text-sm text-soft-blue/80">
            <li><Link href="/parenting-guides" className="hover:text-white">Age-Based Guides</Link></li>
            <li><Link href="/first-time-parent-support" className="hover:text-white">First-Time Mom Support</Link></li>
            <li><Link href="/parenting-dos-and-donts" className="hover:text-white">Do&apos;s &amp; Don&apos;ts</Link></li>
            <li><Link href="/daily-parenting" className="hover:text-white">Daily Tasks</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-coral">Learn &amp; Play</h4>
          <ul className="space-y-2 text-sm text-soft-blue/80">
            <li><Link href="/parenting-animations" className="hover:text-white">Animation Lessons</Link></li>
            <li><Link href="/storybooks" className="hover:text-white">Bedtime Storybooks</Link></li>
            <li><Link href="/kids-learning" className="hover:text-white">Kids Learning Games</Link></li>
            <li><Link href="/toy-guide" className="hover:text-white">Toy Guide</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-coral">Safety &amp; Trust</h4>
          <p className="text-xs text-soft-blue/75 leading-relaxed">
            Educational guidance only. Every child develops at their own pace. Always consult a qualified pediatrician for medical concerns.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-soft-blue/70">
        © {new Date().getFullYear()} LittleSteps – Parenting &amp; Child Learning Platform.
      </div>
    </footer>
  );
}
