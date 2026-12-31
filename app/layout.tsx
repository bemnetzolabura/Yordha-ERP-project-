import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/providers/service-worker-register";
import { SITE } from "@/lib/site-config";
import "./globals.css";

export const metadata: Metadata = {
  title: SITE.name,
  description: SITE.description,
  applicationName: SITE.name,
  icons: {
    icon: SITE.logo.src,
    apple: SITE.logo.appleTouch,
  },
};

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={SITE.locale}>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
