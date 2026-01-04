"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Tags, Users, Loader2, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { GRUP_RENKLERI } from "@/types";

interface Grup {
  id: string;
  ad: string;
  renk: string;
  _count: {
    mukellefler: number;
  };
}

export default function GruplarPage() {
  const router = useRouter();
  const [gruplar, setGruplar] = useState<Grup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({ ad: "", renk: "#3B82F6" });
  const [error, setError] = useState("");

  const loadGruplar = async () => {
    try {
      const response = await fetch("/api/gruplar");
      const data = await response.json();
      if (data.data) setGruplar(data.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadGruplar();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/gruplar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Grup eklenirken bir hata oluştu");
      } else {
        setIsDialogOpen(false);
        setFormData({ ad: "", renk: "#3B82F6" });
        loadGruplar();
      }
    } catch {
      setError("Bir hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (grupId: string) => {
    if (!confirm("Bu grubu silmek istediğinize emin misiniz?")) return;

    try {
      await fetch(`/api/gruplar/${grupId}`, { method: "DELETE" });
      loadGruplar();
    } catch {
      alert("Grup silinirken bir hata oluştu");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header
        title="Gruplar"
        description={`${gruplar.length} grup tanımlı`}
        action={
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4" />
                Yeni Grup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Yeni Grup Oluştur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="ad">Grup Adı</Label>
                  <Input
                    id="ad"
                    placeholder="Örn: Şirketler"
                    value={formData.ad}
                    onChange={(e) => setFormData({ ...formData, ad: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Renk</Label>
                  <div className="flex flex-wrap gap-2">
                    {GRUP_RENKLERI.map((renk) => (
                      <button
                        key={renk.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, renk: renk.value })}
                        className={`w-8 h-8 rounded-full transition-all ${
                          formData.renk === renk.value
                            ? "ring-2 ring-offset-2 ring-slate-400"
                            : ""
                        }`}
                        style={{ backgroundColor: renk.value }}
                        title={renk.label}
                      />
                    ))}
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Kaydediliyor...
                      </>
                    ) : (
                      "Grup Oluştur"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-6">
        {gruplar.length === 0 ? (
          <Card>
            <CardContent className="p-0">
              <EmptyState
                icon={Tags}
                title="Henüz grup yok"
                description="Mükelleflerinizi gruplamak için grup oluşturun"
                action={
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Grup Oluştur
                  </Button>
                }
              />
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gruplar.map((grup) => (
              <Card key={grup.id} className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: grup.renk + "20" }}
                      >
                        <Tags className="h-5 w-5" style={{ color: grup.renk }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{grup.ad}</h3>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <Users className="h-3.5 w-3.5" />
                          {grup._count.mukellefler} mükellef
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(grup.id)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

