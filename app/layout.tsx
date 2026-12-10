import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XOV AI — Your AI Workspace",
  description: "Chat with AI models powered by XOV AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
