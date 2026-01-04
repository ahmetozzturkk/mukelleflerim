import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

// Mükellef ekleme şeması
const mukellefCreateSchema = z.object({
  adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalı"),
  telefon: z.string().min(10, "Geçerli bir telefon numarası girin"),
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
  vergiNo: z.string().optional(),
  unvan: z.string().optional(),
  grupId: z.string().optional(),
  smsAktif: z.boolean().default(true),
});

// GET - Mükellef listesi
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const mukellefler = await prisma.mukellef.findMany({
      where: { tenantId: session.user.tenantId },
      include: {
        grup: true,
        _count: {
          select: {
            bildirimler: true,
            dosyalar: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: mukellefler });
  } catch (error) {
    console.error("Mükellef listesi hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// POST - Yeni mükellef ekle
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const result = mukellefCreateSchema.safeParse(body);
    if (!result.success) {
      const firstError = result.error.issues?.[0]?.message || "Geçersiz veri";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { adSoyad, telefon, email, password, vergiNo, unvan, grupId, smsAktif } = result.data;

    // Telefon kontrolü
    const existingMukellef = await prisma.mukellef.findFirst({
      where: {
        tenantId: session.user.tenantId,
        telefon,
      },
    });

    if (existingMukellef) {
      return NextResponse.json(
        { error: "Bu telefon numarası zaten kayıtlı" },
        { status: 400 }
      );
    }

    // E-posta kontrolü
    const existingEmail = await prisma.mukellef.findFirst({
      where: { email },
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: "Bu e-posta adresi zaten kullanılıyor" },
        { status: 400 }
      );
    }

    // Şifre hashleme
    const passwordHash = await bcrypt.hash(password, 12);

    const mukellef = await prisma.mukellef.create({
      data: {
        tenantId: session.user.tenantId,
        adSoyad,
        telefon,
        email,
        passwordHash,
        vergiNo: vergiNo || null,
        unvan: unvan || null,
        grupId: grupId || null,
        smsAktif,
      },
      include: { grup: true },
    });

    return NextResponse.json({
      success: true,
      message: "Mükellef başarıyla eklendi",
      data: mukellef,
    });
  } catch (error) {
    console.error("Mükellef ekleme hatası:", error);
    return NextResponse.json({ error: "Mükellef eklenirken bir hata oluştu" }, { status: 500 });
  }
}
