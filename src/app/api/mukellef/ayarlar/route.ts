import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// PUT - Mükellef ayarlarını güncelle
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "mukellef") {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();
    const { smsAktif } = body;

    await prisma.mukellef.update({
      where: { id: session.user.id },
      data: { smsAktif },
    });

    return NextResponse.json({
      success: true,
      message: "Ayarlar güncellendi",
    });
  } catch (error) {
    console.error("Ayar güncelleme hatası:", error);
    return NextResponse.json({ error: "Ayarlar güncellenirken bir hata oluştu" }, { status: 500 });
  }
}

