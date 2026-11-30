import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import Nav from "./components/Nav";

const temaInicial = `try{var t=localStorage.getItem('tema');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mappin",
  description: "Roteiros de viagem compartilhados",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head><script dangerouslySetInnerHTML={{ __html: temaInicial }} /></head>
      <body className="min-h-full flex flex-col">
        <Nav />
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
