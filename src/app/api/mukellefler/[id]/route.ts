import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

// Mükellef güncelleme şeması
const mukellefUpdateSchema = z.object({
  adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalı").optional(),
  telefon: z.string().min(10, "Geçerli bir telefon numarası girin").optional(),
  email: z.string().email("Geçerli bir e-posta adresi girin").optional(),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı").optional(),
  vergiNo: z.string().optional(),
  unvan: z.string().optional(),
  grupId: z.string().optional().nullable(),
  smsAktif: z.boolean().optional(),
});

// GET - Tek mükellef detayı
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const mukellef = await prisma.mukellef.findFirst({
      where: {
        id,
        tenantId: session.user.tenantId,
      },
      include: {
        grup: true,
      },
    });

    if (!mukellef) {
      return NextResponse.json({ error: "Mükellef bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: mukellef });
  } catch (error) {
    console.error("Mükellef detay hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// PUT - Mükellef güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const result = mukellefUpdateSchema.safeParse(body);
    if (!result.success) {
      const firstError = result.error.issues?.[0]?.message || "Geçersiz veri";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    // Mükellef kontrolü
    const existingMukellef = await prisma.mukellef.findFirst({
      where: {
        id,
        tenantId: session.user.tenantId,
      },
    });

    if (!existingMukellef) {
      return NextResponse.json({ error: "Mükellef bulunamadı" }, { status: 404 });
    }

    // Telefon değiştiriliyorsa kontrol et
    if (body.telefon && body.telefon !== existingMukellef.telefon) {
      const telefonKontrol = await prisma.mukellef.findFirst({
        where: {
          tenantId: session.user.tenantId,
          telefon: body.telefon,
          NOT: { id },
        },
      });

      if (telefonKontrol) {
        return NextResponse.json(
          { error: "Bu telefon numarası başka bir mükellefe ait" },
          { status: 400 }
        );
      }
    }

    // E-posta değiştiriliyorsa kontrol et
    if (body.email && body.email !== existingMukellef.email) {
      const emailKontrol = await prisma.mukellef.findFirst({
        where: {
          email: body.email,
          NOT: { id },
        },
      });

      if (emailKontrol) {
        return NextResponse.json(
          { error: "Bu e-posta adresi başka bir mükellefe ait" },
          { status: 400 }
        );
      }
    }

    // Güncelleme verisi hazırla
    const updateData: any = {};

    if (body.adSoyad !== undefined) updateData.adSoyad = body.adSoyad;
    if (body.telefon !== undefined) updateData.telefon = body.telefon;
    if (body.email !== undefined) updateData.email = body.email;
    if (body.vergiNo !== undefined) updateData.vergiNo = body.vergiNo || null;
    if (body.unvan !== undefined) updateData.unvan = body.unvan || null;
    if (body.grupId !== undefined) updateData.grupId = body.grupId || null;
    if (body.smsAktif !== undefined) updateData.smsAktif = body.smsAktif;

    // Şifre değiştiriliyorsa hashle
    if (body.password) {
      updateData.passwordHash = await bcrypt.hash(body.password, 12);
    }

    const mukellef = await prisma.mukellef.update({
      where: { id },
      data: updateData,
      include: { grup: true },
    });

    return NextResponse.json({
      success: true,
      message: "Mükellef başarıyla güncellendi",
      data: mukellef,
    });
  } catch (error) {
    console.error("Mükellef güncelleme hatası:", error);
    return NextResponse.json({ error: "Mükellef güncellenirken bir hata oluştu" }, { status: 500 });
  }
}

