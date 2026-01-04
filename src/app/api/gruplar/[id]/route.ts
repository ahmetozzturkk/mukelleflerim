import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

// DELETE - Grup sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    // Grup kontrolü
    const grup = await prisma.mukellefGrup.findFirst({
      where: {
        id,
        tenantId: session.user.tenantId,
      },
    });

    if (!grup) {
      return NextResponse.json({ error: "Grup bulunamadı" }, { status: 404 });
    }

    await prisma.mukellefGrup.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Grup başarıyla silindi",
    });
  } catch (error) {
    console.error("Grup silme hatası:", error);
    return NextResponse.json({ error: "Grup silinirken bir hata oluştu" }, { status: 500 });
  }
}

