import { z } from "zod";

// ==================== AUTH ====================
export const loginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
});

export const registerSchema = z
  .object({
    email: z.string().email("Geçerli bir e-posta adresi girin"),
    password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
    passwordConfirm: z.string(),
    adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
    telefon: z.string().optional(),
    vergiNo: z.string().optional(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Şifreler eşleşmiyor",
    path: ["passwordConfirm"],
  });

// ==================== MÜKELLEF ====================
export const mukellefSchema = z.object({
  adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
  telefon: z
    .string()
    .min(10, "Geçerli bir telefon numarası girin")
    .regex(/^[0-9]+$/, "Telefon numarası sadece rakam içermeli"),
  email: z.string().email("Geçerli bir e-posta adresi girin").optional().or(z.literal("")),
  vergiNo: z.string().optional(),
  unvan: z.string().optional(),
  grupId: z.string().optional(),
  smsAktif: z.boolean().default(true),
});

export const mukellefUpdateSchema = mukellefSchema.partial();

// ==================== GRUP ====================
export const grupSchema = z.object({
  ad: z.string().min(1, "Grup adı gerekli"),
  renk: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Geçerli bir renk kodu girin")
    .default("#3B82F6"),
});

// ==================== BİLDİRİM ====================
export const bildirimSchema = z.object({
  mukellefId: z.string().min(1, "Mükellef seçimi gerekli"),
  tipId: z.string().optional(),
  baslik: z.string().min(1, "Başlık gerekli"),
  icerik: z.string().min(1, "İçerik gerekli"),
  tutar: z.number().positive("Tutar pozitif olmalı").optional(),
  sonOdemeTarihi: z.string().optional(),
  smsGonder: z.boolean().default(false),
});

export const topluBildirimSchema = z.object({
  mukellefIds: z.array(z.string()).min(1, "En az bir mükellef seçin"),
  tipId: z.string().optional(),
  baslik: z.string().min(1, "Başlık gerekli"),
  icerik: z.string().min(1, "İçerik gerekli"),
  tutar: z.number().positive("Tutar pozitif olmalı").optional(),
  sonOdemeTarihi: z.string().optional(),
  smsGonder: z.boolean().default(false),
});

// ==================== BİLDİRİM TİPİ ====================
export const bildirimTipiSchema = z.object({
  ad: z.string().min(1, "Tip adı gerekli"),
  ikon: z.string().default("bell"),
  smsTemplate: z.string().optional(),
});

// ==================== DOSYA ====================
export const dosyaSchema = z.object({
  mukellefId: z.string().min(1, "Mükellef seçimi gerekli"),
  aciklama: z.string().optional(),
  smsGonder: z.boolean().default(false),
});

// ==================== Type Exports ====================
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type MukellefInput = z.infer<typeof mukellefSchema>;
export type GrupInput = z.infer<typeof grupSchema>;
export type BildirimInput = z.infer<typeof bildirimSchema>;
export type TopluBildirimInput = z.infer<typeof topluBildirimSchema>;
export type BildirimTipiInput = z.infer<typeof bildirimTipiSchema>;
export type DosyaInput = z.infer<typeof dosyaSchema>;

