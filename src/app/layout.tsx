import { Jersey_10, Outfit } from "next/font/google";
import type { PropsWithChildren } from "react";
import "./globals.css";

const fontSans = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
});

const arcade = Jersey_10({
  variable: "--font-arcade",
  weight: "400",
  subsets: ["latin"],
});

export const metadata = {
  title: "Yan Lyra | Software Engineer",
  description:
    "Play through Yan Lyra’s portfolio. Explore a pixel-art coastline to find my projects, work experience, and contact details.",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <body className={`${fontSans.variable} ${arcade.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
