import type { Metadata } from "next";
import "../../globals.css";
import { montserrat } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Woolstone — Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={montserrat.variable}>
      <body className="min-h-screen bg-[#f6f6fb] font-sans text-ink">{children}</body>
    </html>
  );
}
