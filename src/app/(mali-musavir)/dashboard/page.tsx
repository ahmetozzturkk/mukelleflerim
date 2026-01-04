import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Bell, FileText, TrendingUp, Clock, Send } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

async function getDashboardData(tenantId: string) {
  const [
    mukellefCount,
    okunmamisBildirimCount,
    buAyBildirimCount,
    dosyaCount,
    sonBildirimler,
    sonMukellefler,
  ] = await Promise.all([
    prisma.mukellef.count({ where: { tenantId } }),
    prisma.bildirim.count({ where: { tenantId, okundu: false } }),
    prisma.bildirim.count({
      where: {
        tenantId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    prisma.dosya.count({ where: { tenantId } }),
    prisma.bildirim.findMany({
      where: { tenantId },
      include: { mukellef: true, tip: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.mukellef.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { grup: true },
    }),
  ]);

  return {
    stats: {
      mukellefCount,
      okunmamisBildirimCount,
      buAyBildirimCount,
      dosyaCount,
    },
    sonBildirimler,
    sonMukellefler,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) {
    return null;
  }

  const { stats, sonBildirimler, sonMukellefler } = await getDashboardData(tenantId);

  const statCards = [
    {
      title: "Toplam Mükellef",
      value: stats.mukellefCount,
      icon: Users,
      color: "bg-blue-500",
      href: "/mukellefler",
    },
    {
      title: "Okunmamış Bildirim",
      value: stats.okunmamisBildirimCount,
      icon: Bell,
      color: "bg-amber-500",
      href: "/bildirimler",
    },
    {
      title: "Bu Ay Gönderilen",
      value: stats.buAyBildirimCount,
      icon: Send,
      color: "bg-emerald-500",
      href: "/bildirimler",
    },
    {
      title: "Toplam Dosya",
      value: stats.dosyaCount,
      icon: FileText,
      color: "bg-purple-500",
      href: "/dosyalar",
    },
  ];

  return (
    <div className="min-h-screen">
      <Header
        title={`Hoş geldin, ${session?.user?.name?.split(" ")[0]}!`}
        description="İşte bugünkü özetin"
        action={
          <Link href="/bildirimler/yeni">
            <Button>
              <Bell className="h-4 w-4" />
              Yeni Bildirim
            </Button>
          </Link>
        }
      />

      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Link key={stat.title} href={stat.href}>
              <Card className="card-hover cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                      <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                    </div>
                    <div className={`${stat.color} p-3 rounded-xl text-white`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Son Bildirimler */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-emerald-600" />
                Son Bildirimler
              </CardTitle>
              <Link href="/bildirimler">
                <Button variant="ghost" size="sm">
                  Tümünü Gör
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {sonBildirimler.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Henüz bildirim gönderilmedi
                </p>
              ) : (
                <div className="space-y-3">
                  {sonBildirimler.map((bildirim) => (
                    <div
                      key={bildirim.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {bildirim.baslik}
                          </p>
                          {bildirim.tip && (
                            <Badge variant="secondary" className="text-xs">
                              {bildirim.tip.ad}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {bildirim.mukellef.adSoyad}
                        </p>
                      </div>
                      <div className="text-right">
                        {bildirim.tutar && (
                          <p className="text-sm font-semibold text-slate-900">
                            {formatCurrency(bildirim.tutar.toString())}
                          </p>
                        )}
                        <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(bildirim.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Son Eklenen Mükellefler */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Son Eklenen Mükellefler
              </CardTitle>
              <Link href="/mukellefler">
                <Button variant="ghost" size="sm">
                  Tümünü Gör
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {sonMukellefler.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Henüz mükellef eklenmedi
                </p>
              ) : (
                <div className="space-y-3">
                  {sonMukellefler.map((mukellef) => (
                    <Link
                      key={mukellef.id}
                      href={`/mukellefler/${mukellef.id}`}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-medium text-sm">
                          {mukellef.adSoyad
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {mukellef.adSoyad}
                          </p>
                          <p className="text-xs text-slate-500">{mukellef.telefon}</p>
                        </div>
                      </div>
                      {mukellef.grup && (
                        <Badge
                          style={{ backgroundColor: mukellef.grup.renk + "20", color: mukellef.grup.renk }}
                        >
                          {mukellef.grup.ad}
                        </Badge>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

