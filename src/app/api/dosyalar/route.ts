import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { smsGonder, smsTemplateOlustur, SMS_TEMPLATES } from "@/lib/netgsm";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

// GET - Dosya listesi
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const dosyalar = await prisma.dosya.findMany({
      where: { tenantId: session.user.tenantId },
      include: { mukellef: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: dosyalar });
  } catch (error) {
    console.error("Dosya listesi hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// POST - Dosya yükle
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const mukellefId = formData.get("mukellefId") as string;
    const aciklama = formData.get("aciklama") as string;
    const smsGonderFlag = formData.get("smsGonder") === "true";

    if (!file) {
      return NextResponse.json({ error: "Dosya seçilmedi" }, { status: 400 });
    }

    if (!mukellefId) {
      return NextResponse.json({ error: "Mükellef seçilmedi" }, { status: 400 });
    }

    // Mükellef kontrolü
    const mukellef = await prisma.mukellef.findFirst({
      where: {
        id: mukellefId,
        tenantId: session.user.tenantId,
      },
    });

    if (!mukellef) {
      return NextResponse.json({ error: "Mükellef bulunamadı" }, { status: 404 });
    }

    // Dosya boyutu kontrolü (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Dosya boyutu maksimum 10MB olabilir" }, { status: 400 });
    }

    // Upload dizinini oluştur
    const uploadDir = path.join(process.cwd(), "public", "uploads", session.user.tenantId);
    await mkdir(uploadDir, { recursive: true });

    // Dosya adını unique yap
    const uniqueName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const filePath = path.join(uploadDir, uniqueName);

    // Dosyayı kaydet
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Dosya uzantısı
    const dosyaTipi = file.name.split(".").pop()?.toLowerCase() || "unknown";

    // Veritabanına kaydet
    const dosya = await prisma.dosya.create({
      data: {
        tenantId: session.user.tenantId,
        mukellefId,
        dosyaAdi: file.name,
        dosyaYolu: `/uploads/${session.user.tenantId}/${uniqueName}`,
        dosyaTipi,
        boyut: file.size,
        aciklama: aciklama || null,
      },
      include: { mukellef: true },
    });

    // SMS gönder
    let smsResult = null;
    if (smsGonderFlag && mukellef.smsAktif) {
      const smsMesaji = smsTemplateOlustur(SMS_TEMPLATES.DOSYA, {
        AD_SOYAD: mukellef.adSoyad,
        DOSYA_ADI: file.name,
      });

      smsResult = await smsGonder(mukellef.telefon, smsMesaji);
    }

    return NextResponse.json({
      success: true,
      message: "Dosya başarıyla yüklendi",
      data: dosya,
      sms: smsResult,
    });
  } catch (error) {
    console.error("Dosya yükleme hatası:", error);
    return NextResponse.json({ error: "Dosya yüklenirken bir hata oluştu" }, { status: 500 });
  }
}

