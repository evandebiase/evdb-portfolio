import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "EVDB.work — Studio of Evan DeBiase",
  description:
    "Independent studio of Evan DeBiase. Product, brand, and engineering for founders who refuse to settle for the default.",
  metadataBase: new URL("https://evdb.work"),
  openGraph: {
    title: "EVDB.work — Studio of Evan DeBiase",
    description:
      "Independent studio of Evan DeBiase. Product, brand, and engineering.",
    type: "website"
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F6F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B10" }
  ]
};

const themeInit = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}`;

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {/* Warm up TCP + TLS to the live embed origins so their first paint
            isn't gated on fresh handshakes. */}
        <link rel="dns-prefetch" href="https://www.offhoursnashville.com" />
        <link rel="preconnect" href="https://www.offhoursnashville.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://casequestions.ai" />
        <link rel="preconnect" href="https://casequestions.ai" crossOrigin="" />
        <link rel="dns-prefetch" href="https://haulhub.co" />
        <link rel="preconnect" href="https://haulhub.co" crossOrigin="" />
        <link rel="dns-prefetch" href="https://wtga.live" />
        <link rel="preconnect" href="https://wtga.live" crossOrigin="" />
        <link rel="dns-prefetch" href="https://nashvillebiohacking.com" />
        <link rel="preconnect" href="https://nashvillebiohacking.com" crossOrigin="" />
        <link rel="dns-prefetch" href="https://deepcount.co" />
        <link rel="preconnect" href="https://deepcount.co" crossOrigin="" />
      </head>
      <body className="bg-cream font-sans text-ink antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
