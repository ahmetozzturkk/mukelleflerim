import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Settings, Bell, MessageSquare, User, Building } from "lucide-react";
import Link from "next/link";

async function getMaliMusavirData(tenantId: string) {
  const [maliMusavir, bildirimTipleri] = await Promise.all([
    prisma.maliMusavir.findFirst({
      where: { tenantId },
    }),
    prisma.bildirimTipi.findMany({
      where: { OR: [{ tenantId }, { tenantId: null }] },
      orderBy: { ad: "asc" },
    }),
  ]);

  return { maliMusavir, bildirimTipleri };
}

export default async function AyarlarPage() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) return null;

  const { maliMusavir, bildirimTipleri } = await getMaliMusavirData(tenantId);

  return (
    <div className="min-h-screen">
      <Header title="Ayarlar" description="Hesap ve uygulama ayarları" />

      <div className="p-6 space-y-6 max-w-4xl">
        {/* Profil Bilgileri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-emerald-600" />
              Profil Bilgileri
            </CardTitle>
            <CardDescription>Mali müşavir hesap bilgileriniz</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-slate-500">Ad Soyad</p>
                <p className="font-medium">{maliMusavir?.adSoyad}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">E-posta</p>
                <p className="font-medium">{maliMusavir?.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Telefon</p>
                <p className="font-medium">{maliMusavir?.telefon || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Vergi No</p>
                <p className="font-medium">{maliMusavir?.vergiNo || "-"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bildirim Tipleri */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-blue-600" />
                Bildirim Tipleri
              </CardTitle>
              <CardDescription>Bildirim gönderirken kullanılacak tipler</CardDescription>
            </div>
            <Link href="/ayarlar/bildirim-tipleri">
              <Button variant="outline" size="sm">
                Düzenle
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {bildirimTipleri.map((tip) => (
                <Badge key={tip.id} variant="secondary">
                  {tip.ad}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* SMS Ayarları */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-600" />
              SMS Ayarları (Netgsm)
            </CardTitle>
            <CardDescription>SMS gönderimi için Netgsm yapılandırması</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
              <p className="text-sm text-amber-800">
                <strong>Not:</strong> SMS ayarları <code className="bg-amber-100 px-1 rounded">.env</code> dosyasından
                yapılandırılır. Aşağıdaki değişkenleri ayarlayın:
              </p>
              <ul className="mt-2 text-sm text-amber-700 list-disc list-inside space-y-1">
                <li>NETGSM_USERCODE - Netgsm kullanıcı kodu</li>
                <li>NETGSM_PASSWORD - Netgsm şifresi</li>
                <li>NETGSM_HEADER - SMS başlığı (gönderici adı)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

