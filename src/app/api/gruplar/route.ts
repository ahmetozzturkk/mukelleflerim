import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { grupSchema } from "@/lib/validations";

// GET - Grup listesi
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const gruplar = await prisma.mukellefGrup.findMany({
      where: { tenantId: session.user.tenantId },
      include: {
        _count: {
          select: { mukellefler: true },
        },
      },
      orderBy: { ad: "asc" },
    });

    return NextResponse.json({ success: true, data: gruplar });
  } catch (error) {
    console.error("Grup listesi hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// POST - Yeni grup ekle
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const result = grupSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Geçersiz veri" },
        { status: 400 }
      );
    }

    const { ad, renk } = result.data;

    const grup = await prisma.mukellefGrup.create({
      data: {
        tenantId: session.user.tenantId,
        ad,
        renk,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Grup başarıyla oluşturuldu",
      data: grup,
    });
  } catch (error) {
    console.error("Grup ekleme hatası:", error);
    return NextResponse.json({ error: "Grup eklenirken bir hata oluştu" }, { status: 500 });
  }
}

