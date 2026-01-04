"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import Link from "next/link";

interface Grup {
  id: string;
  ad: string;
  renk: string;
}

export default function YeniMukellefPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [gruplar, setGruplar] = useState<Grup[]>([]);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    adSoyad: "",
    telefon: "",
    email: "",
    password: "",
    vergiNo: "",
    unvan: "",
    grupId: "",
    smsAktif: true,
  });

  useEffect(() => {
    fetch("/api/gruplar")
      .then((res) => res.json())
      .then((data) => {
        if (data.data) setGruplar(data.data);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/mukellefler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Mükellef eklenirken bir hata oluştu");
      } else {
        router.push("/mukellefler");
        router.refresh();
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
        title="Yeni Mükellef"
        description="Yeni mükellef bilgilerini girin"
        action={
          <Link href="/mukellefler">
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
              <UserPlus className="h-5 w-5 text-emerald-600" />
              Mükellef Bilgileri
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adSoyad">Ad Soyad *</Label>
                  <Input
                    id="adSoyad"
                    placeholder="Ahmet Yılmaz"
                    value={formData.adSoyad}
                    onChange={(e) => setFormData({ ...formData, adSoyad: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unvan">Şirket Unvanı</Label>
                  <Input
                    id="unvan"
                    placeholder="ABC Ltd. Şti."
                    value={formData.unvan}
                    onChange={(e) => setFormData({ ...formData, unvan: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefon">Telefon *</Label>
                  <Input
                    id="telefon"
                    placeholder="5321234567"
                    value={formData.telefon}
                    onChange={(e) => setFormData({ ...formData, telefon: e.target.value.replace(/\D/g, "") })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta (Panel girişi için) *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="ornek@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Şifre (Panel girişi için) *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="En az 6 karakter"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <p className="text-xs text-slate-500">Mükellef bu şifre ile panele giriş yapacak</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vergiNo">Vergi No</Label>
                  <Input
                    id="vergiNo"
                    placeholder="1234567890"
                    value={formData.vergiNo}
                    onChange={(e) => setFormData({ ...formData, vergiNo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grupId">Grup</Label>
                  <Select
                    value={formData.grupId}
                    onValueChange={(value) => setFormData({ ...formData, grupId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Grup seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {gruplar.map((grup) => (
                        <SelectItem key={grup.id} value={grup.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: grup.renk }}
                            />
                            {grup.ad}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="smsAktif"
                  checked={formData.smsAktif}
                  onChange={(e) =>
                    setFormData({ ...formData, smsAktif: (e.target as HTMLInputElement).checked })
                  }
                  label="SMS bildirimleri aktif"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Mükellef Ekle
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

