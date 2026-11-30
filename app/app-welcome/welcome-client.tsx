"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { accessToken, api, dashboardPath } from "../../lib/api";

export function AppWelcomeClient() {
  const router = useRouter();
  const [retry, setRetry] = useState(false);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function open() {
      const installed = window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (!installed) { router.replace("/"); return; }
      if (!accessToken()) { router.replace("/auth/sign-in?app=1"); return; }
      try {
        const result = await Promise.race([
          api<{ user: { role: string } }>("/v1/auth/me"),
          new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Connection timed out")), 6000); })
        ]);
        if (!active) return;
        if (["customer", "artisan", "admin"].includes(result.user.role)) router.replace(dashboardPath(result.user.role));
        else router.replace("/auth/sign-in?app=1");
      } catch { if (active) setRetry(true); }
      finally { if (timer) clearTimeout(timer); }
    }
    void open();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [router]);
  return <main aria-label="Opening aWork" style={{minHeight:"100dvh",display:"grid",placeItems:"center",padding:24,background:"#fff",color:"#111",textAlign:"center"}}>
    <div style={{width:"min(100%,480px)"}}>
      <img src="/aWork/allmorrow-parent-favicon.png" alt="" width={72} height={72} style={{margin:"0 auto 16px",objectFit:"contain"}}/>
      <h1 style={{fontSize:"2rem",margin:"0 0 8px"}}>aWork</h1>
      <p>Get it done with skilled hands.</p>
      {!retry ? <p role="status" style={{marginTop:20}}>Opening your workspace…</p> : <div role="status" style={{display:"grid",gap:16,marginTop:24}}><p>We could not confirm your session. Check your connection and try again.</p><button type="button" onClick={()=>window.location.reload()}>Try again</button><Link href="/auth/sign-in?app=1">Sign in</Link></div>}
    </div>
  </main>;
}
