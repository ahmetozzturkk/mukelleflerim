import type { Prisma } from "@prisma/client";

// Mükellef with relations
export type MukellefWithRelations = Prisma.MukellefGetPayload<{
  include: {
    grup: true;
    bildirimler: true;
    dosyalar: true;
  };
}>;

// Bildirim with relations
export type BildirimWithRelations = Prisma.BildirimGetPayload<{
  include: {
    mukellef: true;
    tip: true;
  };
}>;

// Dosya with relations
export type DosyaWithRelations = Prisma.DosyaGetPayload<{
  include: {
    mukellef: true;
  };
}>;

// Dashboard stats
export interface DashboardStats {
  toplamMukellef: number;
  bekleyenBildirim: number;
  buAyGonderilen: number;
  toplamDosya: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Select options
export interface SelectOption {
  value: string;
  label: string;
}

// Bildirim tipleri için varsayılan değerler
export const VARSAYILAN_BILDIRIM_TIPLERI = [
  {
    ad: "KDV Beyannamesi",
    ikon: "receipt",
    smsTemplate:
      "Sayın {AD_SOYAD}, {DONEM} dönemi KDV tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "Muhtasar Beyanname",
    ikon: "file-text",
    smsTemplate:
      "Sayın {AD_SOYAD}, {DONEM} dönemi Muhtasar tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "Geçici Vergi",
    ikon: "calendar",
    smsTemplate:
      "Sayın {AD_SOYAD}, {DONEM} dönemi Geçici Vergi tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "SGK Primi",
    ikon: "users",
    smsTemplate:
      "Sayın {AD_SOYAD}, {DONEM} dönemi SGK prim tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "Bağkur Primi",
    ikon: "user",
    smsTemplate:
      "Sayın {AD_SOYAD}, {DONEM} dönemi Bağkur prim tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "Kurumlar Vergisi",
    ikon: "building",
    smsTemplate:
      "Sayın {AD_SOYAD}, Kurumlar Vergisi tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}",
  },
  {
    ad: "Genel Bilgilendirme",
    ikon: "bell",
    smsTemplate: "Sayın {AD_SOYAD}, {MESAJ}",
  },
];

// Renk seçenekleri
export const GRUP_RENKLERI = [
  { value: "#3B82F6", label: "Mavi" },
  { value: "#10B981", label: "Yeşil" },
  { value: "#F59E0B", label: "Turuncu" },
  { value: "#EF4444", label: "Kırmızı" },
  { value: "#8B5CF6", label: "Mor" },
  { value: "#EC4899", label: "Pembe" },
  { value: "#6B7280", label: "Gri" },
  { value: "#14B8A6", label: "Teal" },
];

