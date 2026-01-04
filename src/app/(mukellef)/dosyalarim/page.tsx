import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, Clock, Download, CheckCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime, formatFileSize } from "@/lib/utils";

async function getDosyalar(mukellefId: string) {
  return prisma.dosya.findMany({
    where: { mukellefId },
    orderBy: { createdAt: "desc" },
  });
}

// Dosya indirme işlemi client-side'da yapılacak
function DosyaIndirButton({ dosyaId, dosyaYolu }: { dosyaId: string; dosyaYolu: string }) {
  return (
    <a href={dosyaYolu} target="_blank" rel="noopener noreferrer">
      <Button variant="outline" size="sm">
        <Download className="h-4 w-4 mr-1" />
        İndir
      </Button>
    </a>
  );
}

export default async function DosyalarimPage() {
  const session = await auth();
  const mukellefId = session?.user?.id;

  if (!mukellefId) return null;

  const dosyalar = await getDosyalar(mukellefId);

  return (
    <div className="min-h-screen">
      <Header
        title="Dosyalarım"
        description={`Toplam ${dosyalar.length} dosya`}
      />

      <div className="p-6">
        {dosyalar.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={FileText}
                title="Henüz dosya yok"
                description="Mali müşaviriniz size dosya gönderdiğinde burada görünecek"
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dosya</TableHead>
                  <TableHead>Boyut</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Tarih</TableHead>
                  <TableHead className="w-[120px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dosyalar.map((dosya) => (
                  <TableRow key={dosya.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <FileText className="h-5 w-5 text-blue-600" />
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
                      <span className="text-sm text-slate-600">
                        {formatFileSize(dosya.boyut)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {dosya.indirildi ? (
                        <Badge variant="default">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          İndirildi
                        </Badge>
                      ) : (
                        <Badge variant="warning">Yeni</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDateTime(dosya.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DosyaIndirButton dosyaId={dosya.id} dosyaYolu={dosya.dosyaYolu} />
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

