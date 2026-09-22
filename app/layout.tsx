import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Workspace Explorer",
  description: "A browser-based workspace file manager.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
