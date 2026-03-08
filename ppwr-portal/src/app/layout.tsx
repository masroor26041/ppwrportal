import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "PPWR-Portal – Verpackungsdaten & Nachweis-Hub",
  description: "SKU-Verpackungs-BOM-Daten, Lieferantennachweise und Prüfexporte verwalten",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
