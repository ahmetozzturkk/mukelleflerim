import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bildirimSchema } from "@/lib/validations";
import { smsGonder, smsTemplateOlustur } from "@/lib/netgsm";
import { formatCurrency, formatDate } from "@/lib/utils";

// GET - Bildirim listesi
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const bildirimler = await prisma.bildirim.findMany({
      where: { tenantId: session.user.tenantId },
      include: {
        mukellef: true,
        tip: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: bildirimler });
  } catch (error) {
    console.error("Bildirim listesi hatası:", error);
    return NextResponse.json({ error: "Bir hata oluştu" }, { status: 500 });
  }
}

// POST - Yeni bildirim gönder
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    const result = bildirimSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Geçersiz veri" },
        { status: 400 }
      );
    }

    const { mukellefId, tipId, baslik, icerik, tutar, sonOdemeTarihi, smsGonder: smsGonderFlag } = result.data;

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

    // Bildirim tipi al (SMS template için)
    let bildirimTipi = null;
    if (tipId) {
      bildirimTipi = await prisma.bildirimTipi.findUnique({
        where: { id: tipId },
      });
    }

    // Bildirim oluştur
    const bildirim = await prisma.bildirim.create({
      data: {
        tenantId: session.user.tenantId,
        mukellefId,
        tipId: tipId || null,
        baslik,
        icerik,
        tutar: tutar || null,
        sonOdemeTarihi: sonOdemeTarihi ? new Date(sonOdemeTarihi) : null,
      },
      include: { mukellef: true, tip: true },
    });

    // SMS gönder
    let smsResult = null;
    if (smsGonderFlag && mukellef.smsAktif) {
      let smsMesaji = icerik;

      // Template varsa kullan
      if (bildirimTipi?.smsTemplate) {
        smsMesaji = smsTemplateOlustur(bildirimTipi.smsTemplate, {
          AD_SOYAD: mukellef.adSoyad,
          TUTAR: tutar ? formatCurrency(tutar).replace("₺", "").trim() : "",
          SON_TARIH: sonOdemeTarihi ? formatDate(new Date(sonOdemeTarihi)) : "",
          DONEM: new Date().toLocaleDateString("tr-TR", { month: "long", year: "numeric" }),
          MESAJ: icerik,
        });
      } else {
        // Varsayılan SMS formatı
        smsMesaji = `Sayın ${mukellef.adSoyad}, ${baslik}. ${icerik}${
          tutar ? ` Tutar: ${formatCurrency(tutar)}` : ""
        }${sonOdemeTarihi ? ` Son ödeme: ${formatDate(new Date(sonOdemeTarihi))}` : ""}`;
      }

      smsResult = await smsGonder(mukellef.telefon, smsMesaji);

      // SMS durumunu güncelle
      if (smsResult.success) {
        await prisma.bildirim.update({
          where: { id: bildirim.id },
          data: {
            smsGonderildi: true,
            smsGonderildiAt: new Date(),
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Bildirim başarıyla gönderildi",
      data: bildirim,
      sms: smsResult,
    });
  } catch (error) {
    console.error("Bildirim gönderme hatası:", error);
    return NextResponse.json({ error: "Bildirim gönderilirken bir hata oluştu" }, { status: 500 });
  }
}

