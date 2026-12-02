// Admin root layout: separate from the public site, rendered per request, never cached,
// never indexed. Design: docs/features/admin/design.md (D14)
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { sans, serif } from "@/lib/fonts";
import "../globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body className="min-h-screen bg-paper">{children}</body>
    </html>
  );
}
