-- CreateTable
CREATE TABLE "Tenant" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mali_musavir" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "adSoyad" TEXT NOT NULL,
    "telefon" TEXT,
    "vergiNo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mali_musavir_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mukellef" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "grupId" TEXT,
    "email" TEXT,
    "passwordHash" TEXT,
    "adSoyad" TEXT NOT NULL,
    "telefon" TEXT NOT NULL,
    "vergiNo" TEXT,
    "unvan" TEXT,
    "smsAktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mukellef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mukellef_grup" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "renk" TEXT NOT NULL DEFAULT '#3B82F6',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mukellef_grup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bildirim_tipi" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "ad" TEXT NOT NULL,
    "ikon" TEXT NOT NULL DEFAULT 'bell',
    "smsTemplate" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bildirim_tipi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bildirim" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "mukellefId" TEXT NOT NULL,
    "tipId" TEXT,
    "baslik" TEXT NOT NULL,
    "icerik" TEXT NOT NULL,
    "tutar" DECIMAL(12,2),
    "sonOdemeTarihi" TIMESTAMP(3),
    "okundu" BOOLEAN NOT NULL DEFAULT false,
    "okunduAt" TIMESTAMP(3),
    "smsGonderildi" BOOLEAN NOT NULL DEFAULT false,
    "smsGonderildiAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bildirim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dosya" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "mukellefId" TEXT NOT NULL,
    "dosyaAdi" TEXT NOT NULL,
    "dosyaYolu" TEXT NOT NULL,
    "dosyaTipi" TEXT NOT NULL,
    "boyut" INTEGER NOT NULL,
    "aciklama" TEXT,
    "indirildi" BOOLEAN NOT NULL DEFAULT false,
    "indirildiAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dosya_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mali_musavir_tenantId_key" ON "mali_musavir"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "mali_musavir_email_key" ON "mali_musavir"("email");

-- CreateIndex
CREATE INDEX "mukellef_tenantId_idx" ON "mukellef"("tenantId");

-- CreateIndex
CREATE INDEX "mukellef_grup_tenantId_idx" ON "mukellef_grup"("tenantId");

-- CreateIndex
CREATE INDEX "bildirim_tipi_tenantId_idx" ON "bildirim_tipi"("tenantId");

-- CreateIndex
CREATE INDEX "bildirim_tenantId_idx" ON "bildirim"("tenantId");

-- CreateIndex
CREATE INDEX "bildirim_mukellefId_idx" ON "bildirim"("mukellefId");

-- CreateIndex
CREATE INDEX "dosya_tenantId_idx" ON "dosya"("tenantId");

-- CreateIndex
CREATE INDEX "dosya_mukellefId_idx" ON "dosya"("mukellefId");

-- AddForeignKey
ALTER TABLE "mali_musavir" ADD CONSTRAINT "mali_musavir_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mukellef" ADD CONSTRAINT "mukellef_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mukellef" ADD CONSTRAINT "mukellef_grupId_fkey" FOREIGN KEY ("grupId") REFERENCES "mukellef_grup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mukellef_grup" ADD CONSTRAINT "mukellef_grup_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim_tipi" ADD CONSTRAINT "bildirim_tipi_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim" ADD CONSTRAINT "bildirim_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim" ADD CONSTRAINT "bildirim_mukellefId_fkey" FOREIGN KEY ("mukellefId") REFERENCES "mukellef"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim" ADD CONSTRAINT "bildirim_tipId_fkey" FOREIGN KEY ("tipId") REFERENCES "bildirim_tipi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dosya" ADD CONSTRAINT "dosya_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dosya" ADD CONSTRAINT "dosya_mukellefId_fkey" FOREIGN KEY ("mukellefId") REFERENCES "mukellef"("id") ON DELETE CASCADE ON UPDATE CASCADE;
