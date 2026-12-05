import type { Metadata, Viewport } from "next";
import { Providers } from "@/ui/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Journey Folder",
  description:
    "Journey Folder - план любой поездки: мастер на ноутбуке, снимок для партнёра",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Journey Folder",
  },
};

export const viewport: Viewport = {
  themeColor: "#285A46",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
