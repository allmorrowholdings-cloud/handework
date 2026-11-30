"use client";
import Link from "next/link";
import Script from "next/script";
import { createElement, useEffect, useState } from "react";
import { accessToken } from "../../lib/api";
import { ThemeToggle } from "./theme-toggle";
import { InstallApp } from "./install-app";

export function Logo({ light = false }: { light?: boolean }) {
  return <Link className="am-product-mark" href="/" aria-label="aWork home"><img src="/aWork/allmorrow-parent-favicon.png" alt="Allmorrow" width={40} height={40}/><span style={{color:light?"#fafafa":undefined}}>aWork</span></Link>;
}
export function Header() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { const sync = () => setSignedIn(Boolean(accessToken())); sync(); window.addEventListener("storage", sync); window.addEventListener("handework-session", sync); return () => { window.removeEventListener("storage", sync); window.removeEventListener("handework-session", sync); }; }, []);
  return <header className="am-shared-header">
    <Script src="/aWork/allmorrow-navigation-b01.js" strategy="beforeInteractive" />
    {createElement("allmorrow-navigation", { product: "awork", logo: "/aWork/allmorrow-symbol.png", "signed-in": String(signedIn) },
      <div className="am-nav-fallback"><a href="https://www.allmorrow.com/"><img src="/aWork/allmorrow-symbol.png" alt="Allmorrow" width={40} height={40}/></a><Link href="/">aWork</Link><Link href="/#services">Services</Link><Link href="/auth/sign-in">Sign in</Link></div>,
      <div slot="actions" className="am-product-actions"><ThemeToggle compact/><InstallApp compact/></div>)}
  </header>;
}
