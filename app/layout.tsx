import Script from "next/script";
import type { Metadata } from "next";
import "./globals.css";
import "./public-design.css";
import "./website-growth.css";
import "./service-discovery.css";
import "./service-carousel.css";
import "./allmorrow-system.css";
import "./workspace-luxe.css";
import { ThemeInitializer } from "./components/theme-toggle";
import { SessionActivity } from "./components/session-activity";
import "maplibre-gl/dist/maplibre-gl.css";
import "./allmorrow-footer.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.allmorrow.com"),
  title: { default: "aWork | Get it done with skilled hands.", template: "%s | aWork" },
  description: "Get it done with skilled hands. Find trusted artisans near you, book work clearly and pay safely with aWork.",
  applicationName: "aWork",
  manifest: "/aWork/manifest.webmanifest",
  openGraph: {
    title: "aWork | Get it done with skilled hands.",
    description: "Get it done with skilled hands. Find trusted artisans near you, book work clearly and pay safely with aWork.",
    siteName: "aWork",
    images: [{ url: "/aWork/awork-social.png", alt: "aWork — Get it done with skilled hands." }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/aWork/awork-social.png"],
    title: "aWork | Get it done with skilled hands.",
    description: "Get it done with skilled hands. Find trusted artisans near you, book work clearly and pay safely with aWork.",
  },
  icons: {
    icon: [{ url: "https://www.allmorrow.com/favicon-rounded.png", type: "image/png", sizes: "256x256" }],
    shortcut: "https://www.allmorrow.com/favicon-rounded.png",
    apple: "https://www.allmorrow.com/favicon-rounded.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="light" suppressHydrationWarning><body><Script src="/aWork/allmorrow-navigation-b01.js" strategy="beforeInteractive" /><script dangerouslySetInnerHTML={{__html:`try{const installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;const el=document.documentElement;if(installed)el.dataset.aworkStandalone='true';const t=localStorage.getItem(installed?'handework_app_theme_v1':'handework_theme_v2');el.dataset.theme=t==='dark'?'dark':'light';el.style.colorScheme=el.dataset.theme}catch{}`}} /><ThemeInitializer /><SessionActivity />{children}</body></html>;
}
