import type { Metadata } from "next";
import { serif, sans } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Inquiries · Mohamed Tamer", template: "%s · Mohamed Tamer CRM" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} antialiased`}>
      <body className="min-h-dvh bg-limestone/40">{children}</body>
    </html>
  );
}
