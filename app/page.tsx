import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import QRGenerator from "@/components/qr/QRGenerator";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-slate-900 dark:to-black">
      <Navbar />

      <section className="container mx-auto px-4 py-16">
        <QRGenerator />
      </section>

      <Footer />
    </main>
  );
}