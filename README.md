# Mükelleflerim 🧾

Mali Müşavirler için Mükellef Yönetim Sistemi

## 🚀 Özellikler

### Mali Müşavir Paneli
- 📋 **Mükellef Yönetimi**: Mükellef ekleme, düzenleme, silme
- 🏷️ **Gruplama**: Mükellefler için renkli etiket/grup oluşturma
- 📨 **Bildirim Gönderme**: KDV, Muhtasar, SGK, Geçici Vergi vb. bildirimler
- 📁 **Dosya Paylaşımı**: Beyanname, fatura, belge gönderme
- 📱 **SMS Entegrasyonu**: Netgsm ile otomatik SMS bildirimleri
- 📊 **Dashboard**: Özet istatistikler ve yaklaşan işlemler

### Mükellef Paneli
- 🔔 **Bildirimler**: Gelen bildirimleri görüntüleme ve takip
- 📥 **Dosya İndirme**: Paylaşılan dosyaları indirme
- ⚙️ **Ayarlar**: SMS tercihleri yönetimi
- 📅 **Yaklaşan Ödemeler**: Son ödeme tarihi yaklaşan işlemler

## 🛠️ Teknolojiler

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Veritabanı**: PostgreSQL + Prisma ORM
- **Authentication**: NextAuth.js v5
- **SMS**: Netgsm API
- **UI**: Custom components (shadcn/ui benzeri)

## 📦 Kurulum

### 1. Bağımlılıkları Yükle

```bash
npm install
```

### 2. Veritabanı Yapılandırması

`.env` dosyasını düzenleyin:

```env
# PostgreSQL bağlantı URL'i
DATABASE_URL="postgresql://postgres:password@localhost:5432/mukelleflerim?schema=public"

# NextAuth.js - güvenli bir secret oluşturun
AUTH_SECRET="your-secret-key-minimum-32-characters"
AUTH_URL="http://localhost:3000"

# Netgsm SMS (opsiyonel)
NETGSM_USERCODE="your-usercode"
NETGSM_PASSWORD="your-password"
NETGSM_HEADER="SENDERID"
```

### 3. Veritabanı Migration

```bash
# Migration oluştur ve uygula
npx prisma migrate dev --name init

# Prisma Client oluştur
npx prisma generate
```

### 4. Geliştirme Sunucusu

```bash
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresine gidin.

## 📁 Proje Yapısı

```
mukelleflerim/
├── prisma/
│   └── schema.prisma        # Veritabanı şeması
├── src/
│   ├── app/
│   │   ├── (auth)/          # Login/Register sayfaları
│   │   ├── (mali-musavir)/  # Mali müşavir paneli
│   │   ├── (mukellef)/      # Mükellef paneli
│   │   └── api/             # API routes
│   ├── components/
│   │   ├── layout/          # Sidebar, Header
│   │   └── ui/              # Button, Card, Input vb.
│   ├── lib/
│   │   ├── auth.ts          # NextAuth yapılandırması
│   │   ├── db.ts            # Prisma client
│   │   ├── netgsm.ts        # SMS servisi
│   │   └── validations.ts   # Zod şemaları
│   └── types/               # TypeScript tipleri
└── public/
    └── uploads/             # Yüklenen dosyalar
```

## 🔐 Multi-Tenant Yapı

Her mali müşavir kayıt olduğunda:
1. Yeni bir **Tenant** oluşturulur
2. Tüm mükellefler, bildirimler ve dosyalar bu tenant'a bağlanır
3. Veriler izole edilir, mali müşavirler sadece kendi verilerini görür

## 📱 SMS Entegrasyonu

Netgsm API ile SMS gönderimi yapılır. Yapılandırma:

1. [Netgsm](https://www.netgsm.com.tr) hesabı oluşturun
2. `.env` dosyasına bilgileri ekleyin
3. Bildirim gönderirken "SMS Gönder" seçeneğini işaretleyin

### SMS Şablonları

Bildirim tiplerine özel SMS şablonları tanımlanabilir:
- `{AD_SOYAD}` - Mükellef adı
- `{TUTAR}` - Tutar
- `{SON_TARIH}` - Son ödeme tarihi
- `{DONEM}` - Dönem (ay/yıl)

## 🎨 Ekran Görüntüleri

### Landing Page
Modern ve şık ana sayfa tasarımı

### Mali Müşavir Dashboard
İstatistikler, son bildirimler ve mükellef listesi

### Mükellef Paneli
Bildirimler, dosyalar ve yaklaşan ödemeler

## 📝 Lisans

MIT License

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

---

Made with ❤️ for Mali Müşavirler
