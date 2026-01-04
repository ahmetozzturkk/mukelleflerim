"use client";

import { useState, useEffect, useRef } from "react";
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
import { ArrowLeft, Loader2, Upload, FileText, X, MessageSquare } from "lucide-react";
import Link from "next/link";
import { formatFileSize } from "@/lib/utils";

interface Mukellef {
  id: string;
  adSoyad: string;
  smsAktif: boolean;
}

export default function DosyaYuklePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedMukellefId = searchParams.get("mukellefId");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [mukellefler, setMukellefler] = useState<Mukellef[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    mukellefId: preselectedMukellefId || "",
    aciklama: "",
    smsGonder: true,
  });

  useEffect(() => {
    fetch("/api/mukellefler")
      .then((res) => res.json())
      .then((data) => {
        if (data.data) setMukellefler(data.data);
      });
  }, []);

  const selectedMukellef = mukellefler.find((m) => m.id === formData.mukellefId);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Max 10MB
      if (file.size > 10 * 1024 * 1024) {
        setError("Dosya boyutu maksimum 10MB olabilir");
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Lütfen bir dosya seçin");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("file", selectedFile);
      formDataToSend.append("mukellefId", formData.mukellefId);
      formDataToSend.append("aciklama", formData.aciklama);
      formDataToSend.append("smsGonder", formData.smsGonder.toString());

      const response = await fetch("/api/dosyalar", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Dosya yüklenirken bir hata oluştu");
      } else {
        setSuccess("Dosya başarıyla yüklendi!");
        setTimeout(() => {
          router.push("/dosyalar");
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
        title="Dosya Yükle"
        description="Mükellefe dosya gönderin"
        action={
          <Link href="/dosyalar">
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
              <Upload className="h-5 w-5 text-emerald-600" />
              Dosya Yükle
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

              {/* Dosya Yükleme Alanı */}
              <div className="space-y-2">
                <Label>Dosya *</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.zip,.rar"
                />
                {selectedFile ? (
                  <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500">{formatFileSize(selectedFile.size)}</p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedFile(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center p-8 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors"
                  >
                    <Upload className="h-10 w-10 text-slate-400 mb-3" />
                    <p className="text-sm font-medium text-slate-600">
                      Dosya seçmek için tıklayın
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      PDF, DOC, XLS, JPG, PNG, ZIP (max 10MB)
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="aciklama">Açıklama</Label>
                <Textarea
                  id="aciklama"
                  placeholder="Dosya hakkında kısa bir açıklama"
                  value={formData.aciklama}
                  onChange={(e) => setFormData({ ...formData, aciklama: e.target.value })}
                />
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
                        ? "Mükellefe dosya bildirimi gönderilecek"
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
                <Button type="submit" disabled={isLoading || !selectedFile} className="flex-1">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Yükleniyor...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Dosya Yükle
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

