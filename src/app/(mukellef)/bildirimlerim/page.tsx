import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Clock, CheckCircle, Calendar } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/utils";

async function getBildirimler(mukellefId: string) {
  // Önce okunmamışları okundu olarak işaretle
  await prisma.bildirim.updateMany({
    where: { mukellefId, okundu: false },
    data: { okundu: true, okunduAt: new Date() },
  });

  return prisma.bildirim.findMany({
    where: { mukellefId },
    include: { tip: true },
    orderBy: { createdAt: "desc" },
  });
}

export default async function BildirimlerimPage() {
  const session = await auth();
  const mukellefId = session?.user?.id;

  if (!mukellefId) return null;

  const bildirimler = await getBildirimler(mukellefId);

  return (
    <div className="min-h-screen">
      <Header
        title="Bildirimlerim"
        description={`Toplam ${bildirimler.length} bildirim`}
      />

      <div className="p-6">
        {bildirimler.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={Bell}
                title="Henüz bildirim yok"
                description="Mali müşaviriniz size bildirim gönderdiğinde burada görünecek"
              />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bildirimler.map((bildirim) => (
              <Card key={bildirim.id} className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-emerald-100">
                          <Bell className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{bildirim.baslik}</h3>
                          {bildirim.tip && (
                            <Badge variant="secondary" className="mt-1">
                              {bildirim.tip.ad}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-slate-600 mt-3">{bildirim.icerik}</p>

                      <div className="flex items-center gap-4 mt-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDateTime(bildirim.createdAt)}
                        </div>
                        {bildirim.sonOdemeTarihi && (
                          <div className="flex items-center gap-1 text-amber-600">
                            <Calendar className="h-4 w-4" />
                            Son Ödeme: {formatDate(bildirim.sonOdemeTarihi)}
                          </div>
                        )}
                        {bildirim.okundu && (
                          <div className="flex items-center gap-1 text-emerald-600">
                            <CheckCircle className="h-4 w-4" />
                            Okundu
                          </div>
                        )}
                      </div>
                    </div>

                    {bildirim.tutar && (
                      <div className="text-right">
                        <p className="text-sm text-slate-500">Tutar</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          {formatCurrency(bildirim.tutar.toString())}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

