import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Receipt, Users, Bell, FileText, MessageSquare, Shield, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

      <div className="relative z-10">
        {/* Header */}
        <header className="container mx-auto px-6 py-6">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
                <Receipt className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Mükelleflerim</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" className="text-white hover:bg-white/10">
                  Giriş Yap
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-emerald-500 hover:bg-emerald-600">
                  Kayıt Ol
                </Button>
              </Link>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-6 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Mali Müşavirler için{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-300">
                Mükellef Yönetimi
              </span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              Mükelleflerinizi kolayca yönetin, bildirim gönderin, dosya paylaşın ve SMS ile
              iletişim kurun. Tek platformda tüm işlemlerinizi halledin.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-lg px-8">
                  Ücretsiz Başla
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="text-white border-white/20 hover:bg-white/10 text-lg px-8">
                  Giriş Yap
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Neden Mükelleflerim?</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Mali müşavirlik süreçlerinizi dijitalleştirin, zamandan tasarruf edin
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Mükellef Yönetimi",
                description: "Tüm mükelleflerinizi tek panelden yönetin, gruplayın ve takip edin",
                color: "bg-blue-500",
              },
              {
                icon: Bell,
                title: "Bildirim Sistemi",
                description: "KDV, muhtasar, SGK gibi bildirimleri hızlıca gönderin",
                color: "bg-emerald-500",
              },
              {
                icon: MessageSquare,
                title: "SMS Entegrasyonu",
                description: "Netgsm ile entegre SMS bildirimleri gönderin",
                color: "bg-purple-500",
              },
              {
                icon: FileText,
                title: "Dosya Paylaşımı",
                description: "Beyanname, fatura ve belgeleri güvenle paylaşın",
                color: "bg-amber-500",
              },
              {
                icon: Shield,
                title: "Güvenli Altyapı",
                description: "Her mali müşavir için ayrı tenant, güvenli veri yönetimi",
                color: "bg-red-500",
              },
              {
                icon: Receipt,
                title: "Mükellef Paneli",
                description: "Mükellefler kendi panellerinden bildirimleri takip edebilir",
                color: "bg-teal-500",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div
                  className={`${feature.color} w-12 h-12 rounded-xl flex items-center justify-center mb-4 shadow-lg`}
                >
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-6 py-20">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 rounded-3xl p-12 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Hemen Başlayın
            </h2>
            <p className="text-emerald-100 mb-8 max-w-xl mx-auto">
              Ücretsiz hesap oluşturun ve mükelleflerinizi yönetmeye başlayın
            </p>
            <Link href="/register">
              <Button size="lg" className="bg-white text-emerald-600 hover:bg-slate-100 text-lg px-8">
                Ücretsiz Kayıt Ol
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="container mx-auto px-6 py-10 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/20">
                <Receipt className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="text-lg font-semibold text-white">Mükelleflerim</span>
            </div>
            <p className="text-slate-400 text-sm">
              © {new Date().getFullYear()} Tüm hakları saklıdır.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
