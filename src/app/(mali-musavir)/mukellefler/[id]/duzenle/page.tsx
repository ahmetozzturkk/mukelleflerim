"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
import { ArrowLeft, Loader2, Save, Eye, EyeOff } from "lucide-react";
import Link from "next/link";

interface Grup {
  id: string;
  ad: string;
  renk: string;
}

interface Mukellef {
  id: string;
  adSoyad: string;
  telefon: string;
  email: string | null;
  vergiNo: string | null;
  unvan: string | null;
  grupId: string | null;
  smsAktif: boolean;
}

export default function MukellefDuzenlePage() {
  const router = useRouter();
  const params = useParams();
  const mukellefId = params.id as string;

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [gruplar, setGruplar] = useState<Grup[]>([]);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [changePassword, setChangePassword] = useState(false);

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
    // Mükellef bilgilerini yükle
    fetch(`/api/mukellefler/${mukellefId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          const mukellef: any = data.data;
          setFormData({
            adSoyad: mukellef.adSoyad || "",
            telefon: mukellef.telefon || "",
            email: mukellef.email || "",
            password: "",
            vergiNo: mukellef.vergiNo || "",
            unvan: mukellef.unvan || "",
            grupId: mukellef.grupId ? String(mukellef.grupId) : "",
            smsAktif: mukellef.smsAktif ?? true,
          });
          setIsLoadingData(false);
        } else {
          setError(data.error || "Mükellef bilgileri yüklenemedi");
          setIsLoadingData(false);
        }
      })
      .catch((err) => {
        console.error("Mükellef yükleme hatası:", err);
        setError("Mükellef bilgileri yüklenirken bir hata oluştu");
        setIsLoadingData(false);
      });

    // Grupları yükle
    fetch("/api/gruplar")
      .then((res) => res.json())
      .then((data) => {
        if (data.data) setGruplar(data.data);
      })
      .catch((err) => {
        console.error("Grup yükleme hatası:", err);
      });
  }, [mukellefId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const updateData: any = {
        ...formData,
        password: changePassword ? formData.password : undefined,
      };

      // Şifre değiştirilmiyorsa gönderme
      if (!changePassword) {
        delete updateData.password;
      } else if (updateData.password.length < 6) {
        setError("Şifre en az 6 karakter olmalı");
        setIsLoading(false);
        return;
      }

      const response = await fetch(`/api/mukellefler/${mukellefId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Mükellef güncellenirken bir hata oluştu");
      } else {
        router.push(`/mukellefler/${mukellefId}`);
        router.refresh();
      }
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-slate-500">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Mükellef Düzenle"
        description="Mükellef bilgilerini güncelleyin"
        action={
          <Link href={`/mukellefler/${mukellefId}`}>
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
              <Save className="h-5 w-5 text-emerald-600" />
              Mükellef Bilgilerini Güncelle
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
                    onChange={(e) =>
                      setFormData({ ...formData, telefon: e.target.value.replace(/\D/g, "") })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta *</Label>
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
                    value={formData.grupId || undefined}
                    onValueChange={(value) => setFormData({ ...formData, grupId: value === "none" ? "" : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Grup seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Grup yok</SelectItem>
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

              {/* Şifre Değiştirme */}
              <div className="space-y-4 p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="changePassword"
                    checked={changePassword}
                    onChange={(e) => {
                      setChangePassword((e.target as HTMLInputElement).checked);
                      if (!(e.target as HTMLInputElement).checked) {
                        setFormData({ ...formData, password: "" });
                      }
                    }}
                    label="Şifreyi değiştir"
                  />
                </div>
                {changePassword && (
                  <div className="space-y-2">
                    <Label htmlFor="password">Yeni Şifre *</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="En az 6 karakter"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required={changePassword}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">
                      Mükellef bu şifre ile panele giriş yapacak
                    </p>
                  </div>
                )}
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
                      <Save className="h-4 w-4" />
                      Değişiklikleri Kaydet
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

