import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "$OCEAN",
  description: "A living 3D archipelago of agents building $OCEAN together.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
