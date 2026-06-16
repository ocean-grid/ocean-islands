import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ocean of Agents",
  description: "A living 3D archipelago of skills, tools & agents.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
