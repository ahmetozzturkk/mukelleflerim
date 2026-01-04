import { formatPhone } from "./utils";

const NETGSM_CONFIG = {
  usercode: process.env.NETGSM_USERCODE || "",
  password: process.env.NETGSM_PASSWORD || "",
  msgheader: process.env.NETGSM_HEADER || "",
  baseUrl: "https://api.netgsm.com.tr/sms/send/get",
};

interface SmsResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function smsGonder(telefon: string, mesaj: string): Promise<SmsResult> {
  // Config kontrolü
  if (!NETGSM_CONFIG.usercode || !NETGSM_CONFIG.password || !NETGSM_CONFIG.msgheader) {
    console.warn("Netgsm yapılandırması eksik, SMS gönderilmedi");
    return { success: false, error: "SMS yapılandırması eksik" };
  }

  try {
    const formattedPhone = formatPhone(telefon);

    const params = new URLSearchParams({
      usercode: NETGSM_CONFIG.usercode,
      password: NETGSM_CONFIG.password,
      gsmno: formattedPhone,
      message: mesaj,
      msgheader: NETGSM_CONFIG.msgheader,
    });

    const response = await fetch(`${NETGSM_CONFIG.baseUrl}?${params}`);
    const result = await response.text();

    // Netgsm başarılı dönüşte "00" veya message ID döner
    if (result.startsWith("00") || /^\d+$/.test(result.trim())) {
      return { success: true, messageId: result.trim() };
    }

    // Hata kodları
    const errorMessages: Record<string, string> = {
      "20": "Mesaj metni boş",
      "30": "Geçersiz kullanıcı adı/şifre",
      "40": "Mesaj başlığı sistemde tanımlı değil",
      "50": "Abone hesabı yok",
      "51": "Abone aktif değil",
      "70": "Hatalı sorgulama",
      "80": "Gönderim sınırı aşıldı",
      "85": "Mükerrer gönderim",
    };

    const errorCode = result.trim().split(" ")[0];
    return {
      success: false,
      error: errorMessages[errorCode] || `Bilinmeyen hata: ${result}`,
    };
  } catch (error) {
    console.error("SMS gönderim hatası:", error);
    return { success: false, error: String(error) };
  }
}

export async function topluSmsGonder(
  alicilar: { telefon: string; mesaj: string }[]
): Promise<SmsResult[]> {
  // Paralel gönderim (rate limit'e dikkat - 10'lu gruplar halinde)
  const results: SmsResult[] = [];
  const batchSize = 10;

  for (let i = 0; i < alicilar.length; i += batchSize) {
    const batch = alicilar.slice(i, i + batchSize);
    const batchResults = await Promise.all(
      batch.map(({ telefon, mesaj }) => smsGonder(telefon, mesaj))
    );
    results.push(...batchResults);

    // Rate limiting için kısa bekleme
    if (i + batchSize < alicilar.length) {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  return results;
}

// SMS şablonunu doldur
export function smsTemplateOlustur(
  template: string,
  veriler: Record<string, string>
): string {
  let mesaj = template;
  for (const [key, value] of Object.entries(veriler)) {
    mesaj = mesaj.replace(new RegExp(`\\{${key}\\}`, "g"), value);
  }
  return mesaj;
}

// Varsayılan SMS şablonları
export const SMS_TEMPLATES = {
  KDV: "Sayın {AD_SOYAD}, {DONEM} dönemi KDV tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  MUHTASAR:
    "Sayın {AD_SOYAD}, {DONEM} dönemi Muhtasar tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  GECICI_VERGI:
    "Sayın {AD_SOYAD}, {DONEM} dönemi Geçici Vergi tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  SGK: "Sayın {AD_SOYAD}, {DONEM} dönemi SGK prim tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  BAGKUR:
    "Sayın {AD_SOYAD}, {DONEM} dönemi Bağkur prim tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  KURUMLAR:
    "Sayın {AD_SOYAD}, Kurumlar Vergisi tutarınız {TUTAR} TL'dir. Son ödeme: {SON_TARIH}. Mali Müşaviriniz.",
  GENEL: "Sayın {AD_SOYAD}, {MESAJ}. Mali Müşaviriniz.",
  DOSYA:
    "Sayın {AD_SOYAD}, size yeni bir dosya gönderildi: {DOSYA_ADI}. Panelden indirebilirsiniz. Mali Müşaviriniz.",
};

