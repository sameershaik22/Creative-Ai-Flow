import type { Metadata } from "next";
import "./globals.css";
import { BrandProvider } from "@/components/BrandContext";

export const metadata: Metadata = {
  title: "CreativeFlow AI — Creative Campaign Operating System",
  description:
    "From brand research to creative strategy, content production, calendar planning, and human approval — one intelligent agency workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased text-stone-900 selection:bg-amber-700/20 selection:text-stone-950">
        <div className="aurora-canvas">
          <div className="animate-float-slow absolute -left-24 top-12 h-96 w-96 rounded-full bg-[#E5C9B6]/45 blur-[110px]" />
          <div className="animate-float-slow absolute right-10 top-1/3 h-80 w-80 rounded-full bg-[#C7DCD2]/45 blur-[100px]" />
          <div className="animate-float-slow absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-[#E7D8C5]/45 blur-[120px]" />
        </div>
        <div className="aurora-grid" />
        <div className="relative z-10">
          <BrandProvider>{children}</BrandProvider>
        </div>
      </body>
    </html>
  );
}
