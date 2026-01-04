import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/validations";
import { VARSAYILAN_BILDIRIM_TIPLERI } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validation
    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Geçersiz veri" },
        { status: 400 }
      );
    }

    const { email, password, adSoyad, telefon, vergiNo } = result.data;

    // E-posta kontrolü
    const existingUser = await prisma.maliMusavir.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Bu e-posta adresi zaten kullanılıyor" },
        { status: 400 }
      );
    }

    // Şifre hashleme
    const passwordHash = await bcrypt.hash(password, 12);

    // Tenant ve Mali Müşavir oluştur
    const tenant = await prisma.tenant.create({
      data: {
        maliMusavir: {
          create: {
            email,
            passwordHash,
            adSoyad,
            telefon: telefon || null,
            vergiNo: vergiNo || null,
          },
        },
        // Varsayılan bildirim tiplerini oluştur
        bildirimTipleri: {
          create: VARSAYILAN_BILDIRIM_TIPLERI.map((tip) => ({
            ad: tip.ad,
            ikon: tip.ikon,
            smsTemplate: tip.smsTemplate,
          })),
        },
      },
      include: {
        maliMusavir: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Kayıt başarılı",
      data: {
        id: tenant.maliMusavir!.id,
        email: tenant.maliMusavir!.email,
        adSoyad: tenant.maliMusavir!.adSoyad,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Kayıt sırasında bir hata oluştu" },
      { status: 500 }
    );
  }
}

