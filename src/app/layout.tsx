import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Pinyon_Script,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif-editorial",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  variable: "--font-script-calligraphy",
  subsets: ["vietnamese", "latin"],
  weight: ["400"],
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans-clean",
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Thiệp Mời Trang Trọng",
  description: "Thiệp mời điện tử tinh tế phong cách cổ điển Olive & Burgundy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${cormorant.variable} ${pinyonScript.variable} ${beVietnamPro.variable} h-full`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-[#F5F1E9] text-[#23281B] antialiased selection:bg-[#611724]/15 selection:text-[#611724]"
      >
        {children}
      </body>
    </html>
  );
}
