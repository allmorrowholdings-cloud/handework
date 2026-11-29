"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { accessToken, api, dashboardPath } from "../../lib/api";

function installedApp() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true);
}

export function AppWelcomeClient() {
  const router = useRouter();
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const opening = new Promise<void>(resolve => { timer = setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 5000); });
    async function continueToApp() {
      let destination = installedApp() ? "/auth/sign-in?app=1" : "/";
      if (installedApp() && accessToken()) {
        try {
          const result = await api<{ user: { role: string } }>("/v1/auth/me");
          if (["customer", "artisan", "admin"].includes(result.user.role)) {
            destination = dashboardPath(result.user.role);
          }
        } catch {
          // A stale token or network error must not send someone to an unauthorized dashboard.
          destination = "/auth/sign-in";
        }
      }
      await opening;
      if (active) router.replace(destination);
    }
    void continueToApp();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [router]);

  return <main aria-label="aWork opening" style={{minHeight:"100dvh",display:"grid",placeItems:"center",background:"#fff"}}><video src="/aWork/awork-app-opening.mp4" autoPlay muted playsInline preload="auto" aria-hidden="true" style={{width:"min(100%, 480px)",height:"auto",objectFit:"contain"}} className="awork-opening-video"/><style>{`@media(prefers-reduced-motion:reduce){.awork-opening-video{visibility:hidden}}`}</style></main>;
}
