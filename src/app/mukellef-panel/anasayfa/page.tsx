import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, FileText, Clock, AlertCircle } from "lucide-react";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/utils";
import Link from "next/link";

async function getMukellefData(mukellefId: string, tenantId: string) {
  const [okunmamisBildirimler, sonDosyalar, yaklasanOdemeler] = await Promise.all([
    prisma.bildirim.findMany({
      where: { mukellefId, okundu: false },
      include: { tip: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.dosya.findMany({
      where: { mukellefId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.bildirim.findMany({
      where: {
        mukellefId,
        sonOdemeTarihi: {
          gte: new Date(),
          lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 gün içinde
        },
      },
      include: { tip: true },
      orderBy: { sonOdemeTarihi: "asc" },
    }),
  ]);

  return { okunmamisBildirimler, sonDosyalar, yaklasanOdemeler };
}

export default async function MukellefAnasayfaPage() {
  const session = await auth();
  const mukellefId = session?.user?.id;

  if (!mukellefId) return null;

  const tenantId = session?.user?.tenantId;
  if (!tenantId) return null;

  const { okunmamisBildirimler, sonDosyalar, yaklasanOdemeler } = await getMukellefData(mukellefId, tenantId);

  return (
    <div className="min-h-screen">
      <Header
        title={`Hoş geldin, ${session?.user?.name?.split(" ")[0]}!`}
        description="Bildirimlerinizi ve dosyalarınızı buradan takip edebilirsiniz"
      />

      <div className="p-6 space-y-6">
        {/* Yaklaşan Ödemeler Uyarısı */}
        {yaklasanOdemeler.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-800">
                <AlertCircle className="h-5 w-5" />
                Yaklaşan Ödemeler ({yaklasanOdemeler.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {yaklasanOdemeler.map((bildirim) => (
                  <div
                    key={bildirim.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{bildirim.baslik}</p>
                      <p className="text-sm text-slate-500">
                        Son Ödeme: {formatDate(bildirim.sonOdemeTarihi)}
                      </p>
                    </div>
                    {bildirim.tutar && (
                      <span className="text-lg font-bold text-amber-700">
                        {formatCurrency(bildirim.tutar.toString())}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Okunmamış Bildirimler */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-emerald-600" />
                Okunmamış Bildirimler
              </CardTitle>
              {okunmamisBildirimler.length > 0 && (
                <Badge variant="destructive">{okunmamisBildirimler.length} yeni</Badge>
              )}
            </CardHeader>
            <CardContent>
              {okunmamisBildirimler.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Tüm bildirimlerinizi okudunuz 🎉
                </p>
              ) : (
                <div className="space-y-3">
                  {okunmamisBildirimler.map((bildirim) => (
                    <Link
                      key={bildirim.id}
                      href="/mukellef-panel/bildirimlerim"
                      className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-900">{bildirim.baslik}</p>
                          {bildirim.tip && (
                            <Badge variant="secondary" className="text-xs">
                              {bildirim.tip.ad}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(bildirim.createdAt)}
                        </div>
                      </div>
                      {bildirim.tutar && (
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(bildirim.tutar.toString())}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Son Dosyalar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Son Gelen Dosyalar
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sonDosyalar.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Henüz dosya gönderilmedi
                </p>
              ) : (
                <div className="space-y-3">
                  {sonDosyalar.map((dosya) => (
                    <Link
                      key={dosya.id}
                      href="/mukellef-panel/dosyalarim"
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <FileText className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{dosya.dosyaAdi}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(dosya.createdAt)}
                          </div>
                        </div>
                      </div>
                      {!dosya.indirildi && (
                        <Badge variant="warning">Yeni</Badge>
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

