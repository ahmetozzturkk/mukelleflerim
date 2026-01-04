"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Tags,
  Bell,
  FileText,
  Settings,
  LogOut,
  Receipt,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "next-auth/react";

const maliMusavirMenuItems = [
  { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
  { href: "/mukellefler", label: "Mükellefler", icon: Users },
  { href: "/gruplar", label: "Gruplar", icon: Tags },
  { href: "/bildirimler", label: "Bildirimler", icon: Bell },
  { href: "/dosyalar", label: "Dosyalar", icon: FileText },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings },
];

const mukellefMenuItems = [
  { href: "/mukellef-panel/anasayfa", label: "Ana Sayfa", icon: LayoutDashboard },
  { href: "/mukellef-panel/bildirimlerim", label: "Bildirimlerim", icon: Bell },
  { href: "/mukellef-panel/dosyalarim", label: "Dosyalarım", icon: FileText },
  { href: "/mukellef-panel/ayarlar", label: "Ayarlar", icon: Settings },
];

interface SidebarProps {
  userRole: "mali-musavir" | "mukellef";
  userName: string;
}

export function Sidebar({ userRole, userName }: SidebarProps) {
  const pathname = usePathname();
  const menuItems = userRole === "mali-musavir" ? maliMusavirMenuItems : mukellefMenuItems;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
            <Receipt className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Mükelleflerim</h1>
            <p className="text-xs text-slate-400">
              {userRole === "mali-musavir" ? "Mali Müşavir Paneli" : "Mükellef Paneli"}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                    : "text-slate-300 hover:bg-slate-700/50 hover:text-white"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-700 p-4">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 font-medium text-sm">
              {userName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{userName}</p>
              <p className="text-xs text-slate-400">
                {userRole === "mali-musavir" ? "Mali Müşavir" : "Mükellef"}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </button>
        </div>
      </div>
    </aside>
  );
}

