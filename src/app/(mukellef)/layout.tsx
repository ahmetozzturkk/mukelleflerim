import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/layout/sidebar";

export default async function MukellefLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "mukellef") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar userRole="mukellef" userName={session.user.name || "Kullanıcı"} />
      <main className="pl-64">
        {children}
      </main>
    </div>
  );
}

