import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Cinzel, Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const fontCinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const fontPlayfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const fontMontserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CertificaFlow | Emissão e Validação de Certificados Profissionais",
    template: "%s | CertificaFlow",
  },
  description:
    "Sistema corporativo de gestão, emissão em lote e verificação pública de certificados de treinamento (NRs e Corporativo). Em conformidade estrita com a LGPD.",
  applicationName: "CertificaFlow",
  authors: [{ name: "CertificaFlow" }],
  keywords: ["certificados", "NR-1", "NR-20", "NR-35", "treinamento", "segurança do trabalho", "LGPD"],
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F4C3A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${fontCinzel.variable} ${fontPlayfair.variable} ${fontMontserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">{children}</body>
    </html>
  );
}
