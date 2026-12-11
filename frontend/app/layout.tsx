import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "LittleSteps – Parenting & Child Learning Platform",
  description:
    "Simple guidance, daily support, and joyful learning for parents raising children from 1 to 10 years.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ivory text-editorial antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
