import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MERKCP", template: "%s · MERKCP" },
  description: "Marketing, CRM, WhatsApp, email, landings y tiendas para cada cliente.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
