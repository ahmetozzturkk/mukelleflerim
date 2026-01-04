import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Phone, Mail, Building, MoreVertical, MessageSquare, FileText } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { formatPhoneDisplay } from "@/lib/utils";

async function getMukellefler(tenantId: string) {
  return prisma.mukellef.findMany({
    where: { tenantId },
    include: {
      grup: true,
      _count: {
        select: {
          bildirimler: true,
          dosyalar: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

async function getGruplar(tenantId: string) {
  return prisma.mukellefGrup.findMany({
    where: { tenantId },
    orderBy: { ad: "asc" },
  });
}

export default async function MukelleflerPage() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) return null;

  const [mukellefler, gruplar] = await Promise.all([
    getMukellefler(tenantId),
    getGruplar(tenantId),
  ]);

  return (
    <div className="min-h-screen">
      <Header
        title="Mükellefler"
        description={`Toplam ${mukellefler.length} mükellef`}
        action={
          <Link href="/mukellefler/yeni">
            <Button>
              <Plus className="h-4 w-4" />
              Yeni Mükellef
            </Button>
          </Link>
        }
      />

      <div className="p-6">
        {mukellefler.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={Building}
                title="Henüz mükellef yok"
                description="İlk mükellefi ekleyerek başlayın"
                action={
                  <Link href="/mukellefler/yeni">
                    <Button>
                      <Plus className="h-4 w-4" />
                      Mükellef Ekle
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
                  <TableHead>Mükellef</TableHead>
                  <TableHead>İletişim</TableHead>
                  <TableHead>Grup</TableHead>
                  <TableHead>Bildirim</TableHead>
                  <TableHead>Dosya</TableHead>
                  <TableHead>SMS</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mukellefler.map((mukellef) => (
                  <TableRow key={mukellef.id}>
                    <TableCell>
                      <Link href={`/mukellefler/${mukellef.id}`} className="block">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-medium text-sm">
                            {mukellef.adSoyad
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{mukellef.adSoyad}</p>
                            {mukellef.unvan && (
                              <p className="text-xs text-slate-500">{mukellef.unvan}</p>
                            )}
                          </div>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-sm text-slate-600">
                          <Phone className="h-3.5 w-3.5" />
                          {formatPhoneDisplay(mukellef.telefon)}
                        </div>
                        {mukellef.email && (
                          <div className="flex items-center gap-1.5 text-sm text-slate-500">
                            <Mail className="h-3.5 w-3.5" />
                            {mukellef.email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {mukellef.grup ? (
                        <Badge
                          style={{
                            backgroundColor: mukellef.grup.renk + "20",
                            color: mukellef.grup.renk,
                          }}
                        >
                          {mukellef.grup.ad}
                        </Badge>
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {mukellef._count.bildirimler}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <FileText className="h-3.5 w-3.5" />
                        {mukellef._count.dosyalar}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={mukellef.smsAktif ? "default" : "secondary"}>
                        {mukellef.smsAktif ? "Aktif" : "Pasif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link href={`/mukellefler/${mukellef.id}`}>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </Link>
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

