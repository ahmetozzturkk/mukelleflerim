import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Bell, Clock, CheckCircle, MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/utils";

async function getBildirimler(tenantId: string) {
  return prisma.bildirim.findMany({
    where: { tenantId },
    include: {
      mukellef: true,
      tip: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function BildirimlerPage() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) return null;

  const bildirimler = await getBildirimler(tenantId);

  return (
    <div className="min-h-screen">
      <Header
        title="Bildirimler"
        description={`Toplam ${bildirimler.length} bildirim gönderildi`}
        action={
          <Link href="/bildirimler/yeni">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni Bildirim
            </Button>
          </Link>
        }
      />

      <div className="p-6">
        {bildirimler.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={Bell}
                title="Henüz bildirim yok"
                description="Mükelleflere bildirim göndererek başlayın"
                action={
                  <Link href="/bildirimler/yeni">
                    <Button>
                      <Plus className="h-4 w-4" />
                      Bildirim Gönder
                    </Button>
                  </Link>
                }
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bildirim</TableHead>
                  <TableHead>Mükellef</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Tutar</TableHead>
                  <TableHead>Son Ödeme</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Tarih</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bildirimler.map((bildirim) => (
                  <TableRow key={bildirim.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{bildirim.baslik}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{bildirim.icerik}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/mukellefler/${bildirim.mukellefId}`}
                        className="text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        {bildirim.mukellef.adSoyad}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {bildirim.tip ? (
                        <Badge variant="secondary">{bildirim.tip.ad}</Badge>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {bildirim.tutar ? (
                        <span className="font-semibold text-slate-900">
                          {formatCurrency(bildirim.tutar.toString())}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {bildirim.sonOdemeTarihi ? (
                        <span className="text-sm">{formatDate(bildirim.sonOdemeTarihi)}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {bildirim.okundu ? (
                          <Badge variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Okundu
                          </Badge>
                        ) : (
                          <Badge variant="warning">Okunmadı</Badge>
                        )}
                        {bildirim.smsGonderildi && (
                          <Badge variant="secondary">
                            <MessageSquare className="h-3 w-3 mr-1" />
                            SMS
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(bildirim.createdAt)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </div>
  );
}

