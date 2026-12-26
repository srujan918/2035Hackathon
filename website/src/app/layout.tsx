import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2035: The Human Variable — Research Chamber",
  description: "Architectural 3D research chamber environment",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="m-0 overflow-hidden bg-[#0b0e13] antialiased">
        {children}
      </body>
    </html>
  );
}
