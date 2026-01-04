"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Settings, MessageSquare, User, Loader2 } from "lucide-react";

export default function MukellefAyarlarPage() {
  const [smsAktif, setSmsAktif] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await fetch("/api/mukellef/ayarlar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ smsAktif }),
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header title="Ayarlar" description="Hesap ve bildirim ayarları" />

      <div className="p-6 space-y-6 max-w-2xl">
        {/* SMS Tercihleri */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-600" />
              Bildirim Tercihleri
            </CardTitle>
            <CardDescription>SMS ve bildirim ayarlarınızı yönetin</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-slate-50">
              <div>
                <p className="font-medium text-slate-900">SMS Bildirimleri</p>
                <p className="text-sm text-slate-500">
                  Mali müşavirinizden SMS bildirimleri alın
                </p>
              </div>
              <Checkbox
                checked={smsAktif}
                onChange={(e) => setSmsAktif((e.target as HTMLInputElement).checked)}
              />
            </div>

            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Kaydediliyor...
                </>
              ) : isSaved ? (
                "Kaydedildi ✓"
              ) : (
                "Kaydet"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

