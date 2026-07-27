import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Repova",
  description:
    "Production-ready full-stack TypeScript monorepo template powered by Turborepo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
