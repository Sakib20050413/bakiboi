import type { Metadata, Viewport } from "next";
import {
  Anek_Bangla,
  Galada,
  Noto_Sans_Bengali,
  Spline_Sans_Mono,
} from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-anek-bangla",
  display: "swap",
});

const galada = Galada({
  subsets: ["bengali", "latin"],
  weight: "400",
  variable: "--font-galada",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spline-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BakiBoi (বাকিবই) — DokanLens AI | Two-Party Verified Baki Khata",
  description:
    "Zero-typing Bangladeshi Mudir Dokan baki khata with Product MRP photo scan, Bangla voice billing, two-party confirmation, and server-authenticated HMAC-SHA256 tamper-evident ledger.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#B5172B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${anekBangla.variable} ${galada.variable} ${notoBengali.variable} ${splineMono.variable}`}
    >
      <body className="min-h-screen bg-surface text-on-surface font-sans antialiased selection:bg-primary-container selection:text-on-primary-container">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
