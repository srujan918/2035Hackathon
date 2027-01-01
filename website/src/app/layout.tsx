import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AstryxThemeProvider } from "@/components/providers/AstryxThemeProvider";

const primarySans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-primary-sans",
  display: "swap",
});

const technicalCondensed = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-technical-condensed",
  display: "swap",
});

const systemMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-system-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "2035: The Human Variable — Research Chamber",
  description: "Architectural 3D research chamber and Human Futures Archive",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0d11",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${primarySans.variable} ${technicalCondensed.variable} ${systemMono.variable} h-[100svh] w-full max-w-none overflow-x-clip overflow-y-clip bg-void`}
    >
      <body className="m-0 h-[100svh] w-full max-w-none overflow-x-clip overflow-y-clip bg-void p-0 font-sans text-ink antialiased">
        <AstryxThemeProvider>{children}</AstryxThemeProvider>
      </body>
    </html>
  );
}
