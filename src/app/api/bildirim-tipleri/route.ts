import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bildirimTipiSchema } from "@/lib/validations";

// GET - Bildirim tipleri listesi
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const bildirimTipleri = await prisma.bildirimTipi.findMany({
      where: {
        OR: [
          { tenantId: session.user.tenantId },
          { tenantId: null }, // Sistem geneli tipler
        ],
      },
      orderBy: { ad: "asc" },
    });

    return NextResponse.json({ success: true, data: bildirimTipleri });
  } catch (error) {
    console.error("Bildirim tipleri hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// POST - Yeni bildirim tipi ekle
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const result = bildirimTipiSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Geçersiz veri" },
        { status: 400 }
      );
    }

    const { ad, ikon, smsTemplate } = result.data;

    const bildirimTipi = await prisma.bildirimTipi.create({
      data: {
        tenantId: session.user.tenantId,
        ad,
        ikon,
        smsTemplate: smsTemplate || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Bildirim tipi başarıyla oluşturuldu",
      data: bildirimTipi,
    });
  } catch (error) {
    console.error("Bildirim tipi ekleme hatası:", error);
    return NextResponse.json({ error: "Bildirim tipi eklenirken bir hata oluştu" }, { status: 500 });
  }
}

