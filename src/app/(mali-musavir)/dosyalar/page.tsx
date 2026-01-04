import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, FileText, Clock, Download, CheckCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { formatDateTime, formatFileSize } from "@/lib/utils";

async function getDosyalar(tenantId: string) {
  return prisma.dosya.findMany({
    where: { tenantId },
    include: {
      mukellef: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function DosyalarPage() {
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) return null;

  const dosyalar = await getDosyalar(tenantId);

  return (
    <div className="min-h-screen">
      <Header
        title="Dosyalar"
        description={`Toplam ${dosyalar.length} dosya`}
        action={
          <Link href="/dosyalar/yukle">
            <Button>
              <Upload className="h-4 w-4" />
              Dosya Yükle
            </Button>
          </Link>
        }
      />

      <div className="p-6">
        {dosyalar.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={FileText}
                title="Henüz dosya yok"
                description="Mükelleflere dosya göndererek başlayın"
                action={
                  <Link href="/dosyalar/yukle">
                    <Button>
                      <Upload className="h-4 w-4" />
                      Dosya Yükle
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
                  <TableHead>Dosya</TableHead>
                  <TableHead>Mükellef</TableHead>
                  <TableHead>Boyut</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dosyalar.map((dosya) => (
                  <TableRow key={dosya.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <FileText className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{dosya.dosyaAdi}</p>
                          {dosya.aciklama && (
                            <p className="text-xs text-slate-500">{dosya.aciklama}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/mukellefler/${dosya.mukellefId}`}
                        className="text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        {dosya.mukellef.adSoyad}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-600">{formatFileSize(dosya.boyut)}</span>
                    </TableCell>
                    <TableCell>
                      {dosya.indirildi ? (
                        <Badge variant="default">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          İndirildi
                        </Badge>
                      ) : (
                        <Badge variant="warning">Bekliyor</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(dosya.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <a href={dosya.dosyaYolu} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </a>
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

