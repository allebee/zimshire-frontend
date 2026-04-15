import type { Metadata } from "next";
import { Inter, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const robotoMono = Roboto_Mono({ subsets: ["latin"], variable: "--font-roboto-mono" });

export const metadata: Metadata = {
  title: "ZimShire | Premium AI Investment Research",
  description: "Next-generation generative AI research platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${inter.variable} ${robotoMono.variable} font-sans antialiased bg-slate-50 text-slate-900 min-h-screen selection:bg-[#5942E9]/20`}>
        <Providers>
          {children}
          <Toaster 
            theme="dark" 
            toastOptions={{
              className: "border-white/10 bg-black/60 backdrop-blur-xl text-white font-medium"
            }} 
          />
        </Providers>
      </body>
    </html>
  );
}
