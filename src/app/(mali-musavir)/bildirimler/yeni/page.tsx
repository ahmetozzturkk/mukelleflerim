"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, Send, Bell, MessageSquare } from "lucide-react";
import Link from "next/link";

interface Mukellef {
  id: string;
  adSoyad: string;
  telefon: string;
  smsAktif: boolean;
}

interface BildirimTipi {
  id: string;
  ad: string;
  ikon: string;
  smsTemplate: string | null;
}

export default function YeniBildirimPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedMukellefId = searchParams.get("mukellefId");

  const [isLoading, setIsLoading] = useState(false);
  const [mukellefler, setMukellefler] = useState<Mukellef[]>([]);
  const [bildirimTipleri, setBildirimTipleri] = useState<BildirimTipi[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    mukellefId: preselectedMukellefId || "",
    tipId: "",
    baslik: "",
    icerik: "",
    tutar: "",
    sonOdemeTarihi: "",
    smsGonder: true,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/mukellefler").then((res) => res.json()),
      fetch("/api/bildirim-tipleri").then((res) => res.json()),
    ]).then(([mukellefData, tipData]) => {
      if (mukellefData.data) setMukellefler(mukellefData.data);
      if (tipData.data) setBildirimTipleri(tipData.data);
    });
  }, []);

  const selectedMukellef = mukellefler.find((m) => m.id === formData.mukellefId);

  const handleTipChange = (tipId: string) => {
    const selectedTip = bildirimTipleri.find((t) => t.id === tipId);
    setFormData({
      ...formData,
      tipId,
      baslik: selectedTip ? selectedTip.ad : formData.baslik,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/bildirimler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          tutar: formData.tutar ? parseFloat(formData.tutar) : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Bildirim gönderilirken bir hata oluştu");
      } else {
        setSuccess("Bildirim başarıyla gönderildi!");
        setTimeout(() => {
          router.push("/bildirimler");
          router.refresh();
        }, 1500);
      }
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header
        title="Yeni Bildirim"
        description="Mükelleflere bildirim gönderin"
        action={
          <Link href="/bildirimler">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Geri
            </Button>
          </Link>
        }
      />

      <div className="p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-emerald-600" />
              Bildirim Gönder
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm rounded-lg px-4 py-3">
                  {success}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mukellefId">Mükellef *</Label>
                  <Select
                    value={formData.mukellefId}
                    onValueChange={(value) => setFormData({ ...formData, mukellefId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Mükellef seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {mukellefler.map((mukellef) => (
                        <SelectItem key={mukellef.id} value={mukellef.id}>
                          {mukellef.adSoyad}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tipId">Bildirim Tipi</Label>
                  <Select value={formData.tipId} onValueChange={handleTipChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Tip seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {bildirimTipleri.map((tip) => (
                        <SelectItem key={tip.id} value={tip.id}>
                          {tip.ad}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="baslik">Başlık *</Label>
                <Input
                  id="baslik"
                  placeholder="Bildirim başlığı"
                  value={formData.baslik}
                  onChange={(e) => setFormData({ ...formData, baslik: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="icerik">İçerik *</Label>
                <Textarea
                  id="icerik"
                  placeholder="Bildirim içeriği"
                  value={formData.icerik}
                  onChange={(e) => setFormData({ ...formData, icerik: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tutar">Tutar (TL)</Label>
                  <Input
                    id="tutar"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.tutar}
                    onChange={(e) => setFormData({ ...formData, tutar: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sonOdemeTarihi">Son Ödeme Tarihi</Label>
                  <Input
                    id="sonOdemeTarihi"
                    type="date"
                    value={formData.sonOdemeTarihi}
                    onChange={(e) => setFormData({ ...formData, sonOdemeTarihi: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100">
                    <MessageSquare className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">SMS Bildirimi</p>
                    <p className="text-xs text-slate-500">
                      {selectedMukellef?.smsAktif
                        ? "Mükellefe SMS gönderilecek"
                        : "Mükellefin SMS bildirimi kapalı"}
                    </p>
                  </div>
                </div>
                <Checkbox
                  id="smsGonder"
                  checked={formData.smsGonder}
                  onChange={(e) =>
                    setFormData({ ...formData, smsGonder: (e.target as HTMLInputElement).checked })
                  }
                  disabled={!selectedMukellef?.smsAktif}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Bildirim Gönder
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

