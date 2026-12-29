import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yordahe ERP",
  description: "Yordahe Packaging PLC enterprise resource planning system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
