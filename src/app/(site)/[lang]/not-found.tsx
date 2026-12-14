import Link from "next/link";
import { ui } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className={`${ui.container} flex flex-col items-center gap-4 py-24 text-center`}>
      <p className="text-7xl font-black text-brand-blue">404</p>
      <h1 className="text-2xl font-extrabold">Sahifa topilmadi · Страница не найдена</h1>
      <div className="flex gap-3">
        <Link href="/uz" className={ui.btnPrimary}>Bosh sahifa</Link>
        <Link href="/ru" className={ui.btnOutline}>Главная</Link>
      </div>
    </div>
  );
}
