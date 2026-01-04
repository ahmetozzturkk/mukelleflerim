import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { mukellefSchema } from "@/lib/validations";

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
    const result = mukellefSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0].message },
        { status: 400 }
      );
    }

    const { adSoyad, telefon, email, vergiNo, unvan, grupId, smsAktif } = result.data;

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

    const mukellef = await prisma.mukellef.create({
      data: {
        tenantId: session.user.tenantId,
        adSoyad,
        telefon,
        email: email || null,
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

