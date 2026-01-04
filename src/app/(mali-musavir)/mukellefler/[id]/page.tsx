import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  ArrowLeft,
  Phone,
  Mail,
  Building,
  Hash,
  Bell,
  FileText,
  Send,
  Upload,
  Clock,
  Download,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, formatDateTime, formatPhoneDisplay, formatFileSize } from "@/lib/utils";

async function getMukellef(id: string, tenantId: string) {
  return prisma.mukellef.findFirst({
    where: { id, tenantId },
    include: {
      grup: true,
      bildirimler: {
        include: { tip: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      dosyalar: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export default async function MukellefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const tenantId = session?.user?.tenantId;

  if (!tenantId) return null;

  const mukellef = await getMukellef(id, tenantId);

  if (!mukellef) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <Header
        title={mukellef.adSoyad}
        description={mukellef.unvan || "Mükellef detayları"}
        action={
          <div className="flex gap-2">
            <Link href="/mukellefler">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4" />
                Geri
              </Button>
            </Link>
            <Link href={`/bildirimler/yeni?mukellefId=${mukellef.id}`}>
              <Button>
                <Send className="h-4 w-4" />
                Bildirim Gönder
              </Button>
            </Link>
            <Link href={`/dosyalar/yukle?mukellefId=${mukellef.id}`}>
              <Button variant="secondary">
                <Upload className="h-4 w-4" />
                Dosya Yükle
              </Button>
            </Link>
            <Link href={`/mukellefler/${mukellef.id}/duzenle`}>
              <Button variant="outline">
                <Edit className="h-4 w-4" />
                Düzenle
              </Button>
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Üst Bilgi Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* İletişim Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">İletişim Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <Phone className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Telefon</p>
                  <p className="font-medium">{formatPhoneDisplay(mukellef.telefon)}</p>
                </div>
              </div>
              {mukellef.email && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-50">
                    <Mail className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">E-posta</p>
                    <p className="font-medium">{mukellef.email}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Şirket Bilgileri */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Şirket Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mukellef.unvan && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50">
                    <Building className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Unvan</p>
                    <p className="font-medium">{mukellef.unvan}</p>
                  </div>
                </div>
              )}
              {mukellef.vergiNo && (
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-amber-50">
                    <Hash className="h-4 w-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Vergi No</p>
                    <p className="font-medium">{mukellef.vergiNo}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Durum */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Durum</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Grup</span>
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
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">SMS Bildirimi</span>
                <Badge variant={mukellef.smsAktif ? "default" : "secondary"}>
                  {mukellef.smsAktif ? "Aktif" : "Pasif"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Toplam Bildirim</span>
                <span className="font-medium">{mukellef.bildirimler.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Son Bildirimler */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-emerald-600" />
                Son Bildirimler
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mukellef.bildirimler.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Henüz bildirim gönderilmedi
                </p>
              ) : (
                <div className="space-y-3">
                  {mukellef.bildirimler.map((bildirim) => (
                    <div
                      key={bildirim.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{bildirim.baslik}</p>
                          {bildirim.tip && (
                            <Badge variant="secondary" className="text-xs">
                              {bildirim.tip.ad}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatDateTime(bildirim.createdAt)}
                          {bildirim.smsGonderildi && (
                            <Badge variant="default" className="text-xs">
                              SMS Gönderildi
                            </Badge>
                          )}
                        </div>
                      </div>
                      {bildirim.tutar && (
                        <p className="font-semibold text-emerald-600">
                          {formatCurrency(bildirim.tutar.toString())}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Son Dosyalar */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Son Dosyalar
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mukellef.dosyalar.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Henüz dosya yüklenmedi
                </p>
              ) : (
                <div className="space-y-3">
                  {mukellef.dosyalar.map((dosya) => (
                    <div
                      key={dosya.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-100">
                          <FileText className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{dosya.dosyaAdi}</p>
                          <p className="text-xs text-slate-500">
                            {formatFileSize(dosya.boyut)} • {formatDateTime(dosya.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {dosya.indirildi && (
                          <Badge variant="default" className="text-xs">
                            İndirildi
                          </Badge>
                        )}
                        <a href={dosya.dosyaYolu} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="icon">
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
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

